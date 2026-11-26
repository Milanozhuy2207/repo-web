import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import MarketplaceItem from '../models/MarketplaceItem.js';
import Service from '../models/Service.js';
import Promotion from '../models/Promotion.js';
import Settings from '../models/Settings.js';
import { requireAdmin } from '../middleware/auth.js';
import { computeTotals } from '../utils/pricing.js';
import { notifyAdmin } from '../services/notify.js';

const router = Router();

const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau' },
});

const PHONE_RE = /^[0-9+().\s-]{8,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Cộng/trừ thống kê booking + doanh thu của các kênh (sign = 1 hoặc -1)
async function applyStats(order, sign) {
  const ops = order.items
    .filter((l) => l.refType === 'marketplace')
    .map((l) => ({
      updateOne: {
        filter: { _id: l.refId },
        update: { $inc: { bookings: sign * l.quantity, revenue: sign * l.price * l.quantity } },
      },
    }));
  if (ops.length) await MarketplaceItem.bulkWrite(ops);
}

async function generateCode() {
  for (let i = 0; i < 8; i++) {
    const code = `VK-${Math.floor(100000 + Math.random() * 900000)}`;
    if (!(await Order.exists({ code }))) return code;
  }
  return `VK-${Date.now().toString().slice(-8)}`;
}

// Public: khách gửi yêu cầu báo giá. Giá/chiết khấu/VAT luôn do server tính.
router.post('/', orderLimiter, async (req, res) => {
  const name = str(req.body?.customer?.name, 100);
  const phone = str(req.body?.customer?.phone, 20);
  const email = str(req.body?.customer?.email, 120);
  const note = str(req.body?.customer?.note, 1000);

  if (name.length < 2) return res.status(400).json({ message: 'Vui lòng nhập họ tên' });
  if (!PHONE_RE.test(phone)) return res.status(400).json({ message: 'Số điện thoại không hợp lệ' });
  if (email && !EMAIL_RE.test(email)) return res.status(400).json({ message: 'Email không hợp lệ' });

  // Gộp các dòng trùng id, giới hạn số lượng
  const wanted = new Map();
  const rawItems = Array.isArray(req.body?.items) ? req.body.items.slice(0, 100) : [];
  for (const { id, quantity } of rawItems) {
    if (!mongoose.isValidObjectId(id)) continue;
    const qty = Math.min(Math.max(parseInt(quantity, 10) || 1, 1), 1000);
    wanted.set(String(id), (wanted.get(String(id)) || 0) + qty);
  }
  if (!wanted.size) return res.status(400).json({ message: 'Giỏ hàng trống hoặc không hợp lệ' });

  const ids = [...wanted.keys()];
  const [channels, services] = await Promise.all([
    MarketplaceItem.find({ _id: { $in: ids } }),
    Service.find({ _id: { $in: ids }, active: true }),
  ]);

  const lines = [];
  for (const c of channels) {
    lines.push({
      refType: 'marketplace',
      refId: c._id,
      name: c.name,
      platform: c.platform,
      price: c.price,
      quantity: wanted.get(String(c._id)),
    });
  }
  for (const s of services) {
    lines.push({
      refType: 'service',
      refId: s._id,
      name: s.name,
      platform: s.platform,
      price: s.price,
      quantity: wanted.get(String(s._id)),
    });
  }
  if (!lines.length) return res.status(400).json({ message: 'Các mục trong giỏ hàng không còn tồn tại' });

  const [tiers, settings] = await Promise.all([Promotion.find().lean(), Settings.getMain()]);
  const totals = computeTotals(lines, tiers, settings.vatPercent);

  const expiresAt = new Date(Date.now() + settings.quoteValidDays * 24 * 60 * 60 * 1000);
  const order = await Order.create({
    code: await generateCode(),
    customer: { name, phone, email, note },
    items: lines,
    ...totals,
    expiresAt,
  });

  await applyStats(order, 1);

  notifyAdmin(
    `Yêu cầu báo giá mới ${order.code} từ ${name} (${phone}) - ${lines.length} mục, tổng ${order.grandTotal.toLocaleString('vi-VN')} đ.`
  );

  res.status(201).json(order);
});

// Admin: thống kê
router.get('/stats', requireAdmin, async (_req, res) => {
  const [byStatus, revenue] = await Promise.all([
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } },
    ]),
  ]);
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
  for (const { _id, count } of byStatus) counts[_id] = count;
  res.json({
    counts,
    total: Object.values(counts).reduce((a, b) => a + b, 0),
    revenue: revenue[0]?.total || 0,
  });
});

// Admin: danh sách
router.get('/', requireAdmin, async (req, res) => {
  const filter = {};
  if (ORDER_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  const q = str(req.query.q, 100);
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ code: rx }, { 'customer.name': rx }, { 'customer.phone': rx }, { 'customer.email': rx }];
  }
  const limit = Math.min(parseInt(req.query.limit, 10) || 200, 500);
  res.json(await Order.find(filter).sort({ createdAt: -1 }).limit(limit));
});

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ message: 'ID không hợp lệ' });

// Admin: đổi trạng thái / ghi chú
router.patch('/:id', requireAdmin, validId, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn' });

  const { status, adminNote } = req.body || {};
  if (status !== undefined) {
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    const wasCancelled = order.status === 'cancelled';
    const willCancel = status === 'cancelled';
    if (!wasCancelled && willCancel) await applyStats(order, -1);
    if (wasCancelled && !willCancel) await applyStats(order, 1);
    order.status = status;
  }
  if (adminNote !== undefined) order.adminNote = str(adminNote, 2000);

  await order.save();
  res.json(order);
});

router.delete('/:id', requireAdmin, validId, async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn' });
  if (order.status !== 'cancelled') await applyStats(order, -1);
  res.status(204).end();
});

export default router;
