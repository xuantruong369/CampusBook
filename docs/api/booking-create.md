# Booking Create API

> Cho phép giảng viên tạo yêu cầu đăng ký đặt phòng theo thời gian sử dụng.

## 1. Overview (Tổng quan)

| Field      | Value                    |
| ---------- | ------------------------ |
| Feature ID | UC-03, UC-08            |
| Feature    | Booking                  |
| API        | Create Booking           |
| Priority   | High                     |
| Actor      | Lecturer                 |
| Method     | POST                     |
| Endpoint   | `/api/v1/bookings`       |
| Status     | TODO                     |

---

## 2. Purpose (Mục đích)

Cho phép giảng viên gửi yêu cầu đăng ký sử dụng phòng học hoặc cơ sở vật chất.

Sau khi tạo thành công, hệ thống sẽ:

- Lưu thông tin vào bảng `bookings`.
- Kiểm tra trùng lịch trước khi tạo.
- Thiết lập trạng thái ban đầu là `PENDING`.
- Gửi thông báo đến cán bộ quản lý để chờ duyệt.

---

## 3. Requirements

## 3.1. Input Validation

### `facilityId`

| Rule | Requirement |
|------|-------------|
| Type | `UUID` |
| Required | Yes |
| Format | UUID hợp lệ |

### `startAt`

| Rule | Requirement |
|------|-------------|
| Type | `datetime` |
| Required | Yes |
| Format | ISO 8601 |

### `endAt`

| Rule | Requirement |
|------|-------------|
| Type | `datetime` |
| Required | Yes |
| Format | ISO 8601 |

### `purpose`

| Rule | Requirement |
|------|-------------|
| Type | `string` |
| Required | Yes |
| Min Length | 1 |
| Max Length | 255 |

### Zod Validation Rules

Hệ thống sử dụng **Zod** để kiểm tra dữ liệu Request Body trước khi chuyển vào Controller.

| Rule | Description |
|------|-------------|
| ZD-001 | `facilityId` phải là UUID hợp lệ |
| ZD-002 | `startAt` và `endAt` phải đúng định dạng DateTime |
| ZD-003 | `endAt` phải lớn hơn `startAt` |
| ZD-004 | `startAt` chỉ được phép nằm trong khoảng **30 ngày** kể từ thời điểm hiện tại |
| ZD-005 | `purpose` có độ dài từ 1–255 ký tự |

---

## 3.2. Business Rules

| ID | Rule |
|----|------|
| BR-BOOK-001 | Chỉ giảng viên đã đăng nhập mới được tạo yêu cầu |
| BR-BOOK-002 | Facility phải tồn tại |
| BR-BOOK-003 | Facility phải có trạng thái `ACTIVE` |
| BR-BOOK-004 | Không được đặt phòng trùng với booking `PENDING` hoặc `CONFIRMED` |
| BR-BOOK-005 | Booking mới luôn có trạng thái `PENDING` |
| BR-BOOK-006 | Sau khi tạo thành công phải tạo Notification cho Admin |
| BR-BOOK-007 | Việc tạo Booking và Notification phải thực hiện trong **một Database Transaction** |

---

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/bookings
```

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
|------------|----------|-------|-------------|
| Authorization | Yes | `Bearer <access_token>` | Access Token của giảng viên |
| Content-Type | Yes | `application/json` | Định dạng request body |

### 4.3. Body

#### JSON Example

```json
{
  "facilityId": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
  "startAt": "2026-09-10T08:00:00Z",
  "endAt": "2026-09-10T10:00:00Z",
  "purpose": "Dạy bù môn Lập trình Web"
}
```

#### Fields

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `facilityId` | string (UUID) | Yes | ID phòng cần đặt |
| `startAt` | string (datetime) | Yes | Thời gian bắt đầu |
| `endAt` | string (datetime) | Yes | Thời gian kết thúc |
| `purpose` | string | Yes | Mục đích sử dụng |

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `201 Created`

#### Response

```json
{
  "success": true,
  "message": "Booking request created successfully",
  "data": {
    "id": "6cbf4c93-f52f-41e7-bd1f-8d73c2fa1234",
    "status": "PENDING",
    "facilityId": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
    "userId": "8d3aa902-9d42-4b22-a123-98ef12345678",
    "startAt": "2026-09-10T08:00:00Z",
    "endAt": "2026-09-10T10:00:00Z",
    "purpose": "Dạy bù môn Lập trình Web",
    "createdAt": "2026-09-06T09:30:15Z"
  }
}
```

#### Response Fields

| Field | Type | Description |
|------|------|-------------|
| `id` | string | ID booking |
| `status` | string | Trạng thái ban đầu (`PENDING`) |
| `facilityId` | string | ID phòng |
| `userId` | string | ID người đặt |
| `startAt` | string | Thời gian bắt đầu |
| `endAt` | string | Thời gian kết thúc |
| `purpose` | string | Mục đích sử dụng |
| `createdAt` | string | Thời điểm tạo |

---

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- Thiếu `facilityId`
- Sai định dạng UUID
- Thiếu thời gian
- `startAt >= endAt`
- Purpose quá ngắn hoặc vượt quá 255 ký tự

**Response**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

## 5.2. Unauthorized

Hệ thống xác thực Access Token trước khi xử lý yêu cầu tạo booking.

### Authentication Validation

| Item | Validation Rule |
|------|------------------|
| Authorization Header | Bắt buộc có `Bearer <access_token>` |
| Access Token | Phải hợp lệ và chưa hết hạn |
| User Identity | Phải lấy được `userId` từ token |

### Validation Process

1. Kiểm tra `Authorization` header.
2. Xác thực định dạng `Bearer <access_token>`.
3. Kiểm tra tính hợp lệ và thời hạn của Access Token.
4. Nếu thất bại, trả về `401 Unauthorized`.
5. Nếu thành công, lấy `userId` và tiếp tục xử lý tạo booking.

### Unauthorized Response

**HTTP Status:** `401 Unauthorized`

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

---

### 5.3. Facility Not Found

**HTTP Status:** `404 Not Found`

**When:**

- Facility không tồn tại
- Facility đã bị `INACTIVE`

**Response**

```json
{
  "success": false,
  "message": "Facility not found"
}
```

---

### 5.4. Booking Conflict

**HTTP Status:** `409 Conflict`

**When:**

- Khoảng thời gian đăng ký bị trùng với booking `PENDING` hoặc `CONFIRMED`

**Response**

```json
{
  "success": false,
  "message": "Facility is already booked for the selected time"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Lecturer gửi yêu cầu]
    B --> C[Zod Validate Input]
    C --> D{Valid?}
    D -- No --> E[Return 400]

    D -- Yes --> F[Kiểm tra Facility]
    F --> G{ACTIVE?}
    G -- No --> H[Return 404]

    G -- Yes --> I[Kiểm tra trùng lịch]
    I --> J{Conflict?}
    J -- Yes --> K[Return 409]

    J -- No --> L[BEGIN TRANSACTION]
    L --> M[Tạo Booking]
    M --> N[Tạo Notification]
    N --> O[COMMIT]
    O --> P[Return 201]

    E --> Q([End])
    H --> Q
    K --> Q
    P --> Q
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Lecturer
    participant Client
    participant Route
    participant Middleware
    participant Zod
    participant Controller
    participant Service
    participant DB
    participant Notification

    Lecturer->>Client: Tạo booking
    Client->>Route: POST /api/v1/bookings
    Route->>Middleware: verifyAccessToken
    Middleware-->>Route: userId

    Route->>Zod: Validate request body

    alt Validation failed
        Zod-->>Client: 400 Bad Request
    else Valid
        Zod->>Controller: next()
        Controller->>Service: createBooking()

        Service->>DB: Kiểm tra Facility
        DB-->>Service: Facility

        Service->>DB: Kiểm tra trùng lịch
        DB-->>Service: OK

        Service->>DB: BEGIN TRANSACTION
        Service->>DB: INSERT Booking
        Service->>Notification: Create Notification
        Notification-->>Service: Done
        Service->>DB: COMMIT

        Service-->>Controller: Booking Result
        Controller-->>Client: 201 Created
    end
```