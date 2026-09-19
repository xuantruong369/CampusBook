# Cancel Booking API

> Cho phép giảng viên hủy booking của chính mình khi booking còn ở trạng thái cho phép hủy.

## 1. Overview (Tổng quan)

| Field | Value |
| --- | --- |
| Feature | Booking Management |
| API | Cancel Booking |
| Priority | High |
| Actor | Lecturer |
| Method | PATCH |
| Endpoint | `/api/v1/bookings/{id}/cancel` |
| Status | TODO |

## 2. Purpose (Mục đích)

Cho phép giảng viên hủy booking do chính mình tạo.

Sau khi hủy thành công, hệ thống:
- Chuyển `bookings.status` sang `CANCELLED`.
- Lưu thời điểm hủy vào `cancelledAt`.
- Cập nhật `updatedAt`.
- Tạo notification có `type = BOOKING_CANCELLED`.
- Gán `referenceId` bằng `bookings.id`.
- Notification mới có `isRead = FALSE`.

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule | Requirement |
| --- | --- |
| Type | `string` |
| Required | Yes |
| Format | UUID hợp lệ |

### 3.2. Business Rules

| ID | Rule |
| --- | --- |
| BR-BOOKING-021 | Người dùng phải đăng nhập để hủy booking. |
| BR-BOOKING-022 | Booking cần hủy phải tồn tại. |
| BR-BOOKING-023 | Giảng viên chỉ được hủy booking do chính mình tạo. |
| BR-BOOKING-024 | Chỉ booking `PENDING` hoặc `CONFIRMED` được phép hủy. |
| BR-BOOKING-025 | Booking `REJECTED` hoặc `CANCELLED` không được phép hủy. |
| BR-BOOKING-026 | Hủy thành công phải chuyển `status = CANCELLED`. |
| BR-BOOKING-027 | Hủy thành công phải lưu thời điểm vào `cancelledAt`. |
| BR-BOOKING-028 | Hủy thành công phải tạo notification `BOOKING_CANCELLED`. |
| BR-BOOKING-029 | Notification có `referenceId = bookings.id` và `isRead = FALSE`. |
| BR-BOOKING-030 | Cập nhật booking và tạo notification phải được xử lý nhất quán. |

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/bookings/{id}/cancel
```

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
| --- | --- | --- | --- |
| Authorization | Yes | `Bearer <access_token>` | Access Token của người dùng |
| Bearer Token | Yes | JWT hợp lệ | Xác định người gọi API |

### 4.3. Body

None.

### 4.4. Params

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | Yes | UUID của booking cần hủy |

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "CANCELLED",
    "cancelledAt": "2026-09-19T08:00:00.000Z"
  }
}
```

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:** `id` không đúng định dạng UUID.

```json
{"success": false, "message": "Validation failed"}
```

### 5.2. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:** Thiếu Access Token, token không hợp lệ hoặc hết hạn.

```json
{"success": false, "message": "Authentication token is required"}
```

### 5.3. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:** Tài khoản đã xác thực nhưng có trạng thái `INACTIVE`.

```json
{"success": false, "message": "User account is inactive"}
```

### 5.4. Booking Not Found

**HTTP Status:** `404 Not Found`

**When:** Không tồn tại booking có `id` tương ứng.

```json
{"success": false, "message": "Booking not found"}
```

### 5.5. Forbidden Booking Access

**HTTP Status:** `403 Forbidden`

**When:** Booking không thuộc người dùng đang đăng nhập.

```json
{"success": false, "message": "You do not have permission to cancel this booking"}
```

### 5.6. Booking Cannot Be Cancelled

**HTTP Status:** `409 Conflict`

**When:** Booking đang ở `REJECTED`, `CANCELLED` hoặc trạng thái khác không cho phép hủy.

```json
{"success": false, "message": "Booking cannot be cancelled in its current status"}
```

### 5.7. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:** Cập nhật booking, tạo notification hoặc transaction thất bại.

```json
{"success": false, "message": "Internal server error"}
```

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive PATCH booking cancel]
    B --> C[Validate booking id]
    C -->|Invalid| D[400 Bad Request]
    C -->|Valid| E[Authenticate]
    E -->|Invalid| F[401 Unauthorized]
    E -->|Valid| G[Find Booking]
    G -->|Not found| H[404 Not Found]
    G -->|Found| I{Booking belongs to user?}
    I -->|No| J[403 Forbidden]
    I -->|Yes| K{PENDING or CONFIRMED?}
    K -->|No| L[409 Conflict]
    K -->|Yes| M[Begin Transaction]
    M --> N[Set status CANCELLED and cancelledAt]
    N --> O[Create BOOKING_CANCELLED notification]
    O -->|Failed| P[Rollback and return 500]
    O -->|Success| Q[Commit Transaction]
    Q --> R[200 Booking cancelled successfully]
    R --> S([End])
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Lecturer
    participant Route as Booking Route
    participant Auth as Auth Middleware
    participant Validator as Booking Validator
    participant Controller as Booking Controller
    participant Service as Booking Service
    participant Repository as Booking Repository
    participant DB as Prisma / PostgreSQL

    Lecturer->>Route: PATCH /api/v1/bookings/{id}/cancel
    Route->>Auth: Verify Access Token
    Auth->>Validator: Validate id
    Validator->>Controller: Valid request
    Controller->>Service: cancelBooking(id, currentUser)
    Service->>Repository: Find booking by id
    Repository->>DB: SELECT booking
    DB-->>Repository: Booking / null
    Repository-->>Service: Booking / null

    alt Booking not found
        Service-->>Controller: Not found
        Controller-->>Lecturer: 404
    else Booking found
        Service->>Service: Check ownership and status
        alt Not owner
            Controller-->>Lecturer: 403
        else Status not cancellable
            Controller-->>Lecturer: 409
        else Cancellable
            Service->>DB: Begin Transaction
            Service->>Repository: Set CANCELLED + cancelledAt
            Repository->>DB: UPDATE booking
            Service->>DB: Create BOOKING_CANCELLED notification
            Service->>DB: Commit
            Service-->>Controller: Cancelled booking
            Controller-->>Lecturer: 200 OK
        end
    end
```
