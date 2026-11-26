import fs from 'node:fs';
import mongoose from 'mongoose';
import MarketplaceItem from './models/MarketplaceItem.js';
import User from './models/User.js';
import Service from './models/Service.js';
import Promotion from './models/Promotion.js';
import Settings from './models/Settings.js';
import { defaultServices, defaultPromotions } from './data/defaults.js';

const { MONGODB_URI, ADMIN_USERNAME = 'admin', ADMIN_PASSWORD } = process.env;
if (!MONGODB_URI) throw new Error('Thiếu MONGODB_URI');
if (!ADMIN_PASSWORD || ADMIN_PASSWORD === 'change-me') {
  throw new Error('Hãy đặt ADMIN_PASSWORD trong server/.env (khác "change-me")');
}

await mongoose.connect(MONGODB_URI);

const reset = process.argv.includes('--reset');
const items = JSON.parse(fs.readFileSync(new URL('./data/marketplace.json', import.meta.url), 'utf8'));

if (reset) {
  await MarketplaceItem.deleteMany({});
  await Service.deleteMany({});
  await Promotion.deleteMany({});
}

if ((await Service.countDocuments()) === 0) {
  await Service.insertMany(defaultServices);
  console.log(`Đã nạp ${defaultServices.length} gói dịch vụ`);
}
if ((await Promotion.countDocuments()) === 0) {
  await Promotion.insertMany(defaultPromotions);
  console.log(`Đã nạp ${defaultPromotions.length} mức khuyến mãi`);
}
await Settings.getMain(); // tạo cấu hình mặc định nếu chưa có
if ((await MarketplaceItem.countDocuments()) === 0) {
  // Bỏ id số cũ, MongoDB sẽ tự tạo _id; giữ nguyên thống kê thực tế từ dữ liệu gốc
  await MarketplaceItem.insertMany(
    items.map(({ id: _id, ...rest }) => ({
      ...rest,
      views: Number(rest.views) || 0,
      bookings: Number(rest.bookings) || 0,
      revenue: Number(rest.revenue) || 0,
    }))
  );
  console.log(`Đã nạp ${items.length} kênh`);
} else {
  console.log('Collection marketplace đã có dữ liệu, bỏ qua (dùng --reset để nạp lại)');
}

const passwordHash = await User.hashPassword(ADMIN_PASSWORD);
await User.findOneAndUpdate(
  { username: ADMIN_USERNAME },
  { username: ADMIN_USERNAME, passwordHash, role: 'admin' },
  { upsert: true }
);
console.log(`Đã tạo/cập nhật tài khoản admin "${ADMIN_USERNAME}"`);

await mongoose.disconnect();
