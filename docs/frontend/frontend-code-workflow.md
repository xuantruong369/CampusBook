# FRONTEND CODE WORKFLOW — CAMPUSBOOK

> Quy trình chuẩn để phân tích, thiết kế, viết code, kiểm thử và review Frontend cho dự án CampusBook.

---

# 1. Mục tiêu

Tài liệu này quy định quy trình thống nhất khi phát triển Frontend CampusBook.

Mục tiêu:

- Code đúng theo API và nghiệp vụ Backend.
- Phân chia trách nhiệm rõ ràng giữa các thư mục.
- Hạn chế Page quá lớn.
- Hạn chế business logic nằm trực tiếp trong UI.
- Tái sử dụng component hợp lý.
- Không tạo Store, Hook, Service hoặc Component khi không cần thiết.
- Xử lý đầy đủ Loading / Success / Empty / Error.
- Có quy trình cho Form, CRUD, Authentication, Authorization, Search, Filter, Pagination, Dialog, Upload...
- Dễ kiểm thử.
- Dễ bảo trì.
- Dễ mở rộng.
- Dễ trình bày trong báo cáo đồ án.

---

# 2. Cấu trúc thư mục

```text
src/
│
├── assets/
│   ├── images/
│   └── icons/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── ui/
│   └── features/
│       ├── auth/
│       ├── booking/
│       ├── facility/
│       └── user/
│
├── pages/
│   ├── auth/
│   ├── lecturer/
│   └── admin/
│
├── services/
│
├── config/
│
├── stores/
│
├── lib/
│
├── hooks/
│
├── schemas/
│
├── types/
│
├── utils/
│
├── constants/
│
├── routes/
│
├── layouts/
│
├── App.tsx
│
├── main.tsx
│
└── index.css
```

---

# 3. Nguyên tắc kiến trúc tổng thể

Luồng xử lý chính:

```mermaid
flowchart TD
    A[Requirement] --> B[Use Case]
    B --> C[API Contract]
    C --> D[Types / Schemas / Constants]
    D --> E[Service]
    E --> F[Hook]
    F --> G[Feature Components]
    G --> H[Page]
    H --> I[Route]
    I --> J[Layout]
    J --> K[Application]
```

Dependency chính:

```mermaid
flowchart LR
    Page[Pages] --> Feature[Feature Components]
    Page --> Hook[Hooks]
    Feature --> Hook
    Hook --> Service[Services]
    Service --> Lib[Lib / API Client]
    Hook --> Store[Stores]
    Feature --> UI[UI Components]
    Feature --> Common[Common Components]

    Types[Types] -.-> Page
    Types -.-> Feature
    Types -.-> Service
    Schema[Schemas] -.-> Feature
    Constants[Constants] -.-> Page
    Utils[Utils] -.-> Feature
```

```mermaid
flowchart TD
    Pages["pages"]
    Layouts["layouts"]
    Features["components/features"]
    Common["components/common"]
    UI["components/ui"]

    Services["services"]
    Stores["stores"]
    Hooks["hooks"]
    Schemas["schemas"]
    Types["types"]
    Constants["constants"]
    Utils["utils"]
    Config["config"]
    Lib["lib"]

    Pages --> Layouts
    Pages --> Features

    Layouts --> Common
    Layouts --> UI

    Features --> Common
    Features --> UI

    Features --> Hooks
    Features --> Schemas
    Features --> Services
    Features --> Stores
    Features --> Types
    Features --> Constants
    Features --> Utils

    Services --> Config
    Services --> Lib
    Services --> Types

    Hooks --> Services
    Hooks --> Stores

    Stores --> Types
    Stores --> Constants
```

Nguyên tắc:

```text
Page
 ↓
Hook
 ↓
Service
 ↓
API

Page
 ↓
Feature Component
 ↓
UI Component
```

Không nên:

```text
Page
 ↓
Axios trực tiếp
 ↓
API
```

trừ trường hợp rất đơn giản và có lý do rõ ràng.

---

# 4. Trách nhiệm của từng thư mục

## 4.1. `assets/`

Chứa tài nguyên tĩnh.

```text
assets/
├── images/
└── icons/
```

Ví dụ:

```text
assets/images/logo.png
assets/images/empty-booking.png
assets/icons/logo.svg
```

Không đặt:

- API logic.
- Business logic.
- Store.
- Service.
- Page.

---

# 5. `components/ui/`

Chứa UI primitive hoặc component UI cơ bản.

Ví dụ:

```text
components/ui/
├── button.tsx
├── input.tsx
├── textarea.tsx
├── select.tsx
├── dialog.tsx
├── alert-dialog.tsx
├── table.tsx
├── dropdown-menu.tsx
├── tabs.tsx
└── ...
```

Đặc điểm:

- Không biết nghiệp vụ CampusBook.
- Không gọi API.
- Không biết Lecturer/Admin.
- Không biết Booking/Facility.
- Có thể tái sử dụng ở nhiều feature.

Ví dụ:

```tsx
<Button>Đặt phòng</Button>
```

Không nên:

```tsx
<BookingButton />
```

trong `components/ui`.

---

# 6. `components/common/`

Chứa component dùng chung cho nhiều feature.

Ví dụ:

```text
components/common/
├── SearchInput.tsx
├── Pagination.tsx
├── Loading.tsx
├── EmptyState.tsx
├── ErrorState.tsx
├── ConfirmDialog.tsx
├── DataTable.tsx
└── StatusBadge.tsx
```

Ví dụ:

`Pagination` được dùng cho:

```text
Booking
Facility
User
Account Request
```

thì đặt:

```text
components/common/Pagination.tsx
```

Không đặt các component nghiệp vụ riêng biệt vào `common`.

Sai:

```text
components/common/BookingForm.tsx
```

Đúng:

```text
components/features/booking/BookingForm.tsx
```

---

# 7. `components/layout/`

Chứa các thành phần bên trong Layout.

Ví dụ:

```text
components/layout/
├── Header.tsx
├── Sidebar.tsx
├── Breadcrumb.tsx
├── UserMenu.tsx
└── Navigation.tsx
```

Phân biệt:

```text
layouts/
→ toàn bộ bố cục của một khu vực

components/layout/
→ các thành phần bên trong bố cục
```

Ví dụ:

```text
AdminLayout
├── Sidebar
├── Header
├── Breadcrumb
└── Outlet
```

---

# 8. `components/features/`

Chứa component thuộc riêng một nghiệp vụ.

Ví dụ:

```text
components/features/
├── auth/
│   ├── LoginForm.tsx
│   └── ChangePasswordForm.tsx
│
├── booking/
│   ├── BookingForm.tsx
│   ├── BookingTable.tsx
│   ├── BookingCalendar.tsx
│   ├── BookingDetail.tsx
│   ├── BookingStatusBadge.tsx
│   └── BookingConflictDialog.tsx
│
├── facility/
│   ├── FacilityForm.tsx
│   ├── FacilityTable.tsx
│   └── FacilityDetail.tsx
│
└── user/
    ├── UserTable.tsx
    └── UserDetail.tsx
```

Nguyên tắc:

```text
UI dùng chung
→ components/ui

Component dùng nhiều feature
→ components/common

Component thuộc layout
→ components/layout

Component thuộc nghiệp vụ
→ components/features/<feature>
```

---

# 9. `pages/`

Chứa các màn hình tương ứng với route.

```text
pages/
├── auth/
│   └── LoginPage.tsx
│
├── lecturer/
│   ├── DashboardPage.tsx
│   ├── BookingPage.tsx
│   └── BookingHistoryPage.tsx
│
└── admin/
    ├── DashboardPage.tsx
    ├── BookingManagementPage.tsx
    ├── FacilityManagementPage.tsx
    └── UserManagementPage.tsx
```

Page chịu trách nhiệm:

- Kết hợp component.
- Sử dụng hook.
- Quản lý page-level state.
- Điều phối dữ liệu.
- Điều hướng.

Page không nên chứa:

- Axios request trực tiếp.
- Business logic quá lớn.
- Validation quá dài.
- Component con quá lớn.
- Hàng trăm dòng logic không liên quan đến composition.

---

# 10. `layouts/`

Chứa layout cấp route.

Ví dụ:

```text
layouts/
├── AuthLayout.tsx
├── LecturerLayout.tsx
└── AdminLayout.tsx
```

Luồng:

```mermaid
flowchart TD
    R[Route] --> G[Guard]
    G --> L[Layout]
    L --> P[Page]
```

Ví dụ:

```text
/admin/bookings
       ↓
AdminRoute
       ↓
AdminLayout
       ↓
BookingManagementPage
```

---

# 11. `services/`

Chứa logic giao tiếp với Backend API.

Ví dụ:

```text
services/
├── auth.service.ts
├── booking.service.ts
├── facility.service.ts
└── user.service.ts
```

Ví dụ:

```ts
export const bookingService = {
  getList: async () => {},
  getById: async (id: string) => {},
  create: async (data: CreateBookingRequest) => {},
  cancel: async (id: string) => {},
};
```

Service chịu trách nhiệm:

- Gọi API.
- Truyền request.
- Nhận response.
- Chuẩn hóa giao tiếp với Backend.

Service không nên chịu trách nhiệm:

- Render UI.
- Mở Dialog.
- Hiển thị Toast.
- Điều hướng Page.

---

# 12. `config/`

Chứa cấu hình ứng dụng.

Ví dụ:

```text
config/
├── api.ts
├── env.ts
└── app.ts
```

Có thể chứa:

```text
API_BASE_URL
APP_NAME
ENVIRONMENT
```

Không nên rải:

```ts
"http://localhost:5001";
```

khắp project.

---

# 13. `lib/`

Chứa các thành phần hạ tầng/thư viện dùng chung.

Ví dụ:

```text
lib/
├── axios.ts
├── utils.ts
└── query-client.ts
```

Ví dụ:

```text
Axios instance
    ↓
Services
    ↓
Hooks
    ↓
Pages
```

Không đặt business service vào `lib`.

Sai:

```text
lib/bookingService.ts
```

Đúng:

```text
services/booking.service.ts
```

---

# 14. `stores/`

Chứa Global State.

Ví dụ:

```text
stores/
└── auth.store.ts
```

Có thể chứa:

```text
currentUser
isAuthenticated
login
logout
```

Không phải dữ liệu nào cũng cần Store.

Ví dụ:

```tsx
const [open, setOpen] = useState(false);
```

cho Dialog thì không cần Zustand.

Nguyên tắc:

```text
State chỉ dùng trong một component
→ useState

State dùng trong một feature
→ local state / hook

State cần chia sẻ toàn ứng dụng
→ store
```

---

# 15. `hooks/`

Chứa React Hook có thể tái sử dụng hoặc đóng gói logic.

Ví dụ:

```text
hooks/
├── useAuth.ts
├── useBookings.ts
├── useFacilities.ts
└── useDebounce.ts
```

Luồng:

```text
Page
 ↓
useBookings()
 ↓
bookingService
 ↓
API
```

Page không cần biết Axios hoạt động thế nào.

---

# 16. `schemas/`

Chứa validation schema.

Ví dụ:

```text
schemas/
├── auth.schema.ts
├── booking.schema.ts
└── facility.schema.ts
```

Dùng Zod + React Hook Form.

Ví dụ:

```ts
const bookingSchema = z.object({
  facilityId: z.string().min(1),
  startAt: z.string(),
  endAt: z.string(),
  purpose: z.string().min(1),
});
```

Phân biệt:

```text
types/
→ dữ liệu có hình dạng như thế nào?

schemas/
→ dữ liệu người dùng nhập có hợp lệ không?
```

---

# 17. `types/`

Chứa TypeScript type/interface.

Ví dụ:

```text
types/
├── auth.ts
├── booking.ts
├── facility.ts
└── user.ts
```

```text
src/
└── types/
    ├── user.ts          # Chứa các interface cốt lõi của đối tượng (User, Product...)
    └── api/
        ├── common.ts    # Các type chung của hệ thống API (Pagination, BaseResponse...)
        └── user.ts      # Type dành riêng cho API của module User (Request/Response)
```

Ví dụ:

```ts
export interface Booking {
  id: string;
  facilityId: string;
  startAt: string;
  endAt: string;
  purpose: string;
  status: BookingStatus;
}
```

---

# 18. `constants/`

Chứa giá trị cố định có ý nghĩa.

Ví dụ:

```text
constants/
├── booking.ts
├── roles.ts
└── routes.ts
```

Ví dụ:

```ts
export const BOOKING_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const;
```

Không nên rải string nghiệp vụ khắp code.

---

# 19. `utils/`

Chứa các hàm thuần dùng chung.

Ví dụ:

```text
utils/
├── date.ts
├── format.ts
└── validation.ts
```

Ví dụ:

```text
formatDate()
formatDateTime()
formatCurrency()
```

Không đặt business operation vào `utils`.

Sai:

```text
utils/createBooking.ts
```

Đúng:

```text
services/booking.service.ts
```

---

# 20. `routes/`

Chứa cấu hình routing.

Ví dụ:

```text
routes/
├── index.tsx
├── auth.routes.tsx
├── lecturer.routes.tsx
└── admin.routes.tsx
```

Luồng:

```text
URL
 ↓
Router
 ↓
Guard
 ↓
Layout
 ↓
Page
```

---

# 21. `App.tsx`

Là điểm kết nối ứng dụng.

Có thể chứa:

- Router.
- Provider.
- Global configuration.

Không nên biến `App.tsx` thành nơi chứa toàn bộ logic ứng dụng.

---

# 22. `main.tsx`

Điểm khởi động React.

```text
main.tsx
 ↓
App.tsx
 ↓
Router / Provider
 ↓
Application
```

---

# 23. Quy trình tổng quát khi nhận một Task

Mọi task frontend nên bắt đầu bằng quy trình sau:

```mermaid
flowchart TD
    A[Nhận Requirement] --> B[Phân tích Use Case]
    B --> C[Kiểm tra API Contract]
    C --> D[Xác định Request / Response]
    D --> E[Xác định Types]
    E --> F{Có Form?}
    F -->|Có| G[Tạo Schema]
    F -->|Không| H[Xác định State]
    G --> H
    H --> I[Xác định Constants]
    I --> J[Xác định Component]
    J --> K{Có API?}
    K -->|Có| L[Tạo Service]
    K -->|Không| M[Bỏ qua Service]
    L --> N{Có Logic React dùng lại?}
    M --> N
    N -->|Có| O[Tạo Hook]
    N -->|Không| P[Bỏ qua Hook]
    O --> Q[Tạo Feature Component]
    P --> Q
    Q --> R[Tạo Page]
    R --> S[Cấu hình Route]
    S --> T[Xử lý Loading]
    T --> U[Xử lý Empty]
    U --> V[Xử lý Error]
    V --> W[Xử lý Success]
    W --> X[Test]
    X --> Y[Review]
```

---

# 24. Bước 1 — Phân tích Requirement

Trước khi code phải trả lời:

```text
1. Người dùng nào thực hiện?
2. Người dùng muốn làm gì?
3. Dữ liệu đầu vào là gì?
4. Dữ liệu đầu ra là gì?
5. API nào được sử dụng?
6. Có validation không?
7. Có quyền truy cập không?
8. Có trạng thái đặc biệt không?
9. Có lỗi nghiệp vụ không?
10. Sau khi thành công thì UI thay đổi thế nào?
```

Ví dụ:

```text
Use Case:
Lecturer đặt phòng.

Actor:
LECTURER

Input:
facilityId
startAt
endAt
purpose

Output:
Booking

API:
POST /bookings

Business rules:
- thời gian hợp lệ
- không conflict
- nằm trong khoảng cho phép
- AUTO → CONFIRMED
- APPROVAL → PENDING
```

---

# 25. Bước 2 — Kiểm tra API Contract

Không được tự đoán API.

Phải xác định:

```text
HTTP Method
Endpoint
Path Params
Query Params
Request Body
Response
HTTP Status
Error Response
Authentication
Authorization
```

Ví dụ:

```text
POST /bookings

Request:
{
  facilityId,
  startAt,
  endAt,
  purpose
}

Success:
201

Conflict:
409

Unauthorized:
401

Forbidden:
403
```

Frontend phải code dựa trên contract thực tế.

---

# 26. Bước 3 — Xác định Data Model

Từ API xác định:

```text
Request Type
Response Type
Enum
Pagination
Filter
Sort
Error
```

Ví dụ:

```text
types/booking.ts
```

---

# 27. Bước 4 — Xác định Validation

Nếu người dùng nhập dữ liệu:

```text
Form
 ↓
Schema
 ↓
React Hook Form
```

Ví dụ:

```text
BookingForm
 ↓
bookingSchema
 ↓
React Hook Form
 ↓
submit
```

Không nên chỉ kiểm tra bằng:

```ts
if (!value) {
}
```

khi form có nhiều rule.

---

# 28. Bước 5 — Xác định State

Phân loại state:

```mermaid
flowchart TD
    A[State] --> B{Phạm vi?}
    B -->|Một Component| C[useState]
    B -->|Một Feature| D[Local State / Hook]
    B -->|Toàn ứng dụng| E[Zustand Store]
```

Ví dụ Local State:

```text
Dialog open
Selected tab
Temporary input
Dropdown open
```

Ví dụ Global State:

```text
Current User
Authentication
Application preferences
```

Không đưa mọi state vào Zustand.

---

# 29. Bước 6 — Xác định Component

Phân loại:

```text
UI primitive
→ components/ui

Reusable component
→ components/common

Layout component
→ components/layout

Business component
→ components/features
```

---

# 30. Bước 7 — Tạo Service

Nếu feature sử dụng API:

```text
services/<feature>.service.ts
```

Ví dụ:

```text
services/booking.service.ts
```

Service chịu trách nhiệm giao tiếp với API.

---

# 31. Bước 8 — Tạo Hook

Chỉ tạo Hook khi cần.

Ví dụ:

```text
useBookings()
useBooking()
useCreateBooking()
```

Hook phù hợp khi:

- Có data fetching.
- Có logic React.
- Có state liên quan.
- Có logic cần tái sử dụng.
- Muốn Page không phải biết chi tiết service.

Không tạo Hook chỉ để bọc một dòng code vô nghĩa.

---

# 32. Bước 9 — Tạo Feature Component

Ví dụ Booking:

```text
components/features/booking/
├── BookingForm.tsx
├── BookingTable.tsx
├── BookingCalendar.tsx
├── BookingDetail.tsx
└── BookingConflictDialog.tsx
```

Mỗi component nên có trách nhiệm rõ ràng.

Không nên tạo:

```text
BookingEverything.tsx
```

chứa toàn bộ Booking.

---

# 33. Bước 10 — Tạo Page

Ví dụ:

```text
pages/lecturer/BookingPage.tsx
```

Page kết hợp:

```text
BookingPage
├── BookingCalendar
├── BookingForm
├── BookingTable
└── BookingConflictDialog
```

Page không nên chứa toàn bộ implementation của các component trên.

---

# 34. Bước 11 — Đăng ký Route

Ví dụ:

```text
/lecturer/bookings
```

→

```text
LecturerRoute
→ LecturerLayout
→ BookingPage
```

Admin:

```text
/admin/bookings
```

→

```text
AdminRoute
→ AdminLayout
→ BookingManagementPage
```

---

# 35. Bước 12 — Xử lý UI State

Mọi API-driven screen nên xem xét ít nhất 4 trạng thái:

```text
Loading
Success
Empty
Error
```

Luồng:

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Success: API thành công + có dữ liệu
    Loading --> Empty: API thành công + không có dữ liệu
    Loading --> Error: API thất bại

    Success --> Loading: Refetch
    Empty --> Loading: Retry / Search
    Error --> Loading: Retry
```

---

# 36. Loading State

Ví dụ:

```text
GET /facilities
       ↓
Loading
       ↓
Skeleton / Spinner
```

Không nên để màn hình trắng trong lúc API đang chạy.

---

# 37. Empty State

API thành công nhưng không có dữ liệu:

```text
[]
```

không phải Error.

Ví dụ:

```text
Không có phòng phù hợp.
```

Nên có `EmptyState`.

---

# 38. Error State

API thất bại:

```text
500
401
403
404
409
422
```

phải xử lý phù hợp.

Không nên biến mọi lỗi thành:

```text
Có lỗi xảy ra.
```

---

# 39. Success State

Sau khi thao tác thành công:

```text
POST
PATCH
DELETE
```

phải xác định:

```text
Có cần đóng Dialog không?
Có cần Toast không?
Có cần Refetch không?
Có cần cập nhật local state không?
Có cần Navigate không?
```

---

# 40. Quy trình Form chuẩn

```mermaid
flowchart TD
    A[User mở Form] --> B[Load Initial Data]
    B --> C[Render Form]
    C --> D[User nhập dữ liệu]
    D --> E[Client Validation]
    E -->|Invalid| F[Hiển thị lỗi]
    F --> D
    E -->|Valid| G[Submit]
    G --> H[API Service]
    H --> I{Response}
    I -->|Success| J[Update UI]
    I -->|409| K[Business Conflict]
    I -->|401/403| L[Authorization Error]
    I -->|422| M[Validation Error]
    I -->|500| N[Server Error]
```

---

# 41. Quy trình Create Form

Ví dụ Create Booking:

```text
BookingPage
 ↓
BookingForm
 ↓
bookingSchema
 ↓
React Hook Form
 ↓
bookingService.create()
 ↓
API
 ↓
Success / Error
```

---

# 42. Quy trình Edit Form

```text
User chọn Edit
 ↓
Load Detail
 ↓
Set Form Values
 ↓
User chỉnh sửa
 ↓
Validate
 ↓
PATCH / PUT
 ↓
Success
 ↓
Update / Refetch
```

---

# 43. Quy trình Delete

Không xóa ngay khi user click.

```mermaid
flowchart TD
    A[Delete Button] --> B[Confirm Dialog]
    B -->|Cancel| C[Không làm gì]
    B -->|Confirm| D[Delete Service]
    D --> E{Response}
    E -->|Success| F[Update UI]
    E -->|Error| G[Hiển thị Error]
```

---

# 44. Quy trình CRUD

```text
Create
 ↓
POST

Read
 ↓
GET

Update
 ↓
PATCH / PUT

Delete
 ↓
DELETE
```

Kiến trúc:

```mermaid
flowchart LR
    Page --> Table
    Page --> Form
    Page --> Dialog

    Table --> Hook
    Form --> Hook
    Dialog --> Hook

    Hook --> Service
    Service --> API
```

---

# 45. CRUD Facility — Ví dụ

```text
components/features/facility/
├── FacilityTable.tsx
├── FacilityForm.tsx
├── FacilityDialog.tsx
├── FacilityDeleteDialog.tsx
└── FacilityStatusBadge.tsx

pages/admin/
└── FacilityManagementPage.tsx

services/
└── facility.service.ts

hooks/
└── useFacilities.ts

schemas/
└── facility.schema.ts

types/
└── facility.ts
```

---

# 46. Quy trình Authentication

Authentication gồm:

```text
Login
Logout
Refresh Token
Current User
Session
```

Luồng Login:

```mermaid
sequenceDiagram
    actor User
    participant Page as LoginPage
    participant Form as LoginForm
    participant Hook as useAuth
    participant Service as authService
    participant API as Backend

    User->>Page: Mở Login
    Page->>Form: Render
    User->>Form: Nhập username/password
    Form->>Form: Validate
    Form->>Hook: Login data
    Hook->>Service: login()
    Service->>API: POST /auth/login
    API-->>Service: Access / Refresh
    Service-->>Hook: User data
    Hook-->>Page: Authenticated
    Page-->>User: Navigate Dashboard
```

---

# 47. Authentication State

Có thể quản lý bằng:

```text
stores/auth.store.ts
```

Ví dụ:

```text
currentUser
isAuthenticated
login
logout
```

Không nên lưu những dữ liệu không cần thiết vào global state.

---

# 48. Refresh Token

Luồng tổng quát:

```mermaid
sequenceDiagram
    participant UI
    participant Axios
    participant API

    UI->>Axios: Request
    Axios->>API: API Request
    API-->>Axios: 401
    Axios->>API: Refresh Token
    API-->>Axios: New Access Token
    Axios->>API: Retry Request
    API-->>Axios: Response
    Axios-->>UI: Response
```

Logic refresh token nên nằm ở tầng HTTP/client infrastructure, không nằm trong từng Page.

---

# 49. Authorization

Phải phân biệt:

```text
Authentication
→ Người dùng là ai?

Authorization
→ Người dùng được phép làm gì?
```

Ví dụ:

```text
LECTURER
ADMIN
```

Frontend:

```text
Route Guard
+
UI visibility
```

Backend:

```text
Authorization thực sự
```

Frontend không được xem việc ẩn button là biện pháp bảo mật.

---

# 50. Route Guard

Ví dụ:

```text
/admin/*
```

phải kiểm tra:

```text
Authenticated?
        ↓
Role = ADMIN?
        ↓
Cho phép truy cập
```

Luồng:

```mermaid
flowchart TD
    A[Request Route] --> B{Authenticated?}
    B -->|No| C[/login]
    B -->|Yes| D{Correct Role?}
    D -->|No| E[403 / Unauthorized Page]
    D -->|Yes| F[Render Layout]
```

---

# 51. Lecturer Route

```text
/lecturer/*
```

Cho phép:

```text
LECTURER
```

Admin có thể được cho phép tùy thiết kế hệ thống, nhưng phải dựa trên yêu cầu thực tế.

Không tự suy đoán quyền.

---

# 52. Admin Route

```text
/admin/*
```

Cho phép:

```text
ADMIN
```

---

# 53. Search

Quy trình:

```text
Search Input
 ↓
Local State
 ↓
Debounce
 ↓
API
 ↓
Result
```

Ví dụ:

```text
Search "phòng A"
 ↓
debounce
 ↓
GET /facilities?search=phòng A
```

Có thể tạo:

```text
hooks/useDebounce.ts
```

---

# 54. Filter

Ví dụ Booking:

```text
Status
Date
Facility
Booking Type
```

Luồng:

```text
Filter UI
 ↓
Filter State
 ↓
Query Params
 ↓
Service
 ↓
API
 ↓
Data
```

---

# 55. Pagination

Luồng:

```mermaid
flowchart LR
    A[Page] --> B[Pagination]
    B --> C[page / limit]
    C --> D[Hook]
    D --> E[Service]
    E --> F[API]
    F --> G[Data + Metadata]
    G --> A
```

Ví dụ:

```text
GET /bookings?page=1&limit=10
```

Pagination component nên nằm:

```text
components/common/Pagination.tsx
```

---

# 56. Sort

Nếu Backend hỗ trợ:

```text
sortBy
sortOrder
```

thì UI truyền query params.

Không tự implement sorting ở frontend nếu dữ liệu lớn hoặc Backend đã cung cấp sorting.

---

# 57. Booking Feature — Quy trình đầy đủ

Đây là feature quan trọng của CampusBook.

```mermaid
flowchart TD
    A[Lecturer mở Booking Page] --> B[Load Facilities]
    B --> C[Hiển thị Calendar / Form]
    C --> D[Chọn Facility]
    D --> E[Chọn Start / End]
    E --> F[Nhập Purpose]
    F --> G[Validate]
    G -->|Invalid| H[Hiển thị Validation Error]
    G -->|Valid| I[POST /bookings]
    I --> J{Response}
    J -->|201| K[Booking Created]
    J -->|409| L[Conflict Dialog]
    J -->|401| M[Login]
    J -->|403| N[Forbidden]
    J -->|422| O[Validation Error]
    J -->|500| P[Server Error]
    K --> Q[Refresh / Update UI]
```

---

# 58. Booking Feature Structure

```text
components/features/booking/
├── BookingForm.tsx
├── BookingCalendar.tsx
├── BookingTable.tsx
├── BookingDetail.tsx
├── BookingStatusBadge.tsx
└── BookingConflictDialog.tsx

pages/lecturer/
├── BookingPage.tsx
└── BookingHistoryPage.tsx

pages/admin/
└── BookingManagementPage.tsx

services/
└── booking.service.ts

hooks/
└── useBookings.ts

schemas/
└── booking.schema.ts

types/
└── booking.ts

constants/
└── booking.ts
```

---

# 59. Booking Form

Các field theo API contract:

```text
facilityId
startAt
endAt
purpose
```

Quy trình:

```text
BookingForm
 ↓
React Hook Form
 ↓
Zod
 ↓
bookingService.create()
 ↓
POST /bookings
```

---

# 60. Booking Conflict

CampusBook có trường hợp API trả:

```text
409 Conflict
```

Không nên hiển thị chung chung:

```text
Có lỗi xảy ra.
```

Nên:

```text
409
 ↓
BookingConflictDialog
 ↓
Thông báo phòng/thời gian bị xung đột
 ↓
Người dùng chọn thời gian khác
```

---

# 61. Booking Status

Các trạng thái phải sử dụng đúng API contract.

Ví dụ:

```text
PENDING
CONFIRMED
REJECTED
CANCELLED
```

Không tự thêm:

```text
WAITING
APPROVED
DONE
```

nếu Backend không định nghĩa.

---

# 62. Booking Type

Nếu API định nghĩa:

```text
AUTO
APPROVAL
```

thì frontend phải sử dụng đúng enum.

Ví dụ:

```text
AUTO
→ CONFIRMED

APPROVAL
→ PENDING
```

Frontend không tự quyết định business rule này nếu Backend đã chịu trách nhiệm.

Frontend chỉ phản ánh kết quả.

---

# 63. API Error Handling

Nên phân loại:

```text
401
→ Authentication

403
→ Authorization

404
→ Resource not found

409
→ Business conflict

422
→ Validation

500
→ Server error
```

Ví dụ:

```mermaid
flowchart TD
    A[API Error] --> B{Status}
    B -->|401| C[Login / Refresh]
    B -->|403| D[Forbidden]
    B -->|404| E[Not Found]
    B -->|409| F[Business Conflict]
    B -->|422| G[Validation Error]
    B -->|500| H[Server Error]
```

---

# 64. Không xử lý mọi lỗi giống nhau

Sai:

```ts
catch {
  toast.error("Có lỗi xảy ra");
}
```

Đúng về mặt kiến trúc:

```text
API error
 ↓
Identify status / error code
 ↓
Map sang UI phù hợp
```

---

# 65. Loading / Empty / Error / Success

Mỗi màn hình lấy dữ liệu từ API phải kiểm tra:

```text
Loading?
Error?
Empty?
Success?
```

Checklist:

```text
[ ] Loading UI
[ ] Empty UI
[ ] Error UI
[ ] Retry
[ ] Success UI
```

---

# 66. Dialog

Có hai loại chính:

### UI Dialog

Ví dụ:

```text
components/ui/dialog.tsx
```

### Business Dialog

Ví dụ:

```text
components/features/booking/BookingConflictDialog.tsx
```

Business Dialog sử dụng UI Dialog nhưng chứa nội dung nghiệp vụ.

---

# 67. Confirm Dialog

Dùng cho:

```text
Delete
Cancel
Reject
Approve
```

Luồng:

```text
Action Button
 ↓
Confirm Dialog
 ↓
Confirm
 ↓
Service
 ↓
API
 ↓
Update UI
```

---

# 68. Upload File

Luồng:

```mermaid
flowchart TD
    A[Upload Component] --> B[Select File]
    B --> C[Client Validation]
    C -->|Invalid| D[Show Error]
    C -->|Valid| E[FormData]
    E --> F[Service]
    F --> G[API]
    G --> H[Success / Error]
```

Validation nên kiểm tra tùy API:

```text
File type
File size
Number of files
```

Không tự đặt giới hạn nếu Backend/API contract không quy định.

---

# 69. Date / Time

CampusBook có dữ liệu thời gian.

Frontend phải thống nhất:

```text
Input format
API format
Display format
Timezone
```

Không tự xử lý thời gian theo nhiều format khác nhau trong từng Page.

Nên tập trung các hàm format vào:

```text
utils/date.ts
```

Ví dụ:

```text
formatDate()
formatDateTime()
formatTime()
```

---

# 70. Timezone

Nếu Backend sử dụng ISO datetime và timezone cụ thể, frontend phải giữ đúng contract.

Ví dụ:

```text
startAt
endAt
```

không nên tự chuyển đổi tùy ý ở từng component.

Nên có một quy tắc thống nhất:

```text
User Input
 ↓
Normalize
 ↓
API Format
 ↓
Backend
 ↓
Response
 ↓
Display Format
```

---

# 71. Responsive UI

Mỗi Page cần kiểm tra ít nhất:

```text
Desktop
Tablet
Mobile
```

Đặc biệt:

```text
Sidebar
Table
Calendar
Dialog
Form
Navigation
```

Không chỉ kiểm tra desktop.

---

# 72. Component Props

Props phải rõ ràng.

Ví dụ:

```ts
interface BookingStatusBadgeProps {
  status: BookingStatus;
}
```

Không nên:

```ts
props: any;
```

trừ trường hợp thật sự cần thiết.

---

# 73. TypeScript

Ưu tiên:

```ts
interface;
type;
generic;
union;
```

Không sử dụng:

```ts
any;
```

một cách tùy tiện.

Nếu API chưa rõ kiểu dữ liệu, phải kiểm tra API contract thay vì dùng `any` để né lỗi TypeScript.

---

# 74. Không tự tạo dữ liệu giả để che API lỗi

Sai:

```ts
const bookings = [
  ...
];
```

rồi bỏ luôn API.

Nếu cần mock cho development/test thì phải đánh dấu rõ:

```text
mock
```

và có kế hoạch thay bằng API thật.

---

# 75. Không tự thêm Field

Nếu API trả:

```text
facilityId
startAt
endAt
purpose
```

không tự thêm:

```text
roomNumber
teacherName
approvalReason
```

nếu API/requirement không có.

Nếu cần dữ liệu đó:

```text
Kiểm tra API
→ Backend
→ Contract
→ Frontend
```

---

# 76. Không tự suy đoán Business Rule

Ví dụ:

```text
Booking tối đa 2 giờ
```

Nếu requirement/API không quy định thì frontend không được tự thêm rule.

Quy trình:

```text
Requirement
 ↓
Business Rule
 ↓
API Contract
 ↓
Frontend
```

---

# 77. Reuse Component

Trước khi tạo component mới phải hỏi:

```text
Đã có component tương tự chưa?
```

Nếu có:

```text
Tái sử dụng
```

Nếu chỉ khác một vài thuộc tính:

```text
Dùng props
```

Nếu component chỉ có ý nghĩa trong một feature:

```text
components/features/<feature>
```

---

# 78. Khi nào tách Component?

Nên tách khi:

- Component quá dài.
- Có trách nhiệm riêng.
- Có thể tái sử dụng.
- Logic UI phức tạp.
- Có state riêng.
- Có business context riêng.

Không nên tách chỉ vì:

```text
Một component có 20 dòng.
```

Không phải cứ càng nhiều file càng tốt.

---

# 79. Khi nào tạo Hook?

Tạo Hook khi:

- Có logic React cần tái sử dụng.
- Có data fetching.
- Có state + side effect.
- Có logic phức tạp cần tách khỏi Page.
- Có logic sử dụng ở nhiều component.

Không tạo Hook chỉ để:

```ts
const useSomething = () => {
  return something;
};
```

mà không mang lại giá trị kiến trúc.

---

# 80. Khi nào tạo Store?

Tạo Store khi state cần chia sẻ rộng.

Ví dụ:

```text
Authentication
Current User
Global UI State
```

Không tạo Store cho:

```text
Dialog open
Current tab
Input value
Temporary filter
```

nếu chỉ dùng trong một Page.

---

# 81. Khi nào tạo Service?

Tạo Service khi có giao tiếp Backend.

Ví dụ:

```text
GET /bookings
POST /bookings
PATCH /bookings/:id
DELETE /bookings/:id
```

Tất cả nên được tổ chức trong service tương ứng.

---

# 82. Khi nào tạo Schema?

Tạo Schema khi có dữ liệu cần validation.

Ví dụ:

```text
Login
Booking
Facility
Change Password
Account Request
```

Không cần Schema cho một Button.

---

# 83. Khi nào tạo Constant?

Tạo Constant khi giá trị:

- Có ý nghĩa nghiệp vụ.
- Được dùng nhiều nơi.
- Có khả năng thay đổi.
- Không nên hard-code.

Ví dụ:

```text
Role
Booking Status
Booking Type
Route Path
```

---

# 84. Khi nào dùng `utils`?

Dùng cho hàm thuần:

```text
input
 ↓
function
 ↓
output
```

Không có API.

Không có React state.

Không có business workflow.

Ví dụ:

```text
formatDate()
formatNumber()
formatCurrency()
```

---

# 85. Quy trình Test

Sau khi code xong:

```mermaid
flowchart TD
    A[Code] --> B[Type Check]
    B --> C[Lint]
    C --> D[Unit / Component Test]
    D --> E[API Test]
    E --> F[UI Manual Test]
    F --> G[Responsive Test]
    G --> H[Role Test]
    H --> I[Error Case Test]
    I --> J[Review]
```

---

# 86. Test Happy Path

Ví dụ Booking:

```text
1. Login Lecturer
2. Mở Booking
3. Chọn phòng
4. Chọn thời gian
5. Nhập purpose
6. Submit
7. API thành công
8. Hiển thị booking
```

---

# 87. Test Error Path

Phải kiểm tra:

```text
401
403
404
409
422
500
```

và:

```text
Network Error
Timeout
Empty Data
Invalid Input
```

---

# 88. Test Authorization

Kiểm tra:

```text
Unauthenticated
LECTURER
ADMIN
```

Ví dụ:

```text
Guest
→ /admin
→ Redirect

LECTURER
→ /admin
→ Forbidden

ADMIN
→ /admin
→ Allowed
```

---

# 89. Test Form

Kiểm tra:

```text
Required
Invalid format
Too short
Too long
Invalid time
Invalid date
Invalid combination
Submit valid
Submit invalid
```

---

# 90. Test Booking Conflict

Đặc biệt:

```text
Booking trùng thời gian
→ 409
→ Conflict Dialog
→ Không tạo booking thành công
```

---

# 91. Test Loading

Kiểm tra:

```text
API đang chạy
→ Loading UI
```

Không được:

```text
API đang chạy
→ UI trắng
```

---

# 92. Test Empty

API:

```json
[]
```

phải hiển thị:

```text
Empty State
```

không hiển thị Error.

---

# 93. Test Responsive

Mỗi Page quan trọng:

```text
Desktop
Tablet
Mobile
```

Đặc biệt kiểm tra:

```text
Table
Sidebar
Calendar
Dialog
Form
```

---

# 94. Code Review Checklist

## Architecture

```text
[ ] File đúng thư mục
[ ] Component đúng cấp
[ ] Không duplicate logic
[ ] Không tạo abstraction không cần thiết
```

## API

```text
[ ] Đúng endpoint
[ ] Đúng method
[ ] Đúng request
[ ] Đúng response
[ ] Đúng error handling
```

## TypeScript

```text
[ ] Không dùng any không cần thiết
[ ] Type đúng API
[ ] Props có type
```

## UI

```text
[ ] Loading
[ ] Empty
[ ] Error
[ ] Success
[ ] Responsive
```

## Form

```text
[ ] Schema
[ ] Validation
[ ] Error message
[ ] Submit state
```

## Authentication

```text
[ ] Authentication
[ ] Authorization
[ ] Route Guard
```

---

# 95. Checklist trước khi tạo file

Trước khi tạo bất kỳ file nào:

```text
[ ] Tôi có thực sự cần file này không?
[ ] Đã có file/component tương tự chưa?
[ ] File này thuộc layer nào?
[ ] File này có business logic không?
[ ] Có thể tái sử dụng không?
```

---

# 96. Quy tắc chọn thư mục nhanh

| Câu hỏi                              | Thư mục                       |
| ------------------------------------ | ----------------------------- |
| Đây là UI primitive?                 | `components/ui`               |
| Đây là component dùng nhiều feature? | `components/common`           |
| Đây là Header/Sidebar/Breadcrumb?    | `components/layout`           |
| Đây là component riêng của Booking?  | `components/features/booking` |
| Đây là màn hình?                     | `pages`                       |
| Đây là layout của route?             | `layouts`                     |
| Đây là API call?                     | `services`                    |
| Đây là global state?                 | `stores`                      |
| Đây là React logic reusable?         | `hooks`                       |
| Đây là validation?                   | `schemas`                     |
| Đây là TypeScript type?              | `types`                       |
| Đây là constant?                     | `constants`                   |
| Đây là configuration?                | `config`                      |
| Đây là HTTP/client infrastructure?   | `lib`                         |
| Đây là pure function?                | `utils`                       |
| Đây là route?                        | `routes`                      |
| Đây là image/icon?                   | `assets`                      |

---

# 97. Luồng chuẩn cho UI đơn giản

Ví dụ:

> Tạo Button.

```mermaid
flowchart LR
    A[Requirement] --> B[UI Design]
    B --> C[components/ui]
    C --> D[Test]
```

Không cần:

```text
Service
Hook
Store
Schema
Page
```

---

# 98. Luồng chuẩn cho Component dùng chung

Ví dụ:

> SearchInput.

```mermaid
flowchart LR
    A[Requirement] --> B[Check Existing]
    B --> C[components/common]
    C --> D[Props]
    D --> E[Test]
```

---

# 99. Luồng chuẩn cho API GET

Ví dụ:

> Lấy danh sách phòng.

```mermaid
flowchart LR
    A[Requirement] --> B[API Contract]
    B --> C[Type]
    C --> D[Service]
    D --> E[Hook]
    E --> F[Component]
    F --> G[Page]
    G --> H[Test]
```

---

# 100. Luồng chuẩn cho API POST

Ví dụ:

> Tạo booking.

```mermaid
flowchart LR
    A[Requirement] --> B[API Contract]
    B --> C[Type]
    C --> D[Schema]
    D --> E[Service]
    E --> F[Hook]
    F --> G[Form]
    G --> H[Page]
    H --> I[Test]
```

---

# 101. Luồng chuẩn cho CRUD

```mermaid
flowchart TD
    A[CRUD Requirement] --> B[API Contract]

    B --> C[Types]
    B --> D[Schemas]
    B --> E[Constants]

    C --> F[Service]
    D --> G[Form]
    E --> F

    F --> H[Hooks]
    H --> I[Feature Components]

    I --> J[Table]
    I --> K[Create Dialog]
    I --> L[Edit Dialog]
    I --> M[Delete Dialog]

    J --> N[Page]
    K --> N
    L --> N
    M --> N

    N --> O[Route]
```

---

# 102. Luồng chuẩn cho Authentication

```mermaid
flowchart TD
    A[Login Page] --> B[Login Form]
    B --> C[Validation Schema]
    C --> D[Auth Service]
    D --> E[Backend]
    E --> F[Auth Store]
    F --> G[Current User]
    G --> H[Route Guard]
    H --> I[Layout]
    I --> J[Page]
```

---

# 103. Luồng chuẩn cho Authorization

```mermaid
flowchart TD
    A[User] --> B[Route]
    B --> C{Authenticated?}

    C -->|No| D[Login]
    C -->|Yes| E{Role Allowed?}

    E -->|No| F[Forbidden]
    E -->|Yes| G[Layout]
    G --> H[Page]
```

---

# 104. Luồng chuẩn cho API Error

```mermaid
flowchart TD
    A[API Request] --> B{Response}

    B -->|2xx| C[Success]
    B -->|401| D[Authentication]
    B -->|403| E[Authorization]
    B -->|404| F[Not Found]
    B -->|409| G[Business Conflict]
    B -->|422| H[Validation Error]
    B -->|5xx| I[Server Error]
```

---

# 105. Luồng phát triển một Feature hoàn chỉnh

Đây là quy trình chuẩn nên áp dụng cho các feature lớn.

```mermaid
flowchart TD
    A[Requirement] --> B[Use Case]
    B --> C[Business Rules]
    C --> D[API Contract]

    D --> E[Types]
    D --> F[Schemas]
    D --> G[Constants]

    E --> H[Service]
    F --> I[Form]
    G --> H

    H --> J[Hook]
    J --> K[Feature Components]

    I --> K

    K --> L[Page]
    L --> M[Route]
    M --> N[Layout / Guard]

    N --> O[Loading]
    O --> P[Empty]
    P --> Q[Error]
    Q --> R[Success]

    R --> S[Test]
    S --> T[Review]
```

---

# 106. Quy trình phát triển Booking CampusBook

```mermaid
flowchart TD
    A[Requirement: Đặt phòng] --> B[Lecturer]
    B --> C[API Contract]

    C --> D[Booking Types]
    C --> E[Booking Schema]
    C --> F[Booking Constants]

    D --> G[booking.service]
    E --> H[BookingForm]
    F --> G

    G --> I[useBookings]
    I --> J[BookingCalendar]
    I --> K[BookingTable]

    H --> L[BookingPage]
    J --> L
    K --> L

    L --> M[Lecturer Route]
    M --> N[Lecturer Layout]

    N --> O{API Result}

    O -->|Success| P[Update Booking]
    O -->|409| Q[Conflict Dialog]
    O -->|401| R[Authentication]
    O -->|403| S[Forbidden]
    O -->|422| T[Validation Error]
    O -->|500| U[Server Error]
```

---

# 107. Cấu trúc Booking hoàn chỉnh

```text
src/
│
├── components/
│   └── features/
│       └── booking/
│           ├── BookingForm.tsx
│           ├── BookingCalendar.tsx
│           ├── BookingTable.tsx
│           ├── BookingDetail.tsx
│           ├── BookingStatusBadge.tsx
│           └── BookingConflictDialog.tsx
│
├── pages/
│   ├── lecturer/
│   │   ├── BookingPage.tsx
│   │   └── BookingHistoryPage.tsx
│   │
│   └── admin/
│       └── BookingManagementPage.tsx
│
├── services/
│   └── booking.service.ts
│
├── hooks/
│   └── useBookings.ts
│
├── schemas/
│   └── booking.schema.ts
│
├── types/
│   └── booking.ts
│
└── constants/
    └── booking.ts
```

---

# 108. Quy trình xử lý một Task thực tế

Khi nhận Task:

> "Làm chức năng đặt phòng cho Lecturer."

Không code ngay.

Thực hiện:

```text
Bước 1:
Đọc requirement.

Bước 2:
Xác định Actor = Lecturer.

Bước 3:
Xác định Use Case = Create Booking.

Bước 4:
Đọc API contract.

Bước 5:
Xác định request/response.

Bước 6:
Tạo hoặc kiểm tra types.

Bước 7:
Tạo schema.

Bước 8:
Kiểm tra constants.

Bước 9:
Tạo booking service.

Bước 10:
Tạo hook nếu cần.

Bước 11:
Thiết kế BookingForm.

Bước 12:
Thiết kế Calendar / Availability.

Bước 13:
Tạo BookingPage.

Bước 14:
Đăng ký route.

Bước 15:
Kiểm tra authentication.

Bước 16:
Kiểm tra authorization.

Bước 17:
Xử lý loading.

Bước 18:
Xử lý empty.

Bước 19:
Xử lý 409 conflict.

Bước 20:
Xử lý các API error khác.

Bước 21:
Test happy path.

Bước 22:
Test error path.

Bước 23:
Test responsive.

Bước 24:
Code review.
```

---

# 109. Checklist triển khai Feature

## Phân tích

```text
[ ] Requirement đã rõ
[ ] Actor đã xác định
[ ] Use Case đã xác định
[ ] Business Rule đã xác định
[ ] API đã xác định
```

## Data

```text
[ ] Request Type
[ ] Response Type
[ ] Enum
[ ] Schema
[ ] Constants
```

## Logic

```text
[ ] Service
[ ] Hook nếu cần
[ ] Store nếu cần
```

## UI

```text
[ ] UI components
[ ] Common components
[ ] Feature components
[ ] Page
[ ] Layout
```

## Routing

```text
[ ] Route
[ ] Authentication Guard
[ ] Authorization Guard
```

## State

```text
[ ] Loading
[ ] Success
[ ] Empty
[ ] Error
```

## Form

```text
[ ] Validation
[ ] Error message
[ ] Submit loading
[ ] Success handling
```

## API Error

```text
[ ] 401
[ ] 403
[ ] 404
[ ] 409
[ ] 422
[ ] 500
```

## Testing

```text
[ ] Happy path
[ ] Validation
[ ] API error
[ ] Permission
[ ] Empty
[ ] Loading
[ ] Responsive
```

---

# 110. Quy tắc chống over-engineering

Không phải Feature nào cũng cần tất cả:

```text
Type
Schema
Constant
Service
Hook
Store
Component
Page
Route
```

Phải dùng nguyên tắc:

```text
Cần gì → tạo cái đó.
Không cần → không tạo.
```

Ví dụ Button:

```text
components/ui
```

Không cần:

```text
service
hook
store
schema
```

Ví dụ Login:

```text
type
schema
service
hook/store
component
page
route
```

Ví dụ Booking:

```text
type
schema
constant
service
hook
feature components
page
route
```

---

# 111. Quy tắc tránh Code Smell

Không nên:

```text
Page 1000 dòng
```

Không nên:

```text
Axios ở mọi component
```

Không nên:

```text
Zustand cho mọi state
```

Không nên:

```text
any khắp project
```

Không nên:

```text
Business logic trong UI primitive
```

Không nên:

```text
Hard-code API URL
```

Không nên:

```text
Tự đoán API field
```

Không nên:

```text
Tự thêm business rule
```

Không nên:

```text
Reload toàn trang sau mọi mutation
```

Không nên:

```text
Mọi API error đều hiển thị cùng một message
```

---

# 112. Quy tắc Dependency

Nên:

```text
Page
 ↓
Hook
 ↓
Service
 ↓
API Client
```

và:

```text
Page
 ↓
Feature Component
 ↓
Common / UI
```

Không nên để:

```text
UI Component
 ↓
Service
```

hoặc:

```text
Button
 ↓
API
```

UI primitive phải độc lập với business logic.

---

# 113. Quy tắc một chiều

Data flow nên dễ theo dõi:

```mermaid
flowchart LR
    A[User Action] --> B[Component]
    B --> C[Hook / Handler]
    C --> D[Service]
    D --> E[API]
    E --> F[Response]
    F --> G[State]
    G --> H[UI]
```

Nếu một feature có data flow vòng vèo, khó xác định nơi state thay đổi thì cần xem lại kiến trúc.

---

# 114. Quy tắc đặt tên

## Components

Dùng PascalCase:

```text
BookingForm.tsx
BookingTable.tsx
BookingDialog.tsx
```

## Hooks

Dùng:

```text
useBookings.ts
useAuth.ts
useDebounce.ts
```

## Services

Dùng:

```text
booking.service.ts
auth.service.ts
facility.service.ts
```

## Schemas

Dùng:

```text
booking.schema.ts
auth.schema.ts
```

## Types

Dùng:

```text
booking.ts
auth.ts
facility.ts
```

## Stores

Dùng:

```text
auth.store.ts
```

---

# 115. Quy trình Git cho Feature

Có thể tổ chức:

```text
main
 ↓
feature/booking
 ↓
development
 ↓
main
```

Ví dụ:

```text
feature/lecturer-booking
feature/admin-booking-management
feature/facility-management
feature/authentication
```

Một commit nên có ý nghĩa rõ ràng.

Ví dụ:

```text
feat: add lecturer booking form
feat: add booking service
feat: handle booking conflict
fix: handle expired access token
refactor: extract booking table
test: add booking form validation tests
```

---

# 116. Definition of Done

Một Feature chỉ được xem là hoàn thành khi:

```text
[ ] Requirement đã được đáp ứng
[ ] API đã tích hợp đúng
[ ] TypeScript không có lỗi
[ ] Validation hoạt động
[ ] Loading hoạt động
[ ] Empty State hoạt động
[ ] Error State hoạt động
[ ] Success State hoạt động
[ ] Authentication đúng
[ ] Authorization đúng
[ ] Responsive
[ ] Test Happy Path
[ ] Test Error Path
[ ] Không có console error không cần thiết
[ ] Không có code duplicate rõ ràng
[ ] Không có file thừa
[ ] Code đã review
```

---

# 117. Quy trình chuẩn rút gọn

Khi làm việc hằng ngày, có thể nhớ bằng chuỗi:

```text
Requirement
    ↓
Use Case
    ↓
API
    ↓
Type
    ↓
Schema
    ↓
State
    ↓
Service
    ↓
Hook
    ↓
Feature Component
    ↓
Page
    ↓
Route
    ↓
Layout
    ↓
Loading / Empty / Error / Success
    ↓
Test
    ↓
Review
```

Không phải task nào cũng đi qua toàn bộ.

---

# 118. Quy trình ra quyết định nhanh

```mermaid
flowchart TD
    A[Task mới] --> B{Có UI không?}

    B -->|Có| C{UI dùng nhiều nơi?}
    C -->|Không| D[Feature Component]
    C -->|Có| E[Common Component]

    B -->|Không| F{Có API?}

    D --> F
    E --> F

    F -->|Có| G[Service]
    F -->|Không| H[Không cần Service]

    G --> I{Có React Logic?}
    H --> I

    I -->|Có| J[Hook]
    I -->|Không| K[Không cần Hook]

    J --> L{Có Global State?}
    K --> L

    L -->|Có| M[Store]
    L -->|Không| N[Local State]

    M --> O{Có Form?}
    N --> O

    O -->|Có| P[Schema]
    O -->|Không| Q[Page / Component]

    P --> Q

    Q --> R{Có Route mới?}
    R -->|Có| S[Route]
    R -->|Không| T[Test]

    S --> T
```

---

# 119. Quy trình chuẩn cho CampusBook

Toàn bộ Frontend CampusBook có thể quy về kiến trúc:

```mermaid
flowchart TD
    User[User] --> UI[React UI]

    UI --> Pages[Pages]
    Pages --> Layouts[Layouts]
    Pages --> Features[Feature Components]

    Features --> Common[Common Components]
    Features --> UIComponents[UI Components]

    Pages --> Hooks[Hooks]
    Features --> Hooks

    Hooks --> Stores[Stores]
    Hooks --> Services[Services]

    Services --> APIClient[Axios / API Client]
    APIClient --> Backend[CampusBook Backend]

    Types[Types] -.-> Pages
    Types -.-> Features
    Types -.-> Hooks
    Types -.-> Services

    Schemas[Schemas] -.-> Features
    Constants[Constants] -.-> Features
    Utils[Utils] -.-> Features
    Config[Config] -.-> APIClient
```

---

# 120. Nguyên tắc cuối cùng

Frontend CampusBook không được tổ chức theo nguyên tắc:

```text
Có file → nhét code vào file.
```

Mà phải tổ chức theo trách nhiệm:

```text
UI
→ Components

Screen
→ Pages

Layout
→ Layouts

Business Feature
→ Feature Components

API
→ Services

React Logic
→ Hooks

Global State
→ Stores

Validation
→ Schemas

Data Shape
→ Types

Constants
→ Constants

Pure Functions
→ Utils

Configuration
→ Config

Routing
→ Routes
```

Nguyên tắc quan trọng nhất:

```text
Không tạo abstraction chỉ để làm code "có vẻ chuyên nghiệp".

Tách code khi việc tách giúp:
- dễ đọc hơn
- dễ tái sử dụng hơn
- dễ test hơn
- dễ bảo trì hơn
- giảm coupling
- làm rõ trách nhiệm
```

---

# 121. Template áp dụng cho mỗi Feature mới

Mỗi khi bắt đầu Feature mới, sử dụng template sau:

```text
FEATURE: ______________________________

1. Requirement
   ____________________________________

2. Actor
   ____________________________________

3. Use Case
   ____________________________________

4. API
   Method: ____________________________
   Endpoint: __________________________

5. Request
   ____________________________________

6. Response
   ____________________________________

7. Business Rules
   ____________________________________

8. Types
   [ ] Required
   [ ] Not required

9. Schema
   [ ] Required
   [ ] Not required

10. Constants
    [ ] Required
    [ ] Not required

11. Service
    [ ] Required
    [ ] Not required

12. Hook
    [ ] Required
    [ ] Not required

13. Store
    [ ] Required
    [ ] Not required

14. Components
    ____________________________________

15. Page
    ____________________________________

16. Route
    ____________________________________

17. Layout
    ____________________________________

18. Loading State
    ____________________________________

19. Empty State
    ____________________________________

20. Error State
    ____________________________________

21. Success State
    ____________________________________

22. Authorization
    ____________________________________

23. Test Cases
    ____________________________________

24. Review
    [ ] Passed
```

---

# 122. Checklist trước khi Merge

```text
ARCHITECTURE
[ ] Đúng thư mục
[ ] Đúng trách nhiệm
[ ] Không duplicate
[ ] Không over-engineering

API
[ ] Endpoint đúng
[ ] Method đúng
[ ] Request đúng
[ ] Response đúng
[ ] Error handling đúng

TYPES
[ ] Không any không cần thiết
[ ] Type khớp API

FORM
[ ] Schema
[ ] Validation
[ ] Error message
[ ] Submit loading

STATE
[ ] Local state đúng phạm vi
[ ] Global state chỉ dùng khi cần

UI
[ ] Loading
[ ] Empty
[ ] Error
[ ] Success
[ ] Responsive

AUTH
[ ] Authentication
[ ] Authorization
[ ] Route Guard

TEST
[ ] Happy path
[ ] Error path
[ ] Permission
[ ] Validation
[ ] Empty
[ ] Loading

QUALITY
[ ] Không console error
[ ] Không code thừa
[ ] Không hard-code API URL
[ ] Không tự thêm API field
[ ] Không tự thêm business rule
[ ] Code dễ đọc
```

---

# 123. Tóm tắt kiến trúc

```text
                    CAMPUSBOOK FRONTEND
                            │
              ┌─────────────┴─────────────┐
              │                           │
            PAGES                       ROUTES
              │                           │
              ↓                           ↓
        FEATURE COMPONENTS             GUARDS
              │                           │
       ┌──────┼──────┐                    ↓
       │      │      │                 LAYOUTS
      UI    COMMON  HOOKS                 │
                    │                     ↓
              ┌─────┴─────┐             PAGES
              │           │
           SERVICE      STORE
              │
              ↓
          API CLIENT
              │
              ↓
      CAMPUSBOOK BACKEND
```

---

# 124. Quy trình chuẩn cuối cùng

```text
1. Nhận Requirement
        ↓
2. Phân tích Actor + Use Case
        ↓
3. Kiểm tra Business Rules
        ↓
4. Kiểm tra API Contract
        ↓
5. Xác định Data
        ↓
6. Tạo Type nếu cần
        ↓
7. Tạo Schema nếu có Form
        ↓
8. Xác định Constant nếu cần
        ↓
9. Xác định State
        ↓
10. Tạo Service nếu có API
        ↓
11. Tạo Hook nếu có React Logic cần tách/tái sử dụng
        ↓
12. Tạo Feature Components
        ↓
13. Tạo Page
        ↓
14. Tạo / cập nhật Route
        ↓
15. Áp dụng Layout / Guard
        ↓
16. Xử lý Loading
        ↓
17. Xử lý Empty
        ↓
18. Xử lý Error
        ↓
19. Xử lý Success
        ↓
20. Test
        ↓
21. Review
        ↓
22. Merge
```

---

# 125. Quy tắc nhớ nhanh

```text
UI        → components
Screen    → pages
Layout    → layouts
API       → services
React     → hooks
Global    → stores
Validate  → schemas
Data      → types
Constant  → constants
Utility   → utils
Config    → config
Route     → routes
Asset     → assets
```

Và nguyên tắc:

```text
Không phải feature nào cũng cần tất cả layer.

Cần gì → tạo cái đó.
Không cần → không tạo.

API không đi trực tiếp vào UI.
Business logic không nằm trong UI primitive.
Global state không thay thế local state.
Frontend không tự suy đoán API hoặc business rule.
```

---

# 126. Kết luận

Cấu trúc Frontend CampusBook nên được vận hành theo tư duy:

```text
Requirement
     ↓
Contract
     ↓
Data
     ↓
Logic
     ↓
UI
     ↓
Route
     ↓
State Handling
     ↓
Testing
```

Trong đó:

```text
Pages
→ điều phối màn hình

Feature Components
→ xử lý UI theo nghiệp vụ

Hooks
→ đóng gói React logic

Services
→ giao tiếp Backend

Stores
→ quản lý Global State

Schemas
→ validation

Types
→ mô hình dữ liệu

UI/Common
→ tái sử dụng giao diện

Routes/Layouts
→ điều hướng và bố cục
```

Đây là quy trình có thể áp dụng cho toàn bộ các feature của CampusBook, bao gồm:

```text
Authentication
Authorization
Dashboard
Booking
Booking History
Booking Management
Facility Management
User Management
Account Request
Notification
Search
Filter
Pagination
CRUD
Form
Dialog
Upload
Error Handling
Responsive UI
```
