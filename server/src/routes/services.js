import { Router } from 'express';
import mongoose from 'mongoose';
import Service, { SERVICE_FIELDS } from '../models/Service.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

const pick = (body = {}) => {
  const data = Object.fromEntries(SERVICE_FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
  if (data.features !== undefined) {
    data.features = (Array.isArray(data.features) ? data.features : String(data.features).split('\n'))
      .map((f) => String(f).trim())
      .filter(Boolean);
  }
  return data;
};

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ message: 'ID không hợp lệ' });

// Public: chỉ các gói đang bật
router.get('/', async (_req, res) => {
  res.json(await Service.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }));
});

// Admin: tất cả (kể cả đang ẩn)
router.get('/all', requireAdmin, async (_req, res) => {
  res.json(await Service.find().sort({ sortOrder: 1, createdAt: 1 }));
});

router.post('/', requireAdmin, async (req, res) => {
  const data = pick(req.body);
  if (!data.name) return res.status(400).json({ message: 'Tên gói là bắt buộc' });
  res.status(201).json(await Service.create(data));
});

router.put('/:id', requireAdmin, validId, async (req, res) => {
  const item = await Service.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!item) return res.status(404).json({ message: 'Không tìm thấy gói dịch vụ' });
  res.json(item);
});

router.delete('/:id', requireAdmin, validId, async (req, res) => {
  const item = await Service.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Không tìm thấy gói dịch vụ' });
  res.status(204).end();
});

export default router;
