# Tài Liệu Bàn Giao Kỹ Thuật — Web Booking (MERN Stack)

Tài liệu này dành cho kỹ thuật viên tiếp nhận dự án **Web Booking (Vén Khéo Network)** để cài đặt, vận hành và phát triển tiếp.

---

## 1. Tổng Quan Kiến Trúc

Dự án được xây dựng theo mô hình **Fullstack MERN** (Monorepo gồm 2 phần `client` và `server`):

- **Frontend (`client/`):** React 19, Vite 8, Tailwind CSS v4, React Router v7, `jspdf` + `jspdf-autotable` (xuất báo giá PDF).
- **Backend (`server/`):** Node.js (ES Modules), Express 5, Mongoose 8, xác thực quản trị bằng **JWT** + `bcryptjs`, bảo vệ API bằng `helmet`, `cors`, `express-rate-limit`.
- **Database:** MongoDB (Local hoặc MongoDB Atlas).

```text
web-booking-mern/
├── client/                  # Giao diện người dùng & trang quản trị (/admin)
│   ├── public/              # Favicon, icons và ~90 ảnh đại diện kênh (/groups/*)
│   ├── src/
│   │   ├── components/      # CartContext, Navbar, Marketplace, FilterBar, ZaloChat...
│   │   ├── layouts/         # AdminLayout
│   │   ├── pages/           # Public pages + Admin pages (Kênh, Đơn, Dịch vụ, KM, Cài đặt)
│   │   ├── services/api.js  # Toàn bộ hàm gọi REST API + đính kèm JWT
│   │   └── utils/           # Tính chiết khấu/VAT (quote.js) & xuất file PDF (quotePdf.js)
│   ├── .env.example
│   └── vite.config.js       # Proxy /api -> http://localhost:5000 khi chạy dev
├── server/                  # REST API & phục vụ static build khi chạy production
│   ├── src/
│   │   ├── data/            # Dữ liệu khởi tạo (marketplace.json, defaults.js)
│   │   ├── middleware/      # Kiểm tra & ký JWT (auth.js)
│   │   ├── models/          # User, MarketplaceItem, Order, Service, Promotion, Settings
│   │   ├── routes/          # auth, marketplace, orders, services, promotions, settings
│   │   ├── services/        # Gửi thông báo email qua EmailJS REST API (notify.js)
│   │   ├── utils/           # Tính giá/chiết khấu/VAT phía server (pricing.js)
│   │   ├── index.js         # Entry point Express
│   │   └── seed.js          # Script khởi tạo dữ liệu mẫu & tài khoản admin
│   └── .env.example
└── package.json             # Script điều phối chung cho cả client và server
```

---

## 2. Yêu Cầu Hệ Thống & Cài Đặt Local

- **Node.js:** `>= 20.6.0` (sử dụng cờ `--env-file=.env` tích hợp sẵn của Node).
- **MongoDB:** Đang chạy local (`mongodb://127.0.0.1:27017`) hoặc URI từ **MongoDB Atlas**.

### Các bước chạy môi trường phát triển:

1. **Cài đặt dependencies cho cả root, client và server:**
   ```bash
   npm run install:all
   ```

2. **Tạo file biến môi trường cho Backend:**
   ```bash
   cp server/.env.example server/.env
   ```
   Mở `server/.env` và cập nhật:
   - `MONGODB_URI`: Chuỗi kết nối MongoDB của bạn.
   - `JWT_SECRET`: Chuỗi ngẫu nhiên dài tối thiểu 32 ký tự (có thể tạo bằng lệnh `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
   - `ADMIN_USERNAME` & `ADMIN_PASSWORD`: Tài khoản và mật khẩu quản trị viên mong muốn (bắt buộc đổi khác `change-me`).

3. **Khởi tạo dữ liệu ban đầu & tạo tài khoản Admin:**
   ```bash
   npm run seed
   ```
   *(Lệnh này nạp 99 kênh thực tế đã đồng bộ từ bản backup Firebase `booking-9b08d-default-rtdb-export.json`, 3 gói dịch vụ, 4 bậc chiết khấu, cấu hình mặc định và tạo/cập nhật tài khoản Admin. Nếu muốn xóa sạch dữ liệu kênh/dịch vụ/khuyến mãi để nạp lại từ đầu: `cd server && npm run seed -- --reset`).*

4. **Chạy đồng thời Backend (`:5000`) và Frontend (`:5173`):**
   ```bash
   npm run dev
   ```
   - Trang khách hàng: `http://localhost:5173`
   - Trang quản trị: `http://localhost:5173/admin`

---

## 3. Luồng Nghiệp Vụ & Danh Sách API

- **Báo giá & Đặt hàng:** Khách thêm kênh/gói dịch vụ vào giỏ (lưu `localStorage`), điền thông tin liên hệ ở `/cart` và gửi yêu cầu. Backend tự lấy đơn giá thực tế trong DB, tính bậc chiết khấu theo tổng số lượng + thuế VAT, sinh mã `VK-xxxxxx`, lưu vào collection `orders` và cộng lượt booking/doanh thu cho từng kênh. Nếu Admin chuyển đơn sang `cancelled` hoặc xóa đơn, hệ thống tự trừ lại thống kê.
- **Cấu hình động:** Hotline, số Zalo, email, thuế VAT (%), thời hạn báo giá, các gói dịch vụ và bậc khuyến mãi đều chỉnh sửa trực tiếp trong `/admin` mà không cần sửa code.

| Method | Endpoint | Quyền | Chức năng |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public (giới hạn 10 lần/15p) | Đăng nhập Admin, trả về JWT |
| `GET` | `/api/auth/me` | Admin (Bearer JWT) | Kiểm tra phiên đăng nhập |
| `GET` | `/api/marketplace` | Public | Lấy danh sách kênh quảng cáo |
| `POST` | `/api/marketplace/:id/view` | Public | Ghi nhận +1 lượt xem kênh |
| `POST / PUT / DELETE` | `/api/marketplace[/:id]` | Admin | Thêm / sửa / xóa kênh |
| `GET` | `/api/services` | Public | Danh sách gói dịch vụ đang mở bán |
| `GET` | `/api/services/all` | Admin | Toàn bộ gói dịch vụ (kể cả đang ẩn) |
| `POST / PUT / DELETE` | `/api/services[/:id]` | Admin | Thêm / sửa / xóa gói dịch vụ |
| `GET` | `/api/promotions` | Public | Danh sách bậc chiết khấu |
| `POST / PUT / DELETE` | `/api/promotions[/:id]` | Admin | Thêm / sửa / xóa bậc chiết khấu |
| `GET / PUT` | `/api/settings` | Public (`GET`) / Admin (`PUT`) | Đọc / cập nhật cấu hình hệ thống |
| `POST` | `/api/orders` | Public (giới hạn 20 lần/giờ) | Khách tạo yêu cầu báo giá |
| `GET` | `/api/orders`, `/api/orders/stats` | Admin | Danh sách lọc/tìm kiếm đơn & thống kê |
| `PATCH / DELETE` | `/api/orders/:id` | Admin | Đổi trạng thái/ghi chú nội bộ hoặc xóa đơn |

---

## 4. Hướng Dẫn Triển Khai Production

### Phương án A — Chạy chung 1 dịch vụ (VPS / Render / Railway)
Express sẽ tự phục vụ cả thư mục build `client/dist` lẫn `/api/*` trên cùng một cổng `PORT`:
```bash
npm run install:all
npm start   # Tự chạy build client trước rồi khởi động server Express
```

### Phương án B — Tách riêng Frontend (Vercel) và Backend (Render / Railway / VPS)
1. **Backend:** Deploy thư mục `server/`, đặt `CLIENT_ORIGIN=https://tenmien-web.com` trong biến môi trường để mở CORS cho domain frontend.
2. **Frontend:** Deploy thư mục `client/` (có sẵn `client/vercel.json` xử lý SPA routing), đặt biến môi trường `VITE_API_URL=https://api-domain.com/api`.

---

## 5. Checklist Dành Cho Người Tiếp Nhận

- [ ] Tạo database riêng (MongoDB hoặc MongoDB Atlas) và điền `MONGODB_URI` vào `server/.env`.
- [ ] Sinh `JWT_SECRET` mới và đặt `ADMIN_PASSWORD` mạnh, sau đó chạy `npm run seed`.
- [ ] Đăng nhập `/admin/settings` để kiểm tra lại Hotline, Zalo, Email, tên công ty và mức thuế VAT.
- [ ] *(Tùy chọn)* Nếu muốn nhận email mỗi khi có đơn báo giá mới hoặc đăng nhập Admin: tạo tài khoản EmailJS riêng, bật tùy chọn **Allow EmailJS API for non-browser applications** (Account → Security) và điền `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` vào `server/.env` (hoặc thay nội dung hàm `notifyAdmin` trong `server/src/services/notify.js` bằng `nodemailer`/SMTP).
