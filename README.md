# Vén Khéo Network — Hệ Thống Booking Quảng Cáo Cộng Đồng (MERN Stack)

Nền tảng **Marketplace đặt bài truyền thông (Booking KOLs, Facebook Group, Fanpage)** dành cho khách hàng doanh nghiệp và đội ngũ vận hành của **Vén Khéo Network (VenKheoLLC)**.

Tài liệu này được viết dành cho **người mới tiếp nhận dự án**, giúp bạn nắm toàn bộ nghiệp vụ, kiến trúc, vị trí mã nguồn và chạy được hệ thống chỉ trong vài phút.

---

## Mục Lục

1. [Hệ thống này hoạt động như thế nào?](#1-hệ-thống-này-hoạt-động-như-thế-nào)
2. [Kiến trúc & Công nghệ sử dụng](#2-kiến-trúc--công-nghệ-sử-dụng)
3. [Bản đồ mã nguồn (Muốn sửa gì thì vào đâu?)](#3-bản-đồ-mã-nguồn-muốn-sửa-gì-thì-vào-đâu)
4. [Mô hình Cơ sở dữ liệu (MongoDB)](#4-mô-hình-cơ-sở-dữ-liệu-mongodb)
5. [Hướng dẫn cài đặt & chạy Local (3 phút)](#5-hướng-dẫn-cài-đặt--chạy-local-3-phút)
6. [Danh sách REST API](#6-danh-sách-rest-api)
7. [Hướng dẫn Deploy lên Production](#7-hướng-dẫn-deploy-lên-production)
8. [Lưu ý bàn giao & Dữ liệu từ hệ thống cũ](#8-lưu-ý-bàn-giao--dữ-liệu-từ-hệ-thống-cũ)

---

## 1. Hệ thống này hoạt động như thế nào?

Hệ thống phục vụ 2 nhóm người dùng chính: **Khách hàng (Nhãn hàng / Agency)** và **Quản trị viên (Admin)**.

### A. Phía Khách hàng (Public Website)
1. **Khám phá & lọc kênh (`/`):** Xem danh sách gần 100 cộng đồng/nhóm Facebook, tìm kiếm theo từ khóa, lọc theo **Ngành nghề** (Tài chính, Mẹ & Bé, Y tế, Thể thao...), **Quy mô thành viên** (`< 200K`, `200K - 1M`, `> 1M`) và **Ngân sách** (`< 2M`, `2M - 5M`, `> 5M`). Khi khách bấm xem kênh trên Facebook, hệ thống tự cộng `+1` lượt xem.
2. **Xem Gói dịch vụ (`/services`) & Ưu đãi (`/promotions`):** Chọn thêm các gói truyền thông trọn gói (BUZZ, PRO, PARTNER) và xem bảng bậc chiết khấu tự động khi đặt số lượng nhiều.
3. **Lập chiến dịch & Xuất báo giá PDF (`/cart`):**
   - Giỏ hàng tự lưu vào `localStorage` (tải lại trang không mất) và tự đồng bộ đơn giá mới nhất từ server.
   - Hệ thống tự tính **Tạm tính → Chiết khấu theo tổng số lượng bài → Thuế VAT → Tổng thanh toán**.
   - Khách điền **Họ tên, Số điện thoại, Email, Ghi chú** rồi bấm **"Gửi yêu cầu & tải báo giá"**:
     - Backend kiểm tra lại giá gốc từ MongoDB (không tin giá từ trình duyệt gửi lên), tạo đơn hàng với mã định danh `VK-xxxxxx`, cộng lượt booking/doanh thu cho các kênh liên quan và bắn thông báo email cho Admin.
     - Trình duyệt nhận đơn hàng vừa tạo và tự động xuất file `Bao_Gia_VK-xxxxxx.pdf` có đầy đủ bảng kê, chiết khấu, VAT và điều khoản thanh toán.

### B. Phía Quản trị viên (`/admin`)
- Đăng nhập bảo mật bằng tài khoản Admin (mật khẩu băm bằng `bcrypt`, phiên đăng nhập dùng **JWT Bearer Token**).
- **Dashboard & Marketplace (`/admin`, `/admin/marketplace`):** Thống kê tổng số kênh, tổng lượt xem, tổng số booking, tổng doanh thu; thêm/sửa/xóa kênh truyền thông (hỗ trợ cả dán link ảnh hoặc tải ảnh từ máy tính).
- **Đơn báo giá (`/admin/orders`):** Xem toàn bộ yêu cầu báo giá khách gửi về, tìm kiếm theo mã/tên/SĐT, đổi trạng thái (`Mới` → `Đã liên hệ` → `Hoàn tất` / `Đã hủy`), ghi chú nội bộ và tải lại file PDF bất kỳ lúc nào. *(Khi hủy hoặc xóa đơn, hệ thống tự trừ lại số booking và doanh thu của kênh).*
- **Dịch vụ (`/admin/services`) & Khuyến mãi (`/admin/promotions`):** Bật/tắt, chỉnh giá, quyền lợi gói dịch vụ và chỉnh công thức chiết khấu mà không cần sửa code.
- **Cài đặt (`/admin/settings`):** Đổi tên công ty trên PDF, Hotline, số Zalo nổi góc màn hình, Email, Website, % thuế VAT và số ngày hiệu lực báo giá.

```mermaid
flowchart LR
    subgraph Client["Frontend (React + Vite)"]
        UI["Trang Khách (/, /services, /promotions, /cart)"]
        ADM["Trang Quản trị (/admin/*)"]
        PDF["Xuất PDF (jsPDF)"]
    end

    subgraph Server["Backend (Node.js + Express 5)"]
        API["REST API (/api/*)"]
        AUTH["Middleware JWT + Rate Limit"]
        PRICE["Bộ tính giá & chiết khấu"]
    end

    DB[("MongoDB\n(6 Collections)")]
    MAIL["EmailJS / Thông báo Admin"]

    UI -->|"Xem kênh, gửi đơn báo giá"| API
    ADM -->|"Bearer JWT"| AUTH --> API
    API --> PRICE --> DB
    API -->|"Đơn mới / Admin login"| MAIL
    API -->|"Trả Order chuẩn"| PDF
```

---

## 2. Kiến trúc & Công nghệ sử dụng

Dự án tổ chức theo dạng **Monorepo** gồm 2 thư mục độc lập `client/` và `server/`, điều phối chung qua `package.json` ở thư mục gốc:

| Thành phần | Công nghệ | Vai trò |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7 | Giao diện SPA, Dark/Light mode, quản lý trạng thái qua `CartContext` |
| **Xuất Báo Giá** | `jspdf`, `jspdf-autotable` (dynamic import) | Sinh file báo giá PDF trực tiếp sau khi server lưu đơn |
| **Backend** | Node.js (`>= 20.6`), Express 5 (ES Modules) | Cung cấp REST API & phục vụ luôn bản build React khi chạy production |
| **Database** | MongoDB + Mongoose 8 | Lưu trữ dữ liệu kênh, đơn báo giá, gói dịch vụ, khuyến mãi, cài đặt |
| **Bảo mật** | `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit` | Xác thực Admin, băm mật khẩu, chống brute-force đăng nhập & spam đơn |

---

## 3. Bản đồ mã nguồn (Muốn sửa gì thì vào đâu?)

```text
repo-web/
├── client/                              # FRONTEND (React + Vite)
│   ├── public/groups/                   # ~90 ảnh đại diện các group cộng đồng
│   ├── src/
│   │   ├── App.jsx                      # Định tuyến (Public routes & Protected /admin/*)
│   │   ├── index.css                    # Biến màu giao diện Sáng / Tối (Dark mode)
│   │   ├── components/
│   │   │   ├── CartContext.jsx          # Trạng thái trung tâm: dữ liệu API, giỏ hàng, bộ lọc, đăng nhập Admin
│   │   │   ├── HeroStats.jsx            # Banner đầu trang & khối thống kê nổi bật
│   │   │   ├── FilterBar.jsx            # Thanh tìm kiếm & lọc kênh theo ngành/follow/ngân sách
│   │   │   ├── Marketplace.jsx          # Danh sách thẻ kênh (infinite scroll)
│   │   │   └── ZaloChat.jsx             # Nút nổi gọi Hotline & chat Zalo (đọc số từ Cài đặt)
│   │   ├── pages/
│   │   │   ├── CartDetail.jsx           # Trang giỏ hàng + Form thông tin khách gửi báo giá
│   │   │   ├── ServicePage.jsx          # Trang hiển thị các gói dịch vụ trọn gói
│   │   │   ├── PromotionPage.jsx        # Trang biểu đồ bậc chiết khấu
│   │   │   ├── AdminPage.jsx            # Quản trị kênh Marketplace & bảng phân tích doanh thu
│   │   │   ├── AdminOrders.jsx          # Quản trị danh sách đơn báo giá của khách
│   │   │   ├── AdminServices.jsx        # Quản trị gói dịch vụ
│   │   │   ├── AdminPromotions.jsx      # Quản trị bậc chiết khấu
│   │   │   └── AdminSettings.jsx        # Quản trị cấu hình chung (Hotline, Zalo, VAT...)
│   │   ├── services/api.js              # Toàn bộ hàm fetch gọi xuống Backend + gắn JWT token
│   │   └── utils/
│   │       ├── quote.js                 # Hàm ước tính tạm tính/chiết khấu/VAT ở phía trình duyệt
│   │       └── quotePdf.js              # Thiết kế bố cục & nội dung file Báo giá PDF
│   └── vite.config.js                   # Cấu hình proxy /api -> http://localhost:5000 khi chạy dev
│
├── server/                              # BACKEND (Express + MongoDB)
│   ├── src/
│   │   ├── index.js                     # Khởi tạo Express, kết nối MongoDB, gắn routes & phục vụ client/dist
│   │   ├── seed.js                      # Script nạp dữ liệu ban đầu & tạo/đặt lại mật khẩu Admin
│   │   ├── data/
│   │   │   ├── marketplace.json         # 99 kênh thực tế (đã trích xuất từ hệ thống cũ)
│   │   │   └── defaults.js              # 3 gói dịch vụ & 4 bậc khuyến mãi mặc định
│   │   ├── middleware/auth.js           # Ký & kiểm tra JWT cho các API quản trị
│   │   ├── models/                      # Mongoose Schemas (User, MarketplaceItem, Order, Service, Promotion, Settings)
│   │   ├── routes/                      # Xử lý logic từng nhóm API
│   │   ├── services/notify.js           # Gửi email thông báo cho Admin (qua EmailJS hoặc thay bằng SMTP)
│   │   └── utils/pricing.js             # Công thức tính tiền chuẩn phía Server khi tạo đơn
│   └── .env.example                     # Mẫu cấu hình biến môi trường Backend
│
├── booking-9b08d-default-rtdb-export.json # Bản sao lưu gốc từ Firebase Realtime Database cũ
├── HANDOVER.md                          # Checklist bàn giao kỹ thuật ngắn gọn
└── package.json                         # Các câu lệnh npm chạy chung từ thư mục gốc
```

---

## 4. Mô hình Cơ sở dữ liệu (MongoDB)

Hệ thống tự động tạo 6 collections trong MongoDB:

1. **`users`**: Tài khoản quản trị (`username`, `passwordHash`, `role: 'admin'`).
2. **`marketplaceitems`**: Kênh truyền thông (`name`, `category`, `platform`, `link`, `description`, `price`, `bookingPrice`, `followers`, `image`, cùng bộ đếm `views`, `bookings`, `revenue`).
3. **`services`**: Gói dịch vụ combo (`name`, `title`, `subtitle`, `mainGoal`, mảng `features`, `duration`, `price`, `active`, `sortOrder`).
4. **`promotions`**: Bậc chiết khấu theo tổng số lượng bài trong giỏ (`minQty`, `maxQty` — `null` là không giới hạn, `discountPercent`, `highlight`).
5. **`orders`**: Yêu cầu báo giá khách gửi (`code` dạng `VK-123456`, thông tin `customer`, danh sách `items` chụp lại đơn giá tại thời điểm đặt, `subTotal`, `discountAmount`, `vat`, `grandTotal`, `status`, `adminNote`, `expiresAt`).
6. **`settings`**: Một bản ghi cấu hình duy nhất (`key: 'main'`) chứa `companyName`, `tagline`, `hotline`, `zalo`, `email`, `website`, `vatPercent` (mặc định `8%`), `quoteValidDays` (mặc định `7` ngày).

---

## 5. Hướng dẫn cài đặt & chạy Local (3 phút)

### Yêu cầu trước khi chạy
- **Node.js:** phiên bản **20.6 trở lên** (kiểm tra bằng `node -v`).
- **MongoDB:** đã cài MongoDB Community Server đang chạy trên máy (`mongodb://127.0.0.1:27017`) **hoặc** dùng chuỗi kết nối miễn phí từ [MongoDB Atlas](https://www.mongodb.com/atlas).

### Các bước thực hiện

**Bước 1 — Clone dự án & cài đặt thư viện cho cả gốc, `client` và `server`:**
```bash
git clone https://github.com/Milanozhuy2207/repo-web.git
cd repo-web
npm run install:all
```

**Bước 2 — Tạo file cấu hình `server/.env`:**
```bash
cp server/.env.example server/.env
```
Mở file `server/.env` và chỉnh lại các giá trị:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/web-booking
JWT_SECRET=hay_thay_bang_mot_chuoi_ngau_nhien_dai_it_nhat_32_ky_tu
JWT_EXPIRES_IN=12h
CLIENT_ORIGIN=http://localhost:5173
ADMIN_USERNAME=admin
ADMIN_PASSWORD=mat_khau_admin_cua_ban
```
*(Lưu ý: `seed` sẽ từ chối chạy nếu bạn quên đổi `ADMIN_PASSWORD` khỏi giá trị mặc định `change-me`).*

**Bước 3 — Khởi tạo dữ liệu mẫu & tạo tài khoản Admin:**
```bash
npm run seed
```
Lệnh này sẽ nạp **99 kênh thực tế**, **3 gói dịch vụ**, **4 bậc khuyến mãi**, cấu hình hệ thống mặc định và tạo tài khoản Admin theo thông tin trong `server/.env`.
- *Mẹo:* Khi muốn đổi mật khẩu Admin sau này, chỉ cần sửa `ADMIN_PASSWORD` trong `server/.env` rồi chạy lại `npm run seed`.
- *Mẹo:* Nếu muốn xóa sạch kênh/dịch vụ/khuyến mãi trong DB để nạp lại dữ liệu gốc từ đầu: `cd server && npm run seed -- --reset`.

**Bước 4 — Khởi chạy hệ thống:**
```bash
npm run dev
```
- Giao diện khách hàng: http://localhost:5173
- Trang quản trị Admin: http://localhost:5173/admin
- Backend API: http://localhost:5000/api/health

---

## 6. Danh sách REST API

Các API có quyền **Admin** yêu cầu header `Authorization: Bearer <token>` (nhận được từ `/api/auth/login`).

| Method | Đường dẫn | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Kiểm tra trạng thái máy chủ |
| `POST` | `/api/auth/login` | Public *(tối đa 10 lần/15p)* | Đăng nhập Admin, trả về `{ token, user }` |
| `GET` | `/api/auth/me` | Admin | Kiểm tra token còn hiệu lực |
| `GET` | `/api/marketplace` | Public | Lấy danh sách toàn bộ kênh quảng cáo |
| `POST` | `/api/marketplace/:id/view` | Public | Tăng `+1` lượt xem cho kênh |
| `POST` | `/api/marketplace` | Admin | Thêm kênh mới |
| `PUT` | `/api/marketplace/:id` | Admin | Cập nhật thông tin kênh |
| `DELETE` | `/api/marketplace/:id` | Admin | Xóa kênh |
| `GET` | `/api/services` | Public | Danh sách các gói dịch vụ đang mở bán (`active: true`) |
| `GET` | `/api/services/all` | Admin | Toàn bộ gói dịch vụ (gồm cả gói đang ẩn) |
| `POST / PUT / DELETE` | `/api/services[/:id]` | Admin | Thêm / sửa / xóa gói dịch vụ |
| `GET` | `/api/promotions` | Public | Danh sách bậc chiết khấu sắp xếp tăng dần |
| `POST / PUT / DELETE` | `/api/promotions[/:id]` | Admin | Thêm / sửa / xóa bậc chiết khấu |
| `GET` | `/api/settings` | Public | Đọc cấu hình chung của hệ thống |
| `PUT` | `/api/settings` | Admin | Cập nhật cấu hình chung |
| `POST` | `/api/orders` | Public *(tối đa 20 lần/giờ)* | Khách gửi yêu cầu báo giá; server tự tính tiền & trả đơn đã lưu |
| `GET` | `/api/orders` | Admin | Danh sách đơn (lọc `?status=new&q=tu_khoa`) |
| `GET` | `/api/orders/stats` | Admin | Thống kê số lượng đơn theo trạng thái & tổng giá trị |
| `PATCH` | `/api/orders/:id` | Admin | Cập nhật `status` hoặc `adminNote` của đơn |
| `DELETE` | `/api/orders/:id` | Admin | Xóa đơn báo giá |

---

## 7. Hướng dẫn Deploy lên Production

### Cách 1: Chạy gộp trên 1 dịch vụ duy nhất (VPS Ubuntu / Render / Railway) — *Khuyên dùng vì đơn giản nhất*
Khi có sẵn thư mục `client/dist`, Express (`server/src/index.js`) sẽ tự động phục vụ cả giao diện React lẫn các đường dẫn `/api/*` trên cùng một cổng `PORT` (không cần lo cấu hình CORS phức tạp):

```bash
npm run install:all
npm start   # Tự động build client trước, sau đó chạy server Express
```

### Cách 2: Tách riêng Frontend (Vercel) và Backend (Render / Railway / VPS)
1. **Triển khai Backend (`server/`):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: điền các biến như trong `server/.env.example`, trong đó `CLIENT_ORIGIN=https://ten-mien-frontend.com`.
2. **Triển khai Frontend (`client/`):**
   - Root Directory: `client` (đã có sẵn `client/vercel.json` xử lý điều hướng SPA khi F5 trang con).
   - Build Command: `npm run build` — Output Directory: `dist`.
   - Environment Variables: `VITE_API_URL=https://ten-mien-backend.com/api`.

---

## 8. Lưu ý bàn giao & Dữ liệu từ hệ thống cũ

- **Nguồn gốc dữ liệu:** Trước khi nâng cấp lên MERN stack, phiên bản cũ sử dụng Firebase Realtime Database. Toàn bộ dữ liệu vận hành thực tế đã được xuất ra file `booking-9b08d-default-rtdb-export.json` ở thư mục gốc và **đã được đồng bộ đầy đủ sang `server/src/data/marketplace.json`** (gồm **99 kênh**, đơn giá mới nhất, ảnh tải lên và số liệu lượt xem/booking tích lũy). Chỉ cần chạy `npm run seed` là có ngay dữ liệu mới nhất này trong MongoDB.
- **Thông báo qua Email (Tùy chọn):** File `server/src/services/notify.js` hỗ trợ gửi email báo cho Admin khi có đơn mới hoặc khi có lượt đăng nhập Admin qua EmailJS REST API (chỉ hoạt động khi khai báo `EMAILJS_*` trong `server/.env` và bật *Allow EmailJS API for non-browser applications* trên EmailJS Dashboard). Nếu không điền các biến này, hệ thống vẫn hoạt động bình thường và bỏ qua bước gửi mail. Bạn cũng có thể thay hàm `notifyAdmin` bằng `nodemailer` (Gmail SMTP / Resend) chỉ trong ~15 dòng code.
