(function () {
  const CART_KEY = 'luxury_scent_cart_v1';
  let fbModulePromise = null;
  function getFirebaseModule() {
    if (!fbModulePromise) {
      fbModulePromise = import('./firebase-orders.js');
    }
    return fbModulePromise;
  }

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImageUrl(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    if (s.startsWith('photo/') && !s.includes('..')) return escapeHtml(s);
    if (/^https?:\/\//i.test(s)) return escapeHtml(s);
    return '';
  }

  function getPageLabel() {
    const file = decodeURIComponent(window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index.html' || file === 'home.html') return 'الصفحة الرئيسية';
    if (file === 'men.html') return 'عطور الرجال';
    if (file === 'women.html') return 'عطور النساء';
    if (file === 'kids.html') return 'عطور الأطفال';
    if (file === 'older people.html') return 'عطور كبار السن';
    if (file === 'shopping.html') return 'الكتالوج الشامل';
    return 'المتجر';
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch { /* ignore */ }
  }

  function formatMoney(n) {
    return Number(n || 0).toLocaleString('en-US') + ' ج.م';
  }

  function getCartCount(cart) {
    return cart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
  }

  function getCartSubtotal(cart) {
    return cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
  }

  function addToCart(product) {
    const cart = loadCart();
    const existing = cart.find((item) => item.name === product.name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        name: product.name,
        price: Number(product.price) || 550,
        image: product.image || '',
        category: product.category || getPageLabel(),
        qty: 1
      });
    }
    saveCart(cart);
    syncCartBadges();
    renderDrawerBody();
    showCartToast(product.name);
  }

  function updateQty(index, delta) {
    const cart = loadCart();
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart(cart);
    syncCartBadges();
    renderDrawerBody();
  }

  function removeItem(index) {
    const cart = loadCart();
    cart.splice(index, 1);
    saveCart(cart);
    syncCartBadges();
    renderDrawerBody();
  }

  function syncCartBadges() {
    const cart = loadCart();
    const count = getCartCount(cart);
    const subtotal = getCartSubtotal(cart);

    // Update header cart badges across all pages
    document.querySelectorAll('header [data-open-cart]').forEach((headerCart) => {
      const badge = headerCart.querySelector('[data-cart-badge], span.rounded-full');
      if (badge) {
        badge.textContent = String(count);
        badge.classList.remove('animate-pulse');
      }
    });

    // Update floating cart bar
    const floatCount = document.getElementById('ls-floating-count');
    const floatTotal = document.getElementById('ls-floating-total');
    if (floatCount) floatCount.textContent = String(count);
    if (floatTotal) floatTotal.textContent = formatMoney(subtotal);

    const drawerBadge = document.getElementById('ls-drawer-count');
    if (drawerBadge) drawerBadge.textContent = `${count} منتج`;
  }

  function showCartToast(productName) {
    const toast = document.getElementById('ls-cart-toast');
    const text = document.getElementById('ls-cart-toast-text');
    if (!toast || !text) return;
    text.textContent = `تمت إضافة «${productName}» إلى السلة`;
    toast.classList.remove('hidden');
    clearTimeout(window.__lsToastTimer);
    window.__lsToastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3800);
  }

  function openDrawer() {
    const overlay = document.getElementById('ls-cart-overlay');
    if (!overlay) return;
    renderDrawerBody();
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const overlay = document.getElementById('ls-cart-overlay');
    if (!overlay) return;
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function calculateTotals() {
    const cart = loadCart();
    const subtotal = getCartSubtotal(cart);
    const purchaseTypeEl = document.getElementById('ls-purchase-type');
    const purchaseType = purchaseTypeEl ? purchaseTypeEl.value : 'شراء';
    const giftEl = document.getElementById('ls-gift-wrap');
    const giftChecked = (giftEl && giftEl.checked) || purchaseType === 'طلب هدية وتغليف فاخر';

    const discount = 0;

    const giftFee = giftChecked && subtotal > 0 && subtotal < 1000 ? 50 : 0;
    const total = Math.max(0, subtotal - discount + giftFee);
    return { cart, subtotal, discount, giftChecked, giftFee, total, purchaseType };
  }

  function renderDrawerBody() {
    const listEl = document.getElementById('ls-drawer-items');
    const emptyEl = document.getElementById('ls-drawer-empty');
    const formWrap = document.getElementById('ls-checkout-section');
    if (!listEl || !emptyEl || !formWrap) return;

    const { cart, subtotal, discount, giftChecked, giftFee, total } = calculateTotals();

    if (cart.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      formWrap.classList.add('opacity-60');
    } else {
      emptyEl.classList.add('hidden');
      formWrap.classList.remove('opacity-60');
      listEl.innerHTML = cart.map((item, idx) => {
        const img = safeImageUrl(item.image);
        return `
        <div class="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
          ${img
            ? `<img src="${img}" alt="${escapeHtml(item.name)}" class="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0">`
            : `<div class="w-14 h-14 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 text-lg shrink-0">🧴</div>`}
          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold text-slate-900 truncate">${escapeHtml(item.name)}</p>
            <p class="text-xs text-slate-500">${escapeHtml(item.category)} · <span class="font-mono">${formatMoney(item.price)}</span></p>
            <div class="flex items-center gap-2 mt-2">
              <button type="button" data-ls-qty="${idx}" data-delta="-1" class="w-7 h-7 rounded-md bg-white border border-slate-300 text-slate-800 font-bold hover:bg-slate-100">-</button>
              <span class="w-6 text-center text-xs font-bold font-mono">${Number(item.qty) || 1}</span>
              <button type="button" data-ls-qty="${idx}" data-delta="1" class="w-7 h-7 rounded-md bg-white border border-slate-300 text-slate-800 font-bold hover:bg-slate-100">+</button>
              <button type="button" data-ls-remove="${idx}" class="mr-auto text-xs font-bold text-rose-700 hover:underline">حذف</button>
            </div>
          </div>
          <div class="text-left font-mono text-sm font-bold text-slate-900 shrink-0">
            ${formatMoney((Number(item.price) || 0) * (Number(item.qty) || 1))}
          </div>
        </div>
      `;
      }).join('');
    }

    const subEl = document.getElementById('ls-sum-subtotal');
    const discRow = document.getElementById('ls-sum-discount-row');
    const discEl = document.getElementById('ls-sum-discount');
    const giftEl = document.getElementById('ls-sum-gift');
    const totEl = document.getElementById('ls-sum-total');

    if (subEl) subEl.textContent = formatMoney(subtotal);
    if (discRow && discEl) {
      if (discount > 0) {
        discRow.classList.remove('hidden');
        discEl.textContent = `-${formatMoney(discount)}`;
      } else {
        discRow.classList.add('hidden');
      }
    }
    if (giftEl) {
      giftEl.textContent = giftChecked
        ? (subtotal >= 1000 ? 'مجاني' : (subtotal === 0 ? '0 ج.م' : formatMoney(giftFee)))
        : 'بدون تغليف';
    }
    if (totEl) totEl.textContent = formatMoney(total);
  }

  function injectCartUI() {
    if (document.getElementById('ls-cart-overlay')) return;

    const wrapper = document.createElement('div');
    wrapper.dir = 'rtl';
    wrapper.innerHTML = `
      <!-- Persistent Floating Cart Button Visible Across All Pages -->
      <div class="fixed bottom-5 left-5 z-40 flex items-center gap-2">
        <a href="track.html" class="hidden sm:inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold px-4 py-3 rounded-full shadow-lg border border-slate-300 transition-colors">
          <span>متابعة الطلب</span>
        </a>
        <button id="ls-floating-cart-btn" type="button" class="inline-flex items-center gap-2.5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-bold px-5 py-3 rounded-full shadow-xl border border-sky-500 transition-transform active:scale-95">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
          <span>السلة (<span id="ls-floating-count">0</span>)</span>
          <span class="opacity-60">|</span>
          <span id="ls-floating-total" class="font-mono text-xs">0 ج.م</span>
        </button>
      </div>

      <!-- Add-to-Cart Toast -->
      <div id="ls-cart-toast" role="status" class="hidden fixed top-24 left-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 text-sm">
        <span id="ls-cart-toast-text" class="font-bold">تمت الإضافة للسلة</span>
        <button id="ls-toast-open-cart" type="button" class="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg">عرض السلة</button>
      </div>

      <!-- Slide-Over Cart & Multi-Type Purchase Drawer -->
      <div id="ls-cart-overlay" class="hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-end">
        <div role="dialog" aria-modal="true" aria-label="سلة المشتريات وإتمام الطلب" class="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl border-r border-slate-200 overflow-hidden">
          <!-- Drawer Header -->
          <div class="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
            <div>
              <h2 class="text-lg font-bold">سلة المشتريات وإتمام الطلب</h2>
              <p id="ls-drawer-count" class="text-xs text-slate-300 mt-0.5">0 منتج</p>
            </div>
            <button id="ls-close-drawer" type="button" aria-label="إغلاق السلة" class="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white font-bold">✕</button>
          </div>

          <!-- Drawer Scroll Content -->
          <div class="flex-1 overflow-y-auto p-5 space-y-5">
            <!-- Items -->
            <div id="ls-drawer-items" class="space-y-3"></div>
            <div id="ls-drawer-empty" class="py-8 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50">
              <p class="text-sm font-bold text-slate-700">سلة المشتريات فارغة حالياً</p>
              <p class="text-xs text-slate-500 mt-1">أضف أي عطر من الصفحة وسوف يظهر هنا لإتمام الشراء وإرساله للمصنع.</p>
            </div>

            <!-- Checkout Form (All Purchase Types) -->
            <form id="ls-checkout-section" class="space-y-4 border-t border-slate-200 pt-4" novalidate>
              <h3 class="text-sm font-bold text-slate-900">تفاصيل الشراء والتجهيز بالمصنع</h3>

              <div>
                <label for="ls-customer-name" class="block text-xs font-bold text-slate-700 mb-1">اسم العميل *</label>
                <input id="ls-customer-name" type="text" required minlength="3" maxlength="120" autocomplete="name" placeholder="الاسم بالكامل (حروف فقط)" class="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600">
                <p id="ls-name-err" class="hidden text-[11px] font-bold text-rose-700 mt-1"></p>
              </div>
              <div>
                <label for="ls-customer-phone" class="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>رقم الهاتف (مصري أو دولي) *</span>
                  <span id="ls-phone-count" class="font-mono text-[11px] text-slate-500">0/11</span>
                </label>
                <input id="ls-customer-phone" type="tel" required inputmode="numeric" maxlength="15" autocomplete="tel" placeholder="01012345678" dir="ltr" class="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-sky-600">
                <p id="ls-phone-err" class="hidden text-[11px] font-bold text-rose-700 mt-1"></p>
              </div>

              <div>
                <input id="ls-customer-address" type="text" maxlength="200" autocomplete="street-address" class="hidden">
                <p id="ls-address-err" class="hidden text-[11px] font-bold text-rose-700 mt-1"></p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="ls-purchase-type" class="block text-xs font-bold text-slate-700 mb-1">نوع عملية الشراء</label>
                  <select id="ls-purchase-type" class="w-full h-10 px-3 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600">
                    <option value="شراء">شراء</option>
                    <option value="طلب هدية وتغليف فاخر">طلب هدية وتغليف فاخر</option>
                  </select>
                </div>
                <div>
                  <label for="ls-payment-method" class="block text-xs font-bold text-slate-700 mb-1">طريقة الدفع</label>
                  <select id="ls-payment-method" class="w-full h-10 px-3 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600">
                    <option value="الدفع عند الاستلام">الدفع عند الاستلام</option>
                    <option value="بطاقة بنكية">بطاقة بنكية (فيزا / ماستركارد)</option>
                    <option value="تحويل إنستاباي">تحويل إنستاباي (InstaPay)</option>
                    <option value="فودافون كاش">فودافون كاش</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="ls-bottle-size" class="block text-xs font-bold text-slate-700 mb-1">حجم العبوة للتعبئة</label>
                <select id="ls-bottle-size" class="w-full h-10 px-3 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600">
                  <option value="30 مل">30 مل</option>
                  <option value="50 مل">50 مل</option>
                  <option value="100 مل" selected>100 مل</option>
                </select>
              </div>

              <div>
                <label for="ls-order-notes" class="block text-xs font-bold text-slate-700 mb-1">ملاحظات للمصنع (اختياري)</label>
                <textarea id="ls-order-notes" rows="2" maxlength="500" placeholder="مثال: كتابة اسم العميل على الزجاجة أو تعديل نسبة المسك..." class="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"></textarea>
                <p id="ls-notes-err" class="hidden text-[11px] font-bold text-rose-700 mt-1"></p>
              </div>

              <label class="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input id="ls-gift-wrap" type="checkbox" class="w-4 h-4 rounded border-slate-300 text-sky-700">
                <span>إضافة تغليف هدايا فاخر (50 ج.م · مجاني للطلبات فوق 1,000 ج.م)</span>
              </label>

              <!-- Totals Box -->
              <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs">
                <div class="flex justify-between text-slate-600">
                  <span>المجموع الفرعي</span>
                  <span id="ls-sum-subtotal" class="font-mono font-bold">0 ج.م</span>
                </div>
                <div id="ls-sum-discount-row" class="hidden flex justify-between text-emerald-700 font-bold">
                  <span>خصم الجملة (10%)</span>
                  <span id="ls-sum-discount" class="font-mono">-0 ج.م</span>
                </div>
                <div class="flex justify-between text-slate-600">
                  <span>التغليف</span>
                  <span id="ls-sum-gift" class="font-mono">بدون تغليف</span>
                </div>
                <div class="flex justify-between items-center border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                  <span>الإجمالي النهائي</span>
                  <span id="ls-sum-total" class="font-mono text-base text-sky-800">0 ج.م</span>
                </div>
              </div>

              <div id="ls-checkout-error" role="alert" class="hidden text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"></div>

              <button id="ls-submit-order-btn" type="submit" class="w-full py-3.5 px-5 bg-sky-700 hover:bg-sky-800 text-white text-sm font-bold rounded-xl shadow-md transition-colors">
                إتمام الشراء وإرسال الطلب للمصنع
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    // Wire drawer events
    document.getElementById('ls-floating-cart-btn').addEventListener('click', openDrawer);
    document.getElementById('ls-toast-open-cart').addEventListener('click', openDrawer);
    document.getElementById('ls-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('ls-cart-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'ls-cart-overlay') closeDrawer();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    document.getElementById('ls-drawer-items').addEventListener('click', (e) => {
      const qtyBtn = e.target.closest('[data-ls-qty]');
      if (qtyBtn) {
        updateQty(Number(qtyBtn.dataset.lsQty), Number(qtyBtn.dataset.delta));
        return;
      }
      const remBtn = e.target.closest('[data-ls-remove]');
      if (remBtn) {
        removeItem(Number(remBtn.dataset.lsRemove));
      }
    });

    document.getElementById('ls-purchase-type').addEventListener('change', renderDrawerBody);
    document.getElementById('ls-gift-wrap').addEventListener('change', renderDrawerBody);

    const nameInput = document.getElementById('ls-customer-name');
    const phoneInput = document.getElementById('ls-customer-phone');
    const addrInput = document.getElementById('ls-customer-address');
    const notesInput = document.getElementById('ls-order-notes');
    const phoneCountEl = document.getElementById('ls-phone-count');

    function toAsciiDigitsLocal(val) {
      return String(val || '')
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
    }

    function setFieldState(inputEl, errElId, message) {
      const errEl = document.getElementById(errElId);
      if (message) {
        inputEl.classList.remove('border-slate-300', 'border-emerald-500');
        inputEl.classList.add('border-rose-500');
        if (errEl) {
          errEl.textContent = message;
          errEl.classList.remove('hidden');
        }
        return false;
      }
      inputEl.classList.remove('border-rose-500');
      inputEl.classList.add(inputEl.value.trim() ? 'border-emerald-500' : 'border-slate-300');
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
      return true;
    }

    function validateName(showIfEmpty) {
      const cleaned = nameInput.value.replace(/\s+/g, ' ').trim();
      if (!cleaned) {
        return showIfEmpty ? setFieldState(nameInput, 'ls-name-err', 'يرجى كتابة اسم العميل (حروف فقط).') : setFieldState(nameInput, 'ls-name-err', '');
      }
      if (!/^[\p{L}\s.'-]+$/u.test(cleaned)) {
        return setFieldState(nameInput, 'ls-name-err', 'الاسم يجب أن يحتوي على حروف فقط بدون أرقام أو رموز.');
      }
      if ((cleaned.match(/\p{L}/gu) || []).length < 3) {
        return setFieldState(nameInput, 'ls-name-err', 'اكتب الاسم بشكل صحيح (3 أحرف على الأقل).');
      }
      return setFieldState(nameInput, 'ls-name-err', '');
    }

    let lsPhonePicker = null;
    function showPhoneErr(message) {
      const errEl = document.getElementById('ls-phone-err');
      if (message) {
        if (errEl) {
          errEl.textContent = message;
          errEl.classList.remove('hidden');
        }
        return false;
      }
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
      return true;
    }

    function ensurePhonePickerAttached() {
      if (lsPhonePicker) return lsPhonePicker;
      if (typeof window.attachCountryPhonePicker === 'function') {
        lsPhonePicker = window.attachCountryPhonePicker({
          input: phoneInput,
          counterEl: phoneCountEl,
          defaultIso: 'EG',
          onChange: (res) => {
            if (res.empty) showPhoneErr('');
            else showPhoneErr(res.valid ? '' : res.message);
          }
        });
      }
      return lsPhonePicker;
    }

    ensurePhonePickerAttached();
    if (!lsPhonePicker) {
      const s = document.createElement('script');
      s.src = 'countries-data.js?v=3';
      s.onload = ensurePhonePickerAttached;
      document.head.appendChild(s);
    }

    function validatePhone(showIfEmpty) {
      const picker = ensurePhonePickerAttached();
      if (picker) {
        const res = picker.validate(showIfEmpty);
        if (res.empty) {
          return showIfEmpty ? showPhoneErr(res.message) : showPhoneErr('');
        }
        return res.valid ? showPhoneErr('') : showPhoneErr(res.message);
      }
      const digits = toAsciiDigitsLocal(phoneInput.value).replace(/\D/g, '').slice(0, 15);
      if (phoneInput.value !== digits) phoneInput.value = digits;
      if (!digits) {
        return showIfEmpty ? setFieldState(phoneInput, 'ls-phone-err', 'يرجى إدخال رقم الهاتف.') : setFieldState(phoneInput, 'ls-phone-err', '');
      }
      const ok = /^01[0125]\d{8}$/.test(digits) || (!digits.startsWith('01') && /^[1-9]\d{6,14}$/.test(digits));
      return ok ? setFieldState(phoneInput, 'ls-phone-err', '') : setFieldState(phoneInput, 'ls-phone-err', 'أدخل رقم هاتف مصري صحيح (11 رقم) أو رقم دولي صحيح.');
    }

    let lsAddressPicker = null;
    function showAddrErr(message) {
      const errEl = document.getElementById('ls-address-err');
      if (message) {
        if (errEl) {
          errEl.textContent = message;
          errEl.classList.remove('hidden');
        }
        return false;
      }
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
      return true;
    }

    function ensureAddressPickerAttached() {
      if (lsAddressPicker) return lsAddressPicker;
      if (typeof window.attachAddressPicker === 'function') {
        lsAddressPicker = window.attachAddressPicker({
          input: addrInput,
          defaultIso: 'EG',
          required: true,
          startCollapsed: false,
          title: 'معلومات العنوان (Address Information)',
          onChange: () => {
            if (lsAddressPicker && lsAddressPicker.getValue()) {
              const res = lsAddressPicker.validate(false);
              if (res.valid) showAddrErr('');
            }
          }
        });
      }
      return lsAddressPicker;
    }

    ensureAddressPickerAttached();
    if (!lsAddressPicker) {
      const addrScript = document.createElement('script');
      addrScript.src = 'address-picker.js?v=2';
      addrScript.onload = ensureAddressPickerAttached;
      document.head.appendChild(addrScript);
    }

    function validateAddress(showIfEmpty) {
      const picker = ensureAddressPickerAttached();
      if (picker) {
        const res = picker.validate(showIfEmpty);
        if (!res.valid) return showAddrErr(res.message);
        return showAddrErr('');
      }
      const val = addrInput.value.replace(/\s+/g, ' ').trim();
      if (!val) {
        return showIfEmpty ? showAddrErr('يرجى استكمال معلومات العنوان.') : showAddrErr('');
      }
      if (val.length < 5 || (val.match(/\p{L}/gu) || []).length < 3) {
        return showAddrErr('اكتب العنوان بشكل صحيح وواضح (المحافظة والمنطقة، 5 أحرف على الأقل).');
      }
      return showAddrErr('');
    }

    function validateNotes() {
      if (notesInput.value.length > 500) {
        return setFieldState(notesInput, 'ls-notes-err', 'الملاحظات يجب ألا تتجاوز 500 حرف.');
      }
      return setFieldState(notesInput, 'ls-notes-err', '');
    }

    nameInput.addEventListener('input', () => {
      const sanitized = nameInput.value.replace(/[^\p{L}\s.'-]/gu, '');
      if (nameInput.value !== sanitized) nameInput.value = sanitized;
      validateName(false);
    });
    nameInput.addEventListener('blur', () => validateName(false));

    if (!lsPhonePicker) {
      phoneInput.addEventListener('input', () => {
        if (!lsPhonePicker) validatePhone(false);
      });
      phoneInput.addEventListener('blur', () => {
        if (!lsPhonePicker) validatePhone(false);
      });
    }

    addrInput.addEventListener('input', () => validateAddress(false));
    addrInput.addEventListener('blur', () => validateAddress(false));

    notesInput.addEventListener('input', validateNotes);

    document.getElementById('ls-checkout-section').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('ls-checkout-error');
      errBox.classList.add('hidden');

      const { cart, subtotal, discount, giftChecked, giftFee, total, purchaseType } = calculateTotals();
      if (cart.length === 0) {
        errBox.textContent = 'السلة فارغة! أضف عطراً واحداً على الأقل لإتمام الطلب.';
        errBox.classList.remove('hidden');
        return;
      }

      const nameOk = validateName(true);
      const phoneOk = validatePhone(true);
      const addrOk = validateAddress(true);
      const notesOk = validateNotes();

      const phoneRes = lsPhonePicker ? lsPhonePicker.validate(true) : null;
      const addrRes = lsAddressPicker ? lsAddressPicker.validate(true) : null;
      const customerName = nameInput.value.replace(/\s+/g, ' ').trim();
      const customerPhone = phoneRes ? phoneRes.fullPhone : toAsciiDigitsLocal(phoneInput.value).replace(/\D/g, '').slice(0, 15);
      const customerAddress = (addrRes && addrRes.valid ? addrRes.address : addrInput.value).replace(/\s+/g, ' ').trim().slice(0, 200);
      const paymentMethod = document.getElementById('ls-payment-method').value;
      const bottleSize = document.getElementById('ls-bottle-size').value;
      const notes = notesInput.value.trim();

      if (!nameOk || !phoneOk || !addrOk || !notesOk) {
        errBox.textContent = 'يرجى مراجعة البيانات المحددة باللون الأحمر واستكمالها بشكل صحيح قبل إرسال الطلب.';
        errBox.classList.remove('hidden');
        if (!nameOk) nameInput.focus();
        else if (!phoneOk) phoneInput.focus();
        else if (!addrOk) {
          if (addrRes && addrRes.focusEl) addrRes.focusEl.focus();
          else if (lsAddressPicker) lsAddressPicker.focus();
          else addrInput.focus();
        }
        else notesInput.focus();
        return;
      }

      const ALLOWED_TYPES = ['شراء', 'طلب هدية وتغليف فاخر'];
      const ALLOWED_PAYMENTS = ['الدفع عند الاستلام', 'بطاقة بنكية', 'تحويل إنستاباي', 'فودافون كاش'];
      const ALLOWED_SIZES = ['30 مل', '50 مل', '100 مل'];
      if (!ALLOWED_TYPES.includes(purchaseType) || !ALLOWED_PAYMENTS.includes(paymentMethod) || !ALLOWED_SIZES.includes(bottleSize)) {
        errBox.textContent = 'يرجى اختيار نوع شراء وطريقة دفع وحجم عبوة صحيحة من القائمة.';
        errBox.classList.remove('hidden');
        return;
      }

      const submitBtn = document.getElementById('ls-submit-order-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري إرسال الطلب للمصنع...';

      const payload = {
        sourcePage: getPageLabel(),
        customerName,
        customerPhone,
        customerAddress,
        purchaseType,
        paymentMethod,
        bottleSize,
        giftWrap: giftChecked,
        notes,
        items: cart,
        subtotal,
        discount,
        giftFee,
        total
      };

      let createdOrder = null;
      let serverError = 'تعذر حفظ الطلب في قاعدة البيانات السحابية. يرجى المحاولة مرة أخرى.';
      try {
        const fb = await getFirebaseModule();
        createdOrder = await fb.createCloudOrder(payload);
      } catch (err) {
        if (err && err.message && !err.message.startsWith('{')) {
          serverError = err.message;
        }
      }

      if (!createdOrder) {
        errBox.textContent = serverError;
        errBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.textContent = 'تأكيد وإرسال الطلب للمصنع';
        return;
      }

      saveCart([]);
      syncCartBadges();
      window.location.href = `track.html?order=${encodeURIComponent(createdOrder.id)}&new=1`;
    });
  }

  function wireHeaderCartAndNav() {
    window.openLuxuryCart = openDrawer;
    document.querySelectorAll('header [data-open-cart]').forEach((headerCart) => {
      headerCart.addEventListener('click', (e) => {
        e.preventDefault();
        openDrawer();
      });
    });
  }

  function parsePriceFromCard(card) {
    const text = card.textContent || '';
    const match = text.match(/(\d+)\s*ج\.م/) || text.match(/ج\.م\s*(\d+)/);
    if (match) return parseInt(match[1], 10);
    return 550;
  }

  function wireProductCards() {
    // Find product cards across index, home, men, women, kids, older people, shopping
    const cardSelectors = [
      '#best-sellers .grid > div',
      'main .grid > div',
      '#older .grid > div',
      '#men .grid > div',
      '#women .grid > div',
      '#kids .grid > div'
    ];
    const seen = new Set();

    cardSelectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((card) => {
        if (seen.has(card)) return;
        seen.add(card);

        const titleEl = card.querySelector('h3');
        if (!titleEl) return;
        const name = titleEl.textContent.trim();
        const imgEl = card.querySelector('img');
        const image = imgEl ? imgEl.getAttribute('src') : '';
        const price = parsePriceFromCard(card);

        let sectionCategory = getPageLabel();
        if (card.closest('#older')) sectionCategory = 'عطور كبار السن';
        else if (card.closest('#men')) sectionCategory = 'عطور الرجال';
        else if (card.closest('#women')) sectionCategory = 'عطور النساء';
        else if (card.closest('#kids')) sectionCategory = 'عطور الأطفال';

        let actionBtn = card.querySelector('a[href="shopping.html"], button');
        if (!actionBtn) {
          // For cards without buttons (e.g., Kids section on shopping.html or خلاصة الصندل)
          actionBtn = document.createElement('button');
          actionBtn.type = 'button';
          actionBtn.className = 'mt-4 w-full bg-sky-600 hover:bg-sky-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors';
          actionBtn.textContent = 'أضف للسلة';
          card.appendChild(actionBtn);
        } else if (actionBtn.tagName === 'A') {
          actionBtn.textContent = 'أضف للسلة';
        }

        actionBtn.addEventListener('click', (e) => {
          e.preventDefault();
          addToCart({ name, price, image, category: sectionCategory });
          const originalHTML = actionBtn.innerHTML;
          actionBtn.textContent = 'تمت الإضافة ✓';
          setTimeout(() => {
            actionBtn.innerHTML = originalHTML;
          }, 1200);
        });
      });
    });
  }

  function wireHomeTracking() {
    const form = document.getElementById('home-track-form');
    if (!form) return;

    const STAGES = [
      { key: 'جديد في الانتظار', label: 'استلام الطلب' },
      { key: 'قيد التركيب والتصنيع', label: 'التركيب والتصنيع' },
      { key: 'جاري التعبئة والتغليف', label: 'التعبئة والتغليف' },
      { key: 'جاهز للتسليم', label: 'جاهز للتسليم' },
      { key: 'تم التسليم', label: 'تم التسليم' }
    ];

    function renderOrderCard(order) {
      const emptyEl = document.getElementById('home-track-empty');
      const resEl = document.getElementById('home-track-result');
      emptyEl.classList.add('hidden');
      resEl.classList.remove('hidden');

      document.getElementById('ht-id').textContent = order.id;
      document.getElementById('ht-customer').textContent = `${order.customerName} · ${order.purchaseType || ''}`;
      document.getElementById('ht-status').textContent = order.status;
      document.getElementById('ht-full-link').href = `track.html?order=${encodeURIComponent(order.id)}`;
      const editLink = document.getElementById('ht-edit-link');
      if (editLink) {
        const editable = order.status === 'جديد في الانتظار' || order.status === 'قيد التركيب والتصنيع';
        editLink.href = `track.html?order=${encodeURIComponent(order.id)}&edit=1`;
        editLink.classList.toggle('hidden', !editable);
      }

      const currentIdx = Math.max(0, STAGES.findIndex((s) => s.key === order.status));
      document.getElementById('ht-stages').innerHTML = STAGES.map((st, idx) => {
        const done = idx < currentIdx || (idx === currentIdx && order.status === 'تم التسليم');
        const active = idx === currentIdx && order.status !== 'تم التسليم';
        let cls = 'bg-white border-slate-200 text-slate-500';
        let stateTxt = 'قادم';
        if (done) {
          cls = 'bg-emerald-50 border-emerald-200 text-emerald-900';
          stateTxt = 'مكتمل ✓';
        } else if (active) {
          cls = 'bg-sky-600 border-sky-600 text-white';
          stateTxt = 'الحالي';
        }
        return `
          <div class="border rounded-xl p-3 ${cls}">
            <div class="flex items-center justify-between text-[11px] font-bold">
              <span class="font-mono">0${idx + 1}</span>
              <span>${stateTxt}</span>
            </div>
            <p class="text-xs font-bold mt-1">${st.label}</p>
          </div>
        `;
      }).join('');

      const noteBox = document.getElementById('ht-factory-note-box');
      if (order.factoryNotes) {
        noteBox.classList.remove('hidden');
        document.getElementById('ht-factory-note').textContent = order.factoryNotes;
      } else {
        noteBox.classList.add('hidden');
      }

      const itemsSummary = (order.items || []).map((i) => `${i.name} (×${Number(i.qty) || 1})`).join('، ');
      document.getElementById('ht-items-summary').textContent = itemsSummary;
      document.getElementById('ht-total').textContent = `الإجمالي: ${formatMoney(order.total)}`;
    }

    function toAsciiDigits(str) {
      return String(str || '')
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
    }

    async function lookupOrder(query) {
      const q = toAsciiDigits(query).trim();
      const emptyEl = document.getElementById('home-track-empty');
      const resEl = document.getElementById('home-track-result');
      if (!q) {
        resEl.classList.add('hidden');
        emptyEl.textContent = 'أدخل رقم الطلب أو رقم الهاتف للمتابعة.';
        emptyEl.classList.remove('hidden');
        return;
      }

      let matches = [];
      let failed = false;
      try {
        const fb = await getFirebaseModule();
        matches = await fb.lookupCloudOrder(q);
      } catch {
        failed = true;
      }

      if (failed) {
        resEl.classList.add('hidden');
        emptyEl.textContent = 'تعذر الاتصال بقاعدة بيانات الطلبات السحابية، يرجى المحاولة مرة أخرى.';
        emptyEl.classList.remove('hidden');
        return;
      }

      if (matches.length === 0) {
        resEl.classList.add('hidden');
        emptyEl.textContent = 'لم يتم العثور على طلب مطابق. تأكد من رقم الطلب أو رقم الهاتف.';
        emptyEl.classList.remove('hidden');
        return;
      }
      renderOrderCard(matches[0]);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      lookupOrder(document.getElementById('home-track-input').value);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    try {
      localStorage.removeItem('luxury_scent_my_orders_v1');
      localStorage.removeItem('luxury_scent_last_order_id');
    } catch { /* ignore */ }
    getFirebaseModule().catch(() => {});
    injectCartUI();
    wireHeaderCartAndNav();
    wireProductCards();
    wireHomeTracking();
    syncCartBadges();
  });
})();
