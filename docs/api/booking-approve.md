# Booking Approve API

> Cho phép cán bộ quản lý duyệt một yêu cầu đăng ký phòng.

## 1. Overview (Tổng quan)

| Field      | Value                           |
| ---------- | ------------------------------- |
| Feature ID | UC-04, UC-12                    |
| Feature    | Booking Management              |
| API        | Approve Booking                 |
| Priority   | High                            |
| Actor      | Admin                           |
| Method     | PATCH                           |
| Endpoint   | `/api/v1/bookings/{id}/approve` |
| Status     | TODO                            |

---

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý phê duyệt một yêu cầu đặt phòng đang ở trạng thái `PENDING`.

Sau khi duyệt thành công, hệ thống sẽ:

- Cập nhật trạng thái booking thành `CONFIRMED`.
- Lưu `approvedBy` và `approvedAt`.
- Tạo thông báo `BOOKING_APPROVED` cho giảng viên.
- Gán `referenceId` của Notification bằng ID của booking.
- Đặt `isRead = false` cho Notification.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule     | Requirement |
| -------- | ----------- |
| Type     | `UUID`      |
| Required | Yes         |
| Format   | UUID hợp lệ |

API không có Request Body.

---

### 3.2. Business Rules

| ID          | Rule                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| BR-BOOK-401 | Booking phải tồn tại                                                     |
| BR-BOOK-402 | Chỉ booking có trạng thái `PENDING` mới được duyệt                       |
| BR-BOOK-403 | Sau khi duyệt, trạng thái chuyển thành `CONFIRMED`                       |
| BR-BOOK-404 | Lưu `approvedBy` là ID người thực hiện                                   |
| BR-BOOK-405 | Lưu `approvedAt` là thời điểm duyệt                                      |
| BR-BOOK-406 | Tạo thông báo `BOOKING_APPROVED` cho giảng viên                          |
| BR-BOOK-407 | Cập nhật Booking và tạo Notification trong cùng một Database Transaction |

---

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/bookings/{id}/approve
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

Ví dụ:

```http
PATCH /api/v1/bookings/7cb5c8c9-b4a8-46df-8a91-97c812345678/approve
```

#### Parameters

| Parameter | Type | Required | Description              |
| --------- | ---- | -------- | ------------------------ |
| `id`      | UUID | Yes      | ID của booking cần duyệt |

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
  "message": "Booking approved successfully",
  "data": {
    "id": "7cb5c8c9-b4a8-46df-8a91-97c812345678",
    "status": "CONFIRMED",
    "approvedBy": "91fa87c2-1234-4567-a891-abcdef123456",
    "approvedAt": "2026-09-16T09:20:15Z"
  }
}
```

#### Response Fields

| Field        | Type   | Description              |
| ------------ | ------ | ------------------------ |
| `id`         | string | ID booking               |
| `status`     | string | Trạng thái sau khi duyệt |
| `approvedBy` | string | ID Admin thực hiện       |
| `approvedAt` | string | Thời điểm duyệt          |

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

---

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

---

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

### 5.5. Booking Not Found

**HTTP Status:** `404 Not Found`

```json
{
  "success": false,
  "message": "Booking not found"
}
```

---

### 5.6. Invalid Booking Status

**HTTP Status:** `409 Conflict`

**When:**

- Booking đã ở trạng thái `CONFIRMED`.
- Booking đã ở trạng thái `REJECTED`.
- Booking đã ở trạng thái `CANCELLED`.

**Response**

```json
{
  "success": false,
  "message": "Only pending bookings can be approved"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Admin gửi yêu cầu duyệt]
    B --> C[Xác thực Access Token]
    C --> D{Token hợp lệ?}
    D -- No --> E[Return 401]
    D -- Yes --> F{Role = ADMIN?}
    F -- No --> G[Return 403]
    F -- Yes --> H[Validate bookingId]
    H --> I{UUID hợp lệ?}
    I -- No --> J[Return 400]
    I -- Yes --> K[Tìm Booking]
    K --> L{Booking tồn tại?}
    L -- No --> M[Return 404]
    L -- Yes --> N{Status = PENDING?}
    N -- No --> O[Return 409]
    N -- Yes --> P[BEGIN TRANSACTION]
    P --> Q[Cập nhật Booking]
    Q --> R[Tạo Notification]
    R --> S[COMMIT]
    S --> T[Return 200]
    E --> U([End])
    G --> U
    J --> U
    M --> U
    O --> U
    T --> U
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

    Admin->>Client: Duyệt booking
    Client->>Route: PATCH /bookings/{id}/approve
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
                Controller->>Service: approveBooking(id, approverId)
                Service->>Repository: findById(id)
                Repository->>DB: SELECT booking

                alt Không tồn tại
                    DB-->>Repository: null
                    Repository-->>Service: null
                    Service-->>Controller: 404 Not Found
                    Controller-->>Client: Error
                else Tồn tại
                    Service->>Service: Kiểm tra status

                    alt Status khác PENDING
                        Service-->>Controller: 409 Conflict
                        Controller-->>Client: Error
                    else PENDING
                        Service->>DB: BEGIN TRANSACTION
                        Service->>Repository: updateBookingApproval()
                        Repository->>DB: UPDATE bookings
                        Service->>Repository: createNotification()
                        Repository->>DB: INSERT notifications
                        Service->>DB: COMMIT
                        Service-->>Controller: Success
                        Controller-->>Client: 200 OK
                    end
                end
            end
        end
    end
```
