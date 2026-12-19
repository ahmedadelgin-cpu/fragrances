import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const BUNDLED_DATA_DIR = path.join(__dirname, 'data');
const DATA_DIR = IS_SERVERLESS ? path.join('/tmp', 'luxury-scent-data') : BUNDLED_DATA_DIR;
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const FACTORY_AUTH_FILE = path.join(DATA_DIR, 'factory-auth.json');
const BUNDLED_ORDERS_FILE = path.join(BUNDLED_DATA_DIR, 'orders.json');
const BUNDLED_FACTORY_AUTH_FILE = path.join(BUNDLED_DATA_DIR, 'factory-auth.json');

// In-memory fallback signing key if SESSION_SECRET is not provided in env
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

app.use(express.json({ limit: '256kb' }));
app.use((req, res, next) => {
  // Block direct static access to server data, security rules, and internal specs
  const blocked = ['/firestore.rules', '/security_spec.md', '/firebase-blueprint.json', '/eslint.config.mjs'];
  if (req.path === '/data' || req.path.startsWith('/data/') || blocked.includes(req.path)) {
    return res.status(404).end();
  }
  next();
});
app.use(express.static(__dirname));

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readOrders() {
  ensureDataDir();
  const targetFile = fs.existsSync(ORDERS_FILE)
    ? ORDERS_FILE
    : (IS_SERVERLESS && fs.existsSync(BUNDLED_ORDERS_FILE) ? BUNDLED_ORDERS_FILE : null);
  if (!targetFile) {
    return [];
  }
  try {
    const raw = fs.readFileSync(targetFile, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeOrders(orders) {
  ensureDataDir();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf8');
}

function getEnvFactoryPassword() {
  const val = process.env.FACTORY_PASSWORD;
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : '';
}

function readClaimedAuth() {
  ensureDataDir();
  const targetFile = fs.existsSync(FACTORY_AUTH_FILE)
    ? FACTORY_AUTH_FILE
    : (IS_SERVERLESS && fs.existsSync(BUNDLED_FACTORY_AUTH_FILE) ? BUNDLED_FACTORY_AUTH_FILE : null);
  if (!targetFile) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(targetFile, 'utf8'));
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function timingSafeCompareStr(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyFactoryPassword(candidate) {
  if (typeof candidate !== 'string' || !candidate) return false;
  const envPass = getEnvFactoryPassword();
  if (envPass) {
    return timingSafeCompareStr(candidate, envPass);
  }
  const claimed = readClaimedAuth();
  if (!claimed) return false;
  const { hash } = hashPassword(candidate, claimed.salt);
  return timingSafeCompareStr(hash, claimed.hash);
}

function getAuthMode() {
  if (getEnvFactoryPassword()) return 'env';
  if (readClaimedAuth()) return 'claimed';
  return 'unconfigured';
}

function signFactoryToken() {
  const payload = Buffer.from(JSON.stringify({
    role: 'factory',
    exp: Date.now() + 12 * 60 * 60 * 1000
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyFactoryToken(authHeader) {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!timingSafeCompareStr(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded && decoded.role === 'factory' && Number(decoded.exp) > Date.now();
  } catch {
    return false;
  }
}

function requireFactoryAuth(req, res, next) {
  if (!verifyFactoryToken(req.headers.authorization)) {
    return res.status(401).json({ error: 'يرجى تسجيل الدخول بكلمة مرور المصنع أولاً.' });
  }
  next();
}

function sanitizeImageUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (s.startsWith('photo/') && !s.includes('..')) return s;
  if (/^https?:\/\//i.test(s)) return s;
  return '';
}

function toAsciiDigits(str) {
  return String(str || '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

function normalizePhone(phone) {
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

function normalizeOrderId(val) {
  return toAsciiDigits(val).trim().replace(/^#/, '').replace(/\s+/g, '').toLowerCase();
}

// Factory Auth Routes
app.get('/api/factory/status', (req, res) => {
  const mode = getAuthMode();
  res.json({
    configured: mode !== 'unconfigured',
    mode,
    authenticated: verifyFactoryToken(req.headers.authorization)
  });
});

app.post('/api/factory/setup', (req, res) => {
  if (getAuthMode() !== 'unconfigured') {
    return res.status(409).json({ error: 'تم إعداد كلمة مرور المصنع مسبقاً.' });
  }
  const password = String((req.body && req.body.password) || '');
  if (password.length < 4 || password.length > 128) {
    return res.status(400).json({ error: 'يجب أن تتكون كلمة المرور من 4 أحرف على الأقل.' });
  }
  ensureDataDir();
  const { salt, hash } = hashPassword(password);
  try {
    fs.writeFileSync(FACTORY_AUTH_FILE, JSON.stringify({ salt, hash, createdAt: new Date().toISOString() }, null, 2), { flag: 'wx', encoding: 'utf8' });
  } catch {
    return res.status(409).json({ error: 'تم إعداد كلمة مرور المصنع مسبقاً.' });
  }
  res.status(201).json({ token: signFactoryToken() });
});

app.post('/api/factory/login', (req, res) => {
  if (getAuthMode() === 'unconfigured') {
    return res.status(400).json({ error: 'لم يتم إعداد كلمة مرور المصنع بعد.' });
  }
  const password = String((req.body && req.body.password) || '');
  if (!verifyFactoryPassword(password)) {
    return res.status(401).json({ error: 'كلمة مرور المصنع غير صحيحة.' });
  }
  res.json({ token: signFactoryToken() });
});

// Protected Factory Orders Endpoints
app.get('/api/orders', requireFactoryAuth, (req, res) => {
  res.json({ orders: readOrders() });
});

app.patch('/api/orders/:id', requireFactoryAuth, (req, res) => {
  const { id } = req.params;
  const { status, factoryNotes } = req.body || {};
  const orders = readOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'الطلب غير موجود.' });
  }
  const allowedStatuses = [
    'جديد في الانتظار',
    'قيد التركيب والتصنيع',
    'جاري التعبئة والتغليف',
    'جاهز للتسليم',
    'تم التسليم'
  ];
  if (typeof status === 'string' && allowedStatuses.includes(status.trim())) {
    orders[idx].status = status.trim();
  }
  if (typeof factoryNotes === 'string') {
    orders[idx].factoryNotes = factoryNotes.trim().slice(0, 500);
  }
  orders[idx].updatedAt = new Date().toISOString();
  writeOrders(orders);
  res.json({ order: orders[idx] });
});

app.delete('/api/orders/:id', requireFactoryAuth, (req, res) => {
  const { id } = req.params;
  const orders = readOrders();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) {
    return res.status(404).json({ error: 'الطلب غير موجود.' });
  }
  writeOrders(filtered);
  res.json({ ok: true });
});

// Customer Tracking Lookup (exact Order ID or exact Phone match)
app.get('/api/orders/lookup', (req, res) => {
  const rawQ = toAsciiDigits(req.query.q || '').trim();
  if (!rawQ) {
    return res.json({ orders: [] });
  }
  const qNormId = normalizeOrderId(rawQ);
  const qPhone = normalizePhone(rawQ);
  const qDigitsOnly = qNormId.replace(/[^\d]/g, '');
  const orders = readOrders().filter((o) => {
    const orderNormId = normalizeOrderId(o.id);
    const orderDigitsOnly = orderNormId.replace(/[^\d]/g, '');
    const idMatch =
      orderNormId === qNormId ||
      (qDigitsOnly.length >= 3 && qNormId === qDigitsOnly && orderDigitsOnly === qDigitsOnly);

    const orderPhone = normalizePhone(o.customerPhone);
    const phoneMatch =
      qPhone.length >= 6 &&
      (orderPhone === qPhone ||
        (orderPhone.startsWith('0') && orderPhone.slice(1) === qPhone) ||
        (qPhone.startsWith('0') && qPhone.slice(1) === orderPhone));

    return idMatch || phoneMatch;
  });
  res.json({ orders });
});

// Customer Checkout Submission (creates order for Factory)
app.post('/api/orders', (req, res) => {
  const body = req.body || {};
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    return res.status(400).json({ error: 'السلة فارغة، يرجى إضافة منتج واحد على الأقل.' });
  }
  const customerName = String(body.customerName || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const rawCustomerPhone = toAsciiDigits(body.customerPhone || '').trim();
  const normalizedPhone = normalizePhone(rawCustomerPhone).slice(0, 20);
  const isValidEg = /^01[0125]\d{8}$/.test(normalizedPhone);
  const isValidIntl = !normalizedPhone.startsWith('01') && /^[1-9]\d{6,14}$/.test(normalizedPhone);
  const customerPhone = isValidEg ? normalizedPhone : (rawCustomerPhone.startsWith('+') ? `+${normalizedPhone}` : normalizedPhone);
  const customerAddress = String(body.customerAddress || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!customerName || !/^[\p{L}\s.'-]+$/u.test(customerName) || (customerName.match(/\p{L}/gu) || []).length < 3) {
    return res.status(400).json({ error: 'يرجى إدخال اسم عميل صحيح (حروف فقط، 3 أحرف على الأقل).' });
  }
  if (!isValidEg && !isValidIntl) {
    return res.status(400).json({ error: 'يرجى إدخال رقم هاتف مصري صحيح (11 رقم) أو رقم دولي صحيح بمفتاح الدولة.' });
  }
  if (customerAddress.length < 5 || (customerAddress.match(/\p{L}/gu) || []).length < 3) {
    return res.status(400).json({ error: 'يرجى كتابة العنوان / المحافظة بشكل صحيح (5 أحرف على الأقل).' });
  }

  const orders = readOrders();
  const maxOrderNum = orders.reduce((max, o) => {
    const m = /^ORD-(\d+)$/.exec(String(o.id || ''));
    return m ? Math.max(max, parseInt(m[1], 10)) : max;
  }, 1000);
  const nextNumber = maxOrderNum + 1;
  const sanitizedItems = items.slice(0, 50).map((item) => ({
    name: String(item.name || '').trim().slice(0, 120),
    category: String(item.category || 'عام').trim().slice(0, 60),
    price: Math.max(0, Number(item.price) || 0),
    qty: Math.max(1, Math.min(500, Math.floor(Number(item.qty) || 1))),
    image: sanitizeImageUrl(item.image)
  }));

  const computedSubtotal = sanitizedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const purchaseType = String(body.purchaseType || 'شراء').slice(0, 80);
  const giftWrap = Boolean(body.giftWrap) || purchaseType === 'طلب هدية وتغليف فاخر';
  const computedDiscount = purchaseType === 'طلب جملة / كميات' ? Math.round(computedSubtotal * 0.10) : 0;
  const computedGiftFee = giftWrap && computedSubtotal > 0 && computedSubtotal < 1000 ? 50 : 0;
  const computedTotal = Math.max(0, computedSubtotal - computedDiscount + computedGiftFee);

  const order = {
    id: `ORD-${nextNumber}`,
    createdAt: new Date().toISOString(),
    sourcePage: String(body.sourcePage || 'الصفحة الرئيسية').slice(0, 80),
    customerName,
    customerPhone,
    customerAddress: String(body.customerAddress || 'غير محدد').trim().slice(0, 200),
    purchaseType,
    paymentMethod: String(body.paymentMethod || 'الدفع عند الاستلام').slice(0, 80),
    concentration: String(body.concentration || 'تركيز قياسي 20% (Eau de Parfum)').slice(0, 80),
    bottleSize: String(body.bottleSize || '100 مل').slice(0, 60),
    giftWrap,
    notes: String(body.notes || '').trim().slice(0, 500),
    factoryNotes: '',
    status: 'جديد في الانتظار',
    items: sanitizedItems,
    subtotal: computedSubtotal,
    discount: computedDiscount,
    giftFee: computedGiftFee,
    total: computedTotal
  };

  orders.unshift(order);
  writeOrders(orders);
  res.status(201).json({ order });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

if (!IS_SERVERLESS) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

export default app;
