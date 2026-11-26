import mongoose from 'mongoose';

const marketplaceItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: '', trim: true },
    platform: { type: String, default: '', trim: true },
    link: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    bookingPrice: { type: String, default: '' },
    price: { type: Number, default: 0, min: 0 },
    followers: { type: String, default: '' },
    image: { type: String, default: '' },
    views: { type: Number, default: 0 },
    bookings: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  }
);

export const EDITABLE_FIELDS = [
  'name',
  'category',
  'platform',
  'link',
  'description',
  'bookingPrice',
  'price',
  'followers',
  'image',
];

export default mongoose.model('MarketplaceItem', marketplaceItemSchema);
