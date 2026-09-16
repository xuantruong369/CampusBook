# Booking History API

> Cho phép giảng viên xem lịch sử các yêu cầu đặt phòng của chính mình.

## 1. Overview (Tổng quan)

| Field | Value |
|------|------|
| Feature ID | UC-09 |
| Feature | Booking |
| API | My Booking History |
| Priority | High |
| Actor | Lecturer |
| Method | GET |
| Endpoint | `/api/v1/bookings/my` |
| Status | TODO |

---

## 2. Purpose (Mục đích)

Cho phép giảng viên lấy danh sách toàn bộ các yêu cầu đặt phòng do chính mình tạo.

Kết quả bao gồm thông tin phòng, thời gian sử dụng, mục đích và trạng thái hiện tại của từng booking để người dùng theo dõi lịch sử đăng ký.

---

## 3. Requirements

### 3.1. Input Validation

API không có Request Body, Path Parameters hoặc Query Parameters.

Yêu cầu duy nhất là Access Token hợp lệ.

### 3.2. Business Rules

| ID | Rule |
|----|------|
| BR-BOOK-101 | Chỉ người dùng đã đăng nhập mới được xem lịch sử |
| BR-BOOK-102 | Chỉ trả về booking của chính người đang đăng nhập |
| BR-BOOK-103 | Kết quả được sắp xếp theo `createdAt` giảm dần |
| BR-BOOK-104 | Bao gồm cả booking `PENDING`, `CONFIRMED`, `REJECTED` và `CANCELLED` |
| BR-BOOK-105 | Nếu chưa từng đặt phòng thì trả về mảng rỗng |

---

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/bookings/my
```

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
|------------|----------|-------|-------------|
| Authorization | Yes | `Bearer <access_token>` | Access Token của giảng viên |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

#### Response

```json
{
  "success": true,
  "message": "Booking history retrieved successfully",
  "data": [
    {
      "id": "7cb5c8c9-b4a8-46df-8a91-97c812345678",
      "facility": {
        "id": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
        "code": "A101",
        "name": "Phòng A101"
      },
      "startAt": "2026-09-10T08:00:00Z",
      "endAt": "2026-09-10T10:00:00Z",
      "purpose": "Dạy bù môn Lập trình Web",
      "status": "PENDING",
      "createdAt": "2026-09-06T09:30:15Z"
    }
  ]
}
```

#### Response Fields

| Field | Type | Description |
|------|------|-------------|
| `id` | string | ID booking |
| `facility.id` | string | ID phòng |
| `facility.code` | string | Mã phòng |
| `facility.name` | string | Tên phòng |
| `startAt` | string | Thời gian bắt đầu |
| `endAt` | string | Thời gian kết thúc |
| `purpose` | string | Mục đích sử dụng |
| `status` | string | Trạng thái booking |
| `createdAt` | string | Thời điểm tạo |

---

## 5. Error Responses

## 5.1. Unauthorized

Hệ thống kiểm tra Access Token trước khi xử lý yêu cầu lấy lịch sử đặt phòng.

### Authentication Validation

| Item | Validation Rule |
|------|------------------|
| Authorization Header | Bắt buộc có `Bearer <access_token>` |
| Access Token | Phải hợp lệ và chưa hết hạn |
| User Identity | Phải lấy được `userId` từ token |

### Validation Process

1. Kiểm tra sự tồn tại của `Authorization` header.
2. Xác thực định dạng `Bearer <access_token>`.
3. Kiểm tra tính hợp lệ và thời hạn của Access Token.
4. Nếu xác thực thất bại, trả về `401 Unauthorized`.
5. Nếu hợp lệ, lấy `userId` từ token và tiếp tục xử lý.

### Unauthorized Response

**HTTP Status:** `401 Unauthorized`

**Response**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Lecturer gửi yêu cầu xem lịch sử]
    B --> C[Xác thực Access Token]

    C --> D{Token hợp lệ?}

    D -- No --> E[Return 401 Unauthorized]

    D -- Yes --> F[Lấy userId từ Token]
    F --> G[Truy vấn bookings theo userId]
    G --> H[Sắp xếp createdAt giảm dần]
    H --> I[Return 200 + Danh sách booking]

    E --> J([End])
    I --> J
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor Lecturer
    participant Client
    participant Route as Booking Route
    participant Middleware as Auth Middleware
    participant Controller
    participant Service
    participant Repository
    participant DB as PostgreSQL

    Lecturer->>Client: Xem lịch sử đặt phòng
    Client->>Route: GET /api/v1/bookings/my

    Route->>Middleware: verifyAccessToken

    alt Token không hợp lệ
        Middleware-->>Client: 401 Unauthorized
    else Token hợp lệ
        Middleware->>Controller: userId

        Controller->>Service: getMyBookings(userId)

        Service->>Repository: findByUserId(userId)

        Repository->>DB: SELECT bookings WHERE user_id

        DB-->>Repository: Booking List

        Repository-->>Service: Result

        Service-->>Controller: Booking History

        Controller-->>Client: 200 OK
    end
```