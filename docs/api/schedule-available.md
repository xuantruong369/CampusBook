# Available Schedule API

> Cho phép giảng viên và quản trị viên tìm các phòng đang trống trong một khoảng thời gian cụ thể trước khi thực hiện đặt phòng.

## 1. Overview (Tổng quan)

| Field      | Value                        |
| ---------- | ---------------------------- |
| Feature ID | UC-13                        |
| Feature    | Schedule Management          |
| API        | Available Schedule           |
| Priority   | High                         |
| Actor      | Lecturer, Admin              |
| Method     | GET                          |
| Endpoint   | `/api/v1/schedule/available` |
| Status     | TODO                         |

## 2. Purpose (Mục đích)

Cho phép `LECTURER` và `ADMIN` kiểm tra các facility đang trống trong khoảng thời gian được yêu cầu.

API sử dụng dữ liệu `facilities` và `bookings` để xác định facility không bị trùng lịch với các booking đang chiếm lịch trong khoảng thời gian cần kiểm tra.

Chức năng này thuộc UC-13 – Quản lý lịch phòng, cụ thể là **Kiểm tra phòng trống**.

API chỉ có nhiệm vụ kiểm tra và trả về các facility khả dụng. API này không tạo, cập nhật hoặc giữ chỗ booking.

Kết quả kiểm tra phòng trống không đảm bảo facility vẫn còn trống tại thời điểm tạo booking. API tạo booking phải thực hiện kiểm tra điều kiện đặt phòng theo business rules của booking.

## 3. Requirements

### 3.1. Input Validation

#### `startAt`

| Rule        | Requirement              |
| ----------- | ------------------------ |
| Type        | `string`                 |
| Required    | No                       |
| Format      | ISO 8601 DateTime hợp lệ |
| Default     | Thời điểm hiện tại       |
| Other Rules | Phải nhỏ hơn `endAt`     |

#### `endAt`

| Rule        | Requirement                                              |
| ----------- | -------------------------------------------------------- |
| Type        | `string`                                                 |
| Required    | No                                                       |
| Format      | ISO 8601 DateTime hợp lệ                                 |
| Default     | `startAt + 2 hours`                                      |
| Other Rules | Phải lớn hơn `startAt` và khoảng thời gian tối đa 24 giờ |

### 3.2. Business Rules

| ID              | Rule                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| BR-SCHEDULE-009 | Người dùng có role `LECTURER` hoặc `ADMIN` được phép sử dụng API kiểm tra phòng trống.                                               |
| BR-SCHEDULE-010 | `startAt` và `endAt` không bắt buộc phải được truyền từ client.                                                                      |
| BR-SCHEDULE-011 | Nếu không truyền `startAt`, hệ thống sử dụng thời điểm hiện tại làm thời điểm bắt đầu kiểm tra.                                      |
| BR-SCHEDULE-012 | Nếu không truyền `endAt`, hệ thống sử dụng thời điểm `startAt + 2 hours` làm thời điểm kết thúc kiểm tra.                            |
| BR-SCHEDULE-013 | `startAt` phải nhỏ hơn `endAt`.                                                                                                      |
| BR-SCHEDULE-014 | Khoảng thời gian kiểm tra không được vượt quá 24 giờ.                                                                                |
| BR-SCHEDULE-015 | Facility được xem là không khả dụng nếu tồn tại booking `PENDING` hoặc `CONFIRMED` có thời gian giao với khoảng `startAt` - `endAt`. |
| BR-SCHEDULE-016 | Booking `REJECTED` hoặc `CANCELLED` không làm facility bị xem là đang được sử dụng.                                                  |
| BR-SCHEDULE-017 | Kết quả chỉ trả facility khả dụng trong toàn bộ khoảng thời gian yêu cầu.                                                            |
| BR-SCHEDULE-018 | API chỉ đọc dữ liệu và không thay đổi facility hoặc booking.                                                                         |
| BR-SCHEDULE-019 | Hai khoảng thời gian được xem là giao nhau khi `booking.startAt < requested.endAt` và `booking.endAt > requested.startAt`.           |
| BR-SCHEDULE-020 | Chỉ facility có status `ACTIVE` được xem xét và trả về trong danh sách facility khả dụng.                                            |

> **Rules**
>
> Giá trị mặc định của `startAt` là thời điểm hiện tại.
>
> Nếu không truyền `endAt`, giá trị mặc định của `endAt` là `startAt + 2 hours`.
>
> Nếu chỉ truyền `endAt`, hệ thống sử dụng `endAt - 2 hours` làm `startAt`.
>
> Khoảng thời gian kiểm tra tối đa là 24 giờ.
>
> Facility được xem là không khả dụng nếu tồn tại booking `PENDING` hoặc `CONFIRMED` có thời gian giao với khoảng thời gian yêu cầu.
>
> Booking `REJECTED` hoặc `CANCELLED` không làm facility bị xem là đang được sử dụng.
>
> Chỉ facility có trạng thái `ACTIVE` được xem xét và trả về trong kết quả.
>
> Hai khoảng thời gian được xem là giao nhau khi:
>
> `booking.startAt < requested.endAt`
>
> và
>
> `booking.endAt > requested.startAt`.

## 4. API Specification

### 4.1. Endpoint

| Method | URL                          |
| ------ | ---------------------------- |
| GET    | `/api/v1/schedule/available` |

```http
GET /api/v1/schedule/available
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                                                |
| ------------- | -------- | ----------------------- | ---------------------------------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của người dùng                                |
| Bearer Token  | Yes      | JWT hợp lệ              | Token phải thuộc tài khoản có role `LECTURER` hoặc `ADMIN` |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

`startAt` và `endAt` đều **không bắt buộc** vì hệ thống có giá trị mặc định.

#### Example 1: Không truyền query

```http
GET /api/v1/schedule/available
```

Hệ thống sử dụng:

```text
startAt = current time
endAt   = startAt + 2 hours
```

#### Example 2: Chỉ truyền `startAt`

```http
GET /api/v1/schedule/available?startAt=2026-09-20T08:00:00Z
```

Hệ thống sử dụng:

```text
startAt = 2026-09-20T08:00:00Z
endAt   = 2026-09-20T10:00:00Z
```

#### Example 3: Chỉ truyền `endAt`

```http
GET /api/v1/schedule/available?endAt=2026-09-20T10:00:00Z
```

Hệ thống sử dụng:

```text
startAt = 2026-09-20T08:00:00Z
endAt   = 2026-09-20T10:00:00Z
```

#### Example 4: Truyền cả hai

```http
GET /api/v1/schedule/available?startAt=2026-09-20T08:00:00Z&endAt=2026-09-20T10:00:00Z
```

| Parameter | Type   | Required | Description                              |
| --------- | ------ | -------- | ---------------------------------------- |
| `startAt` | string | No       | Thời điểm bắt đầu cần kiểm tra facility  |
| `endAt`   | string | No       | Thời điểm kết thúc cần kiểm tra facility |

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

```json
{
  "success": true,
  "message": "Available facilities retrieved successfully",
  "data": []
}
```

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `startAt` sai định dạng ISO 8601.
- `endAt` sai định dạng ISO 8601.
- `startAt >= endAt`.
- Khoảng thời gian kiểm tra vượt quá 24 giờ.

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:**

- Thiếu Access Token.
- Token không hợp lệ.
- Token hết hạn.

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.3. Forbidden

**HTTP Status:** `403 Forbidden`

**When:** Người dùng không có role `LECTURER` hoặc `ADMIN`.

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

    A([Start]) --> B[LECTURER / ADMIN GET /schedule/available]

    B --> C[Authenticate]

    C -->|Invalid| D[Return 401 Unauthorized]

    C -->|Valid| E{Account ACTIVE?}

    E -->|No| F[Return 403 Forbidden]

    E -->|Yes| G{Role LECTURER or ADMIN?}

    G -->|No| H[Return 403 Forbidden]

    G -->|Yes| I[Validate query parameters]

    I -->|Invalid| J[Return 400 Bad Request]

    I -->|Valid| K[Apply default startAt/endAt]

    K --> L[Find ACTIVE facilities]

    L --> M[Check overlapping PENDING/CONFIRMED bookings]

    M --> N[Exclude occupied facilities]

    N --> O[Return 200 Available Facilities]

    O --> P([End])
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor User as Lecturer / Admin
    participant Route as Schedule Route
    participant Auth as Middleware
    participant Validator as Schedule Validator
    participant Controller as Schedule Controller
    participant Service as Schedule Service
    participant DB as Prisma / PostgreSQL

    User->>Route: GET /api/v1/schedule/available?startAt&endAt

    Route->>Auth: Verify token, account status and role

    Auth-->>Route: Authenticated LECTURER / ADMIN

    Route->>Validator: Validate and transform query

    Validator->>Validator: Apply default startAt/endAt

    Validator-->>Controller: Validated startAt/endAt

    Controller->>Service: getAvailableFacilities(startAt, endAt)

    Service->>DB: Find ACTIVE facilities without overlapping PENDING/CONFIRMED bookings

    DB-->>Service: Available facilities

    Service-->>Controller: Available facilities

    Controller-->>User: 200 OK
```
