import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

app.use(express.json());
app.use(express.static(__dirname));

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readOrders() {
  ensureDataDir();
  if (!fs.existsSync(ORDERS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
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

app.get('/api/orders', (req, res) => {
  res.json({ orders: readOrders() });
});

app.get('/api/orders/lookup', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    return res.json({ orders: [] });
  }
  const orders = readOrders().filter((o) =>
    String(o.id).toLowerCase() === q ||
    String(o.customerPhone).toLowerCase() === q ||
    String(o.customerPhone).replace(/\s+/g, '').includes(q)
  );
  res.json({ orders });
});

app.post('/api/orders', (req, res) => {
  const body = req.body || {};
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    return res.status(400).json({ error: 'السلة فارغة، يرجى إضافة منتج واحد على الأقل.' });
  }
  if (!body.customerName || !body.customerPhone) {
    return res.status(400).json({ error: 'يرجى إدخال اسم العميل ورقم الهاتف.' });
  }

  const orders = readOrders();
  const nextNumber = orders.length + 1001;
  const order = {
    id: `ORD-${nextNumber}`,
    createdAt: new Date().toISOString(),
    sourcePage: String(body.sourcePage || 'الصفحة الرئيسية'),
    customerName: String(body.customerName).trim(),
    customerPhone: String(body.customerPhone).trim(),
    customerAddress: String(body.customerAddress || 'غير محدد').trim(),
    purchaseType: String(body.purchaseType || 'شراء فوري (قطاعي)'),
    paymentMethod: String(body.paymentMethod || 'الدفع عند الاستلام'),
    concentration: String(body.concentration || 'تركيز قياسي 20% (Eau de Parfum)'),
    bottleSize: String(body.bottleSize || '100 مل'),
    giftWrap: Boolean(body.giftWrap),
    notes: String(body.notes || '').trim(),
    factoryNotes: '',
    status: 'جديد في الانتظار',
    items: items.map((item) => ({
      name: String(item.name || ''),
      category: String(item.category || 'عام'),
      price: Number(item.price) || 0,
      qty: Math.max(1, Number(item.qty) || 1),
      image: String(item.image || '')
    })),
    subtotal: Number(body.subtotal) || 0,
    discount: Number(body.discount) || 0,
    giftFee: Number(body.giftFee) || 0,
    total: Number(body.total) || 0
  };

  orders.unshift(order);
  writeOrders(orders);
  res.status(201).json({ order });
});

app.patch('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const { status, factoryNotes } = req.body || {};
  const orders = readOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'الطلب غير موجود.' });
  }
  if (typeof status === 'string' && status.trim()) {
    orders[idx].status = status.trim();
  }
  if (typeof factoryNotes === 'string') {
    orders[idx].factoryNotes = factoryNotes.trim();
  }
  orders[idx].updatedAt = new Date().toISOString();
  writeOrders(orders);
  res.json({ order: orders[idx] });
});

app.delete('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const orders = readOrders();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) {
    return res.status(404).json({ error: 'الطلب غير موجود.' });
  }
  writeOrders(filtered);
  res.json({ ok: true });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
