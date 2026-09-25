# Cancel Booking API

> Cho phép giảng viên hủy booking của chính mình khi booking còn ở trạng thái cho phép hủy.

## 1. Overview (Tổng quan)

| Field    | Value                          |
| -------- | ------------------------------ |
| Feature  | Booking Management             |
| API      | Cancel Booking                 |
| Priority | High                           |
| Actor    | Lecturer                       |
| Method   | PATCH                          |
| Endpoint | `/api/v1/bookings/{id}/cancel` |
| Status   | TODO                           |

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

| Rule     | Requirement |
| -------- | ----------- |
| Type     | `string`    |
| Required | Yes         |
| Format   | UUID hợp lệ |

### 3.2. Business Rules

| ID             | Rule                                                             |
| -------------- | ---------------------------------------------------------------- |
| BR-BOOKING-021 | Người dùng phải đăng nhập để hủy booking.                        |
| BR-BOOKING-022 | Booking cần hủy phải tồn tại.                                    |
| BR-BOOKING-023 | Giảng viên chỉ được hủy booking do chính mình tạo.               |
| BR-BOOKING-024 | Chỉ booking `PENDING` hoặc `CONFIRMED` được phép hủy.            |
| BR-BOOKING-025 | Booking không được hủy nếu đã đến hoặc vượt quá `start_at`.      |
| BR-BOOKING-026 | Hủy thành công phải chuyển `status = CANCELLED`.                 |
| BR-BOOKING-027 | Hủy thành công phải lưu thời điểm vào `cancelledAt`.             |
| BR-BOOKING-028 | Hủy thành công phải tạo notification `BOOKING_CANCELLED`.        |
| BR-BOOKING-029 | Notification có `referenceId = bookings.id` và `isRead = FALSE`. |
| BR-BOOKING-030 | Cập nhật booking và tạo notification phải được xử lý nhất quán.  |

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/bookings/{id}/cancel
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                 |
| ------------- | -------- | ----------------------- | --------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của người dùng |
| Bearer Token  | Yes      | JWT hợp lệ              | Xác định người gọi API      |

### 4.3. Body

None.

### 4.4. Params

| Parameter | Type   | Required | Description              |
| --------- | ------ | -------- | ------------------------ |
| `id`      | string | Yes      | UUID của booking cần hủy |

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
{ "success": false, "message": "Validation failed" }
```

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

### 5.3. Forbidden

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã đăng nhập nhưng không có role `Lecturer`.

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

### 5.5. Booking Not Found

**HTTP Status:** `404 Not Found`

**When:** Không tồn tại booking có `id` tương ứng.

```json
{ "success": false, "message": "Booking not found" }
```

### 5.6. Forbidden Booking Access

**HTTP Status:** `403 Forbidden`

**When:** Booking không thuộc người dùng đang đăng nhập.

```json
{
  "success": false,
  "message": "You do not have permission to cancel this booking"
}
```

### 5.7. Booking Cannot Be Cancelled

**HTTP Status:** `409 Conflict`

**When:** Booking đang ở `REJECTED`, `CANCELLED` hoặc trạng thái khác không cho phép hủy.

```json
{
  "success": false,
  "message": "Booking cannot be cancelled in its current status"
}
```

### 5.8. Booking Cancellation Time Expired

**HTTP Status:** `409 Conflict`

**When:**

- Thời gian hủy nếu đã đến hoặc vượt quá `start_at`

```json
{
  "success": false,
  "message": "Booking can no longer be cancelled because its start time has been reached"
}
```

### 5.8. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:** Cập nhật booking, tạo notification hoặc transaction thất bại.

```json
{ "success": false, "message": "Internal server error" }
```

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive PATCH booking cancel request]
    B --> C[Validate booking ID]

    C -->|Invalid UUID| D[400 Bad Request]
    C -->|Valid| E[Authenticate User]

    E -->|Invalid token| F[401 Unauthorized]
    E -->|Authenticated| G[Check Lecturer Role]

    G -->|Not Lecturer| H[403 Forbidden]
    G -->|Lecturer| I[Find Booking]

    I -->|Not found| J[404 Not Found]
    I -->|Found| K{Booking belongs to user?}

    K -->|No| L[403 Forbidden]
    K -->|Yes| M{Status is PENDING or CONFIRMED?}

    M -->|No| N[409 Conflict]
    M -->|Yes| O{Current time is before start_at?}

    O -->|No| P[409 Conflict]
    O -->|Yes| Q[Begin Transaction]

    Q --> R[Update status to CANCELLED and set cancelledAt]
    R --> S[Create BOOKING_CANCELLED notification]

    S -->|Failed| T[Rollback Transaction and return 500]
    S -->|Success| U[Commit Transaction]

    U --> V[200 Booking cancelled successfully]
    V --> W([End])
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Lecturer
    participant Route as Booking Route
    participant Auth as Middleware
    participant Validator as Booking Validator
    participant Controller as Booking Controller
    participant Service as Booking Service
    participant Repository as Booking Repository
    participant DB as Prisma / PostgreSQL

    Lecturer->>Route: PATCH /api/v1/bookings/{id}/cancel

    Route->>Auth: Verify Access Token
    Auth-->>Route: Authenticated User

    Route->>Validator: Validate booking id
    Validator-->>Route: Valid request

    Route->>Controller: Forward request
    Controller->>Service: cancelBooking(id, currentUser)

    Service->>Repository: Find booking by id
    Repository->>DB: SELECT booking
    DB-->>Repository: Booking / null
    Repository-->>Service: Booking / null

    alt Booking not found
        Service-->>Controller: Booking not found
        Controller-->>Lecturer: 404 Not Found

    else Booking found
        Service->>Service: Check ownership

        alt Not owner
            Service-->>Controller: Forbidden
            Controller-->>Lecturer: 403 Forbidden

        else Owner
            Service->>Service: Check booking status

            alt Status is not PENDING or CONFIRMED
                Service-->>Controller: Cannot cancel
                Controller-->>Lecturer: 409 Conflict

            else Status is cancellable
                Service->>Service: Check current time < start_at

                alt start_at has been reached
                    Service-->>Controller: Cancellation time expired
                    Controller-->>Lecturer: 409 Conflict

                else start_at is in the future
                    Service->>DB: Begin Transaction

                    Service->>Repository: Update booking
                    Repository->>DB: SET status = CANCELLED, cancelled_at = now
                    DB-->>Repository: Updated booking

                    Service->>Repository: Create BOOKING_CANCELLED notification
                    Repository->>DB: INSERT notification
                    DB-->>Repository: Notification created

                    alt Transaction fails
                        DB-->>Service: Transaction error
                        Service-->>Controller: Rollback
                        Controller-->>Lecturer: 500 Internal Server Error

                    else Transaction succeeds
                        DB-->>Service: Commit
                        Service-->>Controller: Cancelled booking
                        Controller-->>Lecturer: 200 OK
                    end
                end
            end
        end
    end
```
