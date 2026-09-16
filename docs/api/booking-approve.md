# Booking Approve API

> Cho phép cán bộ quản lý duyệt một yêu cầu đăng ký phòng.

## 1. Overview (Tổng quan)

| Field | Value |
|------|------|
| Feature ID | UC-04, UC-12 |
| Feature | Booking Management |
| API | Approve Booking |
| Priority | High |
| Actor | Admin |
| Method | PATCH |
| Endpoint | `/api/v1/bookings/{id}/approve` |
| Status | TODO |

---

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý phê duyệt một yêu cầu đặt phòng đang ở trạng thái `PENDING`.

Sau khi duyệt thành công, hệ thống sẽ:

- Cập nhật trạng thái booking thành `CONFIRMED`.
- Lưu `approvedBy` và `approvedAt`.
- Gửi thông báo cho giảng viên về kết quả phê duyệt.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule | Requirement |
|------|-------------|
| Type | `UUID` |
| Required | Yes |
| Format | UUID hợp lệ |

API không có Request Body.

---

### 3.2. Business Rules

| ID | Rule |
|----|------|
| BR-BOOK-401 | Booking phải tồn tại |
| BR-BOOK-402 | Chỉ booking có trạng thái `PENDING` mới được duyệt |
| BR-BOOK-403 | Sau khi duyệt, trạng thái chuyển thành `CONFIRMED` |
| BR-BOOK-404 | Lưu `approvedBy` là ID người thực hiện |
| BR-BOOK-405 | Lưu `approvedAt` là thời điểm duyệt |
| BR-BOOK-406 | Tạo thông báo `BOOKING_APPROVED` cho giảng viên |
| BR-BOOK-407 | Cập nhật Booking và tạo Notification trong cùng một Database Transaction |

---

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/bookings/{id}/approve
```

---

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
|------------|----------|-------|-------------|
| Authorization | Yes | `Bearer <access_token>` | Access Token của Admin |
| Content-Type | Yes | `application/json` | Không có body, vẫn sử dụng JSON |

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

| Parameter | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | UUID | Yes | ID của booking cần duyệt |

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

| Field | Type | Description |
|------|------|-------------|
| `id` | string | ID booking |
| `status` | string | Trạng thái sau khi duyệt |
| `approvedBy` | string | ID Admin thực hiện |
| `approvedAt` | string | Thời điểm duyệt |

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

### 5.2. Input Validation

Hệ thống kiểm tra Path Parameter `id` trước khi xử lý yêu cầu duyệt booking.

#### Validation Rule

| Parameter | Type | Required | Validation |
|----------|------|----------|------------|
| `id` | UUID | Yes | Phải đúng định dạng UUID |

#### Validation Process

1. Nhận `id` từ Path Parameter.
2. Kiểm tra định dạng UUID.
3. Nếu không hợp lệ, trả về `400 Bad Request`.
4. Nếu hợp lệ, tiếp tục xử lý.

#### Validation Error Response

**HTTP Status:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Validation failed"
}

---

### 5.3. Input Processing

Sau khi `id` hợp lệ và Access Token được xác thực, hệ thống xử lý theo các bước sau:

1. Tìm booking theo `id`.
2. Kiểm tra booking có tồn tại.
3. Kiểm tra trạng thái phải là `PENDING`.
4. Thực hiện **Database Transaction**:
   - Cập nhật `status = CONFIRMED`.
   - Lưu `approvedBy`, `approvedAt`.
   - Tạo Notification `BOOKING_APPROVED`.
5. Trả về kết quả thành công.

#### Booking Not Found

**HTTP Status:** `404 Not Found`

```json
{
  "success": false,
  "message": "Booking not found"
}

---

### 5.4. Invalid Booking Status

**HTTP Status:** `409 Conflict`

**When:**

- Booking đã ở trạng thái `CONFIRMED`.
- Booking đã `REJECTED`.
- Booking đã `CANCELLED`.

**Response**

```json
{
  "success": false,
  "message": "Only pending bookings can be approved"
}
```

---

### 5.5. Invalid Booking Status

**HTTP Status:** `409 Conflict`

**When:**

- Booking đã ở trạng thái `CONFIRMED`.
- Booking đã `REJECTED`.
- Booking đã `CANCELLED`.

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
    A([Start]) --> B[User gửi yêu cầu duyệt]

    B --> C[Xác thực Access Token]

    C --> D{Token hợp lệ?}

    D -- No --> E[Return 401]

    D -- Yes --> F[Validate bookingId]

    F --> G{UUID hợp lệ?}

    G -- No --> H[Return 400]

    G -- Yes --> I[Tìm Booking]

    I --> J{Booking tồn tại?}

    J -- No --> K[Return 404]

    J -- Yes --> L{Status = PENDING?}

    L -- No --> M[Return 409]

    L -- Yes --> N[BEGIN TRANSACTION]

    N --> O[Cập nhật Booking]

    O --> P[Tạo Notification]

    P --> Q[COMMIT]

    Q --> R[Return 200]

    E --> S([End])

    H --> S

    K --> S

    M --> S

    R --> S
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor User

    participant Client

    participant Route as Booking Route

    participant Middleware as Auth Middleware

    participant Validator

    participant Controller

    participant Service

    participant Repository

    participant DB as PostgreSQL

    User->>Client: Duyệt booking

    Client->>Route: PATCH /bookings/{id}/approve

    Route->>Middleware: verifyAccessToken

    alt Token không hợp lệ

        Middleware-->>Client: 401 Unauthorized

    else Token hợp lệ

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
```