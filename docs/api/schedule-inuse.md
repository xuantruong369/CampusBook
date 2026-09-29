# In-Use Schedule API

> Cho phép quản trị viên tìm các phòng đã được sử dụng trong một khoảng thời gian cụ thể.

## 1. Overview (Tổng quan)

| Field      | Value                     |
| ---------- | ------------------------- |
| Feature ID | UC-13                     |
| Feature    | Schedule Management       |
| API        | In-Use Schedule           |
| Priority   | High                      |
| Actor      | Admin                     |
| Method     | GET                       |
| Endpoint   | `/api/v1/schedule/in-use` |
| Status     | TODO                      |

## 2. Purpose (Mục đích)

Cho phép `ADMIN` kiểm tra các facility đã được sử dụng trong khoảng thời gian được yêu cầu.

API sử dụng dữ liệu `facilities`, `bookings` và `users` để xác định các facility có booking đã được xác nhận và có thời gian giao với khoảng thời gian cần kiểm tra.

Chỉ booking có status `CONFIRMED` mới được tính là booking đã được xác nhận và được sử dụng để xác định facility đã được sử dụng.

Booking có status `PENDING`, `REJECTED` hoặc `CANCELLED` không được tính vào kết quả.

Chức năng này thuộc UC-13 – Quản lý lịch phòng, cụ thể là **Kiểm tra các phòng đã được sử dụng**.

API chỉ có nhiệm vụ kiểm tra và trả về các facility có booking `CONFIRMED` giao với khoảng thời gian được yêu cầu. API này không tạo, cập nhật hoặc thay đổi booking hoặc facility.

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

| ID              | Rule                                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| BR-SCHEDULE-016 | Chỉ người dùng có role `ADMIN` được phép sử dụng API kiểm tra phòng đã được sử dụng.                                                |
| BR-SCHEDULE-017 | `startAt` và `endAt` không bắt buộc phải được truyền từ client.                                                                     |
| BR-SCHEDULE-018 | Nếu không truyền `startAt`, hệ thống sử dụng thời điểm hiện tại làm thời điểm bắt đầu kiểm tra.                                     |
| BR-SCHEDULE-019 | Nếu không truyền `endAt`, hệ thống sử dụng thời điểm `startAt + 2 hours` làm thời điểm kết thúc kiểm tra.                           |
| BR-SCHEDULE-020 | Nếu chỉ truyền `endAt`, hệ thống sử dụng thời điểm `endAt - 2 hours` làm `startAt`.                                                 |
| BR-SCHEDULE-021 | `startAt` phải nhỏ hơn `endAt`.                                                                                                     |
| BR-SCHEDULE-022 | Khoảng thời gian kiểm tra không được vượt quá 24 giờ.                                                                               |
| BR-SCHEDULE-023 | Facility được xem là đã được sử dụng nếu tồn tại booking có status `CONFIRMED` và có thời gian giao với khoảng `startAt` - `endAt`. |
| BR-SCHEDULE-024 | Booking `PENDING`, `REJECTED` hoặc `CANCELLED` không được tính là booking đã sử dụng facility.                                      |
| BR-SCHEDULE-025 | Kết quả chỉ trả các facility có booking `CONFIRMED` giao với toàn bộ hoặc một phần khoảng thời gian yêu cầu.                        |
| BR-SCHEDULE-026 | API chỉ đọc dữ liệu và không thay đổi facility hoặc booking.                                                                        |
| BR-SCHEDULE-027 | Hai khoảng thời gian được xem là giao nhau khi `booking.startAt < requested.endAt` và `booking.endAt > requested.startAt`.          |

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
> Facility được xem là đã được sử dụng nếu tồn tại booking có status `CONFIRMED` và có thời gian giao với khoảng thời gian yêu cầu.
>
> Booking `PENDING`, `REJECTED` hoặc `CANCELLED` không được tính là booking đã sử dụng facility.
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

| Method | URL                       |
| ------ | ------------------------- |
| GET    | `/api/v1/schedule/in-use` |

```http
GET /api/v1/schedule/in-use
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                                |
| ------------- | -------- | ----------------------- | ------------------------------------------ |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của người dùng                |
| Bearer Token  | Yes      | JWT hợp lệ              | Token phải thuộc tài khoản có role `ADMIN` |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

`startAt` và `endAt` đều **không bắt buộc** vì hệ thống có giá trị mặc định.

#### Example 1: Không truyền query

```http
GET /api/v1/schedule/in-use
```

Hệ thống sử dụng:

```text
startAt = current time
endAt   = startAt + 2 hours
```

#### Example 2: Chỉ truyền `startAt`

```http
GET /api/v1/schedule/in-use?startAt=2026-09-20T08:00:00Z
```

Hệ thống sử dụng:

```text
startAt = 2026-09-20T08:00:00Z
endAt   = 2026-09-20T10:00:00Z
```

#### Example 3: Chỉ truyền `endAt`

```http
GET /api/v1/schedule/in-use?endAt=2026-09-20T10:00:00Z
```

Hệ thống sử dụng:

```text
startAt = 2026-09-20T08:00:00Z
endAt   = 2026-09-20T10:00:00Z
```

#### Example 4: Truyền cả hai

```http
GET /api/v1/schedule/in-use?startAt=2026-09-20T08:00:00Z&endAt=2026-09-20T10:00:00Z
```

Hệ thống sử dụng đúng giá trị:

```text
startAt = 2026-09-20T08:00:00Z
endAt   = 2026-09-20T10:00:00Z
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

Chỉ booking có status `CONFIRMED` mới xuất hiện trong response.

Nếu không có facility nào có booking `CONFIRMED` giao với khoảng thời gian yêu cầu, trả `200 OK` với `data: []`.

```json
{
  "success": true,
  "message": "In-use facilities retrieved successfully",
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

**When:** Database hoặc quá trình truy vấn facility/booking/user xảy ra lỗi.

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

    A([Start]) --> B[ADMIN GET /schedule/in-use]

    B --> C[Authenticate]

    C -->|Invalid| D[Return 401 Unauthorized]

    C -->|Valid| E{Account ACTIVE?}

    E -->|No| F[Return 403 Forbidden]

    E -->|Yes| G{Role ADMIN?}

    G -->|No| H[Return 403 Forbidden]

    G -->|Yes| I[Validate query parameters]

    I -->|Invalid| J[Return 400 Bad Request]

    I -->|Valid| K[Apply default startAt/endAt]

    K --> L[Find CONFIRMED bookings]

    L --> M[Check booking time overlap]

    M --> N[Load Facility and User]

    N --> O[Build in-use facility list]

    O --> P[Return 200 In-use Facilities]

    P --> Q([End])
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor Admin
    participant Route as Schedule Route
    participant Auth as Middleware
    participant Validator as Schedule Validator
    participant Controller as Schedule Controller
    participant Service as Schedule Service
    participant DB as Prisma / PostgreSQL

    Admin->>Route: GET /api/v1/schedule/in-use?startAt&endAt

    Route->>Auth: Verify token, account status and ADMIN role

    alt Invalid or expired token
        Auth-->>Admin: 401 Unauthorized
    else Inactive account
        Auth-->>Admin: 403 Forbidden
    else Non-ADMIN role
        Auth-->>Admin: 403 Forbidden
    else Authorized
        Auth-->>Route: Authenticated ADMIN

        Route->>Validator: Validate and transform query

        Validator->>Validator: Apply default startAt/endAt

        alt Invalid query
            Validator-->>Route: Validation error
            Route-->>Admin: 400 Bad Request
        else Valid query
            Validator-->>Controller: Validated startAt/endAt

            Controller->>Service: getInUseFacilities(startAt, endAt)

            Service->>DB: Find CONFIRMED bookings with overlapping time

            DB-->>Service: Confirmed bookings + facility + user

            Service-->>Controller: In-use facilities

            Controller-->>Admin: 200 OK
        end
    end
```
