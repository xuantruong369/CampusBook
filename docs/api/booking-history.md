# Booking History API

> Cho phép giảng viên xem lịch sử các yêu cầu đặt phòng của chính mình.

## 1. Overview (Tổng quan)

| Field      | Value                 |
| ---------- | --------------------- |
| Feature ID | UC-09                 |
| Feature    | Booking               |
| API        | My Booking History    |
| Priority   | High                  |
| Actor      | Lecturer              |
| Method     | GET                   |
| Endpoint   | `/api/v1/bookings/my` |
| Status     | TODO                  |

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

| ID          | Rule                                                                 |
| ----------- | -------------------------------------------------------------------- |
| BR-BOOK-101 | Chỉ người dùng đã đăng nhập mới được xem lịch sử                     |
| BR-BOOK-102 | Chỉ trả về booking của chính người đang đăng nhập                    |
| BR-BOOK-103 | Kết quả được sắp xếp theo `createdAt` giảm dần                       |
| BR-BOOK-104 | Bao gồm cả booking `PENDING`, `CONFIRMED`, `REJECTED` và `CANCELLED` |
| BR-BOOK-105 | Nếu chưa từng đặt phòng thì trả về mảng rỗng                         |

---

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/bookings/my
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                 |
| ------------- | -------- | ----------------------- | --------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của giảng viên |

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

| Field           | Type   | Description        |
| --------------- | ------ | ------------------ |
| `id`            | string | ID booking         |
| `facility.id`   | string | ID phòng           |
| `facility.code` | string | Mã phòng           |
| `facility.name` | string | Tên phòng          |
| `startAt`       | string | Thời gian bắt đầu  |
| `endAt`         | string | Thời gian kết thúc |
| `purpose`       | string | Mục đích sử dụng   |
| `status`        | string | Trạng thái booking |
| `createdAt`     | string | Thời điểm tạo      |

---

## 5. Error Responses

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

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Lecturer gửi yêu cầu xem lịch sử]
    B --> C[Xác thực Access Token]
    C --> D{Token hợp lệ?}
    D -- No --> E[Return 401 Unauthorized]
    D -- Yes --> F{User role là Lecturer?}
    F -- No --> G[Return 403 Forbidden]
    F -- Yes --> H[Lấy userId từ Token]
    H --> I[Truy vấn bookings theo userId]
    I --> J[Sắp xếp createdAt giảm dần]
    J --> K[Return 200 + Danh sách booking]
    E --> L([End])
    G --> L
    K --> L
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Lecturer
    participant Client
    participant Route as Booking Route
    participant Middleware as Middleware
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
        Middleware->>Controller: req.user
        Controller->>Service: getMyBookings(userId)
        Service->>Repository: findByUserId(userId)
        Repository->>DB: SELECT bookings WHERE user_id ORDER BY created_at DESC
        DB-->>Repository: Booking List
        Repository-->>Service: Result
        Service-->>Controller: Booking History
        Controller-->>Client: 200 OK
    end
```
