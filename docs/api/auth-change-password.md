# Change Password API

> Cho phép người dùng đã đăng nhập thay đổi mật khẩu của tài khoản.

## 1. Overview (Tổng quan)

| Field      | Value                          |
| ---------- | ------------------------------ |
| Feature ID | UC-05                          |
| Feature    | Authentication                 |
| API        | Change Password                |
| Priority   | High                           |
| Actor      | Lecturer, Admin                |
| Method     | PATCH                          |
| Endpoint   | `/api/v1/auth/change-password` |
| Status     | TODO                           |

## 2. Purpose (Mục đích)

Cho phép người dùng đã đăng nhập thay đổi mật khẩu hiện tại bằng cách cung cấp:

- `currentPassword`: Mật khẩu hiện tại.
- `newPassword`: Mật khẩu mới.
- `confirmPassword`: Xác nhận mật khẩu mới.

API yêu cầu người dùng phải đăng nhập và cung cấp Access Token hợp lệ.

Sau khi thay đổi mật khẩu thành công:

- Mật khẩu mới được hash trước khi lưu vào database.
- Mật khẩu hiện tại phải chính xác.
- `newPassword` và `confirmPassword` phải giống nhau.
- `newPassword` phải khác `currentPassword`.
- Mật khẩu mới phải đáp ứng các quy tắc validation.
- Các thông tin mật khẩu không được trả về trong response.

## 3. Requirements

### 3.1. Authentication

API yêu cầu Access Token hợp lệ.

| Rule           | Requirement                           |
| -------------- | ------------------------------------- |
| Authentication | Required                              |
| Token          | Access Token                          |
| Header         | `Authorization: Bearer <accessToken>` |
| User ID        | Lấy từ Access Token                   |
| Token expired  | Không được phép                       |
| Token invalid  | Không được phép                       |

### 3.2. Input Validation

#### `currentPassword`

| Rule               | Requirement                                                            |
| ------------------ | ---------------------------------------------------------------------- |
| Type               | `string`                                                               |
| Required           | Yes                                                                    |
| Min length         | 8                                                                      |
| Max length         | 100                                                                    |
| Allowed characters | Chỉ chứa chữ cái (`a-z`, `A-Z`), chữ số (`0-9`) và dấu gạch dưới (`_`) |
| Whitespace         | Không cho phép                                                         |
| Special characters | Không cho phép                                                         |

#### `newPassword`

| Rule               | Requirement                                                            |
| ------------------ | ---------------------------------------------------------------------- |
| Type               | `string`                                                               |
| Required           | Yes                                                                    |
| Min length         | 8                                                                      |
| Max length         | 100                                                                    |
| Allowed characters | Chỉ chứa chữ cái (`a-z`, `A-Z`), chữ số (`0-9`) và dấu gạch dưới (`_`) |
| Whitespace         | Không cho phép                                                         |
| Special characters | Không cho phép                                                         |
| Must differ        | Phải khác `currentPassword`                                            |

#### `confirmPassword`

| Rule               | Requirement                                                            |
| ------------------ | ---------------------------------------------------------------------- |
| Type               | `string`                                                               |
| Required           | Yes                                                                    |
| Min length         | 8                                                                      |
| Max length         | 100                                                                    |
| Allowed characters | Chỉ chứa chữ cái (`a-z`, `A-Z`), chữ số (`0-9`) và dấu gạch dưới (`_`) |
| Whitespace         | Không cho phép                                                         |
| Special characters | Không cho phép                                                         |
| Must match         | Phải giống `newPassword`                                               |

> Các điều kiện `newPassword` phải khác `currentPassword` và `confirmPassword` phải giống `newPassword` được kiểm tra bởi Zod.

### 3.3. Business Rules

| ID          | Rule                                                           |
| ----------- | -------------------------------------------------------------- |
| BR-AUTH-010 | Người dùng phải đăng nhập để thay đổi mật khẩu                 |
| BR-AUTH-011 | `currentPassword` phải chính xác                               |
| BR-AUTH-012 | `newPassword` phải khác `currentPassword`                      |
| BR-AUTH-013 | `newPassword` và `confirmPassword` phải giống nhau             |
| BR-AUTH-014 | `newPassword` phải đáp ứng các quy tắc validation              |
| BR-AUTH-015 | Mật khẩu mới phải được hash trước khi lưu vào database         |
| BR-AUTH-016 | Không được lưu mật khẩu dạng plaintext trong database          |
| BR-AUTH-017 | Không trả về mật khẩu trong response                           |
| BR-AUTH-018 | Chỉ được thay đổi mật khẩu của chính người dùng đang đăng nhập |

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/auth/change-password
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                              |
| ------------- | -------- | ---------------------- | ---------------------------------------- |
| Content-Type  | Yes      | `application/json`     | Định dạng request body                   |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token dùng để xác thực người dùng |

### 4.3. Headers

```http
Authorization: Bearer eyJ...
Content-Type: application/json
```

### 4.4. Body

```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

| Field             | Type   | Required | Description           |
| ----------------- | ------ | -------- | --------------------- |
| `currentPassword` | string | Yes      | Mật khẩu hiện tại     |
| `newPassword`     | string | Yes      | Mật khẩu mới          |
| `confirmPassword` | string | Yes      | Xác nhận mật khẩu mới |

### 4.5. Params

None.

### 4.6. Query

None.

### 4.7. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

Không trả về:

- `currentPassword`
- `newPassword`
- `confirmPassword`
- `passwordHash`
- Access Token
- Refresh Token

## 5. Error Responses

### 5.1. Authentication Token Required

**HTTP Status:** `401 Unauthorized`

**When:**

- Request không chứa `Authorization` header.
- `Authorization` header không có format `Bearer <accessToken>`.
- Access Token bị thiếu.

**Response:**

```json
{
  "success": false,
  "message": "Authentication token is required"
}
```

### 5.2. Invalid or Expired Access Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Access Token không hợp lệ.
- Access Token đã hết hạn.
- Access Token không thể verify.

**Response:**

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.3. Authenticated User No Longer Exists

**HTTP Status:** `401 Unauthorized`

**When:**

- Access Token hợp lệ nhưng User tương ứng với `userId` trong token không còn tồn tại trong database.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

### 5.4. User Account Inactive

**HTTP Status:** `403 Forbidden`

**When:**

- Access Token hợp lệ.
- User tồn tại.
- User có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.5. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

Request body không đáp ứng các quy tắc validation, bao gồm:

- `currentPassword` bị bỏ trống.
- `newPassword` bị bỏ trống.
- `confirmPassword` bị bỏ trống.
- `currentPassword` không phải `string`.
- `newPassword` không phải `string`.
- `confirmPassword` không phải `string`.
- Password có ít hơn 8 ký tự.
- Password có nhiều hơn 100 ký tự.
- Password chứa khoảng trắng.
- Password chứa ký tự đặc biệt.
- `newPassword` không giống `confirmPassword`.
- `newPassword` giống `currentPassword`.

Các điều kiện trên được kiểm tra bởi Zod trước khi request được xử lý bởi Controller/Service.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.6. Current Password Incorrect

**HTTP Status:** `401 Unauthorized`

**When:**

- `currentPassword` hợp lệ về mặt format.
- Nhưng `currentPassword` không khớp với password hiện tại của User.

**Response:**

```json
{
  "success": false,
  "message": "Current password is incorrect"
}
```

### 5.7. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database xảy ra lỗi.
- Password hashing xảy ra lỗi ngoài dự kiến.
- Xảy ra exception không được xử lý cụ thể.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## 6. Password Change Flow

Quy trình xử lý:

1. Client gửi Access Token và thông tin mật khẩu.
2. `protectedRoute` xác thực Access Token.
3. `protectedRoute` lấy `userId` từ Access Token.
4. `protectedRoute` tìm User trong database.
5. Kiểm tra User có tồn tại và có trạng thái `ACTIVE`.
6. Gán User đã xác thực vào `req.user`.
7. Middleware validate request body bằng Zod.
8. Nếu validation hợp lệ, Controller gọi Change Password Service.
9. Service kiểm tra `currentPassword` bằng cách so sánh với `passwordHash`.
10. Nếu `currentPassword` chính xác, hash `newPassword`.
11. Cập nhật `passwordHash` trong database.
12. Trả về `200 OK`.

> `newPassword` khác `currentPassword` và `newPassword` giống `confirmPassword` được kiểm tra ở bước validation bằng Zod, không kiểm tra lại trong Service.

## 7. Security Requirements

### 7.1. Password Hashing

Mật khẩu mới phải được hash trước khi lưu database.

```text
newPassword
     ↓
bcrypt.hash()
     ↓
passwordHash
     ↓
Database
```

Không được lưu:

```text
password = "NewPassword123"
```

Mà phải lưu:

```text
passwordHash = "$2b$10$..."
```

### 7.2. Password Information

API không được log hoặc trả về:

- `currentPassword`
- `newPassword`
- `confirmPassword`
- `passwordHash`

### 7.3. User Identification

`userId` phải được lấy từ Access Token:

```text
Access Token
     ↓
protectedRoute
     ↓
verifyAccessToken()
     ↓
decodedUser.sub
     ↓
findUserById()
     ↓
req.user = user
     ↓
Change Password Service
```

Không nhận `userId` từ request body.

## 8. Diagrams

### 8.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Client gửi Access Token và Passwords]

    B --> C[protectedRoute: Kiểm tra Authorization Header]

    C -->|Không có Bearer Token| D[Return 401 Authentication token is required]

    C -->|Có Token| E[Verify Access Token]

    E -->|Invalid hoặc Expired| F[Return 401 Invalid or expired access token]

    E -->|Valid| G[Lấy userId từ Access Token]

    G --> H[Tìm User theo userId]

    H -->|User không tồn tại| I[Return 401 Authenticated user no longer exists]

    H -->|User tồn tại| J{User status = ACTIVE?}

    J -->|INACTIVE| K[Return 403 User account is inactive]

    J -->|ACTIVE| L[Gán User vào req.user]

    L --> M[Validate request body bằng Zod]

    M -->|Invalid| N[Return 400 Validation failed]

    M -->|Valid| O[Change Password Controller]

    O --> P[Change Password Service]

    P --> Q[Verify currentPassword]

    Q -->|Sai| R[Return 401 Current password is incorrect]

    Q -->|Đúng| S[Hash newPassword]

    S --> T[Cập nhật passwordHash trong Database]

    T --> U[Return 200 Password changed successfully]

    U --> V([End])

    D --> V
    F --> V
    I --> V
    K --> V
    N --> V
    R --> V
```

### 8.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor User
    participant Client
    participant Route as Auth Route
    participant Auth as Protected Middleware
    participant Validator as Auth Validator
    participant Controller as Auth Controller
    participant Service as Auth Service
    participant DB as Prisma / PostgreSQL
    participant Password as Password Utils

    User->>Client: Nhập currentPassword + newPassword + confirmPassword

    Client->>Route: PATCH /api/v1/auth/change-password

    Route->>Auth: protectedRoute

    Auth->>Auth: Kiểm tra Authorization Header

    alt Không có Bearer Token
        Auth-->>Client: 401 Authentication token is required
        Client-->>User: Yêu cầu cung cấp Access Token

    else Có Bearer Token

        Auth->>Auth: verifyAccessToken(token)

        alt Token không hợp lệ / hết hạn
            Auth-->>Client: 401 Invalid or expired access token
            Client-->>User: Yêu cầu đăng nhập lại

        else Token hợp lệ

            Auth->>Auth: Lấy userId từ decodedUser.sub

            Auth->>DB: findUserById(userId)
            DB-->>Auth: User / null

            alt User không tồn tại
                Auth-->>Client: 401 Authenticated user no longer exists

            else User tồn tại

                Auth->>Auth: Kiểm tra user.status

                alt User INACTIVE
                    Auth-->>Client: 403 User account is inactive

                else User ACTIVE

                    Auth->>Auth: req.user = user
                    Auth->>Validator: Validate request body bằng Zod

                    alt Validation thất bại
                        Validator-->>Client: 400 Validation failed
                        Client-->>User: Hiển thị lỗi validation

                    else Validation thành công

                        Validator-->>Controller: Validated data

                        Controller->>Service: changePassword(req.user, currentPassword, newPassword)

                        Service->>Password: compare(currentPassword, user.passwordHash)
                        Password-->>Service: true / false

                        alt Current password sai
                            Service-->>Controller: 401 Current password is incorrect
                            Controller-->>Client: 401 Unauthorized

                        else Current password đúng

                            Service->>Password: hash(newPassword)
                            Password-->>Service: passwordHash

                            Service->>DB: update passwordHash
                            DB-->>Service: User updated

                            Service-->>Controller: Password changed successfully
                            Controller-->>Client: 200 OK
                            Client-->>User: Đổi mật khẩu thành công

                        end
                    end
                end
            end
        end
    end
```
