# Booking Statistics API

> Thống kê số lượng lượt đăng ký phòng, bao gồm tổng số booking và số lượng booking theo từng trạng thái `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`.

## 1. Overview (Tổng quan)

| Field      | Value                         |
| ---------- | ----------------------------- |
| Feature ID | TBD                           |
| Feature    | Statistics                    |
| API        | Booking Statistics            |
| Priority   | Medium                        |
| Actor      | Admin                         |
| Method     | GET                           |
| Endpoint   | `/api/v1/statistics/bookings` |
| Status     | TODO                          |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý xem thống kê tổng quan về số lượng lượt đăng ký phòng trong hệ thống.

API trả về:

- Tổng số booking.
- Số booking có trạng thái `PENDING`.
- Số booking có trạng thái `CONFIRMED`.
- Số booking có trạng thái `REJECTED`.
- Số booking có trạng thái `CANCELLED`.

Dữ liệu được tổng hợp từ bảng `bookings` và dùng để hiển thị các chỉ số thống kê hoặc biểu đồ về tình trạng đăng ký phòng.

API không thay đổi dữ liệu trong database.

## 3. Requirements

### 3.1. Input Validation

API không nhận Request Body, Path Parameters hoặc Query Parameters.

#### Request Body

None.

#### Path Parameters

None.

#### Query Parameters

None.

### 3.2. Business Rules

| ID          | Rule                                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------------------- |
| BR-STAT-001 | API phải thống kê tất cả booking tồn tại trong bảng `bookings`.                                               |
| BR-STAT-002 | Tổng số booking được tính bằng tổng số bản ghi trong `bookings`.                                              |
| BR-STAT-003 | Booking phải được phân loại theo `status` của bảng `bookings`.                                                |
| BR-STAT-004 | API phải trả về số lượng booking của `PENDING`.                                                               |
| BR-STAT-005 | API phải trả về số lượng booking của `CONFIRMED`.                                                             |
| BR-STAT-006 | API phải trả về số lượng booking của `REJECTED`.                                                              |
| BR-STAT-007 | API phải trả về số lượng booking của `CANCELLED`.                                                             |
| BR-STAT-008 | Tổng số booking phải bằng tổng số booking của bốn trạng thái trên.                                            |
| BR-STAT-009 | API chỉ đọc dữ liệu và không được thay đổi trạng thái booking.                                                |
| BR-STAT-010 | API không lọc booking theo người dùng, facility hoặc trạng thái khi không có Query Parameter được định nghĩa. |
| BR-STAT-011 | Chỉ user có role `ADMIN` được phép truy cập API thống kê booking.                                             |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/statistics/bookings
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                        |
| ------------- | -------- | ---------------------- | ---------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token của user đã đăng nhập |
| Content-Type  | No       | None                   | API không nhận Request Body        |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

None.

API không nhận tham số thời gian hoặc bộ lọc trong phiên bản thiết kế này.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Booking statistics retrieved successfully",
  "data": {
    "total": 100,
    "pending": 20,
    "confirmed": 50,
    "rejected": 15,
    "cancelled": 15
  }
}
```

| Field            | Type    | Description                          |
| ---------------- | ------- | ------------------------------------ |
| `success`        | boolean | Trạng thái xử lý API                 |
| `message`        | string  | Thông báo kết quả                    |
| `data.total`     | integer | Tổng số booking                      |
| `data.pending`   | integer | Số booking có trạng thái `PENDING`   |
| `data.confirmed` | integer | Số booking có trạng thái `CONFIRMED` |
| `data.rejected`  | integer | Số booking có trạng thái `REJECTED`  |
| `data.cancelled` | integer | Số booking có trạng thái `CANCELLED` |

Các giá trị thống kê là số nguyên không âm.

Các trạng thái được thống kê tương ứng trực tiếp với enum `bookings.status` trong Database:

```text
PENDING
CONFIRMED
REJECTED
CANCELLED
```

## 5. Error Responses

### 5.1. Authentication Token Required

**HTTP Status:** `401 Unauthorized`

**When:**

- Không có `Authorization` header.
- `Authorization` header không bắt đầu bằng `Bearer `.
- Bearer token bị thiếu hoặc rỗng.

**Response:**

```json
{
  "success": false,
  "message": "Authentication token is required"
}
```

### 5.2. Invalid or Expired Access Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Access token không hợp lệ.
- Access token đã hết hạn.

**Response:**

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.3. Authenticated User No Longer Exists

**HTTP Status:** `401 Unauthorized`

**When:**

- Access token hợp lệ nhưng user tương ứng không còn tồn tại trong bảng `users`.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

### 5.4. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:**

- Request chưa được xác thực.
- `req.user` không tồn tại sau quá trình authentication.

**Response:**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### 5.5. Authorization Error

**HTTP Status:** `403 Forbidden`

**When:**

- User đã được xác thực nhưng `role` không phải `ADMIN`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.6. Inactive Account

**HTTP Status:** `403 Forbidden`

**When:**

- User đã xác thực nhưng tài khoản có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.7. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Xảy ra lỗi không mong muốn trong quá trình truy vấn hoặc tổng hợp dữ liệu từ database.

**Response:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Nhận GET /api/v1/statistics/bookings]

    B --> C[Authentication]

    C -->|Không có hoặc token không hợp lệ| D[Return 401 Unauthorized]
    C -->|Xác thực thành công| E{User status = ACTIVE?}

    E -->|Không| F[Return 403 Account inactive]
    E -->|Có| G{User role = ADMIN?}

    G -->|Không| H[Return 403 Forbidden]
    G -->|Có| I[Truy vấn bảng bookings]

    I --> J[Đếm tổng số booking]

    J --> K[Đếm booking theo status]

    K --> L[Tổng hợp PENDING]
    L --> M[Tổng hợp CONFIRMED]
    M --> N[Tổng hợp REJECTED]
    N --> O[Tổng hợp CANCELLED]

    O --> P[Return 200 Booking Statistics]

    I -->|Database Error| Q[Return 500 Internal Server Error]

    D --> R([End])
    F --> R
    H --> R
    P --> R
    Q --> R
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Statistics Route
    participant Auth as Auth Middleware
    participant Authorization as Authorization Middleware
    participant Controller as Statistics Controller
    participant Service as Statistics Service
    participant Repository as Statistics Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Yêu cầu xem thống kê booking

    Client->>Route: GET /api/v1/statistics/bookings

    Route->>Auth: Xác thực Access Token

    alt Authentication thất bại
        Auth-->>Client: 401 Unauthorized
    else Authentication thành công
        Auth->>Authorization: Kiểm tra user role

        alt User INACTIVE
            Authorization-->>Client: 403 Account inactive
        else Role không phải ADMIN
            Authorization-->>Client: 403 Forbidden
        else User ACTIVE và ADMIN
            Authorization->>Controller: next()

            Controller->>Service: getBookingStatistics()

            Service->>Repository: getBookingStatistics()

            Repository->>DB: COUNT bookings
            DB-->>Repository: Total booking count

            Repository->>DB: GROUP BY booking status
            DB-->>Repository: Count theo từng status

            Repository-->>Service: Booking statistics

            Service->>Service: Tổng hợp kết quả

            Service-->>Controller: Statistics result

            Controller-->>Client: 200 OK + Booking Statistics

            Client-->>Admin: Hiển thị thống kê
        end
    end

    DB-->>Repository: Database Error
    Repository-->>Service: Error
    Service-->>Controller: Internal Server Error
    Controller-->>Client: 500 Internal Server Error
```
