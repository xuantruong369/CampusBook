# Get Notifications API

> Cho phép người dùng lấy danh sách các thông báo thuộc tài khoản của chính mình.

## 1. Overview (Tổng quan)

| Field      | Value                   |
| ---------- | ----------------------- |
| Feature ID | TBD                     |
| Feature    | Notifications           |
| API        | Get Notifications       |
| Priority   | Medium                  |
| Actor      | Lecturer, Admin         |
| Method     | GET                     |
| Endpoint   | `/api/v1/notifications` |
| Status     | TODO                    |

## 2. Purpose (Mục đích)

Cho phép người dùng đã đăng nhập lấy danh sách các thông báo được gửi đến chính tài khoản của mình.

API hỗ trợ:

- Lấy danh sách thông báo theo tài khoản đang đăng nhập.
- Phân trang danh sách thông báo.
- Lọc theo trạng thái đã đọc / chưa đọc.
- Lọc theo loại thông báo.
- Mặc định chỉ trả về các thông báo chưa đọc.
- Trả kết quả theo thứ tự mới nhất trước.

API chỉ truy vấn dữ liệu trong bảng `notifications`. Không sử dụng `userId` do client cung cấp để xác định người nhận; `userId` phải được lấy từ user đã được xác thực.

## 3. Requirements

### 3.1. Input Validation

#### `page`

| Rule        | Requirement      |
| ----------- | ---------------- |
| Type        | `integer`        |
| Required    | No               |
| Default     | `1`              |
| Minimum     | `1`              |
| Description | Số trang cần lấy |

#### `limit`

| Rule        | Requirement                               |
| ----------- | ----------------------------------------- |
| Type        | `integer`                                 |
| Required    | No                                        |
| Default     | `20`                                      |
| Minimum     | `1`                                       |
| Maximum     | `100`                                     |
| Description | Số lượng thông báo tối đa trong một trang |

#### `isRead`

| Rule           | Requirement                |
| -------------- | -------------------------- |
| Type           | `boolean`                  |
| Required       | No                         |
| Allowed Values | `true`, `false`            |
| Default        | `false`                    |
| Description    | Lọc theo trạng thái đã đọc |

Khi client không truyền `isRead`, hệ thống sử dụng giá trị mặc định:

```text
isRead = false
```

Do đó, request:

```http
GET /api/v1/notifications
```

sẽ mặc định chỉ lấy các notification có:

```text
is_read = false
```

#### `type`

| Rule           | Requirement                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Type           | `enum/string`                                                                                                            |
| Required       | No                                                                                                                       |
| Allowed Values | `BOOKING_APPROVED`, `BOOKING_REJECTED`, `BOOKING_CANCELLED`, `ACCOUNT_APPROVED`, `ACCOUNT_REJECTED`, `ACCOUNT_REQUESTED` |
| Description    | Lọc theo loại thông báo                                                                                                  |

Các giá trị trên được xác định từ enum `notifications.type` trong Database Design.

#### `Authorization Header`

| Rule        | Requirement                              |
| ----------- | ---------------------------------------- |
| Type        | `string`                                 |
| Required    | Yes                                      |
| Format      | `Bearer <accessToken>`                   |
| Description | Access Token dùng để xác thực người dùng |

### 3.2. Business Rules

| ID                  | Rule                                                                                                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-NOTIFICATION-001 | Chỉ người dùng đã xác thực mới được lấy danh sách thông báo.                                                                                                                                                           |
| BR-NOTIFICATION-002 | Người dùng chỉ được xem các thông báo có `user_id` bằng ID của chính người dùng đang đăng nhập.                                                                                                                        |
| BR-NOTIFICATION-003 | API không nhận `userId` từ query parameter để tránh người dùng truy cập thông báo của tài khoản khác.                                                                                                                  |
| BR-NOTIFICATION-004 | Danh sách thông báo được sắp xếp theo `created_at DESC`, tức thông báo mới nhất được trả về trước.                                                                                                                     |
| BR-NOTIFICATION-005 | Khi không có thông báo phù hợp với điều kiện lọc, API trả về `200 OK` với danh sách rỗng.                                                                                                                              |
| BR-NOTIFICATION-006 | `isRead` có giá trị mặc định là `false`. Khi client không truyền `isRead`, API chỉ trả về các notification có `is_read = false`. Khi client truyền `isRead=true`, API chỉ trả về các notification có `is_read = true`. |
| BR-NOTIFICATION-007 | Nếu có `type`, giá trị phải thuộc enum `NotificationType` đã được định nghĩa trong Database Design.                                                                                                                    |
| BR-NOTIFICATION-008 | `reference_id` chỉ được trả về dưới dạng ID tham chiếu; API này không tự suy luận hoặc thay đổi entity được tham chiếu vì Database Design không khai báo foreign key từ `notifications.reference_id`.                  |
| BR-NOTIFICATION-009 | API chỉ đọc dữ liệu; việc gọi API không làm thay đổi `is_read`.                                                                                                                                                        |

**Cơ sở Database:**

- `notifications.user_id` là FK đến `users.id`.
- `notifications.is_read` có kiểu `BOOLEAN`, mặc định `FALSE`.
- `notifications.type` là enum với 6 giá trị.
- Database có index `(user_id, is_read, created_at DESC)`, phù hợp với truy vấn notification của một user và lọc theo trạng thái đọc.
- `notifications.created_at` lưu thời điểm tạo thông báo.

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/notifications
```

Request mặc định:

```http
GET /api/v1/notifications?page=1&limit=20
```

Trong trường hợp này:

```text
isRead = false
```

nên API chỉ trả về các notification chưa đọc.

Lấy thông báo đã đọc:

```http
GET /api/v1/notifications?page=1&limit=20&isRead=true
```

Lấy thông báo chưa đọc:

```http
GET /api/v1/notifications?page=1&limit=20&isRead=false
```

Lọc theo loại:

```http
GET /api/v1/notifications?type=BOOKING_APPROVED
```

Request trên tương đương với:

```http
GET /api/v1/notifications?isRead=false&type=BOOKING_APPROVED
```

vì `isRead` mặc định là `false`.

Kết hợp filter:

```http
GET /api/v1/notifications?page=1&limit=20&isRead=false&type=BOOKING_APPROVED
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                       |
| ------------- | -------- | ---------------------- | --------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Xác thực người dùng               |
| Content-Type  | No       | None                   | GET request không có request body |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

| Parameter | Type        | Required | Default | Validation                           | Description                      |
| --------- | ----------- | -------- | ------- | ------------------------------------ | -------------------------------- |
| `page`    | integer     | No       | `1`     | `>= 1`                               | Số trang                         |
| `limit`   | integer     | No       | `20`    | `1 - 100`                            | Số notification tối đa mỗi trang |
| `isRead`  | boolean     | No       | `false` | `true` / `false`                     | Lọc theo trạng thái đã đọc       |
| `type`    | enum/string | No       | None    | Giá trị thuộc enum notification type | Lọc theo loại thông báo          |

**Lưu ý:**

- `userId` không phải query parameter.
- `sort` không phải query parameter; API cố định thứ tự `createdAt DESC`.
- `isRead` mặc định là `false`.
- Khi không truyền `isRead`, API chỉ trả về notification chưa đọc.
- Muốn lấy notification đã đọc, client phải truyền `isRead=true`.
- `page` và `limit` là tham số phân trang được đề xuất.

### 4.6. Success Response

**HTTP Status:** `200 OK`

Ví dụ response mặc định khi client không truyền `isRead`:

```json
{
  "success": true,
  "message": "Notifications retrieved successfully",
  "data": {
    "items": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "type": "BOOKING_APPROVED",
        "title": "Đặt phòng đã được duyệt",
        "message": "Yêu cầu đặt phòng A101 của bạn đã được duyệt.",
        "referenceId": "660e8400-e29b-41d4-a716-446655440000",
        "isRead": false,
        "createdAt": "2026-09-08T08:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalItems": 1,
      "totalPages": 1
    }
  }
}
```

### Response Fields

| Field                        | Type             | Description                              |
| ---------------------------- | ---------------- | ---------------------------------------- |
| `success`                    | boolean          | Kết quả xử lý API                        |
| `message`                    | string           | Thông báo kết quả                        |
| `data.items`                 | array            | Danh sách notification của user hiện tại |
| `data.items[].id`            | UUID string      | ID notification                          |
| `data.items[].type`          | string/enum      | Loại notification                        |
| `data.items[].title`         | string           | Tiêu đề notification                     |
| `data.items[].message`       | string           | Nội dung notification                    |
| `data.items[].referenceId`   | UUID string/null | ID dữ liệu liên quan, có thể null        |
| `data.items[].isRead`        | boolean          | Trạng thái đã đọc                        |
| `data.items[].createdAt`     | string           | Thời điểm tạo notification               |
| `data.pagination.page`       | integer          | Trang hiện tại                           |
| `data.pagination.limit`      | integer          | Số phần tử tối đa mỗi trang              |
| `data.pagination.totalItems` | integer          | Tổng số notification phù hợp với filter  |
| `data.pagination.totalPages` | integer          | Tổng số trang                            |

**Mapping Database → API:**

| Database Field | API Field     |
| -------------- | ------------- |
| `id`           | `id`          |
| `user_id`      | Không trả về  |
| `type`         | `type`        |
| `title`        | `title`       |
| `message`      | `message`     |
| `reference_id` | `referenceId` |
| `is_read`      | `isRead`      |
| `created_at`   | `createdAt`   |

`user_id` không cần trả về vì đây là thông tin dùng để xác định ownership và không cần thiết cho client khi lấy notification của chính mình.

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `page` không phải số nguyên.
- `page < 1`.
- `limit` không phải số nguyên.
- `limit < 1`.
- `limit > 100`.
- `isRead` không phải boolean.
- `type` không thuộc enum:
  - `BOOKING_APPROVED`
  - `BOOKING_REJECTED`
  - `BOOKING_CANCELLED`
  - `ACCOUNT_APPROVED`
  - `ACCOUNT_REJECTED`
  - `ACCOUNT_REQUESTED`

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

- Request đi qua route nhưng `req.user` không tồn tại.

**Response:**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### 5.6. Inactive Account

**HTTP Status:** `403 Forbidden`

**When:**

- User đã xác thực nhưng `users.status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.7. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database query thất bại.
- Lỗi không mong muốn xảy ra trong quá trình xử lý request.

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
    A([Bắt đầu]) --> B[Nhận GET /api/v1/notifications]
    B --> C[Xác thực Access Token]

    C -->|Thiếu token| D[Trả về 401<br/>Authentication token is required]
    C -->|Token không hợp lệ hoặc hết hạn| E[Trả về 401<br/>Invalid or expired access token]
    C -->|Không có req.user| F[Trả về 401<br/>Unauthorized]
    C -->|Token hợp lệ| G{Người dùng tồn tại?}

    G -->|Không| H[Trả về 401<br/>Authenticated user no longer exists]
    G -->|Có| I{Tài khoản ACTIVE?}

    I -->|Không| J[Trả về 403<br/>User account is inactive]
    I -->|Có| K[Kiểm tra và chuẩn hóa query bằng Zod]

    K -->|Không hợp lệ| L[Trả về 400<br/>Validation failed]
    K -->|Hợp lệ| M[Xây dựng truy vấn notification]

    M --> N[Lọc theo user_id = ID người dùng đã xác thực]
    N --> O[Lọc theo is_read = isRead]

    O --> P{Có cung cấp type?}
    P -->|Có| Q[Lọc theo type]
    P -->|Không| R[Bỏ qua bộ lọc type]

    Q --> S[Sắp xếp created_at DESC]
    R --> S

    S --> T[Áp dụng phân trang]
    T --> U[Truy vấn danh sách và đếm tổng số bản ghi]

    U -->|Lỗi cơ sở dữ liệu| V[Trả về 500<br/>Internal server error]
    U -->|Thành công| W[Trả về 200<br/>Notifications retrieved successfully]

    D --> X([Kết thúc])
    E --> X
    F --> X
    H --> X
    J --> X
    L --> X
    V --> X
    W --> X
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor User as User
    participant Client as Client
    participant Route as Notification Route
    participant Middleware as Auth Middleware
    participant Validator as Notification Validator
    participant Controller as Notification Controller
    participant Service as Notification Service
    participant DB as Prisma / PostgreSQL

    User->>Client: Mở danh sách thông báo
    Client->>Route: GET /api/v1/notifications?page=1&limit=20

    Route->>Middleware: Xác thực Access Token
    Middleware->>Middleware: Kiểm tra JWT

    alt Thiếu Access Token
        Middleware-->>Client: 401 Authentication token is required
        Client-->>User: Hiển thị lỗi
    else Token không hợp lệ hoặc hết hạn
        Middleware-->>Client: 401 Invalid or expired access token
        Client-->>User: Hiển thị lỗi
    else Token hợp lệ
        Middleware->>DB: Tìm người dùng theo userId
        DB-->>Middleware: Người dùng / null

        alt Người dùng không tồn tại
            Middleware-->>Client: 401 Authenticated user no longer exists
            Client-->>User: Hiển thị lỗi
        else Người dùng tồn tại
            Middleware->>Middleware: Kiểm tra trạng thái tài khoản

            alt Tài khoản INACTIVE
                Middleware-->>Client: 403 User account is inactive
                Client-->>User: Hiển thị lỗi
            else Tài khoản ACTIVE
                Middleware->>Route: Chuyển sang bước tiếp theo

                Route->>Validator: Kiểm tra và chuẩn hóa query bằng Zod

                alt Query không hợp lệ
                    Validator-->>Client: 400 Validation failed
                    Client-->>User: Hiển thị lỗi validation
                else Query hợp lệ
                    Validator->>Controller: Truyền query đã chuẩn hóa

                    Controller->>Service: getNotifications(userId, query)

                    Service->>DB: Truy vấn notifications theo user_id
                    Service->>DB: Lọc is_read = isRead

                    alt Có type
                        Service->>DB: Lọc theo type
                    else Không có type
                        Service->>Service: Bỏ qua bộ lọc type
                    end

                    Service->>DB: Sắp xếp created_at DESC
                    Service->>DB: Áp dụng pagination
                    Service->>DB: Đếm tổng số notification phù hợp

                    alt Lỗi cơ sở dữ liệu
                        DB-->>Service: Database error
                        Service-->>Controller: Internal server error
                        Controller-->>Client: 500 Internal server error
                        Client-->>User: Hiển thị lỗi máy chủ
                    else Thành công
                        DB-->>Service: Notifications + totalItems
                        Service-->>Controller: Items + pagination
                        Controller-->>Client: 200 Notifications retrieved successfully
                        Client-->>User: Hiển thị danh sách thông báo
                    end
                end
            end
        end
    end
```
