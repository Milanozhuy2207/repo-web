import { Router } from 'express';
import mongoose from 'mongoose';
import MarketplaceItem, { EDITABLE_FIELDS } from '../models/MarketplaceItem.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

const pick = (body = {}) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const validId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'ID không hợp lệ' });
  }
  next();
};

// Public: danh sách kênh
router.get('/', async (_req, res) => {
  const items = await MarketplaceItem.find().sort({ createdAt: 1 });
  res.json(items);
});

// Public: ghi nhận lượt xem
router.post('/:id/view', validId, async (req, res) => {
  await MarketplaceItem.updateOne({ _id: req.params.id }, { $inc: { views: 1 } });
  res.status(204).end();
});

// Admin: thêm / sửa / xóa
router.post('/', requireAdmin, async (req, res) => {
  const data = pick(req.body);
  if (!data.name) return res.status(400).json({ message: 'Tên kênh là bắt buộc' });
  const item = await MarketplaceItem.create(data);
  res.status(201).json(item);
});

router.put('/:id', requireAdmin, validId, async (req, res) => {
  const item = await MarketplaceItem.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!item) return res.status(404).json({ message: 'Không tìm thấy kênh' });
  res.json(item);
});

router.delete('/:id', requireAdmin, validId, async (req, res) => {
  const item = await MarketplaceItem.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Không tìm thấy kênh' });
  res.status(204).end();
});

export default router;
