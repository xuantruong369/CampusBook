# Get Current User Profile API

> Cho phép người dùng đã đăng nhập lấy thông tin tài khoản hiện tại để hiển thị hồ sơ cá nhân và xác định trạng thái tài khoản.

## 1. Overview (Tổng quan)

| Field      | Value                            |
| ---------- | -------------------------------- |
| Feature ID | UC-03                            |
| Feature    | User Management / Authentication |
| API        | Get Current User Profile         |
| Priority   | High                             |
| Actor      | Lecturer, Admin                  |
| Method     | GET                              |
| Endpoint   | `/api/v1/users/me`               |
| Status     | TODO                             |

## 2. Purpose (Mục đích)

Cho phép giảng viên hoặc quản trị viên đã đăng nhập lấy thông tin của tài khoản hiện tại. Frontend sử dụng dữ liệu này để hiển thị hồ sơ người dùng, thông tin tài khoản và xác định giao diện phù hợp với vai trò.

API chỉ trả về dữ liệu cần thiết cho ứng dụng. Không trả về `password_hash`, hash refresh token hoặc thông tin phiên đăng nhập.

Thông tin được lấy từ bảng `users` trong database. API không nhận `userId` từ client; danh tính người dùng được xác định từ Access Token đã xác thực.

## 3. Requirements

### 3.1. Input Validation

API không có Request Body, Path Parameters hoặc Query Parameters.

#### Authorization Header

| Rule     | Requirement                          |
| -------- | ------------------------------------ |
| Type     | HTTP header                          |
| Required | Yes                                  |
| Format   | `Bearer <accessToken>`               |
| Token    | Phải tồn tại, hợp lệ và chưa hết hạn |

Không có validation cho dữ liệu hồ sơ trong request vì API không nhận dữ liệu đầu vào ngoài thông tin xác thực.

### 3.2. Business Rules

| ID                  | Rule                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| BR-USER-PROFILE-001 | Chỉ request có Access Token hợp lệ mới được lấy hồ sơ người dùng.                                           |
| BR-USER-PROFILE-002 | Người dùng chỉ được xem thông tin của chính tài khoản gắn với Access Token.                                 |
| BR-USER-PROFILE-003 | Tài khoản phải có`status = ACTIVE` mới được truy cập API.                                                   |
| BR-USER-PROFILE-004 | API chỉ trả về các trường hồ sơ được cho phép; không trả`password_hash`.                                    |
| BR-USER-PROFILE-005 | Danh tính người dùng được lấy từ Access Token đã xác thực, không lấy từ ID hoặc email do client truyền lên. |
| BR-USER-PROFILE-006 | Nếu người dùng không còn tồn tại trong database, request bị từ chối với lỗi xác thực.                       |
| BR-USER-PROFILE-007 | Giá trị`role` chỉ thuộc enum đã định nghĩa: `LECTURER` hoặc `ADMIN`.                                        |
| BR-USER-PROFILE-008 | Giá trị`status` chỉ thuộc enum đã định nghĩa: `ACTIVE` hoặc `INACTIVE`.                                     |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/users/me
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                  |
| ------------- | -------- | ---------------------- | ---------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Xác thực người dùng          |
| Accept        | No       | `application/json`     | Định dạng response mong muốn |

Không cần Request Body. Refresh Token không được gửi trong body để gọi API này; API sử dụng Access Token.

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "id": "6d8a4e67-93bd-4a77-93bd-0e5d4c9b3a12",
    "employeeCode": "GV001",
    "fullName": "Nguyen Van A",
    "email": "lecturer01@utc.edu.vn",
    "phone": "0901234567",
    "department": "Information Technology",
    "role": "LECTURER",
    "status": "ACTIVE",
    "mustChangePassword": true,
    "createdAt": "2026-10-11T08:00:00.000Z",
    "updatedAt": "2026-10-11T08:00:00.000Z"
  }
}
```

#### Response Fields

| Field                     | Type              | Nullable | Description                                            |
| ------------------------- | ----------------- | -------- | ------------------------------------------------------ |
| `success`                 | boolean           | No       | Cho biết request thành công                            |
| `message`                 | string            | No       | Thông báo kết quả                                      |
| `data.id`                 | string (UUID)     | No       | ID tài khoản                                           |
| `data.employeeCode`       | string            | No       | Mã giảng viên/cán bộ                                   |
| `data.fullName`           | string            | No       | Họ và tên                                              |
| `data.email`              | string            | No       | Email tài khoản                                        |
| `data.phone`              | string\| null     | Yes      | Số điện thoại                                          |
| `data.department`         | string\| null     | Yes      | Khoa/bộ môn                                            |
| `data.role`               | string            | No       | `LECTURER` hoặc `ADMIN`                                |
| `data.status`             | string            | No       | `ACTIVE` hoặc `INACTIVE`                               |
| `data.mustChangePassword` | boolean           | No       | Cho biết người dùng có bắt buộc đổi mật khẩu hay không |
| `data.createdAt`          | string (ISO 8601) | No       | Thời điểm tạo tài khoản                                |
| `data.updatedAt`          | string (ISO 8601) | No       | Thời điểm cập nhật tài khoản gần nhất                  |

**Security note:** Không trả `passwordHash`, session ID, `refreshTokenHash` hoặc token trong response.

## 5. Error Responses

### 5.1. Validation Error

API không có body, path parameter hoặc query parameter cần kiểm tra. Lỗi header xác thực được mô tả ở các mục Authentication Error. Nếu hệ thống có middleware kiểm tra header định dạng chung, lỗi request/header không hợp lệ có thể được chuẩn hóa thành `400`; tuy nhiên API này không cần một lỗi validation body riêng.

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

- Access Token không hợp lệ.
- Access Token đã hết hạn.
- Token không thể được xác minh.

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

- Access Token hợp lệ nhưng tài khoản người dùng tương ứng không còn tồn tại trong database.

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

- Middleware xác thực không thiết lập được `req.user`, nên request không có danh tính người dùng đã xác thực.

**Response:**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### 5.6. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã được xác thực nhưng tài khoản có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

**Design note:** Trường hợp này giả định middleware/service kiểm tra trạng thái tài khoản hiện tại trong database. Nếu dự án chỉ kiểm tra trạng thái tại thời điểm đăng nhập hoặc chỉ dựa vào claim trong token, cần thống nhất lại cơ chế thu hồi quyền sau khi tài khoản bị vô hiệu hóa.

### 5.7. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Xảy ra lỗi không mong muốn khi truy vấn database hoặc xử lý request.

**Response:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

Không trả stack trace, thông tin kết nối database hoặc chi tiết nội bộ trong response production.

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[GET /api/v1/users/me]
    B --> C[protectedRoute]
    C --> D{Authorization header hợp lệ?}

    D -->|Không có Bearer token| E[401 Authentication token is required]
    D -->|Token sai hoặc hết hạn| F[401 Invalid or expired access token]
    D -->|Token hợp lệ| G[Tìm user theo decodedUser.sub]

    G --> H{User tồn tại?}
    H -->|Không| I[401 Authenticated user no longer exists]
    H -->|Có| J{User ACTIVE?}

    J -->|Không| K[403 User account is inactive]
    J -->|Có| L[Gán user vào req.user]
    L --> M[Controller kiểm tra req.user.id]
    M --> N{req.user.id tồn tại?}

    N -->|Không| O[401 Unauthorized]
    N -->|Có| P[Service gọi Repository lấy hồ sơ]
    P --> Q[Chọn các trường hồ sơ được phép trả về]
    Q --> R[200 User profile retrieved successfully]

    E --> S([End])
    F --> S
    I --> S
    K --> S
    O --> S
    R --> S
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client as Frontend
    participant Route as User Route
    participant Auth as protectedRoute
    participant Controller as User Controller
    participant Service as User Service
    participant Repository as User Repository
    participant DB as Prisma / PostgreSQL

    User->>Client: Mở trang hồ sơ / khởi tạo ứng dụng
    Client->>Route: GET /api/v1/users/me + Bearer Access Token
    Route->>Auth: Xác thực request

    alt Thiếu token
        Auth-->>Client: 401 Authentication token is required
    else Token sai hoặc hết hạn
        Auth-->>Client: 401 Invalid or expired access token
    else Token hợp lệ
        Auth->>DB: Tìm user theo decodedUser.sub
        DB-->>Auth: User / null

        alt User không tồn tại
            Auth-->>Client: 401 Authenticated user no longer exists
        else User INACTIVE
            Auth-->>Client: 403 User account is inactive
        else User ACTIVE
            Auth->>Auth: Gán user vào req.user
            Auth->>Controller: next()
            Controller->>Controller: Kiểm tra req.user.id

            alt req.user.id không tồn tại
                Controller-->>Client: 401 Unauthorized
            else req.user.id tồn tại
                Controller->>Service: getCurrentUser(req.user.id)
                Service->>Repository: findCurrentUserById(userId)
                Repository->>DB: SELECT các trường hồ sơ được phép
                DB-->>Repository: User profile
                Repository-->>Service: User profile
                Service-->>Controller: User profile
                Controller-->>Client: 200 OK + profile
                Client-->>User: Hiển thị thông tin người dùng
            end
        end
    end
```
