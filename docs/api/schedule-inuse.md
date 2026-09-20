# In-Use Schedule API

> Cho phép cán bộ quản lý xem danh sách các phòng đang được sử dụng tại thời điểm hiện tại.

## 1. Overview (Tổng quan)

| Field | Value |
| --- | --- |
| Feature ID | UC-13 |
| Feature | Schedule Management |
| API | In-Use Schedule |
| Priority | High |
| Actor | Admin |
| Method | GET |
| Endpoint | `/api/v1/schedule/in-use` |
| Status | TODO |

## 2. Purpose (Mục đích)

Cho phép Admin kiểm tra các facility đang được sử dụng tại thời điểm gọi API.

API sử dụng dữ liệu `bookings` và `facilities` để xác định các facility đang có booking hợp lệ và thời gian sử dụng bao phủ thời điểm hiện tại.

Chức năng này thuộc UC-13 – Quản lý lịch phòng, cụ thể là **Kiểm tra phòng nào đang được sử dụng**.

## 3. Requirements

### 3.1. Input Validation

Không có Request Body, Path Parameter hoặc Query Parameter bắt buộc.

Thời điểm kiểm tra được xác định bằng thời điểm hiện tại của hệ thống khi API được xử lý.

### 3.2. Business Rules

| ID | Rule |
| --- | --- |
| BR-SCHEDULE-016 | Chỉ người dùng có role `ADMIN` được sử dụng API này. |
| BR-SCHEDULE-017 | Facility được xem là đang sử dụng khi có booking `CONFIRMED` tại thời điểm hiện tại. |
| BR-SCHEDULE-018 | Thời điểm hiện tại phải thỏa `startAt <= currentTime < endAt`. |
| BR-SCHEDULE-019 | Booking `PENDING`, `REJECTED` hoặc `CANCELLED` không làm facility được xem là đang sử dụng. |
| BR-SCHEDULE-020 | Kết quả cung cấp thông tin facility và booking đang sử dụng facility đó. |
| BR-SCHEDULE-021 | Nếu không có facility đang sử dụng, API trả danh sách rỗng. |
| BR-SCHEDULE-022 | API chỉ đọc dữ liệu và không thay đổi facility hoặc booking. |

> **Proposed Rules:** Việc xác định “đang sử dụng” bằng booking `CONFIRMED` với `startAt <= currentTime < endAt` được đề xuất từ cấu trúc `bookings` và mục tiêu của UC-13. Tài liệu nguồn chưa quy định chi tiết thuật toán của API này.

## 4. API Specification

### 4.1. Endpoint

| Method | URL |
| --- | --- |
| GET | `/api/v1/schedule/in-use` |

```http
GET /api/v1/schedule/in-use
```

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
| --- | --- | --- | --- |
| Authorization | Yes | `Bearer <access_token>` | Access Token của người dùng |
| Bearer Token | Yes | JWT hợp lệ | Token phải thuộc tài khoản có role `ADMIN` |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "In-use facilities retrieved successfully",
  "data": [
    {
      "bookingId": "9fdd7604-39c5-4b9e-a7d2-9c42e522e421",
      "facility": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "code": "A101",
        "name": "Phòng A101"
      },
      "user": {
        "id": "f7e08c5e-8c6a-4c75-a805-07b279a00b90",
        "fullName": "Nguyễn Văn A"
      },
      "startAt": "2026-09-20T08:00:00.000Z",
      "endAt": "2026-09-20T10:00:00.000Z",
      "purpose": "Giảng dạy",
      "status": "CONFIRMED"
    }
  ]
}
```

Nếu không có facility đang được sử dụng:

```json
{
  "success": true,
  "message": "In-use facilities retrieved successfully",
  "data": []
}
```

## 5. Error Responses

### 5.1. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:** Thiếu Access Token, token không hợp lệ hoặc hết hạn.

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.2. Forbidden

**HTTP Status:** `403 Forbidden`

**When:** Người dùng không có role `ADMIN`.

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.3. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:** Tài khoản có trạng thái `INACTIVE`.

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.4. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:** Database hoặc quá trình truy vấn booking/facility xảy ra lỗi.

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Admin GET /schedule/in-use]
    B --> C[Authenticate]
    C -->|Invalid| D[401 Unauthorized]
    C -->|Valid| E{Role ADMIN?}
    E -->|No| F[403 Forbidden]
    E -->|Yes| G[Get current system time]
    G --> H[Find CONFIRMED bookings]
    H --> I[Filter startAt <= now < endAt]
    I --> J[Load Facility and User]
    J --> K[Build in-use list]
    K --> L[200 OK]
    L --> M([End])
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Route as Schedule Route
    participant Auth as Auth Middleware
    participant Controller as Schedule Controller
    participant Service as Schedule Service
    participant DB as Prisma / PostgreSQL

    Admin->>Route: GET /api/v1/schedule/in-use
    Route->>Auth: Verify token and ADMIN role
    Auth->>Controller: Authorized request
    Controller->>Service: getInUseFacilities()
    Service->>Service: Get current system time
    Service->>DB: Find CONFIRMED bookings where startAt <= now < endAt
    DB-->>Service: Active bookings + facility + user
    Service-->>Controller: In-use facilities
    Controller-->>Admin: 200 OK
```
