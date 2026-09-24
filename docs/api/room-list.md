# Room List API

_> Cho phép người dùng xem danh sách các phòng học/phòng làm việc trong hệ thống và tìm kiếm phòng theo các điều kiện phù hợp._

## 1. Overview (Tổng quan)

| Field      | Value           |
| ---------- | --------------- |
| Feature ID | UC-02           |
| Feature    | Room Management |
| API        | Room List       |
| Priority   | High            |
| Actor      | Lecturer, Admin |
| Method     | GET             |
| Endpoint   | `/api/v1/rooms` |
| Status     | TODO            |

## 2. Purpose (Mục đích)

Cho phép người dùng đã đăng nhập xem danh sách các phòng được quản lý trong hệ thống.

API hỗ trợ lấy danh sách phòng và có thể sử dụng các query parameter để lọc hoặc phân trang danh sách phòng.

Kết quả trả về bao gồm thông tin cơ bản của các phòng phù hợp với điều kiện tìm kiếm.

## 3. Requirements

### 3.1. Input Validation

API không sử dụng Request Body.

Các điều kiện lọc nếu được cung cấp phải có đúng kiểu dữ liệu và giá trị hợp lệ.

#### `page`

| Rule        | Requirement      |
| ----------- | ---------------- |
| Type        | `integer`        |
| Required    | No               |
| Default     | `1`              |
| Minimum     | `1`              |
| Description | Số trang cần lấy |

#### `limit`

| Rule        | Requirement                           |
| ----------- | ------------------------------------- |
| Type        | `integer`                             |
| Required    | No                                    |
| Default     | `10`                                  |
| Minimum     | `1`                                   |
| Description | Số lượng phòng tối đa trong một trang |

#### `keyword`

| Rule        | Requirement            |
| ----------- | ---------------------- |
| Type        | `string`               |
| Required    | No                     |
| Max length  | 100                    |
| Description | Từ khóa tìm kiếm phòng |

#### `status`

| Rule           | Requirement                      |
| -------------- | -------------------------------- |
| Type           | `string`                         |
| Required       | No                               |
| Allowed values | Các giá trị của `FacilityStatus` |
| Description    | Trạng thái phòng cần lọc         |

### 3.2. Business Rules

| ID          | Rule                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------- |
| BR-ROOM-001 | Người dùng phải đăng nhập để xem danh sách phòng                                         |
| BR-ROOM-002 | Nếu không truyền điều kiện lọc, hệ thống trả về danh sách phòng theo phân trang mặc định |
| BR-ROOM-003 | `page` phải lớn hơn hoặc bằng `1`                                                        |
| BR-ROOM-004 | `limit` phải là số nguyên dương                                                          |
| BR-ROOM-005 | `keyword` được sử dụng để tìm kiếm phòng phù hợp                                         |
| BR-ROOM-006 | `status` được sử dụng để lọc phòng theo trạng thái                                       |
| BR-ROOM-007 | Nếu không tìm thấy phòng phù hợp, API trả về danh sách rỗng thay vì lỗi                  |
| BR-ROOM-008 | Danh sách phòng phải được lấy từ database                                                |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/rooms
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                     |
| ------------- | -------- | ----------------------- | ------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | JWT dùng để xác thực người dùng |
| Content-Type  | No       | `application/json`      | API không yêu cầu Request Body  |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

Ví dụ:

```http
GET /api/v1/rooms?page=1&limit=10&keyword=A101&status=ACTIVE
```

| Field     | Type    | Required | Description                    |
| --------- | ------- | -------- | ------------------------------ |
| `page`    | integer | No       | Số trang cần lấy               |
| `limit`   | integer | No       | Số lượng phòng trong một trang |
| `keyword` | string  | No       | Từ khóa tìm kiếm phòng         |
| `status`  | string  | No       | Trạng thái phòng cần lọc       |

Nếu không truyền query parameter:

```http
GET /api/v1/rooms
```

hệ thống sử dụng giá trị mặc định cho phân trang.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Rooms retrieved successfully",
  "data": {
    "rooms": [
      {
        "id": "uuid",
        "name": "A101",
        "status": "ACTIVE"
      },
      {
        "id": "uuid",
        "name": "A102",
        "status": "ACTIVE"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 2,
      "totalPages": 1
    }
  }
}
```

| Field                   | Type    | Description                            |
| ----------------------- | ------- | -------------------------------------- |
| `success`               | boolean | Cho biết request được xử lý thành công |
| `message`               | string  | Thông báo kết quả xử lý                |
| `data.rooms`            | array   | Danh sách phòng                        |
| `data.rooms[].id`       | string  | ID của phòng                           |
| `data.rooms[].name`     | string  | Tên hoặc mã phòng                      |
| `data.rooms[].status`   | string  | Trạng thái của phòng                   |
| `pagination.page`       | integer | Trang hiện tại                         |
| `pagination.limit`      | integer | Số lượng bản ghi tối đa trên một trang |
| `pagination.total`      | integer | Tổng số phòng phù hợp                  |
| `pagination.totalPages` | integer | Tổng số trang                          |

_> Nếu không có phòng nào phù hợp với điều kiện tìm kiếm, `data.rooms` được trả về dưới dạng mảng rỗng._

Ví dụ:

```json
{
  "success": true,
  "message": "Rooms retrieved successfully",
  "data": {
    "rooms": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 0,
      "totalPages": 0
    }
  }
}
```

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `page` không phải số nguyên.
- `page` nhỏ hơn `1`.
- `limit` không phải số nguyên.
- `limit` nhỏ hơn `1`.
- Query parameter có kiểu dữ liệu không hợp lệ.
- `keyword` vượt quá độ dài cho phép.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Authentication Required

**HTTP Status:** `401 Unauthorized`

**When:**

- Không có `Authorization` header.
- `Authorization` không sử dụng `Bearer`.
- Bearer Token bị thiếu hoặc rỗng.
- Access Token không hợp lệ hoặc đã hết hạn.
- User được xác thực không còn tồn tại.

**Response:**

```json
{
  "success": false,
  "message": "Authentication token is required"
}
```

Đối với Access Token không hợp lệ hoặc đã hết hạn:

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.3. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database xảy ra lỗi.
- Không thể truy vấn danh sách phòng.
- Hệ thống xảy ra exception không được xử lý.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## 6. Database

### 6.1. Query Rooms

Khi request hợp lệ, hệ thống truy vấn danh sách phòng từ database.

```text
rooms

------------------------------------------------
id          = UUID
name        = A101
status      = ACTIVE
...
```

Hệ thống có thể áp dụng các điều kiện:

```text
keyword
status
page
limit
```

để lấy danh sách phòng phù hợp.

### 6.2. Pagination

Ví dụ request:

```http
GET /api/v1/rooms?page=2&limit=10
```

Hệ thống lấy các phòng thuộc trang thứ `2`, với tối đa `10` phòng trên một trang.

```text
offset = (page - 1) * limit

offset = (2 - 1) * 10
       = 10
```

Database thực hiện truy vấn tương ứng với `offset` và `limit`.

## 7. Diagrams

### 7.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Client gửi GET /api/v1/rooms]

    B --> C[Kiểm tra Access Token]

    C -->|Không hợp lệ| D[Return 401 Unauthorized]
    C -->|Hợp lệ| E[Validate Query Parameters]

    E -->|Invalid| F[Return 400 Bad Request]
    E -->|Valid| G[Apply default pagination]

    G --> H[Tìm kiếm / lọc phòng]

    H --> I[(Database)]

    I -->|Query thành công| J{Có phòng phù hợp?}

    J -->|Có| K[Tạo danh sách rooms]
    J -->|Không| L[Tạo danh sách rỗng]

    K --> M[Tạo thông tin pagination]
    L --> M

    M --> N[Return 200 OK]
    N --> O([End])

    D --> O
    F --> O
```

### 7.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor User
    participant Client
    participant Route as Room Route
    participant Middleware as ProtectedRoute Middleware
    participant Validators as Auth Middelware
    participant Controller as Room Controller
    participant Service as Room Service
    participant DB as Prisma / PostgreSQL

    User->>Client: Mở danh sách phòng

    Client->>Route: GET /api/v1/rooms?page=1&limit=10

    Route->>Middleware: verifyAccessToken

    alt Access Token không hợp lệ
        Middleware-->>Client: 401 Unauthorized
        Client-->>User: Yêu cầu đăng nhập
    else Access Token hợp lệ

        Middleware->>Validators: Validate query parameters

        alt Validation thất bại
            Validators-->>Middleware: Validation Error
            Middleware-->>Client: 400 Bad Request
            Client-->>User: Hiển thị lỗi validation

        else Validation thành công

            Validators-->>Middleware: Validated query
            Middleware->>Controller: next()

            Controller->>Service: getRooms(query)

            Service->>Service: Apply filters and pagination

            Service->>DB: Find rooms
            DB-->>Service: Rooms / Empty list

            Service->>DB: Count matching rooms
            DB-->>Service: Total count

            Service-->>Controller: Rooms + Pagination

            Controller-->>Client: 200 OK
            Client-->>User: Hiển thị danh sách phòng

        end
    end
```
