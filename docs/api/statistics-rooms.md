# Room Usage Statistics API

> Thống kê tần suất sử dụng của các phòng trong một khoảng thời gian, dựa trên các booking đã được xác nhận.

## 1. Overview (Tổng quan)

| Field      | Value                      |
| ---------- | -------------------------- |
| Feature ID | Statistics                 |
| Feature    | Statistics                 |
| API        | Room Usage Statistics      |
| Priority   | Medium                     |
| Actor      | Admin                      |
| Method     | GET                        |
| Endpoint   | `/api/v1/statistics/rooms` |
| Status     | TODO                       |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý thống kê tần suất sử dụng của các phòng trong một khoảng thời gian được yêu cầu.

API sử dụng dữ liệu từ:

- `facilities`: thông tin phòng / facility.
- `bookings`: lịch sử sử dụng phòng.

Kết quả cho biết số lượt sử dụng của từng phòng trong khoảng thời gian thống kê, được sử dụng để:

- Xây dựng biểu đồ so sánh mức độ sử dụng giữa các phòng.
- Xác định các phòng có tần suất sử dụng cao hoặc thấp.
- Theo dõi tình hình khai thác các phòng trong từng khoảng thời gian.

Trong API này, một lượt sử dụng được xác định dựa trên booking có trạng thái `CONFIRMED`.

## 3. Requirements

### 3.1. Input Validation

API sử dụng hai query parameters:

- `startAt`
- `endAt`

#### `startAt`

| Rule       | Requirement          |
| ---------- | -------------------- |
| Type       | `string`             |
| Required   | Yes                  |
| Format     | ISO 8601 datetime    |
| Constraint | Phải nhỏ hơn `endAt` |

#### `endAt`

| Rule       | Requirement            |
| ---------- | ---------------------- |
| Type       | `string`               |
| Required   | Yes                    |
| Format     | ISO 8601 datetime      |
| Constraint | Phải lớn hơn `startAt` |

#### Query Parameters

| Parameter | Required | Description                                  |
| --------- | -------- | -------------------------------------------- |
| `startAt` | Yes      | Thời điểm bắt đầu khoảng thời gian thống kê  |
| `endAt`   | Yes      | Thời điểm kết thúc khoảng thời gian thống kê |

Khoảng thời gian thống kê phải thỏa mãn:

```text
startAt < endAt
```

Không cho phép:

```text
startAt = endAt
```

hoặc:

```text
startAt > endAt
```

### 3.2. Business Rules

| ID               | Rule                                                                                                                                          |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-STAT-ROOM-001 | Chỉ user có role `ADMIN` được sử dụng API.                                                                                                    |
| BR-STAT-ROOM-002 | Khoảng thời gian thống kê được xác định bởi `startAt` và `endAt`.                                                                             |
| BR-STAT-ROOM-003 | `startAt` phải nhỏ hơn `endAt`.                                                                                                               |
| BR-STAT-ROOM-004 | Chỉ booking có `status = CONFIRMED` được tính là lượt sử dụng.                                                                                |
| BR-STAT-ROOM-005 | Booking được tính nếu khoảng thời gian sử dụng của booking giao với khoảng thời gian thống kê.                                                |
| BR-STAT-ROOM-006 | Booking có trạng thái `PENDING` không được tính là lượt sử dụng.                                                                              |
| BR-STAT-ROOM-007 | Booking có trạng thái `REJECTED` không được tính là lượt sử dụng.                                                                             |
| BR-STAT-ROOM-008 | Booking có trạng thái `CANCELLED` không được tính là lượt sử dụng.                                                                            |
| BR-STAT-ROOM-009 | Mỗi booking `CONFIRMED` phù hợp với khoảng thời gian thống kê được tính là một lượt sử dụng của facility tương ứng.                           |
| BR-STAT-ROOM-010 | Mỗi facility được trả về tối đa một bản ghi thống kê trong response.                                                                          |
| BR-STAT-ROOM-011 | Facility không có booking `CONFIRMED` phù hợp trong khoảng thời gian thống kê có `bookingCount = 0`.                                          |
| BR-STAT-ROOM-012 | Thống kê sử dụng dựa trên thời gian sử dụng `start_at` và `end_at` của booking, không dựa trên `created_at`.                                  |
| BR-STAT-ROOM-013 | Facility đã `INACTIVE` hoặc `MAINTENANCE` vẫn có thể xuất hiện trong thống kê nếu có dữ liệu sử dụng phù hợp trong khoảng thời gian thống kê. |
| BR-STAT-ROOM-014 | Mặc định API trả về tất cả facility trong database, bao gồm cả facility không có lượt sử dụng trong khoảng thời gian thống kê.                |
| BR-STAT-ROOM-015 | API không lọc facility theo `status` khi thực hiện thống kê lịch sử.                                                                          |

#### Quy tắc xác định booking nằm trong khoảng thống kê

Một booking được tính nếu thời gian sử dụng của booking giao với khoảng thời gian yêu cầu.

Điều kiện:

```text
booking.startAt < query.endAt
AND
booking.endAt > query.startAt
```

Ví dụ:

```text
Khoảng thống kê:
10:00 → 18:00

Booking:
12:00 → 14:00

→ Được tính
```

```text
Khoảng thống kê:
10:00 → 18:00

Booking:
17:00 → 20:00

→ Được tính
```

```text
Khoảng thống kê:
10:00 → 18:00

Booking:
18:00 → 20:00

→ Không được tính
```

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/statistics/rooms
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                        |
| ------------- | -------- | ---------------------- | ---------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token của user đã đăng nhập |
| Content-Type  | No       | None                   | API không có request body          |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

```http
GET /api/v1/statistics/rooms?startAt=2026-09-01T00:00:00.000Z&endAt=2026-09-30T23:59:59.999Z
```

| Parameter | Type   | Required | Description                                                      |
| --------- | ------ | -------- | ---------------------------------------------------------------- |
| `startAt` | string | Yes      | Thời điểm bắt đầu khoảng thời gian thống kê, định dạng ISO 8601  |
| `endAt`   | string | Yes      | Thời điểm kết thúc khoảng thời gian thống kê, định dạng ISO 8601 |

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Room usage statistics retrieved successfully",
  "data": [
    {
      "facilityId": "550e8400-e29b-41d4-a716-446655440000",
      "code": "A101",
      "name": "Phòng A101",
      "bookingCount": 12
    },
    {
      "facilityId": "550e8400-e29b-41d4-a716-446655440001",
      "code": "A102",
      "name": "Phòng A102",
      "bookingCount": 7
    },
    {
      "facilityId": "550e8400-e29b-41d4-a716-446655440002",
      "code": "A103",
      "name": "Phòng A103",
      "bookingCount": 0
    }
  ]
}
```

| Field          | Type    | Description                                                                      |
| -------------- | ------- | -------------------------------------------------------------------------------- |
| `data`         | array   | Danh sách thống kê sử dụng của từng facility                                     |
| `facilityId`   | string  | ID của facility                                                                  |
| `code`         | string  | Mã facility                                                                      |
| `name`         | string  | Tên facility                                                                     |
| `bookingCount` | integer | Số booking `CONFIRMED` được tính là lượt sử dụng trong khoảng thời gian thống kê |

`bookingCount` được tính bằng số booking `CONFIRMED` của facility thỏa mãn điều kiện giao với khoảng thời gian thống kê.

API không trả về:

- `passwordHash`
- `refreshTokenHash`
- Thông tin session
- Thông tin bảo mật của user

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `startAt` bị bỏ trống.
- `endAt` bị bỏ trống.
- `startAt` không phải datetime hợp lệ.
- `endAt` không phải datetime hợp lệ.
- `startAt` lớn hơn `endAt`.
- `startAt` bằng `endAt`.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Authentication Token Required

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

- Access token hợp lệ nhưng user tương ứng không còn tồn tại trong database.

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

- Request chưa được xác thực.
- `req.user` không tồn tại.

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

### 5.8. Database Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Có lỗi không mong muốn xảy ra khi truy vấn dữ liệu thống kê từ database.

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
    A([Start]) --> B[Client gửi request với startAt và endAt]

    B --> C[Validate query parameters]

    C -->|Invalid| D[Return 400 Bad Request]
    C -->|Valid| E[Kiểm tra Authentication]

    E -->|Không xác thực| F[Return 401 Unauthorized]
    E -->|Đã xác thực| G[Kiểm tra user]

    G -->|User không tồn tại| H[Return 401 User not found]
    G -->|User tồn tại| I{User status = ACTIVE?}

    I -->|Không| J[Return 403 Account inactive]
    I -->|Có| K{Role = ADMIN?}

    K -->|Không| L[Return 403 Forbidden]
    K -->|Có| M[Lấy danh sách facilities]

    M --> N[Lấy bookings của từng facility]

    N --> O[Lọc booking có status = CONFIRMED]

    O --> P[Lọc booking giao với khoảng thời gian thống kê]

    P --> Q[Đếm số lượt sử dụng của từng facility]

    Q --> R[Facility không có booking có bookingCount = 0]

    R --> S[Return 200 OK]

    S --> T([End])

    D --> T
    F --> T
    H --> T
    J --> T
    L --> T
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
    participant Repository as Statistics Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Nhập khoảng thời gian thống kê

    Client->>Route: GET /api/v1/statistics/rooms?startAt=...&endAt=...

    Route->>Auth: Kiểm tra Access Token

    alt Không có token
        Auth-->>Client: 401 Authentication token required

    else Token không hợp lệ / hết hạn
        Auth-->>Client: 401 Invalid or expired access token

    else Authentication thành công
        Auth->>DB: Tìm user theo authenticated user ID
        DB-->>Auth: User / null

        alt User không tồn tại
            Auth-->>Client: 401 Authenticated user no longer exists

        else User tồn tại
            Auth->>Auth: Kiểm tra user status

            alt User INACTIVE
                Auth-->>Client: 403 User account is inactive

            else User ACTIVE
                Auth->>Role: Kiểm tra role

                alt Role không phải ADMIN
                    Role-->>Client: 403 Forbidden

                else Role ADMIN
                    Role->>Validator: Validate startAt và endAt

                    alt Validation thất bại
                        Validator-->>Client: 400 Validation failed

                    else Validation thành công
                        Validator->>Controller: Validated query

                        Controller->>Service: getRoomUsageStatistics(startAt, endAt)

                        Service->>Repository: getRoomUsageStatistics(startAt, endAt)

                        Repository->>DB: Lấy facilities
                        DB-->>Repository: Facilities

                        Repository->>DB: Lấy CONFIRMED bookings trong khoảng thời gian
                        DB-->>Repository: Bookings

                        Repository->>Repository: Gom booking theo facility

                        Repository-->>Service: Room usage statistics
                        Service-->>Controller: Room usage statistics

                        Controller-->>Client: 200 OK + statistics
                        Client-->>Admin: Hiển thị thống kê sử dụng phòng
                    end
                end
            end
        end
    end
```
