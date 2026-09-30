# Mark Notification as Read API

> Cho phép người dùng đánh dấu một thông báo thuộc tài khoản của chính mình là đã đọc.

## 1. Overview (Tổng quan)

| Field      | Value                             |
| ---------- | --------------------------------- |
| Feature ID | TBD                               |
| Feature    | Notifications                     |
| API        | Mark Notification as Read         |
| Priority   | Medium                            |
| Actor      | Lecturer, Admin                   |
| Method     | PATCH                             |
| Endpoint   | `/api/v1/notifications/{id}/read` |
| Status     | TODO                              |

## 2. Purpose (Mục đích)

Cho phép giảng viên hoặc quản trị viên đánh dấu một thông báo thuộc tài khoản của chính mình là đã đọc.

API chỉ cập nhật trường `is_read` của bản ghi trong bảng `notifications` từ:

```text
false → true
```

API không thay đổi:

- `user_id`
- `type`
- `title`
- `message`
- `reference_id`
- `created_at`

Nếu notification đã có `is_read = true`, request vẫn được xem là thành công và không cần thực hiện thay đổi dữ liệu.

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule     | Requirement    |
| -------- | -------------- |
| Type     | `string`       |
| Required | Yes            |
| Format   | UUID hợp lệ    |
| Location | Path Parameter |

`id` phải là UUID hợp lệ và tương ứng với một notification tồn tại trong hệ thống.

Không có Request Body.

Không có Query Parameters.

### 3.2. Business Rules

| ID                  | Rule                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------- |
| BR-NOTIFICATION-001 | User phải được xác thực trước khi sử dụng API.                                        |
| BR-NOTIFICATION-002 | Chỉ `Lecturer` và `Admin` được sử dụng API.                                           |
| BR-NOTIFICATION-003 | Notification được thao tác phải tồn tại.                                              |
| BR-NOTIFICATION-004 | User chỉ được đánh dấu đã đọc notification thuộc chính tài khoản của mình.            |
| BR-NOTIFICATION-005 | API chỉ được thay đổi trường `is_read` của notification.                              |
| BR-NOTIFICATION-006 | Khi request hợp lệ, `is_read` phải có giá trị `true`.                                 |
| BR-NOTIFICATION-007 | Notification đã có `is_read = true` vẫn được xử lý thành công khi request lại.        |
| BR-NOTIFICATION-008 | API không được thay đổi `user_id` của notification.                                   |
| BR-NOTIFICATION-009 | API không được thay đổi `type`, `title`, `message`, `reference_id` hoặc `created_at`. |

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/notifications/{id}/read
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                        |
| ------------- | -------- | ---------------------- | ---------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token dùng để xác thực user |
| Content-Type  | No       | None                   | API không yêu cầu Request Body     |

### 4.3. Body

None.

API không yêu cầu Request Body.

Trạng thái `is_read` không được truyền từ Client.

Hệ thống luôn đặt:

```text
is_read = true
```

khi request hợp lệ.

### 4.4. Params

#### Path Parameter

| Field | Type   | Required | Description                               |
| ----- | ------ | -------- | ----------------------------------------- |
| `id`  | string | Yes      | UUID của notification cần đánh dấu đã đọc |

Ví dụ:

```http
PATCH /api/v1/notifications/550e8400-e29b-41d4-a716-446655440000/read
```

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Notification marked as read",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "isRead": true
  }
}
```

| Field         | Type    | Description                        |
| ------------- | ------- | ---------------------------------- |
| `success`     | boolean | Xác định request thành công        |
| `message`     | string  | Thông báo kết quả xử lý            |
| `data.id`     | string  | ID của notification                |
| `data.isRead` | boolean | Trạng thái đã đọc của notification |

API không trả về các thông tin không cần thiết như:

- `message` của notification
- `reference_id`
- Thông tin user
- Thông tin authentication/security

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- Path parameter `id` bị thiếu.
- `id` không phải là UUID hợp lệ.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Authentication Error — Token Missing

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

### 5.3. Authentication Error — Invalid Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Access Token không hợp lệ.
- Access Token đã hết hạn.

**Response:**

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.4. Authenticated User Not Found

**HTTP Status:** `401 Unauthorized`

**When:**

- Access Token hợp lệ nhưng user tương ứng không còn tồn tại.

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

- User đã được xác thực nhưng `role` không thuộc các role được phép sử dụng API.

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

- User đã xác thực nhưng tài khoản có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.8. Notification Not Found

**HTTP Status:** `404 Not Found`

**When:**

- Notification với `id` được yêu cầu không tồn tại.

**Response:**

```json
{
  "success": false,
  "message": "Notification not found"
}
```

### 5.9. Notification Does Not Belong to User

**HTTP Status:** `403 Forbidden`

**When:**

- Notification tồn tại nhưng `notifications.user_id` khác với ID của user đang đăng nhập.

User không được phép đánh dấu notification của tài khoản khác.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this notification"
}
```

### 5.10. Database Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database xảy ra lỗi ngoài dự kiến trong quá trình truy vấn hoặc cập nhật notification.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

Không trả về:

- Database error details
- Stack trace
- SQL query
- Internal system information

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Receive PATCH request]

    B --> C[Validate path parameter id]

    C -->|Invalid UUID| D[Return 400 Validation failed]
    C -->|Valid| E[Authenticate Access Token]

    E -->|Missing token| F[Return 401 Authentication token is required]
    E -->|Invalid / expired token| G[Return 401 Invalid or expired access token]
    E -->|User not found| H[Return 401 Authenticated user no longer exists]
    E -->|Authenticated| I[Check user status]

    I -->|INACTIVE| J[Return 403 User account is inactive]
    I -->|ACTIVE| K[Check authorization role]

    K -->|Unauthorized role| L[Return 403 Permission denied]
    K -->|LECTURER / ADMIN| M[Find notification by id]

    M -->|Not found| N[Return 404 Notification not found]
    M -->|Found| O{Notification belongs to user?}

    O -->|No| P[Return 403 Notification access denied]
    O -->|Yes| Q[Set is_read = true]

    Q --> R[Update notification]
    R --> S[Return 200 Notification marked as read]

    D --> T([End])
    F --> T
    G --> T
    H --> T
    J --> T
    L --> T
    N --> T
    P --> T
    S --> T
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor User
    participant Client
    participant Route as Notification Route
    participant Auth as Auth Middleware
    participant Role as Authorization Middleware
    participant Validator as Notification Validator
    participant Controller as Notification Controller
    participant Service as Notification Service
    participant DB as Prisma / PostgreSQL

    User->>Client: Đánh dấu notification đã đọc
    Client->>Route: PATCH /api/v1/notifications/{id}/read

    Route->>Auth: Authenticate Access Token

    alt Token không tồn tại
        Auth-->>Client: 401 Authentication token is required
    else Token không hợp lệ / hết hạn
        Auth-->>Client: 401 Invalid or expired access token
    else User không tồn tại
        Auth-->>Client: 401 Authenticated user no longer exists
    else Authentication thành công
        Auth->>Role: Kiểm tra role

        alt Role không được phép
            Role-->>Client: 403 Permission denied
        else Role hợp lệ
            Role->>Validator: Validate notification id

            alt id không phải UUID
                Validator-->>Client: 400 Validation failed
            else id hợp lệ
                Validator->>Controller: next()

                Controller->>Service: markAsRead(notificationId, userId)

                Service->>DB: Tìm notification theo id
                DB-->>Service: Notification / null

                alt Notification không tồn tại
                    Service-->>Controller: 404 Notification not found
                    Controller-->>Client: 404 Not Found
                else Notification tồn tại
                    Service->>Service: Kiểm tra notification.user_id

                    alt Notification không thuộc user
                        Service-->>Controller: 403 Notification access denied
                        Controller-->>Client: 403 Forbidden
                    else Notification thuộc user
                        Service->>DB: UPDATE notifications SET is_read = true
                        DB-->>Service: Notification updated

                        Service-->>Controller: Notification marked as read
                        Controller-->>Client: 200 OK + notification id + isRead
                        Client-->>User: Hiển thị notification đã đọc
                    end
                end
            end
        end
    end
```
