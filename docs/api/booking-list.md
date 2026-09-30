# Booking List API

> Cho phép cán bộ quản lý xem danh sách toàn bộ yêu cầu đặt phòng trong hệ thống.

## 1. Overview (Tổng quan)

| Field      | Value              |
| ---------- | ------------------ |
| Feature ID | UC-12              |
| Feature    | Booking Management |
| API        | Booking List       |
| Priority   | High               |
| Actor      | Admin              |
| Method     | GET                |
| Endpoint   | `/api/v1/bookings` |
| Status     | TODO               |

---

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý lấy danh sách tất cả yêu cầu đăng ký phòng để phục vụ việc quản lý, theo dõi và xử lý các yêu cầu.

API hỗ trợ lọc theo trạng thái và phân trang để tối ưu việc hiển thị dữ liệu.

---

## 3. Requirements

### 3.1. Input Validation

#### `status`

| Rule           | Requirement                                     |
| -------------- | ----------------------------------------------- |
| Type           | `string`                                        |
| Required       | No                                              |
| Allowed Values | `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED` |

#### `page`

| Rule      | Requirement |
| --------- | ----------- |
| Type      | `integer`   |
| Required  | No          |
| Default   | `1`         |
| Min Value | `1`         |

#### `limit`

| Rule      | Requirement |
| --------- | ----------- |
| Type      | `integer`   |
| Required  | No          |
| Default   | `10`        |
| Min Value | `1`         |
| Max Value | `100`       |

---

### 3.2. Business Rules

| ID          | Rule                                               |
| ----------- | -------------------------------------------------- |
| BR-BOOK-201 | Chỉ Admin mới được truy cập API                    |
| BR-BOOK-202 | Nếu không truyền `status`, trả về tất cả booking   |
| BR-BOOK-203 | Kết quả được sắp xếp theo `createdAt` giảm dần     |
| BR-BOOK-204 | Hỗ trợ phân trang bằng `page` và `limit`           |
| BR-BOOK-205 | Response phải bao gồm thông tin người đặt và phòng |

---

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/bookings
```

---

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description            |
| ------------- | -------- | ----------------------- | ---------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của Admin |

---

### 4.3. Body

None.

---

### 4.4. Params

None.

---

### 4.5. Query

Ví dụ:

```http
GET /api/v1/bookings?status=PENDING&page=1&limit=10
```

#### Parameters

| Parameter | Type    | Required | Default | Description          |
| --------- | ------- | -------- | ------- | -------------------- |
| `status`  | string  | No       | All     | Lọc theo trạng thái  |
| `page`    | integer | No       | `1`     | Trang hiện tại       |
| `limit`   | integer | No       | `10`    | Số bản ghi mỗi trang |

---

### 4.6. Success Response

**HTTP Status:** `200 OK`

#### Response

```json
{
  "success": true,
  "message": "Booking list retrieved successfully",
  "data": {
    "items": [
      {
        "id": "7cb5c8c9-b4a8-46df-8a91-97c812345678",
        "status": "PENDING",
        "purpose": "Dạy bù môn Lập trình Web",
        "startAt": "2026-09-10T08:00:00Z",
        "endAt": "2026-09-10T10:00:00Z",
        "createdAt": "2026-09-06T09:30:15Z",
        "user": {
          "id": "9ab24c6b-4321-41cb-a921-112233445566",
          "fullName": "Nguyễn Văn A",
          "email": "gv01@utc.edu.vn"
        },
        "facility": {
          "id": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
          "code": "A101",
          "name": "Phòng A101"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalItems": 26,
      "totalPages": 3
    }
  }
}
```

#### Response Fields

| Field                   | Type    | Description        |
| ----------------------- | ------- | ------------------ |
| `items`                 | array   | Danh sách booking  |
| `items.id`              | string  | ID booking         |
| `items.status`          | string  | Trạng thái         |
| `items.purpose`         | string  | Mục đích sử dụng   |
| `items.startAt`         | string  | Thời gian bắt đầu  |
| `items.endAt`           | string  | Thời gian kết thúc |
| `items.createdAt`       | string  | Ngày tạo           |
| `user.id`               | string  | ID giảng viên      |
| `user.fullName`         | string  | Họ tên người đặt   |
| `user.email`            | string  | Email người đặt    |
| `facility.id`           | string  | ID phòng           |
| `facility.code`         | string  | Mã phòng           |
| `facility.name`         | string  | Tên phòng          |
| `pagination.page`       | integer | Trang hiện tại     |
| `pagination.limit`      | integer | Số bản ghi/trang   |
| `pagination.totalItems` | integer | Tổng số booking    |
| `pagination.totalPages` | integer | Tổng số trang      |

---

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `page < 1`
- `limit < 1`
- `limit > 100`
- `status` không thuộc Enum

**Response**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

### 5.2. Unauthorized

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

---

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

---

**HTTP Status:** `401 Unauthorized`

**When:**

- Access token hợp lệ nhưng user tương ứng không còn tồn tại.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

---

**HTTP Status:** `401 Unauthorized`

**When:**

- `req.user` không tồn tại, nghĩa là request chưa được xác thực.

**Response:**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### 5.3. Forbidden

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã đăng nhập nhưng không có role `Admin`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.4. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:**

- User đã xác thực thành công nhưng tài khoản có trạng thái `INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Admin gửi yêu cầu]
    B --> C[Xác thực Access Token]
    C --> D{Token hợp lệ?}
    D -- No --> E[Return 401]
    D -- Yes --> F{Role = ADMIN?}
    F -- No --> G[Return 403]
    F -- Yes --> H[Validate Query]
    H --> I{Valid?}
    I -- No --> J[Return 400]
    I -- Yes --> K[Query Bookings]
    K --> L[Filter theo status]
    L --> M[Sort theo createdAt DESC]
    M --> N[Apply Pagination]
    N --> O[Return 200]
    E --> P([End])
    G --> P
    J --> P
    O --> P
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Booking Route
    participant Middleware as Middleware
    participant Validator
    participant Controller
    participant Service
    participant Repository
    participant DB as PostgreSQL

    Admin->>Client: Xem danh sách booking
    Client->>Route: GET /api/v1/bookings
    Route->>Middleware: verifyAccessToken

    alt Token không hợp lệ
        Middleware-->>Client: 401 Unauthorized
    else Token hợp lệ
        Middleware->>Middleware: Kiểm tra role

        alt Không phải ADMIN
            Middleware-->>Client: 403 Forbidden
        else ADMIN
            Middleware->>Validator: Validate query

            alt Query không hợp lệ
                Validator-->>Client: 400 Bad Request
            else Hợp lệ
                Validator->>Controller: next()
                Controller->>Service: getBookingList({ status, page, limit })
                Service->>Repository: findAll({ status, page, limit })
                Repository->>DB: Query bookings + users + facilities
                DB-->>Repository: Booking List + Total Count
                Repository-->>Service: Items + totalItems
                Service-->>Controller: Data + Pagination
                Controller-->>Client: 200 OK
            end
        end
    end
```
