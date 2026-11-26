import mongoose from 'mongoose';
import { jsonOptions } from './_json.js';

export const ORDER_STATUSES = ['new', 'contacted', 'done', 'cancelled'];

const lineSchema = new mongoose.Schema(
  {
    refType: { type: String, enum: ['marketplace', 'service'], required: true },
    refId: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    platform: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true, trim: true, maxlength: 100 },
      phone: { type: String, required: true, trim: true, maxlength: 20 },
      email: { type: String, default: '', trim: true, maxlength: 120 },
      note: { type: String, default: '', trim: true, maxlength: 1000 },
    },
    items: { type: [lineSchema], validate: (v) => v.length > 0 },
    subTotal: { type: Number, required: true },
    discountPercent: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    vatPercent: { type: Number, default: 0 },
    vat: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: 'new', index: true },
    adminNote: { type: String, default: '', maxlength: 2000 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, toJSON: jsonOptions }
);

orderSchema.index({ createdAt: -1 });

export default mongoose.model('Order', orderSchema);
