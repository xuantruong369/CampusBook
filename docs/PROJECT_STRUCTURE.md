# Project Structure

Tài liệu mô tả cấu trúc thư mục của dự án CompusBook và trách nhiệm của từng thư mục, file chính.

---

# 1. Overview

```text
GhostChat/
├── frontend/
├── backend/
└── docs/
```

| Directory | Description                    |
| --------- | ------------------------------ |
| frontend/ | Ứng dụng giao diện phía Client |
| backend/  | API, business logic            |
| docs/     | Tài liệu kỹ thuật của dự án    |

# 2. Frontend Structure

## 2.1. Cấu trúc thư mục

```text
src/
├── assets/
│   ├── images/
│   └── icons/
│
├── components/
│   ├── common/
│   ├── layout/
│   └── ui/
│
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   ├── RequestAccountPage.tsx
│   │   └── ChangePasswordPage.tsx
│   │
│   ├── lecturer/
│   │   ├── DashboardPage.tsx
│   │   ├── FacilitiesPage.tsx
│   │   ├── FacilityDetailPage.tsx
│   │   ├── CreateBookingPage.tsx
│   │   ├── BookingHistoryPage.tsx
│   │   ├── SchedulePage.tsx
│   │   └── NotificationsPage.tsx
│   │
│   └── admin/
│       ├── DashboardPage.tsx
│       ├── BookingManagementPage.tsx
│       ├── FacilityManagementPage.tsx
│       ├── LocationManagementPage.tsx
│       ├── UserManagementPage.tsx
│       ├── AccountRequestPage.tsx
│       └── StatisticsPage.tsx
│
├── services/
│   ├── api.ts
│   ├── auth.service.ts
│   ├── facility.service.ts
│   ├── booking.service.ts
│   ├── user.service.ts
│   ├── notification.service.ts
│   └── location.service.ts
│
├── stores/
│   └── auth.store.ts
│
├── hooks/
│   └── useAuth.ts
│
├── schemas/
│   ├── auth.schema.ts
│   ├── booking.schema.ts
│   └── facility.schema.ts
│
├── types/
│   ├── auth.ts
│   ├── user.ts
│   ├── facility.ts
│   ├── booking.ts
│   └── notification.ts
│
├── utils/
│   ├── formatDate.ts
│   └── cn.ts
│
├── constants/
│   ├── api.ts
│   └── roles.ts
│
├── routes/
│   └── index.tsx
│
├── layouts/
│   ├── AuthLayout.tsx
│   └── MainLayout.tsx
│
├── App.tsx
├── main.tsx
└── index.css
```

## 2.2. Mô tả cấu trúc

### 2.2.1. `assets/`

Thư mục chứa các tài nguyên tĩnh được sử dụng trong giao diện.

| Thư mục / File   | Ỹ nghĩa                            | Ví dụ                        |
| ---------------- | ---------------------------------- | ---------------------------- |
| `assets/images/` | Chứa hình ảnh của dự án            | Logo, hình nền, ảnh minh họa |
| `assets/icons/`  | Chứa các icon tự tạo hoặc file SVG | Logo SVG, icon đặc biệt      |

**Lưu ý:** Nếu sử dụng thư viện icon như `lucide-react`, không cần lưu các icon thông thường vào thư mục này.

### 2.2.2. `components/`

Chứa các React Component có thể tái sử dụng.

Một component trong thư mục này không nên đại diện cho toàn bộ một trang.

`components/common/`

Chứa các component dùng chung trong nhiều chức năng.

| Component        | Ý nghĩa                              |
| ---------------- | ------------------------------------ |
| `Loading.tsx`    | Hiện thị trạng thái đang tải dữ liệu |
| `EmptyState.tsx` | Hiện thị khi không có dữ liệu        |
| ...              | ...                                  |

**Nguyên tắc:** Nếu component được nhiều trang hoặc nhiều chức năng sử dụng và không thuộc riêng một chức năng cụ thể, có để đặt trong `common/`.

`components/layout/`

Chứa các component cấu tạo nên giao diện chung của hệ thống.

| Component        | Ý nghĩa                                   |
| ---------------- | ----------------------------------------- |
| `Header.tsx`     | Thanh trên cùng                           |
| `Sidebar.tsx`    | Thanh điều hướng bên trái                 |
| `PageHeader.tsx` | Tiêu đề và phần điều hướng của từng trang |
| ...              | ...                                       |

`components/ui/`

Chứa các component UI cơ bản có thể tái sử dụng.

Nếu sử dụng Shadcn/ui, đây thường là nơi chứa các component được Shadcn tạo.

| Component    | Ỹ nghĩa        |
| ------------ | -------------- |
| `button.tsx` | Nút bấm        |
| `input.tsx`  | Ô nhập dữ liệu |
| `select.tsx` | Ô chọn dữ liệu |
| `dialog.tsx` | Hộp thoại      |
| ...          | ...            |

**Nguyên tắc:** `ui/` chứa component UI cơ bản, không chứa business logic của CampusBook.

Ví dụ:

```text
Button          → components/ui/button.tsx
BookingForm     → không nên đặt trong ui/
```

### 2.2.3. `pages/`

Chứa các component đại diện cho một màn hình hoặc một trang.

Các trang được chia theo nhóm người dùng:

```text
pages/
├── auth/
├── lecturer/
└── admin/
```

`pages/auth/`

Chứa các trang liên quan đến xác thực tài khoản.

| File                     | Chức năng                       |
| ------------------------ | ------------------------------- |
| `LoginPage.tsx`          | Trang đăng nhập                 |
| `RequestAccountPage.tsx` | Trang gửi yêu cầu cấp tài khoản |
| `ChangePasswordPage.tsx` | Trang đổi mật khẩu              |
| ...                      | ...                             |

**Luồng:**

```text
Người dùng
    │
    ▼
LoginPage
    │
    ├── Chưa có tài khoản
    │         │
    │         ▼
    │   RequestAccountPage
    │
    └── Đăng nhập thành công
              │
              ▼
      Kiểm tra mustChangePassword
              │
       ┌──────┴──────┐
       │             │
      true          false
       │             │
       ▼             ▼
ChangePassword    Dashboard
```

`pages/lecturer/`

Chứa các trang dành cho **Giảng viên**

| File                     | Chức năng                          |
| ------------------------ | ---------------------------------- |
| `DashboardPage.tsx`      | Trang tổng quan của giảng viên     |
| `FacilitiesPage.tsx`     | Xem danh sách phòng / sân          |
| `FacilityDetailPage.tsx` | Xem thông tin chi tiết phòng / sân |
| `CreateBookingPage.tsx`  | Tạo yêu cầu đặt phòng / sân        |
| ...                      | ...                                |

Ví dụ luồng

```text
FacilitiesPage
       │
       ▼
FacilityDetailPage
       │
       ▼
CreateBookingPage
       │
       ▼
BookingHistoryPage
```

`pages/admin/`

Chứa các trang dành cho **Cán bộ quản lý**.

| File                         | Chức năng                    |
| ---------------------------- | ---------------------------- |
| `DashboardPage.tsx`          | Trang tổng quan              |
| `BookingManagementPage.tsx`  | Quản lý và duyệt yêu cầu đặt |
| `FacilityManagementPage.tsx` | Quản lý phòng / sân          |
| `LocationManagementPage.tsx` | Quản lý tòa nhà / khu vực    |
| ...                          | ...                          |

Ví dụ:

```text
Admin Dashboard
       │
       ├── Quản lý tài khoản
       ├── Quản lý địa điểm
       ├── Quản lý phòng/sân
       ├── Quản lý đặt phòng
       └── Thống kê
```

### 2.2.4. `services/`

Chứa logic **gọi API đến Backend.**

Cấu trúc:

```text
services/
├── api.ts
├── auth.service.ts
├── booking.service.ts
├── facility.service.ts
├── location.service.ts
├── user.service.ts
└── notification.service.ts
```

Chi tiết

| File                  | Trách nhiệm               |
| --------------------- | ------------------------- |
| `api.ts`              | Cấu hình Axios dùng chung |
| `auth.service.ts`     | API xác thực              |
| `booking.service.ts`  | API đặt phòng             |
| `facility.service.ts` | API phòng / sân           |
| ...                   | ...                       |

Ví dụ

```text
CreateBookingPage
       │
       ▼
booking.service.ts
       │
       ▼
POST /api/bookings
       │
       ▼
Backend
```

**Nguyên tắc:** Không nên gọi Axios trực tiếp ở nhiều `Page`. Logic gọi API nên tập trung trong `services/`.

### 2.2.5. `stores/`

Chứa **Global State** của ứng dụng.

Với CampusBook, ban đầu chỉ cần:

```text
stores/
└── auth.store.ts
```

`auth.store.ts`

Lưu trạng thái xác thực dùng ở nhiều nơi.

Có thể chứa:

| State / Hàm       | Ý nghĩa                       |
| ----------------- | ----------------------------- |
| `user`            | Thông tin người dùng hiện tại |
| `accessToken`     | Token đăng nhập               |
| `isAuthenticated` | Trạng thái đã đăng nhập       |
| ...               | ...                           |

**Lưu ý:** Không nên đưa tất cả dữ liệu vào store.

Ví dụ không cần thiết:

```text
facility.store.ts
booking.store.ts
location.store.ts
```

Nếu dữ liệu chỉ được dùng trong một trang, ưu tiên:

```ts
useState();
```

### 2.2.6. `hooks/`

Chứa **Custom React Hooks**.

Ban đầu có thể chỉ cần:

```text
hooks/
└── useAuth.ts
```

`useAuth.ts`

Đóng gói logic liên quan đến xác thực.

**Nguyên tắc:** Chỉ tạo Custom Hook khi có logic cần tái sử dụng. Không cần tạo hook cho mọi chức năng.

### 2.2.7. `schemas/`

Chứa các schema validation, ví dụ sử dụng Zod.

```text
schemas/
├── auth.schema.ts
├── booking.schema.ts
└── facility.schema.ts
```

| File                 | Dùng để validate             |
| -------------------- | ---------------------------- |
| `auth.schema.ts`     | Form đăng nhập, đổi mật khẩu |
| `booking.schema.ts`  | Form đặt phòng               |
| `facility.schema.ts` | Form tạo / cập nhật facility |

Ví dụ luồng:

```text
Người dùng nhập Form
        │
        ▼
React Hook Form
        │
        ▼
Zod Schema
        │
   ┌────┴────┐
   │         │
 Không hợp lệ Hợp lệ
   │         │
   ▼         ▼
Hiện lỗi    Gọi API
```

### 2.2.8. `types/`

Chứa các TypeScript Type và Interface dùng chung.

```text
types/
├── auth.ts
├── user.ts
├── booking.ts
├── facility.ts
└── notification.ts
```

| File         | Dữ liệu mô tả               |
| ------------ | --------------------------- |
| `auth.ts`    | Request / response xác thực |
| `user.ts`    | Người dùng                  |
| `booking.ts` | Thông tin đặt phòng         |
| ...          | ...                         |

**Nguyên tắc:** Không viết lại cùng một interface ở nhiều Page khác nhau.

### 2.2.9. `utils/`

Chứa các hàm tiện ích thuần túy.

```text
utils/
├── formatDate.ts
└── cn.ts
```

| File            | Chức năng              |
| --------------- | ---------------------- |
| `formatDate.ts` | Format ngày giờ        |
| `cn.ts`         | Gép các Tailwind class |

`formatDate.ts`

Ví dụ:

```text
2026-08-17T10:30:00Z
        ↓
17/08/2026 17:30
```

`cn.ts`

Thường dùng với Shadcn/ui để kết hợp class:

```ts
cn("px-4 py-2", isActive && "font-bold");
```

**Nguyễn tắc:** `utils/` chỉ nên chứa các hàm hỗ trợ, không chứa API hoặc React Component.

### 2.2.10. `constants/`

Chứa các giá trị cố định dùng chung.

```text
constants/
└── roles.ts
```

`roles.ts`

Ví dụ:

```ts
export const ROLES = {
  ADMIN: "ADMIN",
  LECTURER: "LECTURER",
} as const;
```

Mục đích:

```text
Không nên:
if (user.role === "ADMIN")

Viết ở nhiều nơi
```

Nên:

```ts
if (user.role === ROLES.ADMIN)
```

### 2.2.11. `routes/`

Chứa cấu hình các route của ứng dụng.

Ban đầu:

```text
routes/
└── index.tsx
```

`routes/index.tsx`

Quản lý việc:

```text
URL
 ↓
Page
```

Ví dụ:

```text
/login
    ↓
LoginPage

/lecturer/facilities
    ↓
FacilitiesPage

/admin/bookings
    ↓
BookingManagementPage
```

Sau này nếu file quá lớn mới tách:

```text
routes/
├── index.tsx
├── ProtectedRoute.tsx
├── LecturerRoutes.tsx
└── AdminRoutes.tsx
```

### 2.2.12. `layouts/`

Chứa các khung giao diện lớn, quyết định cách các Page được bao quanh.

```text
layouts/
├── AuthLayout.tsx
└── MainLayout.tsx
```

`AuthLayout.tsx`

Dùng cho các trang:

```text
LoginPage
RequestAccountPage
ChangePasswordPage
```

Ví dụ:

```text
┌──────────────────────────────────┐
│            Logo                  │
│                                  │
│       [ Nội dung trang ]         │
│                                  │
└──────────────────────────────────┘
```

`MainLayout.tsx`

Dùng sau khi người dùng đăng nhập.

Ví dụ:

```text
┌─────────────────────────────────────────────────┐
│ Header                                          │
├───────────────┬─────────────────────────────────┤
│               │                                 │
│ Sidebar       │          Page Content           │
│               │                                 │
│               │                                 │
└───────────────┴─────────────────────────────────┘
```

Các Page như:

```text
DashboardPage
FacilitiesPage
BookingHistoryPage
FacilityManagementPage
```

sẽ được hiện thị bên trong `MainLayout`.

### 2.2.13. `App.tsx`

Đây là component gốc của ứng dụng.

Trách nhiệm chính:

- Khởi tạo cấu trúc ứng dụng
- Render Router
- Có thể chứa các Provider cấp cao nếu cần

**Luồng:**

```text
main.tsx
   │
   ▼
App.tsx
   │
   ▼
Router
   │
   ├── AuthLayout
   │      │
   │      └── LoginPage
   │
   └── MainLayout
          │
          ├── Lecturer Pages
          └── Admin Pages
```

### 2.2.14. `main.tsx`

Đây là điểm khởi đầu đầu tiên của ứng dụng React.

Nhiệm vụ chính:

1. Tìm phần tử `root` trong HTML
2. Khởi tạo React
3. Render `App.tsx`

Luồng khởi động:

```text
index.html
    │
    ▼
main.tsx
    │
    ▼
App.tsx
    │
    ▼
Routes
    │
    ▼
Layout
    │
    ▼
Page
    │
    ▼
Components
```

Có thể hiểu `main.tsx` là điểm khởi động ứng dụng, còn `App.tsx` là component gốc quản lý cấu trúc ứng dụng.

### 2.2.15. `index.css`

File CSS golbal của toàn bộ ứng dụng.

Thường chứa:

- Import TailwindCSS
- CSS reset hoặc base style
- Biến CSS golbal
- Các style áp dụng cho toàn bộ ứng dụng

Ví dụ:

```text
@import "tailwindcss";
```

Không nên viết CSS riêng của từng Page quá nhiều trong file này.

### 2.2.16. Nguyên tắc quyết định đặt file vào đâu

| Loại file                 | Đặt ở đâu            |
| ------------------------- | -------------------- |
| Một màn hình hoàn chỉnh   | `pages/`             |
| Component UI cơ bản       | `components/ui/`     |
| Component dùng chung      | `components/common/` |
| Header, Sidebar           | `components/layout/` |
| Khung giao diện lớn       | `layouts/`           |
| Gọi API                   | `services/`          |
| Global state              | `stores/`            |
| Custom React Hook         | `hooks/`             |
| Zod validation            | `schemas/`           |
| TypeScript Type/Interface | `types/`             |
| Hàm tiện ích              | `utils/`             |
| Giá trị cố định           | `constants/`         |
| Cấu hình URL và Router    | `routes/`            |
| Hình ảnh, icon            | `assets/`            |

### 2.2.17. Luồng hoạt động tổng thể

```text
main.tsx
    │
    ▼
App.tsx
    │
    ▼
routes/
    │
    ▼
layouts/
    │
    ▼
pages/
    │
    ├── components/
    │
    ├── schemas/
    │
    ├── hooks/
    │
    └── services/
            │
            ▼
         Backend API
```

Luồng một chức năng cụ thể: Đặt phòng

```text
CreateBookingPage.tsx
        │
        ├── sử dụng components/
        │
        ├── sử dụng booking.schema.ts
        │
        └── gọi booking.service.ts
                    │
                    ▼
              Axios api.ts
                    │
                    ▼
             POST /api/bookings
                    │
                    ▼
                 Backend
```

## 2.3. Luồng tư duy

```text
Page
  ↓
Component
  ↓
Service gọi API
  ↓
Backend
```

# 3. Backend Structure

## 3.1. Cấu trúc thư mục

```text
backend/
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
│
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.js
│
├── src/
│   │
│   ├── app.js
│   ├── server.js
│   │
│   ├── config/
│   │   ├── env.js
│   │   └── database.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── facility.controller.js
│   │   ├── booking.controller.js
│   │   ├── notification.controller.js
│   │   └── location.controller.js
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── facility.service.js
│   │   ├── booking.service.js
│   │   ├── notification.service.js
│   │   └── location.service.js
│   │
│   ├── repositories/
│   │   ├── user.repository.js
│   │   ├── facility.repository.js
│   │   ├── booking.repository.js
│   │   ├── notification.repository.js
│   │   └── location.repository.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   ├── facility.validator.js
│   │   ├── booking.validator.js
│   │   └── location.validator.js
│   │
│   ├── routes/
│   │   ├── index.js
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── facility.routes.js
│   │   ├── booking.routes.js
│   │   ├── notification.routes.js
│   │   └── location.routes.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── validate.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   ├── notFound.middleware.js
│   │   └── error.middleware.js
│   │
│   ├── constants/
│   │   ├── roles.js
│   │   ├── bookingStatus.js
│   │   └── notificationTypes.js
│   │
│   ├── utils/
│   │   ├── token.js
│   │   ├── password.js
│   │   └── pagination.js
│   │
│   ├── errors/
│   │   └── AppError.js
│   │
│   └── logger/
│       └── logger.js
│
└── tests/
    │
    ├── unit/
    │   ├── auth.service.test.js
    │   ├── booking.service.test.js
    │   └── facility.service.test.js
    │
    ├── integration/
    │   ├── auth.api.test.js
    │   ├── booking.api.test.js
    │   └── facility.api.test.js
    │
    ├── fixtures/
    │   ├── users.json
    │   ├── facilities.json
    │   └── bookings.json
    │
    └── setup.js
```

## 3.2. Mô tả cấu trúc

### 3.2.1. Phần gốc của Backend

```text
backend/
├── .env
├── .env.example
├── package.json
├── tsconfig.json
```

| File            | Chức năng                         |
| --------------- | --------------------------------- |
| `.env`          | Lưu biến môi trường thật          |
| `.env.example`  | Mẫu tên các biến môi trường       |
| `package.json`  | Thông tin project và dependencies |
| `tsconfig.json` | Cấu hình TypeScript               |

Ví dụ `.env.example:`

```env
PORT=
DATABASE_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
```

Không commit `.env` lên GitHub.

### 3.2.2. `prisma/`

```text
prisma/
├── schema.prisma
├── migrations/
└── seed.js
```

`schema.prisma`

Nơi định nghĩa các model Database

Nơi định nghĩa các model Database.

Ví dụ CompusBook có thể có:

```text
User
Facility
Location
Booking
Notification
```

Luồng:

```text
schema.prisma
      │
      ▼
Prisma
      │
      ▼
PostgreSQL
```

`migrations/`

Prisma tự tạo khi chạy:

```bash
npx prisma migrate dev --name create_booking_table
```

`seed.js`

Sinh dữ liệu mẫu.

Ví dụ:

```text
Admin
Lecturer
10 Facilities
5 Locations
20 Bookings
```

### 3.2.3. `app.js` và `server.js`

`app.js`

Chỉ chịu trách nhiệm cấu hình Express

```text
app.js
│
├── express.json()
├── cors()
├── routes
├── notFound middleware
└── error middleware
```

Luồng:

```text
Request
   ↓
Middleware
   ↓
Routes
   ↓
Controller
```

`server.js`

Chị trách nhiệm khởi động server.

```text
server.js
   │
   ├── import app
   │
   ├── connect database
   │
   └── app.listen(PORT)
```

Có thể hiểu đơn giản:

```text
server.js = Khởi động Backend
app.js    = Cấu hình Backend
```

Tương tự frontend:

```text
main.tsx = Khởi động React
App.tsx  = Cấu hình ứng dụng React
```

### 3.2.4. `config/`

```text
config/
├── env.js
└── database.js
```

`env.js`

Quản lý biến môi trường.

```text
.env
  ↓
env.js
  ↓
Sử dụng trong ứng dụng
```

Ví dụ:

```js
export const env = {
  PORT: process.env.PORT,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
};
```

`database.js`

Khởi tạo Prisma Client

```text
database.js
     ↓
Prisma Client
     ↓
Database
```

Ví dụ các Repository dùng chung:

```text
user.repository.js
facility.repository.js
booking.repository.js
       │
       ▼
database.js
       │
       ▼
PostgreSQL
```

### 3.2.5. `controllers/`

```text
controllers/
├── auth.controller.js
├── user.controller.js
├── facility.controller.js
├── booking.controller.js
├── notification.controller.js
└── location.controller.js
```

Controller nhận `Request` và trả `Response`.

Ví dụ:

```text
POST /api/bookings
        │
        ▼
booking.controller.js
```

Controller không nên chứa toàn bộ business logic.

Nó chỉ nên làm:

```text
Request
   ↓
Lấy dữ liệu từ req
   ↓
Gọi Service
   ↓
Trả Response
```

Ví dụ:

```js
export const createBooking = async (req, res) => {
  const booking = await bookingService.create(req.user.id, req.body);

  res.status(201).json({
    success: true,
    data: booking,
  });
};
```

### 3.2.6. `services/`

```text
services/
├── auth.service.js
├── user.service.js
├── facility.service.js
├── booking.service.js
├── notification.service.js
└── location.service.js
```

Đây là nơi chứa business logic.

ví dụ `booking.service.js` có thể kiểm tra:

```text
Người dùng có quyền đặt không?
        │
        ▼
Facility có tồn tại không?
        │
        ▼
Thời gian có bị trùng không?
        │
        ▼
Tạo Booking
        │
        ▼
Tạo Notification
```

Đây mới là nơi xử lý nghiệp vụ chính.

### 3.2.7. `repositories/`

```text
repositories/
├── user.repository.js
├── facility.repository.js
├── booking.repository.js
├── notification.repository.js
└── location.repository.js
```

Repository chỉ chịu trách nhiệm làm việc với Database.

Ví dụ:

```text
booking.service.js
       │
       ▼
booking.repository.js
       │
       ▼
Prisma
       │
       ▼
PostgreSQL
```

Repository không nên kiểm tra nghiệp vụ kiểu:

```text
Có được phép đặt không?
Có trùng lịch không?
```

Những việc đó thuộc `service`.

Repository chỉ làm:

```text
findById()
findMany()
create()
update()
delete()
```

Ví dụ:

```js
export const findById = (id) => {
  return prisma.booking.findUnique({
    where: { id },
  });
};
```

### 3.2.8. `validators/`

```text
validators/
├── auth.validator.js
├── user.validator.js
├── facility.validator.js
├── booking.validator.js
└── location.validator.js
```

Chứa schema validation.

Nếu dùng Zod:

```text
Request Body
     │
     ▼
Zod Validator
     │
 ┌───┴────┐
 │        │
Lỗi    Hợp lệ
 │        │
 ▼        ▼
400    Controller
```

Ví dụ `booking.validator.js`

```js
export const createBookingSchema = z.object({
  facilityId: z.string().uuid(),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
});
```

Một file validator có thể chứa nhiều schema:

```text
booking.validator.js
├── createBookingSchema
├── updateBookingSchema
└── approveBookingSchema
```

Vì vậy không cần DTO folder riêng ở giai đoạn này.

### 3.2.9. `routes/`

```text
routes/
├── index.js
├── auth.routes.js
├── user.routes.js
├── facility.routes.js
├── booking.routes.js
├── notification.routes.js
└── location.routes.js
```

Routes quyết định:

```text
HTTP Method + URL
        ↓
Middleware
        ↓
Controller
```

Ví dụ:

```text
POST /api/bookings
        ↓
authMiddleware
        ↓
validateMiddleware
        ↓
bookingController.create
```

`routes/index.js`

Gộp toàn bộ route.

```text
routes/index.js
      │
      ├── /auth
      ├── /users
      ├── /facilities
      ├── /bookings
      ├── /locations
      └── /notifications
```

Ví dụ:

```text
/api/auth/login
/api/users/me
/api/facilities
/api/bookings
/api/locations
```

### 3.2.10. `middleware/`

```text
middleware/
├── auth.middleware.js
├── role.middleware.js
├── validate.middleware.js
├── rateLimit.middleware.js
├── notFound.middleware.js
└── error.middleware.js
```

`auth.middleware.js`

Kiểm tra đăng nhập.

```text
Request
   ↓
JWT Token
   ↓
Valid?
 ┌──┴──┐
No     Yes
│       │
401   next()
```

`role.middleware.js`

Kiểm tra quyền.

Ví dụ:

```text
ADMIN
LECTURER
```

Luồng:

```text
Request
   ↓
authMiddleware
   ↓
roleMiddleware("ADMIN")
   ↓
Controller
```

`validate.middleware.js`

Dùng chung với Zod Validator

Thay vì viết validate ở từng controller.

```text
Route
 ↓
validate(schema)
 ↓
Controller
```

`notFound.middleware.js`

Xử lý API không tồn tại.

```text
GET /api/abc
     ↓
404 Not Found
```

`error.middleware.js`

Xử lý lỗi tập trung.

```text
Controller
Service
Repository
    │
    ▼
 throw Error
    │
    ▼
error.middleware.js
```

### 3.2.11. `constants/`

```text
constants/
├── roles.js
├── bookingStatus.js
└── notificationTypes.js
```

Chứa các giá trị cố định dùng chung, tương tự `constants/` của frontend.

Ví dụ:

```js
export const ROLES = {
  ADMIN: "ADMIN",
  LECTURER: "LECTURER",
};
```

### 3.2.12. `utils/`

```text
utils/
├── token.js
├── password.js
└── pagination.js
```

Chứa các hàm tiện ích có thể tái sử dụng.

`token.js`

```text
generateAccessToken()
generateRefreshToken()
verifyToken()
```

`password.js`

```text
hashPassword()
comparePassword()
```

### 3.2.13. `errors/`

```text
errors/
└── AppError.js
```

Tạo lỗi có cấu trúc thống nhất.

Ví dụ:

```js
throw new AppError("Facility not found", 404);
```

Sau đó:

```text
Service
   ↓
throw AppError
   ↓
error.middleware.js
   ↓
Response
```

### 3.2.14. `logger/`

```text
logger/
└── logger.js
```

Dùng để ghi log.

Ví dụ:

```text
Application started
Database connected
Error occurred
```

**Lưu ý:** Nếu project chưa cần logging phức tạp thì bạn có thể chưa cần tạo thư mục này ngay.

### 3.2.15. `tests/`

```text
tests/
├── unit/
├── integration/
├── fixtures/
└── setup.js
```

`unit/`

Test từng phần riêng biệt

```text
auth.service.test.js
booking.service.test.js
facility.service.test.js
```

Ví dụ:

```text
booking.service.create()
```

`integration/`

Test toàn bộ API.

```text
POST /api/bookings
GET /api/facilities
POST /api/auth/login
```

Luồng:

```text
Request
 ↓
Route
 ↓
Middleware
 ↓
Controller
 ↓
Service
 ↓
Repository
```

`fixtures/`

Dữ liệu dùng chung cho test

```text
users.json
facilities.json
bookings.json
```

### 3.2.16. Luồng hoạt động tổng thể

```text
Client / Frontend
       │
       ▼
routes/
       │
       ▼
middleware/
       │
       ▼
controllers/
       │
       ▼
services/
       │
       ▼
repositories/
       │
       ▼
Prisma
       │
       ▼
PostgreSQL
```

Ví dụ với chức năng đặt phòng:

```text
CreateBookingPage.tsx
        │
        ▼
booking.service.ts
        │
        ▼
POST /api/bookings
        │
        ▼
booking.routes.js
        │
        ├── auth.middleware.js
        │
        └── validate.middleware.js
                    │
                    ▼
           booking.controller.js
                    │
                    ▼
            booking.service.js
                    │
          ┌─────────┴──────────┐
          │                    │
          ▼                    ▼
facility.repository.js  booking.repository.js
          │                    │
          └─────────┬──────────┘
                    ▼
                  Prisma
                    │
                    ▼
                 Database
```

### 3.2.17. Nguyên tắc quyết định đặt file vào đâu

| Loại                            | Đặt ở đâu       |
| ------------------------------- | --------------- |
| Nhận request, trả response      | `controllers/`  |
| Business logic                  | `services/`     |
| Truy vấn database               | `repositories/` |
| Validate dữ liệu                | `validators/`   |
| Định nghĩa API endpoint         | `routes/`       |
| Xử lý chung trước / sau request | `middleware/`   |
| Cấu hình                        | `config/`       |
| Giá trị cố định                 | `constants/`    |
| Hàm tiện ích                    | `utils`         |
| Custom Error                    | `errors/`       |
| Database schema / migration     | `prisma/`       |
| Test                            | `test/`         |

# 4. Cách tư duy

Frontend

```text
Page
 ↓
Service gọi API
 ↓
Backend
```

Backend

```text
Route
 ↓
Middleware
 ↓
Controller
 ↓
Service
 ↓
Repository
 ↓
Database
```

CampusBook

```text
FRONTEND                         BACKEND

Page
  │
  ▼
Service
  │
  ▼
Axios
  │
  │ HTTP Request
  └──────────────────────► Route
                                │
                                ▼
                           Middleware
                                │
                                ▼
                           Controller
                                │
                                ▼
                             Service
                                │
                                ▼
                           Repository
                                │
                                ▼
                             Database
```
