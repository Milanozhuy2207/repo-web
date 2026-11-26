import { Router } from 'express';
import mongoose from 'mongoose';
import Promotion, { PROMOTION_FIELDS } from '../models/Promotion.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

const pick = (body = {}) => {
  const data = Object.fromEntries(PROMOTION_FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
  if (data.maxQty === '' || data.maxQty === 0) data.maxQty = null;
  return data;
};

const validate = (data) => {
  if (data.maxQty != null && data.minQty != null && Number(data.maxQty) < Number(data.minQty)) {
    return 'Số lượng tối đa phải lớn hơn hoặc bằng số lượng tối thiểu';
  }
  return null;
};

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ message: 'ID không hợp lệ' });

router.get('/', async (_req, res) => {
  res.json(await Promotion.find().sort({ minQty: 1 }));
});

router.post('/', requireAdmin, async (req, res) => {
  const data = pick(req.body);
  const err = validate(data);
  if (err) return res.status(400).json({ message: err });
  res.status(201).json(await Promotion.create(data));
});

router.put('/:id', requireAdmin, validId, async (req, res) => {
  const data = pick(req.body);
  const err = validate(data);
  if (err) return res.status(400).json({ message: err });
  const item = await Promotion.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: 'Không tìm thấy mức khuyến mãi' });
  res.json(item);
});

router.delete('/:id', requireAdmin, validId, async (req, res) => {
  const item = await Promotion.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Không tìm thấy mức khuyến mãi' });
  res.status(204).end();
});

export default router;
