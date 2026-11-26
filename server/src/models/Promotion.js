import mongoose from 'mongoose';
import { jsonOptions } from './_json.js';

// Bậc chiết khấu theo tổng số lượng trong giỏ
const promotionSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true, min: 1 },
    maxQty: { type: Number, default: null, min: 1 }, // null = không giới hạn
    discountPercent: { type: Number, required: true, min: 0, max: 100 },
    highlight: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: jsonOptions }
);

export const PROMOTION_FIELDS = ['minQty', 'maxQty', 'discountPercent', 'highlight'];

export default mongoose.model('Promotion', promotionSchema);
