# Booking Statistics API

> Cho phép quản trị viên xem thống kê số lượng booking trong hệ thống theo khoảng thời gian, trạng thái và facility.

## 1. Overview (Tổng quan)

| Field      | Value                         |
| ---------- | ----------------------------- |
| Feature ID | UC-15                         |
| Feature    | Booking Statistics            |
| API        | Booking Statistics            |
| Priority   | Medium                        |
| Actor      | Admin                         |
| Method     | GET                           |
| Endpoint   | `/api/v1/statistics/bookings` |
| Status     | TODO                          |

## 2. Purpose (Mục đích)

Cho phép quản trị viên xem thống kê các booking trong hệ thống.

API cung cấp:

- Tổng số booking.
- Số booking theo từng trạng thái.
- Số booking theo từng ngày trong khoảng thời gian thống kê.
- Có thể giới hạn thống kê theo một facility cụ thể.
- Có thể giới hạn thống kê theo trạng thái booking.

API sử dụng dữ liệu từ bảng `bookings`.

Thời điểm xác định booking thuộc khoảng thời gian thống kê là `bookings.start_at`.

Timezone được sử dụng để xác định ngày thống kê là:

```text
Asia/Ho_Chi_Minh (UTC+07:00)
```

## 3. Requirements

### 3.1. Input Validation

#### `from`

| Rule        | Requirement                            |
| ----------- | -------------------------------------- |
| Type        | `string`                               |
| Required    | No                                     |
| Format      | ISO 8601 date (`YYYY-MM-DD`)           |
| Description | Ngày bắt đầu khoảng thời gian thống kê |

Nếu được cung cấp, `from` phải là một ngày hợp lệ.

#### `to`

| Rule        | Requirement                             |
| ----------- | --------------------------------------- |
| Type        | `string`                                |
| Required    | No                                      |
| Format      | ISO 8601 date (`YYYY-MM-DD`)            |
| Description | Ngày kết thúc khoảng thời gian thống kê |

Nếu được cung cấp, `to` phải là một ngày hợp lệ.

`to` không được nhỏ hơn `from`.

#### Khoảng thời gian mặc định

Nếu client không truyền cả `from` và `to`, hệ thống sử dụng:

```text
30 ngày lịch gần nhất, bao gồm ngày hiện tại.
```

Ngày hiện tại được xác định theo timezone:

```text
Asia/Ho_Chi_Minh
```

Ví dụ:

```text
Ngày hiện tại: 2026-09-09

from = 2026-08-11
to   = 2026-09-09
```

Khoảng thời gian trên bao gồm toàn bộ 30 ngày từ `2026-08-11` đến `2026-09-09`.

Nếu client chỉ truyền `from`, hệ thống sử dụng ngày hiện tại làm `to`.

Ví dụ:

```text
from = 2026-09-01
to   = 2026-09-09
```

Nếu client chỉ truyền `to`, hệ thống sử dụng khoảng 30 ngày lịch kết thúc tại `to`.

Ví dụ:

```text
from = 2026-08-11
to   = 2026-09-09
```

Nếu client truyền cả `from` và `to`, hệ thống sử dụng chính xác khoảng thời gian được yêu cầu.

#### `facilityId`

| Rule        | Requirement                  |
| ----------- | ---------------------------- |
| Type        | `string`                     |
| Required    | No                           |
| Format      | UUID                         |
| Description | ID của facility cần thống kê |

Nếu được cung cấp, `facilityId` phải có format UUID hợp lệ.

Facility được tham chiếu phải tồn tại trong bảng `facilities`.

#### `status`

| Rule           | Requirement                                     |
| -------------- | ----------------------------------------------- |
| Type           | `string`                                        |
| Required       | No                                              |
| Allowed Values | `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED` |
| Description    | Lọc thống kê theo trạng thái booking            |

Chỉ các giá trị thuộc enum `Booking.status` trong Database Design được chấp nhận.

### 3.2. Business Rules

| ID                  | Rule                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| BR-STAT-BOOKING-001 | Chỉ user có role`ADMIN` được phép xem thống kê booking.                                                             |
| BR-STAT-BOOKING-002 | API chỉ thống kê dữ liệu từ bảng`bookings`.                                                                         |
| BR-STAT-BOOKING-003 | Khoảng thời gian thống kê được xác định bằng`from` và `to` nếu được cung cấp.                                       |
| BR-STAT-BOOKING-004 | Nếu không truyền cả`from` và `to`, hệ thống thống kê 30 ngày lịch gần nhất, bao gồm ngày hiện tại.                  |
| BR-STAT-BOOKING-005 | Nếu không truyền`to` nhưng có `from`, hệ thống sử dụng ngày hiện tại làm ngày kết thúc thống kê.                    |
| BR-STAT-BOOKING-006 | Nếu không truyền`from` nhưng có `to`, hệ thống sử dụng khoảng 30 ngày lịch kết thúc tại `to`.                       |
| BR-STAT-BOOKING-007 | `to` không được nhỏ hơn `from`.                                                                                     |
| BR-STAT-BOOKING-008 | Khi lọc theo`facilityId`, chỉ các booking thuộc facility đó được thống kê.                                          |
| BR-STAT-BOOKING-009 | Khi lọc theo`status`, chỉ các booking có status tương ứng được thống kê.                                            |
| BR-STAT-BOOKING-010 | API sử dụng`bookings.start_at` làm thời điểm xác định booking thuộc khoảng thời gian thống kê.                      |
| BR-STAT-BOOKING-011 | Timezone sử dụng để xác định ngày thống kê là`Asia/Ho_Chi_Minh` (UTC+07:00).                                        |
| BR-STAT-BOOKING-012 | Thống kê theo ngày được nhóm dựa trên ngày của`bookings.start_at` sau khi quy đổi theo timezone `Asia/Ho_Chi_Minh`. |
| BR-STAT-BOOKING-013 | Thống kê trạng thái phải sử dụng đúng các giá trị`PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`.                   |
| BR-STAT-BOOKING-014 | Booking bị`CANCELLED` vẫn được tính trong thống kê nếu thỏa mãn điều kiện lọc.                                      |
| BR-STAT-BOOKING-015 | `byStatus` phải trả về đầy đủ 4 trạng thái. Nếu không có booking thuộc một trạng thái, giá trị tương ứng là `0`.    |
| BR-STAT-BOOKING-016 | `byDate` phải trả về số lượng booking theo từng ngày trong khoảng thời gian thống kê dựa trên `start_at`.           |
| BR-STAT-BOOKING-017 | Các ngày không có booking trong khoảng thời gian thống kê phải được trả về với`count = 0`.                          |
| BR-STAT-BOOKING-018 | Nếu không có booking phù hợp với điều kiện lọc, API vẫn trả về`200 OK` với `totalBookings = 0`.                     |
| BR-STAT-BOOKING-019 | API không trả về password, password hash, refresh token hoặc các thông tin bảo mật của user.                        |
| BR-STAT-BOOKING-020 | API chỉ đọc dữ liệu và không tạo, cập nhật hoặc xóa booking.                                                        |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/statistics/bookings
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                        |
| ------------- | -------- | ---------------------- | ---------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token của user đã đăng nhập |
| Content-Type  | No       | None                   | GET API không có request body      |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

| Parameter    | Type   | Required | Description                                |
| ------------ | ------ | -------- | ------------------------------------------ |
| `from`       | string | No       | Ngày bắt đầu thống kê, format`YYYY-MM-DD`  |
| `to`         | string | No       | Ngày kết thúc thống kê, format`YYYY-MM-DD` |
| `facilityId` | string | No       | UUID của facility cần thống kê             |
| `status`     | string | No       | Lọc theo trạng thái booking                |

Timezone áp dụng cho toàn bộ việc xác định ngày thống kê:

```text
Asia/Ho_Chi_Minh (UTC+07:00)
```

Nếu không truyền `from` và `to`, khoảng thời gian mặc định là:

```text
30 ngày lịch gần nhất, bao gồm ngày hiện tại.
```

Ví dụ:

```http
GET /api/v1/statistics/bookings
```

Nếu ngày hiện tại theo `Asia/Ho_Chi_Minh` là `2026-09-09`, API sử dụng:

```text
from = 2026-08-11
to   = 2026-09-09
```

Ví dụ truyền khoảng thời gian:

```http
GET /api/v1/statistics/bookings?from=2026-09-01&to=2026-09-30
```

Ví dụ lọc theo facility:

```http
GET /api/v1/statistics/bookings?from=2026-09-01&to=2026-09-30&facilityId=550e8400-e29b-41d4-a716-446655440000
```

Ví dụ lọc theo trạng thái:

```http
GET /api/v1/statistics/bookings?from=2026-09-01&to=2026-09-30&status=CONFIRMED
```

Ví dụ kết hợp các điều kiện:

```http
GET /api/v1/statistics/bookings?from=2026-09-01&to=2026-09-30&facilityId=550e8400-e29b-41d4-a716-446655440000&status=CONFIRMED
```

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Booking statistics retrieved successfully",
  "data": {
    "period": {
      "from": "2026-09-01",
      "to": "2026-09-30",
      "timezone": "Asia/Ho_Chi_Minh"
    },
    "filters": {
      "facilityId": null,
      "status": null
    },
    "totalBookings": 25,
    "byStatus": {
      "PENDING": 5,
      "CONFIRMED": 12,
      "REJECTED": 4,
      "CANCELLED": 4
    },
    "byDate": [
      {
        "date": "2026-09-01",
        "count": 3
      },
      {
        "date": "2026-09-02",
        "count": 5
      }
    ]
  }
}
```

#### Response Fields

| Field                     | Type        | Description                                   |
| ------------------------- | ----------- | --------------------------------------------- |
| `success`                 | boolean     | Trạng thái xử lý API                          |
| `message`                 | string      | Thông báo kết quả                             |
| `data`                    | object      | Dữ liệu thống kê                              |
| `data.period`             | object      | Khoảng thời gian thống kê                     |
| `data.period.from`        | string      | Ngày bắt đầu thống kê thực tế                 |
| `data.period.to`          | string      | Ngày kết thúc thống kê thực tế                |
| `data.period.timezone`    | string      | Timezone sử dụng để xác định ngày thống kê    |
| `data.filters`            | object      | Các điều kiện filter đã áp dụng               |
| `data.filters.facilityId` | string/null | Facility được lọc                             |
| `data.filters.status`     | string/null | Status được lọc                               |
| `data.totalBookings`      | integer     | Tổng số booking phù hợp điều kiện             |
| `data.byStatus`           | object      | Số lượng booking theo từng status             |
| `data.byStatus.PENDING`   | integer     | Số booking`PENDING`                           |
| `data.byStatus.CONFIRMED` | integer     | Số booking`CONFIRMED`                         |
| `data.byStatus.REJECTED`  | integer     | Số booking`REJECTED`                          |
| `data.byStatus.CANCELLED` | integer     | Số booking`CANCELLED`                         |
| `data.byDate`             | array       | Thống kê số booking theo ngày bắt đầu sử dụng |
| `data.byDate[].date`      | string      | Ngày thống kê theo timezone`Asia/Ho_Chi_Minh` |
| `data.byDate[].count`     | integer     | Số booking có`start_at` thuộc ngày tương ứng  |

> `byStatus` luôn sử dụng đầy đủ các status được định nghĩa trong Database Design. Nếu một status không có booking phù hợp, giá trị trả về là `0`.

> `byDate` được xác định dựa trên `bookings.start_at`, không dựa trên `bookings.created_at`.

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `from` không phải ngày hợp lệ.
- `to` không phải ngày hợp lệ.
- `from` hoặc `to` không đúng format `YYYY-MM-DD`.
- `to` nhỏ hơn `from`.
- `facilityId` không đúng format UUID.
- `status` không thuộc `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Authentication Error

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

### 5.3. Authorization Error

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

### 5.4. Inactive Account

**HTTP Status:** `403 Forbidden`

**When:**

- User đã được xác thực nhưng tài khoản có trạng thái `INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.5. Facility Not Found

**HTTP Status:** `404 Not Found`

**When:**

- `facilityId` được truyền vào nhưng facility tương ứng không tồn tại trong bảng `facilities`.

**Response:**

```json
{
  "success": false,
  "message": "Facility not found"
}
```

### 5.6. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Xảy ra lỗi không mong muốn trong quá trình xử lý API.
- Database không thể thực hiện truy vấn.
- Hệ thống gặp lỗi nội bộ chưa được phân loại.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

API không được trả về stack trace hoặc thông tin database/internal error cho client.

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Receive GET request]

    B --> C[Authenticate Access Token]

    C -->|Missing / Invalid| D[Return 401 Unauthorized]
    C -->|Valid| E{User exists?}

    E -->|No| F[Return 401 Authenticated user no longer exists]
    E -->|Yes| G{User status = ACTIVE?}

    G -->|No| H[Return 403 User account is inactive]
    G -->|Yes| I{User role = ADMIN?}

    I -->|No| J[Return 403 Forbidden]
    I -->|Yes| K[Validate query parameters]

    K -->|Invalid| L[Return 400 Validation failed]
    K -->|Valid| M[Determine from/to]

    M --> N[Apply Asia/Ho_Chi_Minh timezone]

    N --> O{facilityId provided?}

    O -->|Yes| P[Check Facility exists]
    P -->|Not found| Q[Return 404 Facility not found]
    P -->|Exists| R[Build statistics query]

    O -->|No| R[Build statistics query]

    R --> S[Filter bookings by start_at]

    S --> T[Apply status filter if provided]

    T --> U[Calculate totalBookings]

    U --> V[Calculate byStatus]

    V --> W[Calculate byDate using start_at]

    W -->|Database error| X[Return 500 Internal Server Error]
    W -->|Success| Y[Return 200 Booking statistics]

    Y --> Z([End])

    D --> Z
    F --> Z
    H --> Z
    J --> Z
    L --> Z
    Q --> Z
    X --> Z
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor Admin
    participant Client
    participant Route as Statistics Route
    participant Auth as Auth Middleware
    participant Authorization as Role Middleware
    participant Validator as Statistics Validator
    participant Controller as Statistics Controller
    participant Service as Statistics Service
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Request booking statistics

    Client->>Route: GET /api/v1/statistics/bookings

    Route->>Auth: Verify Access Token

    alt Authentication failed
        Auth-->>Client: 401 Unauthorized
    else Authentication successful

        Auth->>DB: Find authenticated User
        DB-->>Auth: User / null

        alt User not found
            Auth-->>Client: 401 Authenticated user no longer exists
        else User exists

            Auth->>Auth: Check user status

            alt User INACTIVE
                Auth-->>Client: 403 User account is inactive
            else User ACTIVE

                Auth->>Authorization: next()

                Authorization->>Authorization: Check role = ADMIN

                alt Not ADMIN
                    Authorization-->>Client: 403 Forbidden
                else ADMIN

                    Authorization->>Validator: Validate query parameters

                    alt Validation failed
                        Validator-->>Client: 400 Validation failed
                    else Validation successful

                        Validator->>Controller: next()

                        Controller->>Service: getBookingStatistics(query)

                        Service->>Service: Determine from/to

                        Service->>Service: Apply Asia/Ho_Chi_Minh timezone

                        alt facilityId provided

                            Service->>DB: Find Facility by ID
                            DB-->>Service: Facility / null

                            alt Facility not found
                                Service-->>Controller: 404 Facility not found
                                Controller-->>Client: 404 Facility not found
                            else Facility exists

                                Service->>DB: Query bookings by start_at
                                DB-->>Service: Booking records

                            end

                        else facilityId not provided

                            Service->>DB: Query bookings by start_at
                            DB-->>Service: Booking records

                        end

                        alt Database error

                            Service-->>Controller: 500 Internal Server Error
                            Controller-->>Client: 500 Internal Server Error

                        else Query successful

                            Service->>Service: Calculate totalBookings
                            Service->>Service: Calculate byStatus
                            Service->>Service: Calculate byDate using start_at

                            Service-->>Controller: Booking statistics

                            Controller-->>Client: 200 OK + statistics

                            Client-->>Admin: Display booking statistics

                        end

                    end

                end

            end

        end

    end
```

## 7. Design Notes

### 7.1. Date Semantics

API sử dụng:

```text
bookings.start_at
```

để xác định booking thuộc khoảng thời gian thống kê.

Không sử dụng:

```text
bookings.created_at
```

để xác định ngày thống kê.

Lý do:

| Field        | Ý nghĩa                                     |
| ------------ | ------------------------------------------- |
| `created_at` | Thời điểm booking được tạo                  |
| `start_at`   | Thời điểm booking bắt đầu sử dụng facility  |
| `end_at`     | Thời điểm booking kết thúc sử dụng facility |

Ví dụ:

```text
created_at = 2026-09-05 10:00:00
start_at   = 2026-10-01 08:00:00
end_at     = 2026-10-01 10:00:00
```

Nếu thống kê:

```text
from = 2026-09-01
to   = 2026-09-30
```

booking trên **không được tính**, vì thời điểm sử dụng (`start_at`) nằm ngoài khoảng thống kê.

Nếu thống kê:

```text
from = 2026-10-01
to   = 2026-10-01
```

booking trên **được tính** vào ngày `2026-10-01`.

Do API thống kê hoạt động booking theo thời điểm sử dụng facility, `start_at` được chọn làm mốc thời gian thống kê.

### 7.2. Timezone

Timezone chính thức của API:

```text
Asia/Ho_Chi_Minh
```

Tương đương:

```text
UTC+07:00
```

Timezone này được sử dụng để:

- xác định ngày hiện tại;
- xác định khoảng thời gian mặc định;
- xác định thời điểm bắt đầu và kết thúc của `from`/`to`;
- xác định ngày của `start_at`;
- nhóm booking trong `byDate`.

Ví dụ:

```text
start_at = 2026-09-01 17:30:00 UTC
```

Sau khi quy đổi sang:

```text
Asia/Ho_Chi_Minh
```

trở thành:

```text
2026-09-02 00:30:00
```

Do đó booking được thống kê vào:

```text
2026-09-02
```

### 7.3. Default Date Range

Khi client không truyền:

```text
from
to
```

API sử dụng:

```text
30 ngày lịch gần nhất, bao gồm ngày hiện tại.
```

Ví dụ:

```text
Current date = 2026-09-09

from = 2026-08-11
to   = 2026-09-09
```

Số ngày:

```text
2026-08-11 → 2026-09-09 = 30 ngày
```

Khoảng thời gian được tính theo **ngày lịch**, không phải 30 × 24 giờ tính ngược từ thời điểm request.

### 7.4. Statistics by Date

`byDate` sử dụng:

```text
bookings.start_at
```

để xác định ngày.

Không sử dụng:

```text
bookings.created_at
```

Ví dụ:

```text
created_at = 2026-09-01
start_at   = 2026-09-10
```

Booking được tính trong:

```text
byDate["2026-09-10"]
```

không phải:

```text
byDate["2026-09-01"]
```

### 7.5. Database Consistency

API chỉ sử dụng các bảng và field đã tồn tại trong Database Design:

```text
bookings
├── id
├── facility_id
├── user_id
├── start_at
├── end_at
├── purpose
├── status
├── approved_by
├── approved_at
├── rejection_reason
├── cancelled_at
├── created_at
└── updated_at

facilities
└── id

users
├── id
├── role
└── status
```

Không tạo thêm table, field, enum hoặc database constraint.

### 7.6. Statistics with Filters

Tất cả các thống kê phải sử dụng cùng một bộ điều kiện:

```text
from
to
facilityId
status
```

Ví dụ:

```http
GET /api/v1/statistics/bookings?status=CONFIRMED
```

thì:

```text
totalBookings
byStatus
byDate
```

đều chỉ thống kê các booking có:

```text
status = CONFIRMED
```

### 7.7. Empty Result

Nếu không có booking phù hợp:

```text
HTTP 200 OK
```

Ví dụ:

```json
{
  "success": true,
  "message": "Booking statistics retrieved successfully",
  "data": {
    "period": {
      "from": "2026-09-01",
      "to": "2026-09-30",
      "timezone": "Asia/Ho_Chi_Minh"
    },
    "filters": {
      "facilityId": null,
      "status": "CONFIRMED"
    },
    "totalBookings": 0,
    "byStatus": {
      "PENDING": 0,
      "CONFIRMED": 0,
      "REJECTED": 0,
      "CANCELLED": 0
    },
    "byDate": [
      {
        "date": "2026-09-01",
        "count": 0
      },
      {
        "date": "2026-09-02",
        "count": 0
      }
    ]
  }
}
```

### 7.8. Final Design Decision

Thiết kế chính thức của API:

```text
Default period:
30 ngày lịch gần nhất, bao gồm ngày hiện tại.

Timezone:
Asia/Ho_Chi_Minh (UTC+07:00)

Statistics date:
bookings.start_at

Không sử dụng:
bookings.created_at
```
