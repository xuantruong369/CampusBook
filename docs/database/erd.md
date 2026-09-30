# CampusBook - Entity Relationship Diagram (ERD)

> Version: 1.0

> CSDL: PostgreSQL (Neon)

## 1. Purpose (Mục đích)

Tài liệu này mô tả cấu trúc cơ sở dữ liệu của hệ thống CampusBook (Xây dựng website đăng ký phòng tại giảng đường), bao gồm các thực thể và mỗi quan hệ giữa chúng.

## 2. Tổng quan

- DBMS: PostgreSQL
- Số bảng: 10
- Đối tượng: Giảng viên, Cán bộ quản lý

## 3. Naming Convention (Quy ước đặt tên)

Hệ thống sử dụng hai quy ước đặt tên khác nhau giữa tầng Database và tầng Application/Prisma.

| Thành phần              | Quy ước      | Ví dụ                                              |
| ----------------------- | ------------ | -------------------------------------------------- |
| Table trong PostgreSQL  | `snake_case` | `users`, `account_requests`, `facility_equipments` |
| Column trong PostgreSQL | `snake_case` | `full_name`, `employee_code`, `created_at`         |
| Primary Key             | `id`         | `id`                                               |
| Foreign Key             | `<table>_id` | `user_id`, `facility_id`, `location_id`            |
| Timestamp               | `snake_case` | `created_at`, `updated_at`, `expires_at`           |
| Prisma Model            | `PascalCase` | `User`, `AccountRequest`, `FacilityEquipment`      |
| Prisma Field            | `camelCase`  | `fullName`, `employeeCode`, `createdAt`            |
| API Request/Response    | `camelCase`  | `fullName`, `employeeCode`, `createdAt`            |

### 3.1. Database Naming vs. Application Naming

Tên thuộc tính trong ERD và tên field được sử dụng trong code có thể khác nhau.

- **Khi mô tả Database, ERD hoặc viết SQL trực tiếp:** sử dụng tên column PostgreSQL theo `snake_case`.
- **Khi sử dụng Prisma trong Backend:** sử dụng tên field được khai báo trong Prisma Schema theo `camelCase`.
- **Khi thiết kế API Request/Response:** sử dụng tên thuộc tính theo quy ước của API, mặc định là `camelCase`.
- Prisma sử dụng `@map()` để ánh xạ field trong Application sang column tương ứng trong PostgreSQL.

Ví dụ:

```prisma
enum UserRole {
  LECTURER
  ADMIN
}

enum UserStatus {
  ACTIVE
  INACTIVE
}

model User {
  id           String  @id @default(uuid()) @db.Uuid
  employeeCode String  @unique @map("employee_code") @db.VarChar(20)
  fullName     String  @map("full_name") @db.VarChar(100)
  email        String  @unique @db.VarChar(255)
  phone        String? @db.VarChar(20)
  department   String? @db.VarChar(100)
  passwordHash String  @map("password_hash") @db.VarChar(255)

  role   UserRole   @default(LECTURER)
  status UserStatus @default(ACTIVE)

  mustChangePassword Boolean @default(true) @map("must_change_password")

  createdAt DateTime @default(now()) @map("created_at") @db.Timestamp(3)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamp(3)

  reviewedAccountRequests AccountRequest[] @relation("AccountRequestReviewer")

  bookings         Booking[] @relation("BookingUser")
  approvedBookings Booking[] @relation("BookingApprover")

  notifications Notification[]
  sessions      Session[]

  @@map("users")
}
```

## 4. Entity Relationship Diagram (Biểu đồ)

```mermaid
erDiagram

users {
  UUID id PK
  VARCHAR employee_code
  VARCHAR full_name
  VARCHAR email
  VARCHAR phone
  VARCHAR department
  VARCHAR password_hash
  ENUM role
  ENUM status
  BOOLEAN  must_change_password
  TIMESTAMP created_at
  TIMESTAMP updated_at
}

sessions {
  UUID id PK
  UUID user_id FK
  VARCHAR refresh_token_hash
  TIMESTAMP expires_at
  TIMESTAMP created_at
  TIMESTAMP revoked_at
}

account_requests {
  UUID id PK
  VARCHAR employee_code
  VARCHAR full_name
  VARCHAR email
  VARCHAR phone
  VARCHAR department
  ENUM status
  UUID reviewed_by FK
  TIMESTAMP reviewed_at
  TEXT rejection_reason
  TIMESTAMP created_at
}

locations {
  UUID id PK
  VARCHAR code
  VARCHAR name
  ENUM type
  ENUM status
  TEXT description
  TIMESTAMP created_at
  TIMESTAMP updated_at
}

floors {
  UUID id PK
  UUID location_id FK
  SMALLINT floor_number
  TIMESTAMP created_at
}

facilities {
  UUID id PK
  UUID location_id FK
  UUID floor_id FK
  VARCHAR code
  VARCHAR name
  ENUM type
  INT capacity
  ENUM booking_type
  ENUM status
  TEXT description
  TIMESTAMP created_at
  TIMESTAMP updated_at
}

equipments {
  UUID id PK
  VARCHAR name
  TEXT description
  TIMESTAMP created_at
}

facility_equipments {
  UUID facility_id PK,FK
  UUID equipment_id PK,FK
  INT quantity
}

bookings {
  UUID id PK
  UUID facility_id FK
  UUID user_id FK
  TIMESTAMP start_at
  TIMESTAMP end_at
  VARCHAR purpose
  ENUM status
  UUID approved_by FK
  TIMESTAMP approved_at
  TEXT rejection_reason
  TIMESTAMP cancelled_at
  TIMESTAMP created_at
  TIMESTAMP updated_at
}

notifications {
  UUID id PK
  UUID user_id FK
  ENUM type
  VARCHAR title
  TEXT message
  UUID reference_id
  BOOLEAN is_read
  TIMESTAMP created_at
}

locations ||--o{ floors : "contains"
locations ||--o{ facilities : "contains"
floors ||--o{ facilities : "contains"
facilities ||--o{ facility_equipments : "has"
equipments ||--o{ facility_equipments : "has"
facilities ||--o{ bookings : "has"
users ||--o{ bookings : "creates"
users ||--o{ bookings : "approves"
users ||--o{ account_requests : "reviews"
users ||--o{ notifications : "receives"
users ||--o{ sessions : "has"
```

## 5. Entity Description (Mô tả thực thể)

### 5.1. Bảng users

Lưu tài khoản giảng viên và cán bộ quản lý.

#### Schema

| Thuộc tính           | Kiểu dữ liệu | Constraints                        | Mô tả                      |
| -------------------- | ------------ | ---------------------------------- | -------------------------- |
| id                   | UUID         | PK, NOTNULL, DEFAULT               | Định danh người dùng       |
| employee_code        | VARCHAR(20)  | UNIQUE, NOTNULL                    | Mã giảng viên / cán bộ     |
| full_name            | VARCHAR(100) | NOTNULL                            | Họ và tên                  |
| email                | VARCHAR(255) | UNIQUE, NOTNULL                    | Email đăng nhập và liên hệ |
| phone                | VARCHAR(20)  | NULL                               | Số điện thoại              |
| department           | VARCHAR(100) | NULL                               | Khoa / bộ môn              |
| password_hash        | VARCHAR(255) | NOT NULL                           | Mật khẩu đã mã hóa hash    |
| role                 | Enum         | NOTNULL, DEFAULT "LECTURER"        | Phân quyền                 |
| status               | Enum         | NOTNULL, DEFAULT "ACTIVE"          | Trạng thái tài khoản       |
| must_change_password | BOOLEAN      | NOTNULL, DEFAULT TRUE              | Bắt buộc đổi mật khẩu      |
| created_at           | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo              |
| updated_at           | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật         |

#### Enum

| role     | status   |
| -------- | -------- |
| LECTURER | ACTIVE   |
| ADMIN    | INACTIVE |

#### Index

| Tên | Cột              |
| --- | ---------------- |
| id  | Tìm user theo ID |

### 5.2. Bảng account_requests

Lưu yêu cầu xin cấp tài khoản của người chưa có tài khoản.

#### Schema

| Thuộc tính       | Kiểu dữ liệu | Constraints                         | Mô tả              |
| ---------------- | ------------ | ----------------------------------- | ------------------ |
| id               | UUID         | PK, DEFAULT                         | ID yêu cầu         |
| employee_code    | VARCHAR(20)  | NOTNULL                             | Mã cán bộ          |
| full_name        | VARCHAR(100) | NOTNULL                             | Họ tên             |
| email            | VARCHAR(255) | NOTNULL                             | Email liên hệ      |
| phone            | VARCHAR(20)  | NULL                                | Số điện thoại      |
| department       | VARCHAR(100) | NULL                                | Khoa / Bộ môn      |
| status           | Enum         | NOTNULL, DEFAULT "PENDING"          | Trạng thái yêu cầu |
| reviewed_by      | UUID         | FK --> users.id, NULL               | Admin xử lý        |
| reviewed_at      | TIMESTAMP    | NULL                                | Thời điểm xử lý    |
| rejection_reason | TEXT         | NULL                                | Lý do từ chối      |
| created_at       | TIMESTAMP    | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm gửi      |

#### Enum

| status   |
| -------- |
| PENDING  |
| APPROVED |
| REJECTED |

#### Index

| Index                                                | Ý nghĩa                                                          |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| PRIMARY KEY(id)                                      | Tìm yêu cầu theo ID                                              |
| Index(status, created_at DESC)                       | Admin lọc yêu cầu PENDING                                        |
| Index(reviewed_by)                                   | Xem yêu cầu một Admin đã xử lý                                   |
| Index(employeeCode, status)                          | Hỗ trợ kiểm tra/truy vấn yêu cầu theo employee_code và status    |
| Index(email, status)                                 | Hỗ trợ kiểm tra/truy vấn yêu cầu theo email và status            |
| UNIQUE INDEX(employee_code) WHERE status = 'PENDING' | Đảm bảo chỉ có tối đa một request PENDING với cùng employee_code |
| UNIQUE INDEX(email) WHERE status = 'PENDING'         | Đảm bảo chỉ có tối đa một request PENDING với cùng email         |

### 5.3. Bảng locations

Đại diện cho các khu vực lớn.

Ví dụ:

```text
Tòa A
Tòa B
Khu thể thao
Khu nhà đa năng
```

#### Schema

| Thuộc tính  | Kiểu dữ liệu | Constraints                        | Mô tả              |
| ----------- | ------------ | ---------------------------------- | ------------------ |
| id          | UUID         | PK, DEFAULT                        | ID Địa điểm        |
| code        | VARCHAR(20)  | UNIQUE, NOTNULL                    | Mã địa điểm        |
| name        | VARCHAR(100) | NOTNULL                            | Tên địa điểm       |
| type        | Enum         | NOTNULL                            | Loại địa điểm      |
| status      | Enum         | NOTNULL, DEFAULT "ACTIVE"          | Trạng thái         |
| description | TEXT         | NULL                               | Mô tả              |
| created_at  | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo      |
| updated_at  | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật |

#### Enum

| type     | status   |
| -------- | -------- |
| BUILDING | ACTIVE   |
| OUTDOOR  | INACTIVE |

#### Index

| Index               | Ý nghĩa                     |
| ------------------- | --------------------------- |
| PRIMARY KEY(id)     | Truy vấn địa điểm           |
| UNIQUE(code)        | Không trùng mã              |
| Index(type, status) | Lọc theo loại và trạng thái |

### 5.4. Bảng floors

Chỉ dùng cho locations.type = BUILDING.

#### Schema

| Thuộc tính   | Kiểu dữ liệu | Constraints                        | Mô tả         |
| ------------ | ------------ | ---------------------------------- | ------------- |
| id           | UUID         | PK, DEFAULT                        | ID tầng       |
| location_id  | UUID         | FK --> locations.id, NOTNULL       | Tòa nhà       |
| floor_number | SMALLINT     | NOT NULL, CHECK floor_number > 0   | Số tầng       |
| created_at   | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo |

#### Constraints

```text
UNIQUE(location_id, floor_number)
```

#### Index

| Index                             | Ý nghĩa                                                                       |
| --------------------------------- | ----------------------------------------------------------------------------- |
| PRIMARY KEY(id)                   | Tìm tầng                                                                      |
| UNIQUE(location_id, floor_number) | Không có hai tầng trùng số trong cùng tòa, đồng thời hỗ trợ truy vấn theo tòa |

### 5.5. Bảng facilities

Đây là bảng quan trọng nhất về tài nguyên có thể đặt.

Ví dụ:

```text
A101
A102
Phòng máy 01
Hội trường lớn
Sân bóng đá
Sân cầu lông
Sân bóng rổ
```

#### Schema

| Thuộc tính   | Kiểu dữ liệu | Constraints                        | Mô tả                     |
| ------------ | ------------ | ---------------------------------- | ------------------------- |
| id           | UUID         | PK, DEFAULT                        | ID Cơ sở vật chất         |
| location_id  | UUID         | FK --> locations.id, NOTNULL       | Khu vực chứa facility     |
| floor_id     | UUID         | FK --> floors.id, NULL             | Tầng, NULL nếu ngoài trời |
| code         | VARCHAR(30)  | UNIQUE, NOTNULL                    | Mã facility               |
| name         | VARCHAR(100) | NOTNULL                            | Tên                       |
| type         | Enum         | NOTNULL                            | Loại facility             |
| capacity     | INTEGER      | NULL, CHECK capacity > 0           | Sức chứa nếu áp dụng      |
| booking_type | Enum         | NOTNULL, DEFAULT "AUTO"            | Kiểu xử lý đặt phòng      |
| status       | Enum         | NOTNULL, DEFAULT "ACTIVE"          | Trạng thái                |
| description  | TEXT         | NULL                               | Mô tả                     |
| created_at   | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo             |
| updated_at   | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật        |

#### Enum

| booking_type | status      | type             |
| ------------ | ----------- | ---------------- |
| AUTO         | ACTIVE      | CLASSROOM        |
| APPROVAL     | MAINTENANCE | LAB              |
|              | INACTIVE    | HALL             |
|              |             | FOOTBALL_FIELD   |
|              |             | BADMINTON_COURT  |
|              |             | BASKETBALL_COURT |
|              |             | OTHER            |

#### Index

| Index               | Ý nghĩa                           |
| ------------------- | --------------------------------- |
| PRIMARY KEY(id)     | Tìm facility                      |
| UNIQUE(code)        | Không trùng mã                    |
| Index(location_id)  | Lấy facility theo khu vực         |
| Index(floor_id)     | Lấy facility theo tầng            |
| Index(type, status) | Tìm / lọc theo loại và trạng thái |

### 5.6. Bảng equipments

Danh mục loại thiết bị.

Ví dụ:

```text
Bàn
Ghế
Điều hòa
Máy chiếu
Máy tính
Loa
Micro
Bảng
```

#### Schema

| Thuộc tính  | Kiểu dữ liệu | Constraints                        | Mô tả             |
| ----------- | ------------ | ---------------------------------- | ----------------- |
| id          | UUID         | PK, DEFAULT                        | ID thiết bị       |
| name        | VARCHAR(100) | UNIQUE, NOTNULL                    | Tên loại thiết bị |
| description | TEXT         | NULL                               | Mô tả             |
| created_at  | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo     |

#### Index

| Index           | Ý nghĩa                       |
| --------------- | ----------------------------- |
| PRIMARY KEY(id) | Tìm thiết bị                  |
| UNIQUE(name)    | Không tạo trùng loại thiết bị |

### 5.7. Bảng facility_equipments

Liên kết nhiều nhiều giữa facility và equipment

#### Schema

| Thuộc tính   | Kiểu dữ liệu | Constraints                  | Mô tả           |
| ------------ | ------------ | ---------------------------- | --------------- |
| facility_id  | UUID         | PK, FK --> facilities.id     | Facility sở hữu |
| equipment_id | UUID         | PK, FK --> equipments.id     | Loại thiết bị   |
| quantity     | INTEGER      | NOTNULL, CHECK quantity >= 0 | Số lượng        |

#### Primary Key

```text
PRIMARY KEY(facility_id, equipment_id)
```

#### Index

| Index                         | Ý nghĩa                                 |
| ----------------------------- | --------------------------------------- |
| PK(facility_id, equipment_id) | Không trùng thiết bị trong một facility |
| INDEX(equipment_id)           | Tìm các facility có một thiết bị        |

### 5.8. bookings

Lưu toàn bộ yêu cầu / lịch đặt.

#### Schema

| Thuộc tính       | Kiểu dữ liệu | Constraints                        | Mô tả              |
| ---------------- | ------------ | ---------------------------------- | ------------------ |
| id               | UUID         | PK, DEFAULT                        | ID booking         |
| facility_id      | UUID         | FK --> facilities.id, NOTNULL      | Facility được đặt  |
| user_id          | UUID         | FK --> users.id, NOTNULL           | Người đặt          |
| start_at         | TIMESTAMP    | NOTNULL                            | Thời gian bắt đầu  |
| end_at           | TIMESTAMP    | NOTNULL, CHECK start_at < end_at   | Thời gian kết thúc |
| purpose          | VARCHAR(255) | NOTNULL                            | Mục đích sử dụng   |
| status           | ENUM         | NOTNULL, DEFAULT "PENDING"         | Trạng thái         |
| approved_by      | UUID         | FK --> users.id, NULL              | Admin duyệt        |
| approved_at      | TIMESTAMP    | NULL                               | Thời điểm duyệt    |
| rejection_reason | TEXT         | NULL                               | Lý do từ chối      |
| cancelled_at     | TIMESTAMP    | NULL                               | Thời điểm hủy      |
| created_at       | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo      |
| updated_at       | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật |

#### Enum

| status    |
| --------- |
| PENDING   |
| CONFIRMED |
| REJECTED  |
| CANCELLED |

#### Index

| Index                                | Ý nghĩa                            |
| ------------------------------------ | ---------------------------------- |
| PRIMARY KEY(id)                      | Tìm booking                        |
| INDEX(user_id, created_at DESC)      | Xem lịch sử booking của người dùng |
| INDEX(facility_id, start_at, end_at) | Kiểm tra lịch của facility         |
| INDEX(status, created_at DESC)       | Admin lọc booking theo trạng thái  |

### 5.9. Bảng notifications

Lưu thông báo cho người dùng.

#### Schema

| Thuộc tính   | Kiểu dữ liệu | Constraints                        | Mô tả                |
| ------------ | ------------ | ---------------------------------- | -------------------- |
| id           | UUID         | PK, DEFAULT                        | ID thông báo         |
| user_id      | UUID         | FK --> users.id, NOTNULL           | Người nhận           |
| type         | ENUM         | NOTNULL                            | Loại thông báo       |
| title        | VARCHAR(255) | NOTNULL                            | Tiêu đề              |
| message      | TEXT         | NOTNULL                            | Nội dung             |
| reference_id | UUID         | NULL                               | ID dữ liệu liên quan |
| is_read      | BOOLEAN      | NOTNULL, DEFAULT FALSE             | Trạng thái đã đọc    |
| created_at   | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo        |

#### Enum

| type              |
| ----------------- |
| BOOKING_APPROVED  |
| BOOKING_REJECTED  |
| BOOKING_CANCELLED |
| BOOKING_REQUESTED |
| ACCOUNT_APPROVED  |
| ACCOUNT_REJECTED  |
| ACCOUNT_REQUESTED |

#### Index

| Index                                    | Ý nghĩa                                          |
| ---------------------------------------- | ------------------------------------------------ |
| PRIMARY KEY(id)                          | Tìm thông báo                                    |
| INDEX(user_id, is_read, created_at DESC) | Lấy nhanh thông báo, đặc biệt thông báo chưa đọc |

### 5.10. Bảng sessions

Lưu phiên đăng nhập của người dùng và hash của refresh token. Một người dùng có thể có nhiều session tương ứng với nhiều thiết bị hoặc trình duyệt.

#### Schema

| Thuộc tính         | Kiểu dữ liệu | Constraints                        | Mô tả                           |
| ------------------ | ------------ | ---------------------------------- | ------------------------------- |
| id                 | UUID         | PK, DEFAULT                        | ID phiên đăng nhập              |
| user_id            | UUID         | FK --> users.id, NOTNULL           | Người dùng sở hữu session       |
| refresh_token_hash | VARCHAR(255) | NOTNULL                            | Hash của refresh token          |
| expires_at         | TIMESTAMP    | NOTNULL                            | Thời điểm refresh token hết hạn |
| created_at         | TIMESTAMP    | NOTNULL, DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo session           |
| revoked_at         | TIMESTAMP    | NULL                               | Thời điểm thu hồi session       |

#### Index

| Index             | Ý nghĩa                        |
| ----------------- | ------------------------------ |
| PRIMARY KEY(id)   | Tìm session theo ID            |
| INDEX(user_id)    | Lấy các session của người dùng |
| INDEX(expires_at) | Hỗ trợ xử lý session hết hạn   |

## 6. Relationships (Mối quan hệ)

| Parent     | Child            | Relationship | Name     |
| :--------- | :--------------- | :----------- | :------- |
| LOCATIONS  | FLOORS           | 1:N          | contains |
| LOCATIONS  | FACILITIES       | 1:N          | contains |
| FLOORS     | FACILITIES       | 1:N          | contains |
| FACILITIES | EQUIPMENTS       | N:N          | has      |
| FACILITIES | BOOKINGS         | 1:N          | has      |
| USERS      | BOOKINGS         | 1:N          | creates  |
| USERS      | BOOKINGS         | 1:N          | approves |
| USERS      | ACCOUNT_REQUESTS | 1:N          | reviews  |
| USERS      | NOTIFICATIONS    | 1:N          | receives |
| USERS      | SESSIONS         | 1:N          | has      |

## 7. Notes (Ghi chú)
