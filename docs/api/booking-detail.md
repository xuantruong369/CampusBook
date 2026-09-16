# Booking Detail API

> Cho phép xem chi tiết một yêu cầu đăng ký phòng theo ID.

## 1. Overview (Tổng quan)

| Field | Value |
|------|------|
| Feature ID | UC-12 |
| Feature | Booking Management |
| API | Booking Detail |
| Priority | High |
| Actor | Admin |
| Method | GET |
| Endpoint | `/api/v1/bookings/{id}` |
| Status | TODO |

---

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý xem đầy đủ thông tin của một yêu cầu đăng ký phòng để phục vụ việc kiểm tra trước khi duyệt hoặc từ chối.

API trả về thông tin người đặt, phòng, thời gian sử dụng, mục đích, trạng thái và các thông tin liên quan đến việc phê duyệt.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule | Requirement |
|------|-------------|
| Type | `UUID` |
| Required | Yes |
| Format | UUID hợp lệ |

---

### 3.2. Business Rules

| ID | Rule |
|----|------|
| BR-BOOK-301 | Chỉ Admin được phép truy cập API |
| BR-BOOK-302 | Booking phải tồn tại trong hệ thống |
| BR-BOOK-303 | Trả về đầy đủ thông tin người đặt và phòng |
| BR-BOOK-304 | Nếu booking chưa được duyệt thì `approvedBy` và `approvedAt` là `null` |
| BR-BOOK-305 | Nếu booking chưa bị từ chối thì `rejectionReason` là `null` |

---

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/bookings/{id}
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

Ví dụ:

```http
GET /api/v1/bookings/7cb5c8c9-b4a8-46df-8a91-97c812345678
```

#### Parameters

| Parameter | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | UUID | Yes | ID của booking |

---

### 4.5. Query

None.

---

### 4.6. Success Response

**HTTP Status:** `200 OK`

#### Response

```json
{
  "success": true,
  "message": "Booking detail retrieved successfully",
  "data": {
    "id": "7cb5c8c9-b4a8-46df-8a91-97c812345678",
    "status": "PENDING",
    "purpose": "Dạy bù môn Lập trình Web",
    "startAt": "2026-09-10T08:00:00Z",
    "endAt": "2026-09-10T10:00:00Z",
    "createdAt": "2026-09-06T09:30:15Z",
    "approvedAt": null,
    "rejectionReason": null,
    "user": {
      "id": "9ab24c6b-4321-41cb-a921-112233445566",
      "employeeCode": "GV001",
      "fullName": "Nguyễn Văn A",
      "email": "gv01@utc.edu.vn",
      "department": "Khoa CNTT"
    },
    "facility": {
      "id": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
      "code": "A101",
      "name": "Phòng A101",
      "capacity": 60,
      "type": "CLASSROOM"
    },
    "approvedBy": null
  }
}
```

#### Response Fields

| Field | Type | Description |
|------|------|-------------|
| `id` | string | ID booking |
| `status` | string | Trạng thái hiện tại |
| `purpose` | string | Mục đích sử dụng |
| `startAt` | string | Thời gian bắt đầu |
| `endAt` | string | Thời gian kết thúc |
| `createdAt` | string | Thời điểm tạo |
| `approvedAt` | string/null | Thời điểm duyệt |
| `rejectionReason` | string/null | Lý do từ chối |
| `user.id` | string | ID người đặt |
| `user.employeeCode` | string | Mã giảng viên |
| `user.fullName` | string | Họ tên |
| `user.email` | string | Email |
| `user.department` | string | Khoa/Bộ môn |
| `facility.id` | string | ID phòng |
| `facility.code` | string | Mã phòng |
| `facility.name` | string | Tên phòng |
| `facility.capacity` | integer | Sức chứa |
| `facility.type` | string | Loại phòng |
| `approvedBy` | string/null | ID Admin đã duyệt |

---

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `id` không đúng định dạng UUID.

**Response**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

## 5.2. Input Validation

Hệ thống kiểm tra Path Parameter `id` trước khi truy vấn dữ liệu.

### Validation Rule

| Parameter | Type | Required | Validation |
|-----------|------|----------|------------|
| `id` | UUID | Yes | Phải đúng định dạng UUID |

### Validation Process

1. Nhận `id` từ Path Parameter.
2. Kiểm tra `id` có đúng định dạng UUID.
3. Nếu không hợp lệ, trả về `400 Bad Request`.
4. Nếu hợp lệ, tiếp tục xử lý truy vấn.

### Validation Error Response

**HTTP Status:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

## 5.3. Input Processing

Sau khi `id` hợp lệ, hệ thống xử lý theo các bước sau:

1. Nhận `bookingId` từ request.
2. Truy vấn Booking theo `id`.
3. Kết hợp thông tin **User** và **Facility**.
4. Nếu không tìm thấy dữ liệu, trả về `404 Not Found`.
5. Nếu tồn tại, trả về đầy đủ thông tin chi tiết của Booking.

### Booking Not Found

**HTTP Status:** `404 Not Found`

```json
{
  "success": false,
  "message": "Booking not found"
}
```

---

### 5.4. Booking Not Found

**HTTP Status:** `404 Not Found`

**When:**

- Không tồn tại booking với ID được truyền.

**Response**

```json
{
  "success": false,
  "message": "Booking not found"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[User gửi yêu cầu]

    B --> C[Xác thực Access Token]

    C --> D{Token hợp lệ?}

    D -- No --> E[Return 401]

    D -- Yes --> F[Validate bookingId]

    F --> G{UUID hợp lệ?}

    G -- No --> H[Return 400]

    G -- Yes --> I[Tìm booking theo ID]

    I --> J{Tồn tại?}

    J -- No --> K[Return 404]

    J -- Yes --> L[Trả về Booking Detail]

    E --> M([End])

    H --> M

    K --> M

    L --> M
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

    Admin->>Client: Xem chi tiết booking
    Client->>Route: GET /api/v1/bookings/{id}

    Route->>Middleware: verifyAccessToken

    alt Token không hợp lệ
        Middleware-->>Client: 401 Unauthorized
    else Token hợp lệ
        Middleware->>Middleware: Kiểm tra role

        alt Không phải ADMIN
            Middleware-->>Client: 403 Forbidden
        else ADMIN
            Middleware->>Validator: Validate bookingId

            alt UUID không hợp lệ
                Validator-->>Client: 400 Bad Request
            else Hợp lệ
                Validator->>Controller: next()

                Controller->>Service: getBookingDetail(id)

                Service->>Repository: findById(id)

                Repository->>DB: SELECT booking + user + facility

                alt Không tìm thấy
                    DB-->>Repository: null
                    Repository-->>Service: null
                    Service-->>Controller: 404 Not Found
                    Controller-->>Client: Error
                else Tìm thấy
                    DB-->>Repository: Booking Detail
                    Repository-->>Service: Result
                    Service-->>Controller: Booking Detail
                    Controller-->>Client: 200 OK
                end
            end
        end
    end
```