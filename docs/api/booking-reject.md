# Reject Booking API

> Cho phép Admin từ chối một yêu cầu đặt phòng đang chờ xử lý và ghi lại lý do từ chối.

## 1. Overview

| Field      | Value              |
| ---------- | ------------------ |
| Feature ID | UC-12              |
| Module     | Booking Management |
| API        | Reject Booking     |
| Actor      | Admin              |
| Priority   | High               |
| Status     | TODO               |

---

## 2. Purpose

Cho phép Admin từ chối một yêu cầu đặt phòng đang ở trạng thái `PENDING`.

Khi từ chối thành công, hệ thống:

- Chuyển `bookings.status` từ `PENDING` sang `REJECTED`.
- Lưu lý do từ chối vào `bookings.rejection_reason`.
- Cập nhật `bookings.updated_at`.
- Tạo notification cho người đã tạo booking.
- Notification có `type = BOOKING_REJECTED`.
- `reference_id` của notification bằng `bookings.id`.
- Notification mới có `is_read = FALSE`.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule     | Requirement |
| -------- | ----------- |
| Type     | `string`    |
| Required | Yes         |
| Format   | UUID hợp lệ |

#### `reason`

| Rule        | Requirement                                |
| ----------- | ------------------------------------------ |
| Type        | `string`                                   |
| Required    | Yes                                        |
| Min length  | 1                                          |
| Other Rules | Không được rỗng hoặc chỉ chứa khoảng trắng |

---

### 3.2. Business Rules

| ID             | Rule                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-BOOKING-001 | Chỉ người dùng có role `ADMIN` được phép từ chối booking.                                                                                   |
| BR-BOOKING-002 | Booking cần từ chối phải tồn tại trong hệ thống.                                                                                            |
| BR-BOOKING-003 | Chỉ booking có `status = PENDING` mới được phép chuyển sang `REJECTED`.                                                                     |
| BR-BOOKING-004 | Khi từ chối booking, hệ thống phải lưu lý do từ chối vào `rejectionReason`.                                                                 |
| BR-BOOKING-005 | Sau khi từ chối thành công, booking phải có `status = REJECTED`.                                                                            |
| BR-BOOKING-006 | Booking đã ở trạng thái `CONFIRMED`, `REJECTED` hoặc `CANCELLED` không được từ chối lại.                                                    |
| BR-BOOKING-007 | Khi booking bị từ chối thành công, hệ thống phải tạo notification cho người đã tạo booking.                                                 |
| BR-BOOKING-008 | Notification phải có `type = BOOKING_REJECTED`.                                                                                             |
| BR-BOOKING-009 | Notification phải có `referenceId` bằng `bookings.id`.                                                                                      |
| BR-BOOKING-010 | Notification mới phải có `isRead = FALSE`.                                                                                                  |
| BR-BOOKING-011 | Việc cập nhật booking và tạo notification phải được xử lý nhất quán; không được trả kết quả thành công nếu một trong hai thao tác thất bại. |

---

## 4. API Specification

### 4.1. Endpoint

| Method | URL                            |
| ------ | ------------------------------ |
| PATCH  | `/api/v1/bookings/{id}/reject` |

```http
PATCH /api/v1/bookings/{id}/reject
```

---

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                                |
| ------------- | -------- | ----------------------- | ------------------------------------------ |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của người dùng đã đăng nhập   |
| Bearer Token  | Yes      | JWT hợp lệ              | Token phải thuộc tài khoản có role `ADMIN` |
| Content-Type  | Yes      | `application/json`      | Định dạng request body                     |

---

### 4.3. Body

#### JSON Example

```json
{
  "reason": "Thời gian đăng ký trùng với lịch sử dụng phòng đã được xác nhận."
}
```

#### Fields

| Field    | Type   | Required | Description                           |
| -------- | ------ | -------- | ------------------------------------- |
| `reason` | string | Yes      | Lý do Admin từ chối yêu cầu đặt phòng |

---

### 4.4. Params

```http
PATCH /api/v1/bookings/{id}/reject
```

#### Parameters

| Parameter | Type   | Required | Description                  |
| --------- | ------ | -------- | ---------------------------- |
| `id`      | string | Yes      | UUID của booking cần từ chối |

---

### 4.5. Query

None.

---

### 4.6. Success Response

**Status Code:** `200 OK`

#### Response

```json
{
  "success": true,
  "message": "Booking rejected successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "REJECTED",
    "rejectionReason": "Thời gian đăng ký trùng với lịch sử dụng phòng đã được xác nhận."
  }
}
```

#### Response Fields

| Field                  | Type    | Description                                    |
| ---------------------- | ------- | ---------------------------------------------- |
| `success`              | boolean | Cho biết request được xử lý thành công         |
| `message`              | string  | Thông báo kết quả xử lý                        |
| `data`                 | object  | Thông tin booking sau khi bị từ chối           |
| `data.id`              | string  | UUID của booking                               |
| `data.status`          | string  | Trạng thái mới của booking, luôn là `REJECTED` |
| `data.rejectionReason` | string  | Lý do từ chối booking                          |

---

## 5. Error Responses

### 5.1. Validation Error

**Status Code:** `400 Bad Request`

**When:**

- `id` không phải UUID hợp lệ.
- `reason` bị bỏ trống.
- `reason` không phải kiểu `string`.
- `reason` chỉ chứa khoảng trắng.

**Response:**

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

- Người dùng đã đăng nhập nhưng không có role `ADMIN`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

---

### 5.4. Inactive Account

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

**Status Code:** `404 Not Found`

**When:**

- Không tồn tại booking có `id` tương ứng.

**Response:**

```json
{
  "success": false,
  "message": "Booking not found"
}
```

---

### 5.5. Invalid Booking Status

**Status Code:** `409 Conflict`

**When:**

- Booking không còn ở trạng thái `PENDING`.
- Booking đã được `CONFIRMED`, `REJECTED` hoặc `CANCELLED`.

**Response:**

```json
{
  "success": false,
  "message": "Only pending bookings can be rejected"
}
```

---

### 5.6. Internal Server Error

**Status Code:** `500 Internal Server Error`

**When:**

- Hệ thống không thể cập nhật booking.
- Hệ thống không thể tạo notification.
- Transaction xử lý từ chối booking thất bại.

**Response:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Admin gửi PATCH /bookings/id/reject]
    B --> C[Validate id và reason]

    C -->|Invalid| D[Return 400 Bad Request]
    C -->|Valid| E[Authenticate Access Token]

    E -->|Không hợp lệ| F[Return 401 Unauthorized]
    E -->|Hợp lệ| G{Role = ADMIN?}

    G -->|Không| H[Return 403 Forbidden]
    G -->|Có| I[Tìm Booking theo id]

    I -->|Không tồn tại| J[Return 404 Booking Not Found]
    I -->|Tồn tại| K{Status = PENDING?}

    K -->|Không| L[Return 409 Invalid Booking Status]
    K -->|Có| M[Begin Transaction]

    M --> N[Update Booking<br/>status = REJECTED<br/>rejectionReason = reason]
    N --> O[Create Notification cho Lecturer<br/>type = BOOKING_REJECTED<br/>referenceId = booking.id]

    O -->|Thất bại| P[Rollback Transaction]
    P --> Q[Return 500 Internal Server Error]

    O -->|Thành công| R[Commit Transaction]
    R --> S[Return 200 Booking rejected successfully]
    S --> T([End])
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Middleware
    participant Validator
    participant Controller
    participant Service
    participant Repository
    participant DB as Database

    Admin->>Middleware: PATCH /api/v1/bookings/{id}/reject<br/>Bearer Token + reason
    Middleware->>Middleware: Verify Access Token

    alt Token không hợp lệ
        Middleware-->>Admin: 401 Unauthorized
    else Token hợp lệ
        Middleware->>Middleware: Check role ADMIN

        alt Không phải ADMIN
            Middleware-->>Admin: 403 Forbidden
        else Là ADMIN
            Middleware->>Validator: Validate id + reason

            alt Input không hợp lệ
                Validator-->>Admin: 400 Bad Request
            else Input hợp lệ
                Validator->>Controller: Valid request
                Controller->>Service: rejectBooking(id, reason, admin)

                Service->>Repository: Find booking by id
                Repository->>DB: SELECT booking
                DB-->>Repository: Booking / null
                Repository-->>Service: Booking / null

                alt Booking không tồn tại
                    Service-->>Controller: BOOKING_NOT_FOUND
                    Controller-->>Admin: 404 Not Found
                else Booking tồn tại
                    alt status != PENDING
                        Service-->>Controller: INVALID_BOOKING_STATUS
                        Controller-->>Admin: 409 Conflict
                    else status = PENDING
                        Service->>DB: Begin Transaction
                        Service->>Repository: Update booking to REJECTED
                        Repository->>DB: UPDATE bookings
                        DB-->>Repository: Updated booking

                        Service->>Repository: Create BOOKING_REJECTED notification
                        Repository->>DB: INSERT notification
                        DB-->>Repository: Notification created

                        alt Transaction thất bại
                            Service->>DB: Rollback
                            Service-->>Controller: Internal error
                            Controller-->>Admin: 500 Internal Server Error
                        else Transaction thành công
                            Service->>DB: Commit
                            Service-->>Controller: Rejected booking
                            Controller-->>Admin: 200 OK
                        end
                    end
                end
            end
        end
    end
```
