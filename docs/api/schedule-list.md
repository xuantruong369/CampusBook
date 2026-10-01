# Schedule List API

> Cho phép cán bộ quản lý xem lịch sử dụng của toàn bộ phòng trong hệ thống theo khoảng thời gian, bao gồm thông tin phòng và các booking tương ứng. Dữ liệu được sử dụng để hiển thị lịch tổng quan, theo dõi tình trạng sử dụng phòng và hỗ trợ cán bộ quản lý kiểm tra, quản lý lịch đặt phòng.

## 1. Overview (Tổng quan)

| Field      | Value               |
| ---------- | ------------------- |
| Feature ID | UC-13               |
| Feature    | Schedule Management |
| API        | Schedule List       |
| Priority   | High                |
| Actor      | Admin               |
| Method     | GET                 |
| Endpoint   | `/api/v1/schedule`  |
| Status     | TODO                |

## 2. Purpose (Mục đích)

Cho phép Admin xem lịch sử dụng của toàn bộ phòng trong hệ thống theo khoảng thời gian được yêu cầu.

API hỗ trợ lọc lịch theo khoảng thời gian, phòng và trạng thái booking để phục vụ chức năng quản lý lịch phòng.

Dữ liệu lịch được lấy từ bảng `bookings` và join với `facilities`, `users` để trả về thông tin phòng và người đặt, bao gồm thời gian bắt đầu, thời gian kết thúc, mục đích và trạng thái booking.

Dữ liệu được sử dụng để hiển thị lịch tổng quan, theo dõi tình trạng sử dụng phòng và hỗ trợ cán bộ quản lý kiểm tra, quản lý lịch đặt phòng.

## 3. Requirements

### 3.1. Input Validation

#### `from`

| Rule        | Requirement                                |
| ----------- | ------------------------------------------ |
| Type        | `string`                                   |
| Required    | No                                         |
| Default     | Dynamic                                    |
| Format      | ISO 8601 datetime                          |
| Timezone    | Phải chứa timezone hoặc UTC offset         |
| Description | Thời điểm bắt đầu khoảng thời gian cần xem |

Ví dụ:

```text
2026-09-20T08:00:00+07:00
```

hoặc:

```text
2026-09-20T01:00:00.000Z
```

Nếu không truyền `from`:

- Nếu `to` cũng không được truyền, sử dụng `now - 30 days`.
- Nếu `to` được truyền, sử dụng `to - 30 days`.

`from` không có một giá trị default cố định vì giá trị được xác định dựa trên `to` nếu `to` được cung cấp.

#### `to`

| Rule        | Requirement                                 |
| ----------- | ------------------------------------------- |
| Type        | `string`                                    |
| Required    | No                                          |
| Default     | Dynamic                                     |
| Format      | ISO 8601 datetime                           |
| Timezone    | Phải chứa timezone hoặc UTC offset          |
| Description | Thời điểm kết thúc khoảng thời gian cần xem |

Ví dụ:

```text
2026-09-21T17:00:00+07:00
```

hoặc:

```text
2026-09-21T10:00:00.000Z
```

Nếu không truyền `to`:

- Nếu `from` cũng không được truyền, sử dụng `now`.
- Nếu `from` được truyền, sử dụng `now`.

`to` không có một giá trị default cố định vì giá trị phụ thuộc vào trường hợp input.

Khi cả `from` và `to` được cung cấp:

```text
from <= to
```

Nếu `from` lớn hơn `to`, API trả về `400 Bad Request`.

#### `facilityId`

| Rule        | Requirement             |
| ----------- | ----------------------- |
| Type        | `string`                |
| Required    | No                      |
| Default     | None                    |
| Format      | UUID                    |
| Description | ID của facility cần lọc |

Nếu được cung cấp, `facilityId` phải có format UUID hợp lệ.

Facility được tham chiếu phải tồn tại trong bảng `facilities`.

Nếu không truyền `facilityId`, hệ thống trả về lịch của tất cả facility phù hợp với các điều kiện tìm kiếm khác.

Facility có trạng thái `ACTIVE`, `MAINTENANCE` hoặc `INACTIVE` đều có thể xuất hiện trong kết quả nếu có booking phù hợp. API không tự động lọc theo trạng thái facility.

#### `status`

| Rule           | Requirement                                     |
| -------------- | ----------------------------------------------- |
| Type           | `string`                                        |
| Required       | No                                              |
| Default        | None                                            |
| Allowed Values | `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED` |
| Description    | Lọc lịch theo trạng thái booking                |

Chỉ các giá trị thuộc enum `Booking.status` trong Database Design được chấp nhận.

Nếu không truyền `status`, hệ thống không lọc booking theo trạng thái và trả về booking thuộc tất cả trạng thái hợp lệ.

### 3.2. Business Rules

| ID              | Rule                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| BR-SCHEDULE-001 | Chỉ người dùng có role `ADMIN` được xem lịch toàn bộ phòng.                                                                 |
| BR-SCHEDULE-002 | Lịch được lấy từ bảng `bookings` và join với `facilities`, `users`.                                                         |
| BR-SCHEDULE-003 | Nếu có `facilityId`, chỉ trả lịch của facility đó.                                                                          |
| BR-SCHEDULE-004 | Nếu có `status`, chỉ trả booking có trạng thái tương ứng.                                                                   |
| BR-SCHEDULE-005 | Nếu không có `status`, hệ thống trả booking thuộc tất cả trạng thái hợp lệ.                                                 |
| BR-SCHEDULE-006 | Booking được trả về nếu khoảng thời gian booking giao với khoảng thời gian được yêu cầu.                                    |
| BR-SCHEDULE-007 | Khi cả `from` và `to` được cung cấp, `from` không được lớn hơn `to`.                                                        |
| BR-SCHEDULE-008 | Nếu không truyền `from` và `to`, hệ thống sử dụng khoảng 30 ngày gần nhất tính từ thời điểm hiện tại.                       |
| BR-SCHEDULE-009 | Nếu chỉ truyền `from`, hệ thống sử dụng thời điểm hiện tại làm `to`.                                                        |
| BR-SCHEDULE-010 | Nếu chỉ truyền `to`, hệ thống sử dụng khoảng 30 ngày kết thúc tại `to`.                                                     |
| BR-SCHEDULE-011 | Nếu không truyền `facilityId`, hệ thống không lọc theo facility.                                                            |
| BR-SCHEDULE-012 | Nếu không truyền `status`, hệ thống không lọc theo trạng thái booking.                                                      |
| BR-SCHEDULE-013 | Khi cần tạo giá trị datetime mặc định, `now` được xác định theo timezone `Asia/Ho_Chi_Minh`.                                |
| BR-SCHEDULE-014 | Nếu datetime được truyền kèm timezone hoặc UTC offset, hệ thống sử dụng chính timezone/offset đó để xác định thời điểm.     |
| BR-SCHEDULE-015 | Kết quả cung cấp thông tin facility, người đặt, thời gian, mục đích và trạng thái booking.                                  |
| BR-SCHEDULE-016 | API chỉ đọc dữ liệu, không thay đổi booking hoặc facility.                                                                  |
| BR-SCHEDULE-017 | Các điều kiện `facilityId`, `status` và khoảng thời gian được áp dụng trực tiếp trong truy vấn database.                    |
| BR-SCHEDULE-018 | Facility có trạng thái `ACTIVE`, `MAINTENANCE` hoặc `INACTIVE` không bị loại khỏi kết quả chỉ dựa trên trạng thái facility. |

### 3.3. Default Input

Hệ thống xử lý input theo các trường hợp sau:

| `from`   | `to`     | `rangeStart`    | `rangeEnd` |
| -------- | -------- | --------------- | ---------- |
| Không có | Không có | `now - 30 days` | `now`      |
| Có       | Không có | `from`          | `now`      |
| Không có | Có       | `to - 30 days`  | `to`       |
| Có       | Có       | `from`          | `to`       |

Trong đó:

```text
now = thời điểm hiện tại theo timezone Asia/Ho_Chi_Minh
```

Khi `from` hoặc `to` được truyền vào, giá trị phải chứa timezone hoặc UTC offset. Hệ thống sử dụng giá trị đó để xác định thời điểm tương ứng.

Ví dụ:

```text
now = 2026-10-01T10:00:00+07:00
```

Nếu không truyền `from` và `to`:

```text
rangeStart = 2026-09-01T10:00:00+07:00
rangeEnd   = 2026-10-01T10:00:00+07:00
```

Nếu chỉ truyền:

```text
from = 2026-09-20T08:00:00+07:00
```

thì:

```text
rangeStart = 2026-09-20T08:00:00+07:00
rangeEnd   = 2026-10-01T10:00:00+07:00
```

Nếu chỉ truyền:

```text
to = 2026-10-01T10:00:00+07:00
```

thì:

```text
rangeStart = 2026-09-01T10:00:00+07:00
rangeEnd   = 2026-10-01T10:00:00+07:00
```

### 3.4. Quy tắc xác định booking giao với khoảng thời gian

Một booking được xem là giao với khoảng thời gian yêu cầu khi:

```text
booking.startAt < rangeEnd

AND

booking.endAt > rangeStart
```

Khoảng thời gian được xử lý theo dạng:

```text
[rangeStart, rangeEnd)
```

và booking cũng được xem theo dạng:

```text
[startAt, endAt)
```

Ví dụ:

```text
Khoảng yêu cầu:

rangeStart = 2026-09-20T08:00:00+07:00
rangeEnd   = 2026-09-20T10:00:00+07:00
```

Booking:

```text
startAt = 2026-09-20T09:00:00+07:00
endAt   = 2026-09-20T11:00:00+07:00
```

Được trả về vì hai khoảng thời gian giao nhau.

Booking:

```text
startAt = 2026-09-20T10:00:00+07:00
endAt   = 2026-09-20T12:00:00+07:00
```

Không được trả về vì hai khoảng thời gian chỉ tiếp xúc tại `10:00`.

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/schedule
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

Ví dụ đầy đủ:

```http
GET /api/v1/schedule?from=2026-09-20T08%3A00%3A00%2B07%3A00&to=2026-09-21T17%3A00%3A00%2B07%3A00&facilityId=550e8400-e29b-41d4-a716-446655440000&status=CONFIRMED
```

Các giá trị datetime trước khi URL encode:

```text
from=2026-09-20T08:00:00+07:00

to=2026-09-21T17:00:00+07:00
```

| Parameter    | Type   | Required | Default   | Description                                     |
| ------------ | ------ | -------- | --------- | ----------------------------------------------- |
| `from`       | string | No       | Dynamic\* | Thời điểm bắt đầu, định dạng ISO 8601 datetime  |
| `to`         | string | No       | Dynamic\* | Thời điểm kết thúc, định dạng ISO 8601 datetime |
| `facilityId` | string | No       | None      | UUID của facility cần lọc                       |
| `status`     | string | No       | None      | Trạng thái booking cần lọc                      |

> `from` và `to` có default phụ thuộc vào việc input còn lại có được truyền hay không. Chi tiết xem mục `3.3. Default Input`.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Schedule retrieved successfully",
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

Nếu không có lịch phù hợp:

```json
{
  "success": true,
  "message": "Schedule retrieved successfully",
  "data": []
}
```

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `from` sai định dạng ISO 8601 datetime.
- `to` sai định dạng ISO 8601 datetime.
- `from` hoặc `to` không chứa timezone hoặc UTC offset.
- `from` hoặc `to` không phải datetime hợp lệ.
- `from > to`.
- `facilityId` không phải UUID.
- `status` không thuộc enum Booking Status.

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

### 5.5. Facility Not Found

**HTTP Status:** `404 Not Found`

**When:** Có `facilityId` nhưng facility tương ứng không tồn tại.

```json
{
  "success": false,
  "message": "Facility not found"
}
```

### 5.6. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:** Database hoặc quá trình truy vấn lịch xảy ra lỗi.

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

    A([Start]) --> B[Admin GET /api/v1/schedule]

    B --> C[Authenticate]

    C -->|Invalid| D[401 Unauthorized]

    C -->|Valid| E{Account ACTIVE?}

    E -->|No| F[403 Account Inactive]

    E -->|Yes| G{Role ADMIN?}

    G -->|No| H[403 Forbidden]

    G -->|Yes| I[Validate Query]

    I -->|Invalid| J[400 Bad Request]

    I -->|Valid| K[Resolve from/to Defaults]

    K --> L{from <= to?}

    L -->|No| J

    L -->|Yes| M{facilityId provided?}

    M -->|Yes| N[Check Facility]

    N -->|Not Found| O[404 Facility Not Found]

    N -->|Found| P[Build Booking Query]

    M -->|No| P

    P --> Q[Apply Date Range Filter]

    Q --> R{status provided?}

    R -->|Yes| S[Apply Status Filter]

    R -->|No| T[Query Bookings]

    S --> T

    T --> U[Load Facility + User Relations]

    U --> V[Map Schedule Response]

    V --> W[200 Schedule List]

    W --> X([End])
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

    Admin->>Route: GET /api/v1/schedule?filters

    Route->>Auth: Verify access token

    Auth-->>Route: Token valid

    Route->>Auth: Check account status

    Auth-->>Route: Account ACTIVE

    Route->>Auth: Check ADMIN role

    Auth-->>Route: Authorized

    Route->>Validator: Validate query

    Validator-->>Route: Valid query

    Route->>Controller: Forward request

    Controller->>Service: getSchedule(query)

    Service->>Service: Resolve from/to defaults

    Service->>Service: Validate from <= to

    opt facilityId provided

        Service->>DB: Find facility by ID

        DB-->>Service: Facility / null

    end

    alt Facility not found

        Service-->>Controller: Facility not found

        Controller-->>Admin: 404 Facility Not Found

    else Facility exists or no facilityId

        Service->>Service: Build booking filters

        Service->>DB: Query bookings with date, facility and status filters

        DB-->>Service: Booking records with facility + user

        Service->>Service: Map Schedule Response

        Service-->>Controller: Schedule data

        Controller-->>Admin: 200 OK

    end
```
