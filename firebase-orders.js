import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  onSnapshot,
  query,
  limit,
  writeBatch,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
});

let initPromise = null;
let cached = null;

export function toAsciiDigits(str) {
  return String(str ?? '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function normalizePhone(phone) {
  let digits = toAsciiDigits(phone).replace(/[^\d]/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('20') && digits.length >= 11 && digits.length <= 13) {
    const local = digits.slice(2);
    digits = local.startsWith('0') ? local : '0' + local;
  } else if (digits.length === 10 && digits.startsWith('1')) {
    digits = '0' + digits;
  }
  return digits;
}

function isValidNormalizedPhone(norm) {
  if (!norm) return false;
  if (/^01[0125]\d{8}$/.test(norm)) return true;
  if (norm.startsWith('01')) return false;
  return /^[1-9]\d{6,14}$/.test(norm);
}

function formatDisplayPhone(rawPhone, normalizedPhone) {
  const cleaned = toAsciiDigits(rawPhone).trim();
  if (/^01[0125]\d{8}$/.test(normalizedPhone)) return normalizedPhone;
  if (cleaned.startsWith('+')) return `+${normalizedPhone}`;
  return normalizedPhone;
}

export function normalizeOrderIdQuery(val) {
  const cleaned = toAsciiDigits(val).trim().replace(/^#/, '').replace(/\s+/g, '').toUpperCase();
  if (!cleaned) return '';
  if (/^ORD-[A-Z0-9_-]+$/.test(cleaned)) return cleaned;
  if (/^\d{3,8}$/.test(cleaned)) return `ORD-${cleaned}`;
  return cleaned;
}

function handleFirestoreError(error, operationType, path, auth) {
  const currentUser = auth ? auth.currentUser : null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo: (currentUser?.providerData || []).map((provider) => ({
        providerId: provider.providerId ?? null,
        email: provider.email ?? null
      }))
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(db) {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function initFirebase() {
  if (cached) return cached;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('تعذر تحميل إعدادات قاعدة البيانات السحابية.');
    }
    const cfg = await res.json();
    const app = getApps().length ? getApp() : initializeApp(cfg);
    const db = getFirestore(app, cfg.firestoreDatabaseId);
    const auth = getAuth(app);
    const googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    if (typeof window !== 'undefined') {
      testConnection(db);
    }

    cached = { app, db, auth, googleProvider, cfg };
    return cached;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

function sanitizeImageUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (s.startsWith('photo/') && !s.includes('..')) return s.slice(0, 200);
  if (/^https?:\/\//i.test(s)) return s.slice(0, 300);
  return '';
}

function timestampToIso(val) {
  if (!val) return new Date().toISOString();
  if (typeof val.toDate === 'function') return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function generateOrderId() {
  const lead = String(1 + (Math.floor(Date.now() / 1000) % 9));
  const mid = String(Date.now()).slice(-3);
  const tail = String(Math.floor(100 + Math.random() * 900));
  return `ORD-${lead}${mid}${tail}`;
}

export async function createCloudOrder(payload) {
  const { db, auth } = await initFirebase();

  const rawItems = Array.isArray(payload.items) ? payload.items.slice(0, 50) : [];
  if (rawItems.length === 0) {
    throw new Error('السلة فارغة، يرجى إضافة منتج واحد على الأقل.');
  }

  const customerName = String(payload.customerName || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const rawPhone = String(payload.customerPhone || '').trim().slice(0, 40);
  const normalizedPhone = normalizePhone(rawPhone).slice(0, 20);
  const customerPhone = formatDisplayPhone(rawPhone, normalizedPhone).slice(0, 40);
  const customerAddress = String(payload.customerAddress || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!customerName || !/^[\p{L}\s.'-]+$/u.test(customerName) || (customerName.match(/\p{L}/gu) || []).length < 3) {
    throw new Error('يرجى إدخال اسم عميل صحيح (حروف فقط، 3 أحرف على الأقل).');
  }
  if (!isValidNormalizedPhone(normalizedPhone)) {
    throw new Error('يرجى إدخال رقم هاتف مصري صحيح (11 رقم) أو رقم دولي صحيح بمفتاح الدولة.');
  }
  if (customerAddress.length < 5 || (customerAddress.match(/\p{L}/gu) || []).length < 3) {
    throw new Error('يرجى كتابة العنوان / المحافظة بشكل صحيح (5 أحرف على الأقل).');
  }

  const customerFirstName = (customerName.split(/\s+/)[0] || customerName).slice(0, 60);
  const sourcePage = String(payload.sourcePage || 'المتجر').trim().slice(0, 80) || 'المتجر';
  const purchaseType = String(payload.purchaseType || 'شراء').trim().slice(0, 80);
  const paymentMethod = String(payload.paymentMethod || 'الدفع عند الاستلام').trim().slice(0, 80);
  const concentration = String(payload.concentration || 'تركيز قياسي 20% (Eau de Parfum)').trim().slice(0, 80);
  const bottleSize = String(payload.bottleSize || '100 مل').trim().slice(0, 60);
  const giftWrap = Boolean(payload.giftWrap) || purchaseType === 'طلب هدية وتغليف فاخر';
  const notes = String(payload.notes || '').trim().slice(0, 500);

  const sanitizedItems = rawItems.map((item) => ({
    name: String(item.name || '').trim().slice(0, 120) || 'عطر فاخر',
    category: String(item.category || 'عام').trim().slice(0, 60) || 'عام',
    price: Math.max(0, Number(item.price) || 0),
    qty: Math.max(1, Math.min(500, Math.floor(Number(item.qty) || 1))),
    image: sanitizeImageUrl(item.image)
  }));

  const subtotal = sanitizedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = purchaseType === 'طلب جملة / كميات' ? Math.round(subtotal * 0.10) : 0;
  const giftFee = giftWrap && subtotal > 0 && subtotal < 1000 ? 50 : 0;
  const total = Math.max(0, subtotal - discount + giftFee);

  let orderId = generateOrderId();
  for (let attempt = 0; attempt < 3; attempt++) {
    const orderRef = doc(db, 'orders', orderId);
    const trackingRef = doc(db, 'orderTrackings', orderId);
    const phoneKey = `phone_${normalizedPhone}`;
    const phoneRef = doc(db, 'phoneLookups', phoneKey);

    const batch = writeBatch(db);
    batch.set(orderRef, {
      id: orderId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      sourcePage,
      customerName,
      customerPhone,
      normalizedPhone,
      customerAddress,
      purchaseType,
      paymentMethod,
      concentration,
      bottleSize,
      giftWrap,
      notes,
      factoryNotes: '',
      status: 'جديد في الانتظار',
      items: sanitizedItems,
      subtotal,
      discount,
      giftFee,
      total
    });

    batch.set(trackingRef, {
      orderId,
      customerFirstName,
      purchaseType,
      concentration,
      bottleSize,
      status: 'جديد في الانتظار',
      factoryNotes: '',
      items: sanitizedItems,
      total,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    batch.set(phoneRef, {
      latestOrderId: orderId,
      updatedAt: serverTimestamp()
    });

    try {
      await batch.commit();
      return {
        id: orderId,
        createdAt: new Date().toISOString(),
        sourcePage,
        customerName,
        customerPhone,
        customerAddress,
        purchaseType,
        paymentMethod,
        concentration,
        bottleSize,
        giftWrap,
        notes,
        factoryNotes: '',
        status: 'جديد في الانتظار',
        items: sanitizedItems,
        subtotal,
        discount,
        giftFee,
        total
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (attempt < 2 && msg.toLowerCase().includes('already exists')) {
        orderId = generateOrderId();
        continue;
      }
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`, auth);
    }
  }

  throw new Error('تعذر تسجيل الطلب حالياً.');
}

function mapTrackingDoc(snapData) {
  return {
    id: snapData.orderId,
    createdAt: timestampToIso(snapData.createdAt),
    updatedAt: timestampToIso(snapData.updatedAt),
    sourcePage: 'المتجر الإلكتروني',
    customerName: snapData.customerFirstName || 'عميل LUXURY SCENT',
    customerPhone: 'محمي للخصوصية',
    customerAddress: 'محفوظ لدى المصنع',
    purchaseType: snapData.purchaseType || '',
    paymentMethod: 'مسجل بالطلب',
    concentration: snapData.concentration || '20%',
    bottleSize: snapData.bottleSize || '100 مل',
    giftWrap: snapData.purchaseType === 'طلب هدية وتغليف فاخر',
    notes: '',
    factoryNotes: snapData.factoryNotes || '',
    status: snapData.status || 'جديد في الانتظار',
    items: Array.isArray(snapData.items) ? snapData.items : [],
    subtotal: Number(snapData.total) || 0,
    discount: 0,
    giftFee: 0,
    total: Number(snapData.total) || 0
  };
}

export async function lookupCloudOrder(rawQuery) {
  const { db, auth } = await initFirebase();
  const q = toAsciiDigits(rawQuery).trim();
  if (!q) return [];

  const cleanedDigits = q.replace(/[^\d]/g, '');
  const looksLikeOrderId = /^#?ORD-/i.test(q) || (cleanedDigits.length >= 3 && cleanedDigits.length <= 8 && !q.startsWith('0'));

  if (looksLikeOrderId) {
    const targetOrderId = normalizeOrderIdQuery(q);
    if (targetOrderId && /^[a-zA-Z0-9_-]{1,40}$/.test(targetOrderId)) {
      const path = `orderTrackings/${targetOrderId}`;
      try {
        const snap = await getDoc(doc(db, 'orderTrackings', targetOrderId));
        if (snap.exists()) {
          return [mapTrackingDoc(snap.data())];
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path, auth);
      }
    }
  }

  const normPhone = normalizePhone(q);
  if (normPhone.length >= 6 && normPhone.length <= 20) {
    const phoneKey = `phone_${normPhone}`;
    const phonePath = `phoneLookups/${phoneKey}`;
    let latestOrderId = '';
    try {
      const phoneSnap = await getDoc(doc(db, 'phoneLookups', phoneKey));
      if (phoneSnap.exists()) {
        latestOrderId = String(phoneSnap.data()?.latestOrderId || '');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, phonePath, auth);
    }

    if (latestOrderId && /^[a-zA-Z0-9_-]{1,40}$/.test(latestOrderId)) {
      const trackPath = `orderTrackings/${latestOrderId}`;
      try {
        const trackSnap = await getDoc(doc(db, 'orderTrackings', latestOrderId));
        if (trackSnap.exists()) {
          return [mapTrackingDoc(trackSnap.data())];
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, trackPath, auth);
      }
    }
  }

  return [];
}

export async function subscribeFactoryAuth(callback) {
  const { auth } = await initFirebase();
  return onAuthStateChanged(auth, (user) => {
    callback(user);
  });
}

export async function signInFactoryAdmin() {
  const { auth, googleProvider } = await initFirebase();
  const res = await signInWithPopup(auth, googleProvider);
  return res.user;
}

export async function signOutFactoryAdmin() {
  const { auth } = await initFirebase();
  await signOut(auth);
}

function mapFactoryOrdersSnapshot(snap) {
  return snap.docs
    .map((d) => {
      const data = d.data();
      return {
        ...data,
        id: data.id || d.id,
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt)
      };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function listFactoryOrders() {
  const { db, auth } = await initFirebase();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), limit(100));
    const snap = await getDocs(q);
    return mapFactoryOrdersSnapshot(snap);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path, auth);
  }
}

export async function subscribeFactoryOrders(onData, onError) {
  const { db, auth } = await initFirebase();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  const path = 'orders';
  const q = query(collection(db, 'orders'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(mapFactoryOrdersSnapshot(snap));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path, auth);
      } catch (wrapped) {
        if (typeof onError === 'function') onError(wrapped);
      }
    }
  );
}

export async function updateFactoryOrder(orderId, patch) {
  const { db, auth } = await initFirebase();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }

  const hasFullEdit = [
    'customerName', 'customerPhone', 'customerAddress',
    'purchaseType', 'paymentMethod', 'concentration',
    'bottleSize', 'giftWrap', 'notes', 'items'
  ].some((k) => k in patch);

  if (!hasFullEdit) {
    const updates = { updatedAt: serverTimestamp() };
    if (typeof patch.status === 'string') {
      updates.status = patch.status.trim();
    }
    if (typeof patch.factoryNotes === 'string') {
      updates.factoryNotes = patch.factoryNotes.trim().slice(0, 500);
    }

    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), updates);
    batch.update(doc(db, 'orderTrackings', orderId), updates);
    try {
      await batch.commit();
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`, auth);
    }
  }

  const customerName = String(patch.customerName || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const rawPatchPhone = String(patch.customerPhone || '').trim().slice(0, 40);
  const normalizedPhone = normalizePhone(rawPatchPhone).slice(0, 20);
  const customerPhone = formatDisplayPhone(rawPatchPhone, normalizedPhone).slice(0, 40);
  if (!customerName || !/^[\p{L}\s.'-]+$/u.test(customerName) || (customerName.match(/\p{L}/gu) || []).length < 3) {
    throw new Error('يرجى إدخال اسم عميل صحيح (حروف فقط، 3 أحرف على الأقل).');
  }
  if (!isValidNormalizedPhone(normalizedPhone)) {
    throw new Error('يرجى إدخال رقم هاتف مصري صحيح (11 رقم) أو رقم دولي صحيح بمفتاح الدولة.');
  }

  const rawItems = Array.isArray(patch.items) ? patch.items.slice(0, 50) : [];
  if (rawItems.length === 0) {
    throw new Error('يجب أن يحتوي الطلب على عطر واحد على الأقل.');
  }

  const sanitizedItems = rawItems.map((item) => ({
    name: String(item.name || '').trim().slice(0, 120) || 'عطر فاخر',
    category: String(item.category || 'عام').trim().slice(0, 60) || 'عام',
    price: Math.max(0, Number(item.price) || 0),
    qty: Math.max(1, Math.min(500, Math.floor(Number(item.qty) || 1))),
    image: sanitizeImageUrl(item.image)
  }));

  const customerFirstName = (customerName.split(/\s+/)[0] || customerName).slice(0, 60);
  const customerAddress = String(patch.customerAddress || 'غير محدد').trim().slice(0, 200) || 'غير محدد';
  const purchaseType = String(patch.purchaseType || 'شراء').trim().slice(0, 80);
  const paymentMethod = String(patch.paymentMethod || 'الدفع عند الاستلام').trim().slice(0, 80);
  const concentration = String(patch.concentration || 'تركيز قياسي 20% (Eau de Parfum)').trim().slice(0, 80);
  const bottleSize = String(patch.bottleSize || '100 مل (قياسي)').trim().slice(0, 60);
  const giftWrap = Boolean(patch.giftWrap) || purchaseType === 'طلب هدية وتغليف فاخر';
  const notes = String(patch.notes || '').trim().slice(0, 500);
  const factoryNotes = String(patch.factoryNotes || '').trim().slice(0, 500);
  const status = String(patch.status || 'جديد في الانتظار').trim();

  const subtotal = sanitizedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = Number.isFinite(Number(patch.discount))
    ? Math.max(0, Math.min(subtotal, Math.round(Number(patch.discount))))
    : (purchaseType === 'طلب جملة / كميات' ? Math.round(subtotal * 0.10) : 0);
  const giftFee = Number.isFinite(Number(patch.giftFee))
    ? Math.max(0, Math.min(10000, Math.round(Number(patch.giftFee))))
    : (giftWrap && subtotal > 0 && subtotal < 1000 ? 50 : 0);
  const total = Math.max(0, subtotal - discount + giftFee);

  const orderUpdates = {
    updatedAt: serverTimestamp(),
    customerName,
    customerPhone,
    normalizedPhone,
    customerAddress,
    purchaseType,
    paymentMethod,
    concentration,
    bottleSize,
    giftWrap,
    notes,
    factoryNotes,
    status,
    items: sanitizedItems,
    subtotal,
    discount,
    giftFee,
    total
  };

  const trackingUpdates = {
    updatedAt: serverTimestamp(),
    customerFirstName,
    purchaseType,
    concentration,
    bottleSize,
    status,
    factoryNotes,
    items: sanitizedItems,
    total
  };

  const prevNormPhone = normalizePhone(patch.previousPhone || '').slice(0, 20);
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderId), orderUpdates);
  batch.update(doc(db, 'orderTrackings', orderId), trackingUpdates);
  batch.set(doc(db, 'phoneLookups', `phone_${normalizedPhone}`), {
    latestOrderId: orderId,
    updatedAt: serverTimestamp()
  });

  if (prevNormPhone && prevNormPhone !== normalizedPhone && prevNormPhone.length >= 6) {
    try {
      const oldPhoneRef = doc(db, 'phoneLookups', `phone_${prevNormPhone}`);
      const oldPhoneSnap = await getDoc(oldPhoneRef);
      if (oldPhoneSnap.exists() && oldPhoneSnap.data()?.latestOrderId === orderId) {
        batch.delete(oldPhoneRef);
      }
    } catch { /* non-fatal cleanup */ }
  }

  try {
    await batch.commit();
    return {
      customerName,
      customerPhone,
      normalizedPhone,
      customerAddress,
      purchaseType,
      paymentMethod,
      concentration,
      bottleSize,
      giftWrap,
      notes,
      factoryNotes,
      status,
      items: sanitizedItems,
      subtotal,
      discount,
      giftFee,
      total,
      updatedAt: new Date().toISOString()
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`, auth);
  }
}

export async function deleteFactoryOrder(orderId, customerPhone = '') {
  const { db, auth } = await initFirebase();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  const batch = writeBatch(db);
  batch.delete(doc(db, 'orders', orderId));
  batch.delete(doc(db, 'orderTrackings', orderId));

  const normPhone = normalizePhone(customerPhone).slice(0, 20);
  if (normPhone.length >= 6) {
    try {
      const phoneRef = doc(db, 'phoneLookups', `phone_${normPhone}`);
      const phoneSnap = await getDoc(phoneRef);
      if (phoneSnap.exists() && phoneSnap.data()?.latestOrderId === orderId) {
        batch.delete(phoneRef);
      }
    } catch { /* non-fatal cleanup */ }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`, auth);
  }
}

export async function updateCustomerCloudOrder(orderId, verificationPhone, payload) {
  const { db, auth } = await initFirebase();
  const cleanId = String(orderId || '').trim();
  if (!/^[a-zA-Z0-9_-]{1,40}$/.test(cleanId)) {
    throw new Error('رقم الطلب غير صالح.');
  }

  const normPhone = normalizePhone(verificationPhone).slice(0, 20);
  if (!isValidNormalizedPhone(normPhone)) {
    throw new Error('يرجى إدخال رقم الهاتف المسجل في الطلب (مصري 11 رقم أو دولي بمفتاح الدولة).');
  }

  const rawItems = Array.isArray(payload.items) ? payload.items.slice(0, 50) : [];
  if (rawItems.length === 0) {
    throw new Error('يجب أن يحتوي الطلب على عطر واحد على الأقل.');
  }

  const sanitizedItems = rawItems.map((item) => ({
    name: String(item.name || '').trim().slice(0, 120) || 'عطر فاخر',
    category: String(item.category || 'عام').trim().slice(0, 60) || 'عام',
    price: Math.max(50, Math.round(Number(item.price) || 550)),
    qty: Math.max(1, Math.min(500, Math.floor(Number(item.qty) || 1))),
    image: sanitizeImageUrl(item.image)
  }));

  const purchaseType = String(payload.purchaseType || 'شراء').trim().slice(0, 80);
  const concentration = String(payload.concentration || 'تركيز قياسي 20% (Eau de Parfum)').trim().slice(0, 80);
  const bottleSize = String(payload.bottleSize || '100 مل (قياسي)').trim().slice(0, 60);
  const giftWrap = Boolean(payload.giftWrap) || purchaseType === 'طلب هدية وتغليف فاخر';
  const notes = String(payload.notes || '').trim().slice(0, 500);
  const newAddress = String(payload.customerAddress || '').trim().slice(0, 200);

  const subtotal = sanitizedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = purchaseType === 'طلب جملة / كميات' ? Math.round(subtotal * 0.10) : 0;
  const giftFee = giftWrap && subtotal > 0 && subtotal < 1000 ? 50 : 0;
  const total = Math.max(50, subtotal - discount + giftFee);

  const orderUpdates = {
    purchaseType,
    concentration,
    bottleSize,
    giftWrap,
    notes,
    items: sanitizedItems,
    subtotal,
    discount,
    giftFee,
    total,
    updatedAt: serverTimestamp()
  };
  if (newAddress) {
    orderUpdates.customerAddress = newAddress;
  }

  const trackingUpdates = {
    purchaseType,
    concentration,
    bottleSize,
    items: sanitizedItems,
    total,
    updatedAt: serverTimestamp()
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'orders', cleanId, 'editProof', normPhone), {
    updatedAt: serverTimestamp()
  });
  batch.update(doc(db, 'orders', cleanId), orderUpdates);
  batch.update(doc(db, 'orderTrackings', cleanId), trackingUpdates);

  try {
    await batch.commit();
    return {
      purchaseType,
      concentration,
      bottleSize,
      giftWrap,
      notes,
      customerAddress: newAddress || undefined,
      items: sanitizedItems,
      subtotal,
      discount,
      giftFee,
      total,
      updatedAt: new Date().toISOString()
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${cleanId}`, auth);
  }
}

if (typeof window !== 'undefined') {
  window.LuxuryFirebase = {
    initFirebase,
    createCloudOrder,
    lookupCloudOrder,
    subscribeFactoryAuth,
    signInFactoryAdmin,
    signOutFactoryAdmin,
    listFactoryOrders,
    subscribeFactoryOrders,
    updateFactoryOrder,
    deleteFactoryOrder,
    updateCustomerCloudOrder
  };
  initFirebase().catch((err) => {
    console.error('Firebase init error:', err);
  });
}
