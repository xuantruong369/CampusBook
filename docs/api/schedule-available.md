# Available Schedule API

> Cho phép cán bộ quản lý tìm các phòng đang trống trong một khoảng thời gian cụ thể.

## 1. Overview (Tổng quan)

| Field | Value |
| --- | --- |
| Feature ID | UC-13 |
| Feature | Schedule Management |
| API | Available Schedule |
| Priority | High |
| Actor | Admin |
| Method | GET |
| Endpoint | `/api/v1/schedule/available` |
| Status | TODO |

## 2. Purpose (Mục đích)

Cho phép Admin kiểm tra các facility đang trống trong khoảng thời gian được yêu cầu.

API sử dụng dữ liệu `facilities` và `bookings` để xác định facility không bị trùng lịch với booking đang có hiệu lực trong khoảng thời gian cần kiểm tra.

Chức năng này thuộc UC-13 – Quản lý lịch phòng, cụ thể là **Kiểm tra phòng trống**.

## 3. Requirements

### 3.1. Input Validation

#### `startAt`

| Rule | Requirement |
| --- | --- |
| Type | `string` |
| Required | Yes |
| Format | ISO 8601 DateTime hợp lệ |
| Other Rules | Phải nhỏ hơn `endAt` |

#### `endAt`

| Rule | Requirement |
| --- | --- |
| Type | `string` |
| Required | Yes |
| Format | ISO 8601 DateTime hợp lệ |
| Other Rules | Phải lớn hơn `startAt` |

### 3.2. Business Rules

| ID | Rule |
| --- | --- |
| BR-SCHEDULE-009 | Chỉ người dùng có role `ADMIN` được sử dụng API kiểm tra phòng trống thuộc chức năng quản lý lịch phòng. |
| BR-SCHEDULE-010 | `startAt` và `endAt` là bắt buộc để xác định khoảng thời gian cần kiểm tra. |
| BR-SCHEDULE-011 | `startAt` phải nhỏ hơn `endAt`. |
| BR-SCHEDULE-012 | Facility được xem là không khả dụng nếu tồn tại booking `CONFIRMED` có thời gian giao với khoảng `startAt` - `endAt`. |
| BR-SCHEDULE-013 | Booking `REJECTED` hoặc `CANCELLED` không làm facility bị xem là đang được sử dụng. |
| BR-SCHEDULE-014 | Kết quả chỉ trả facility khả dụng trong toàn bộ khoảng thời gian yêu cầu. |
| BR-SCHEDULE-015 | API chỉ đọc dữ liệu và không thay đổi facility hoặc booking. |

> **Proposed Rules:** `startAt`, `endAt` và cách xác định phòng trống bằng booking `CONFIRMED` được đề xuất từ cấu trúc database và mục tiêu “Kiểm tra phòng trống” của UC-13. Tài liệu nguồn chưa quy định chi tiết query parameters hoặc thuật toán của API này.

## 4. API Specification

### 4.1. Endpoint

| Method | URL |
| --- | --- |
| GET | `/api/v1/schedule/available` |

```http
GET /api/v1/schedule/available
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

```http
GET /api/v1/schedule/available?startAt=2026-09-20T08:00:00Z&endAt=2026-09-20T10:00:00Z
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `startAt` | string | Yes | Thời điểm bắt đầu cần sử dụng facility |
| `endAt` | string | Yes | Thời điểm kết thúc cần sử dụng facility |

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Available facilities retrieved successfully",
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "code": "A101",
      "name": "Phòng A101",
      "capacity": 60,
      "status": "ACTIVE"
    }
  ]
}
```

Nếu không có facility khả dụng, trả `200 OK` với `data: []`.

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**
- Thiếu `startAt` hoặc `endAt`.
- `startAt` hoặc `endAt` sai định dạng.
- `startAt >= endAt`.

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:** Thiếu Access Token, token không hợp lệ hoặc hết hạn.

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.3. Forbidden

**HTTP Status:** `403 Forbidden`

**When:** Người dùng không có role `ADMIN`.

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.4. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:** Tài khoản có trạng thái `INACTIVE`.

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.5. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:** Database hoặc quá trình truy vấn facility/booking xảy ra lỗi.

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
    A([Start]) --> B[Admin GET /schedule/available]
    B --> C[Authenticate]
    C -->|Invalid| D[401 Unauthorized]
    C -->|Valid| E{Role ADMIN?}
    E -->|No| F[403 Forbidden]
    E -->|Yes| G[Validate startAt and endAt]
    G -->|Invalid| H[400 Bad Request]
    G -->|Valid| I[Load facilities]
    I --> J[Find overlapping CONFIRMED bookings]
    J --> K[Exclude occupied facilities]
    K --> L[200 Available Facilities]
    L --> M([End])
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Route as Schedule Route
    participant Auth as Auth Middleware
    participant Validator as Schedule Validator
    participant Controller as Schedule Controller
    participant Service as Schedule Service
    participant DB as Prisma / PostgreSQL

    Admin->>Route: GET /api/v1/schedule/available?startAt&endAt
    Route->>Auth: Verify token and ADMIN role
    Auth->>Validator: Validate startAt and endAt
    Validator->>Controller: Valid request
    Controller->>Service: getAvailableFacilities(startAt, endAt)
    Service->>DB: Find facilities without overlapping CONFIRMED bookings
    DB-->>Service: Available facilities
    Service-->>Controller: Available facilities
    Controller-->>Admin: 200 OK
```
