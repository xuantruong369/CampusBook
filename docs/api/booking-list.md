# Booking List API

> Cho phép cán bộ quản lý xem danh sách toàn bộ yêu cầu đặt phòng trong hệ thống.

## 1. Overview (Tổng quan)

| Field | Value |
|------|------|
| Feature ID | UC-12 |
| Feature | Booking Management |
| API | Booking List |
| Priority | High |
| Actor | Admin |
| Method | GET |
| Endpoint | `/api/v1/bookings` |
| Status | TODO |

---

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý lấy danh sách tất cả yêu cầu đăng ký phòng để phục vụ việc quản lý, theo dõi và xử lý các yêu cầu.

API hỗ trợ lọc theo trạng thái và phân trang để tối ưu việc hiển thị dữ liệu.

---

## 3. Requirements

### 3.1. Input Validation

#### `status`

| Rule | Requirement |
|------|-------------|
| Type | `string` |
| Required | No |
| Allowed Values | `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED` |

#### `page`

| Rule | Requirement |
|------|-------------|
| Type | `integer` |
| Required | No |
| Default | `1` |
| Min Value | `1` |

#### `limit`

| Rule | Requirement |
|------|-------------|
| Type | `integer` |
| Required | No |
| Default | `10` |
| Min Value | `1` |
| Max Value | `100` |

---

### 3.2. Business Rules

| ID | Rule |
|----|------|
| BR-BOOK-201 | Chỉ Admin mới được truy cập API |
| BR-BOOK-202 | Nếu không truyền `status`, trả về tất cả booking |
| BR-BOOK-203 | Kết quả được sắp xếp theo `createdAt` giảm dần |
| BR-BOOK-204 | Hỗ trợ phân trang bằng `page` và `limit` |
| BR-BOOK-205 | Response phải bao gồm thông tin người đặt và phòng |

---

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/bookings
```

---

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
|------------|----------|-------|-------------|
| Authorization | Yes | `Bearer <access_token>` | Access Token của Admin |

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

| Parameter | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `status` | string | No | All | Lọc theo trạng thái |
| `page` | integer | No | `1` | Trang hiện tại |
| `limit` | integer | No | `10` | Số bản ghi mỗi trang |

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

| Field | Type | Description |
|------|------|-------------|
| `items` | array | Danh sách booking |
| `items.id` | string | ID booking |
| `items.status` | string | Trạng thái |
| `items.purpose` | string | Mục đích sử dụng |
| `items.startAt` | string | Thời gian bắt đầu |
| `items.endAt` | string | Thời gian kết thúc |
| `items.createdAt` | string | Ngày tạo |
| `user.id` | string | ID giảng viên |
| `user.fullName` | string | Họ tên người đặt |
| `user.email` | string | Email người đặt |
| `facility.id` | string | ID phòng |
| `facility.code` | string | Mã phòng |
| `facility.name` | string | Tên phòng |
| `pagination.page` | integer | Trang hiện tại |
| `pagination.limit` | integer | Số bản ghi/trang |
| `pagination.totalItems` | integer | Tổng số booking |
| `pagination.totalPages` | integer | Tổng số trang |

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

## 5.2. Input Validation

Hệ thống kiểm tra các query parameters trước khi thực hiện truy vấn dữ liệu.

| Parameter | Type | Required | Validation Rule |
|----------|------|----------|-----------------|
| `status` | string | No | Chỉ chấp nhận `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED` |
| `page` | integer | No | Số nguyên ≥ `1` (mặc định `1`) |
| `limit` | integer | No | Số nguyên từ `1` đến `100` (mặc định `10`) |

### Validation Process

1. Đọc các query parameters từ request.
2. Gán giá trị mặc định cho `page` và `limit` nếu không được truyền.
3. Kiểm tra kiểu dữ liệu của từng tham số.
4. Kiểm tra `status` có thuộc danh sách Enum hợp lệ.
5. Nếu dữ liệu không hợp lệ, trả về `400 Bad Request`.

### Invalid Request Example

**Request**

```http
GET /api/v1/bookings?status=WAITING&page=0&limit=200
```

**Response — 400 Bad Request**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

## 5.3. Input Processing

Sau khi dữ liệu đầu vào hợp lệ, hệ thống xử lý theo trình tự sau:

1. Nhận các query parameters `status`, `page`, `limit`.
2. Tính giá trị phân trang (`offset`) từ `page` và `limit`.
3. Nếu có `status`, áp dụng điều kiện lọc theo trạng thái.
4. Truy vấn dữ liệu booking kèm thông tin **User** và **Facility**.
5. Sắp xếp kết quả theo `createdAt` giảm dần.
6. Trả về danh sách booking và thông tin phân trang.

### Processing Result

| Input | Output |
|------|--------|
| `status=PENDING` | Trả về các booking có trạng thái `PENDING` |
| Không truyền `status` | Trả về toàn bộ booking |
| `page=2&limit=10` | Trả về 10 bản ghi của trang 2 |
| `page=1&limit=20` | Trả về 20 bản ghi đầu tiên |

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
    K --> L[Filter + Pagination]
    L --> M[Return 200]

    E --> N([End])
    G --> N
    J --> N
    M --> N
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor Admin
    participant Client
    participant Route as Booking Route
    participant Middleware as Auth Middleware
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

                Controller->>Service: getBookingList()

                Service->>Repository: findAll(status,page,limit)

                Repository->>DB: SELECT bookings JOIN users JOIN facilities

                DB-->>Repository: Booking List

                Repository-->>Service: Result

                Service-->>Controller: Data + Pagination

                Controller-->>Client: 200 OK
            end
        end
    end
```