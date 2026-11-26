# Web Booking (MERN)

Marketplace đặt kênh/nhóm quảng cáo, xây dựng bằng **MongoDB + Express + React + Node.js**.

```
web-booking/
├─ client/   React 19 + Vite + Tailwind (giao diện, giỏ hàng, trang admin)
├─ server/   Express 5 + Mongoose (REST API, JWT cho admin)
└─ package.json  script chạy chung
```

## Chạy local

Yêu cầu: Node ≥ 20.6, MongoDB đang chạy (mặc định `mongodb://127.0.0.1:27017`).

```bash
npm run install:all
cp server/.env.example server/.env   # rồi sửa JWT_SECRET và ADMIN_PASSWORD
npm run seed                          # kênh mẫu, gói dịch vụ, khuyến mãi, cài đặt, tài khoản admin
npm run dev                           # API :5000, web :5173 (proxy /api)
```

Production: `npm start` (build client rồi Express phục vụ cả `client/dist` và `/api` trên cổng `PORT`).

## Tính năng

- **Khách:** xem/lọc kênh, giỏ hàng (lưu trong trình duyệt), gửi yêu cầu báo giá kèm thông tin liên hệ → server tính giá, chiết khấu, VAT, lưu đơn và trả về mã `VK-xxxxxx`; client xuất PDF từ đơn đó.
- **Admin (`/admin`):** quản lý kênh, đơn báo giá (đổi trạng thái, ghi chú, tải PDF), gói dịch vụ, mức khuyến mãi, cài đặt chung (hotline, Zalo, VAT, hiệu lực báo giá...).
- Khuyến mãi, dịch vụ, hotline, VAT đều đọc từ database, không còn viết cứng trong mã.

## API

| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/auth/login` | public (10 lần/15 phút) | Trả JWT |
| GET | `/api/auth/me` | admin | Kiểm tra token |
| GET | `/api/marketplace` | public | Danh sách kênh |
| POST | `/api/marketplace/:id/view` | public | +1 lượt xem |
| POST / PUT / DELETE | `/api/marketplace[/:id]` | admin | Thêm / sửa / xóa kênh |
| GET | `/api/services` | public | Gói dịch vụ đang bán |
| GET | `/api/services/all` | admin | Tất cả gói |
| POST / PUT / DELETE | `/api/services[/:id]` | admin | Quản lý gói |
| GET | `/api/promotions` | public | Các mức chiết khấu |
| POST / PUT / DELETE | `/api/promotions[/:id]` | admin | Quản lý mức chiết khấu |
| GET | `/api/settings` | public | Cấu hình chung |
| PUT | `/api/settings` | admin | Cập nhật cấu hình |
| POST | `/api/orders` | public (20 lần/giờ) | Gửi yêu cầu báo giá (server tính tiền) |
| GET | `/api/orders`, `/api/orders/stats` | admin | Danh sách, thống kê đơn |
| PATCH / DELETE | `/api/orders/:id` | admin | Đổi trạng thái/ghi chú, xóa đơn |

Đơn bị hủy hoặc xóa sẽ tự trừ lại số booking và doanh thu của các kênh.

## Biến môi trường (`server/.env`)

`PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.

Email thông báo (tùy chọn, khi admin đăng nhập hoặc có đơn mới): `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`. Cần bật *Allow EmailJS API for non-browser applications* trong EmailJS → Account → Security.

Đổi mật khẩu admin: sửa `ADMIN_PASSWORD` rồi chạy lại `npm run seed`.
