import mongoose from 'mongoose';
import { jsonOptions } from './_json.js';

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, default: '', trim: true },
    subtitle: { type: String, default: '', trim: true },
    platform: { type: String, default: 'Dịch vụ', trim: true },
    mainGoal: { type: String, default: '' },
    features: { type: [String], default: [] },
    duration: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: jsonOptions }
);

export const SERVICE_FIELDS = [
  'name',
  'title',
  'subtitle',
  'platform',
  'mainGoal',
  'features',
  'duration',
  'price',
  'image',
  'active',
  'sortOrder',
];

export default mongoose.model('Service', serviceSchema);
