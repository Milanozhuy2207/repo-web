import mongoose from 'mongoose';

// Một document duy nhất (key = 'main') chứa cấu hình hệ thống
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    companyName: { type: String, default: 'VEN KHEO NETWORK' },
    tagline: { type: String, default: 'KET NOI THUONG HIEU VOI CONG DONG' },
    hotline: { type: String, default: '0962500719' },
    zalo: { type: String, default: '0962500719' },
    email: { type: String, default: 'contact@venkheo.com' },
    website: { type: String, default: 'venkheo.com' },
    vatPercent: { type: Number, default: 8, min: 0, max: 100 },
    quoteValidDays: { type: Number, default: 7, min: 1, max: 365 },
    promoPlatforms: { type: String, default: 'FACEBOOK GROUP, FACEBOOK PAGE' },
    promoBrand: { type: String, default: 'VenKheoLLC.' },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id;
        delete ret.key;
        return ret;
      },
    },
  }
);

export const SETTINGS_FIELDS = [
  'companyName',
  'tagline',
  'hotline',
  'zalo',
  'email',
  'website',
  'vatPercent',
  'quoteValidDays',
  'promoPlatforms',
  'promoBrand',
];

settingsSchema.statics.getMain = function () {
  return this.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

export default mongoose.model('Settings', settingsSchema);
