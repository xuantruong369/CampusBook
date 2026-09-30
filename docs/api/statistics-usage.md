# Usage Statistics API

> Thống kê xu hướng sử dụng phòng theo thời gian, cho phép tổng hợp số lượt sử dụng theo ngày, tuần hoặc tháng.

## 1. Overview (Tổng quan)

| Field      | Value                      |
| ---------- | -------------------------- |
| Feature ID | TBD                        |
| Feature    | Statistics                 |
| API        | Usage Statistics           |
| Priority   | Medium                     |
| Actor      | Admin                      |
| Method     | GET                        |
| Endpoint   | `/api/v1/statistics/usage` |
| Status     | TODO                       |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý thống kê xu hướng sử dụng phòng trong một khoảng thời gian.

API cho phép tổng hợp số lượt sử dụng theo:

- Ngày (`day`)
- Tuần (`week`)
- Tháng (`month`)

Dữ liệu được sử dụng để xây dựng biểu đồ theo thời gian và theo dõi xu hướng sử dụng phòng của hệ thống.

API sử dụng dữ liệu từ bảng `bookings` và chỉ tính các booking có trạng thái `CONFIRMED` là lượt sử dụng đã được xác nhận.

## 3. Requirements

### 3.1. Input Validation

#### `startAt`

| Rule        | Requirement                                 |
| ----------- | ------------------------------------------- |
| Type        | `string`                                    |
| Required    | Yes                                         |
| Format      | ISO 8601 datetime                           |
| Description | Thời điểm bắt đầu khoảng thời gian thống kê |

#### `endAt`

| Rule        | Requirement                                  |
| ----------- | -------------------------------------------- |
| Type        | `string`                                     |
| Required    | Yes                                          |
| Format      | ISO 8601 datetime                            |
| Description | Thời điểm kết thúc khoảng thời gian thống kê |

#### `groupBy`

| Rule           | Requirement                          |
| -------------- | ------------------------------------ |
| Type           | `string`                             |
| Required       | Yes                                  |
| Allowed Values | `day`, `week`, `month`               |
| Description    | Đơn vị dùng để nhóm dữ liệu thống kê |

### 3.2. Business Rules

| ID           | Rule                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| BR-USAGE-001 | Chỉ user có role`ADMIN` được sử dụng API này.                                                                      |
| BR-USAGE-002 | Chỉ booking có`status = CONFIRMED` được tính là lượt sử dụng.                                                      |
| BR-USAGE-003 | Booking được phân nhóm dựa trên thời điểm`start_at`.                                                               |
| BR-USAGE-004 | `groupBy = day` tổng hợp số lượt sử dụng theo từng ngày.                                                           |
| BR-USAGE-005 | `groupBy = week` tổng hợp số lượt sử dụng theo từng tuần.                                                          |
| BR-USAGE-006 | `groupBy = month` tổng hợp số lượt sử dụng theo từng tháng.                                                        |
| BR-USAGE-007 | Chỉ các booking nằm trong khoảng thời gian thống kê mới được tính.                                                 |
| BR-USAGE-008 | Booking có trạng thái`PENDING`, `REJECTED` hoặc `CANCELLED` không được tính là lượt sử dụng.                       |
| BR-USAGE-009 | Kết quả được sắp xếp theo thời gian tăng dần để thuận tiện xây dựng biểu đồ.                                       |
| BR-USAGE-010 | Nếu không có booking`CONFIRMED` trong khoảng thời gian yêu cầu, API trả về danh sách kết quả rỗng thay vì báo lỗi. |

### Business Rule về khoảng thời gian

Khoảng thời gian thống kê được xác định theo:

```text
startAt <= booking.start_at < endAt
```

Do đó:

- Booking bắt đầu đúng tại `startAt` được tính.
- Booking bắt đầu đúng tại `endAt` không được tính.
- `startAt` phải nhỏ hơn `endAt`.

`startAt < endAt` là validation của API dựa trên ý nghĩa của khoảng thời gian thống kê; đây không phải database constraint được định nghĩa riêng cho query parameters.

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/statistics/usage
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                       |
| ------------- | -------- | ---------------------- | --------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token của user             |
| Content-Type  | No       | None                   | GET request không có request body |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

Ví dụ:

```http
GET /api/v1/statistics/usage?startAt=2026-09-01T00:00:00Z&endAt=2026-10-01T00:00:00Z&groupBy=day
```

| Field     | Type   | Required | Description                            |
| --------- | ------ | -------- | -------------------------------------- |
| `startAt` | string | Yes      | Thời điểm bắt đầu thống kê, ISO 8601   |
| `endAt`   | string | Yes      | Thời điểm kết thúc thống kê, ISO 8601  |
| `groupBy` | string | Yes      | Đơn vị tổng hợp:`day`, `week`, `month` |

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Usage statistics retrieved successfully",
  "data": {
    "groupBy": "day",
    "startAt": "2026-09-01T00:00:00Z",
    "endAt": "2026-10-01T00:00:00Z",
    "items": [
      {
        "period": "2026-09-01",
        "usageCount": 12
      },
      {
        "period": "2026-09-02",
        "usageCount": 18
      },
      {
        "period": "2026-09-03",
        "usageCount": 15
      }
    ]
  }
}
```

| Field                | Type    | Description                                           |
| -------------------- | ------- | ----------------------------------------------------- |
| `groupBy`            | string  | Đơn vị tổng hợp được sử dụng                          |
| `startAt`            | string  | Thời điểm bắt đầu thống kê                            |
| `endAt`              | string  | Thời điểm kết thúc thống kê                           |
| `items`              | array   | Danh sách dữ liệu thống kê theo từng khoảng thời gian |
| `items[].period`     | string  | Khoảng thời gian thống kê                             |
| `items[].usageCount` | integer | Số booking`CONFIRMED` trong khoảng thời gian          |

### Giá trị `period`

Khi `groupBy` có giá trị:

| `groupBy` | Format`period` | Ví dụ        |
| --------- | -------------- | ------------ |
| `day`     | `YYYY-MM-DD`   | `2026-09-15` |
| `week`    | `YYYY-Www`     | `2026-W38`   |
| `month`   | `YYYY-MM`      | `2026-09`    |

### Empty Result

Nếu không có booking `CONFIRMED` trong khoảng thời gian yêu cầu:

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Usage statistics retrieved successfully",
  "data": {
    "groupBy": "day",
    "startAt": "2026-09-01T00:00:00Z",
    "endAt": "2026-10-01T00:00:00Z",
    "items": []
  }
}
```

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `startAt` bị bỏ trống.
- `startAt` không phải chuỗi datetime hợp lệ theo ISO 8601.
- `endAt` bị bỏ trống.
- `endAt` không phải chuỗi datetime hợp lệ theo ISO 8601.
- `groupBy` bị bỏ trống.
- `groupBy` không thuộc `day`, `week`, `month`.
- `startAt` không nhỏ hơn `endAt`.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Authentication Token Missing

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

### 5.3. Invalid or Expired Access Token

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

### 5.4. Authenticated User No Longer Exists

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

### 5.5. Unauthorized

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

### 5.6. Authorization Error

**HTTP Status:** `403 Forbidden`

**When:**

- User đã được xác thực nhưng `role` không phải `ADMIN`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.7. Inactive Account

**HTTP Status:** `403 Forbidden`

**When:**

- User đã xác thực thành công nhưng tài khoản có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.8. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Lỗi không mong muốn xảy ra trong quá trình xử lý thống kê.
- Không thể truy vấn dữ liệu từ database.

**Response:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive GET request]

    B --> C[Validate query parameters]

    C -->|Invalid| D[Return 400 Bad Request]
    C -->|Valid| E[Authenticate Access Token]

    E -->|Invalid / Missing| F[Return 401 Unauthorized]
    E -->|Valid| G[Check User]

    G -->|User not found| H[Return 401 Unauthorized]
    G -->|User inactive| I[Return 403 Account inactive]
    G -->|User active| J{Role = ADMIN?}

    J -->|No| K[Return 403 Forbidden]
    J -->|Yes| L[Query CONFIRMED bookings]

    L --> M[Filter bookings by start_at range]

    M --> N[Group bookings by day / week / month]

    N --> O[Count bookings in each period]

    O --> P[Sort periods ascending]

    P --> Q[Return 200 OK]

    D --> R([End])
    F --> R
    H --> R
    I --> R
    K --> R
    Q --> R
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Statistics Route
    participant Auth as Middleware
    participant Role as Authorization Middleware
    participant Validator as Statistics Validator
    participant Controller as Statistics Controller
    participant Service as Statistics Service
    participant Repository as Booking Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Nhập khoảng thời gian và groupBy

    Client->>Route: GET /api/v1/statistics/usage

    Route->>Auth: Verify Access Token

    alt Token missing / invalid / expired
        Auth-->>Client: 401 Unauthorized

    else Token valid
        Auth->>Role: Check authenticated user

        alt User không tồn tại
            Role-->>Client: 401 Unauthorized

        else User tồn tại
            Role->>Role: Check user status

            alt User INACTIVE
                Role-->>Client: 403 Forbidden

            else User ACTIVE
                Role->>Role: Check role

                alt Role != ADMIN
                    Role-->>Client: 403 Forbidden

                else Role = ADMIN
                    Role->>Validator: Validate query parameters

                    alt Validation thất bại
                        Validator-->>Client: 400 Bad Request

                    else Validation thành công
                        Validator->>Controller: Validated query

                        Controller->>Service: getUsageStatistics(startAt, endAt, groupBy)

                        Service->>Repository: Query CONFIRMED bookings

                        Repository->>DB: Find bookings by start_at range
                        DB-->>Repository: Booking data

                        Repository-->>Service: CONFIRMED bookings

                        Service->>Service: Group by day / week / month
                        Service->>Service: Count bookings
                        Service->>Service: Sort periods ascending

                        Service-->>Controller: Usage statistics

                        Controller-->>Client: 200 OK + statistics
                        Client-->>Admin: Hiển thị dữ liệu biểu đồ
                    end
                end
            end
        end
    end
```
