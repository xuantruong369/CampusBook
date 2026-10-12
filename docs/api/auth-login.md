# Login API

> Cho phép người dùng đăng nhập vào hệ thống bằng email và mật khẩu.

## 1. Overview (Tổng quan)

| Field      | Value                |
| ---------- | -------------------- |
| Feature ID | UC-01                |
| Feature    | Authentication       |
| API        | Login                |
| Priority   | High                 |
| Actor      | Lecturer, Admin      |
| Method     | POST                 |
| Endpoint   | `/api/v1/auth/login` |
| Status     | TODO                 |

## 2. Purpose (Mục đích)

Cho phép giảng viên hoặc quản trị viên đăng nhập vào hệ thống bằng bằng email và mật khẩu đã được cấp.

Sau khi đăng nhập thành công, hệ thống cấp:

- `Access Token` dùng để xác thực các API.
- `Refresh Token` dùng để cấp Access Token mới.
- Tạo một `Session` tương ứng với phiên đăng nhập là lưu `refreshTokenHash` vào database.

## 3. Requirements

### 3.1. Input Validation

#### `email`

| Rule             | Requirement                              |
| ---------------- | ---------------------------------------- |
| Type             | `string`                                 |
| Required         | Yes                                      |
| Max length       | 255                                      |
| Format           | `Email hợp lệ`                           |
| Max length       | 255                                      |
| Whitespace       | Không cho phép khoảng trắng ở đầu / cuối |
| Case sensitivity | Không phân biệt chữ hoa / thường         |

#### `Password`

| Rule               | Requirement                                                            |
| ------------------ | ---------------------------------------------------------------------- |
| Type               | `string`                                                               |
| Required           | Yes                                                                    |
| Min length         | 8                                                                      |
| Max length         | 100                                                                    |
| Allowed characters | Chỉ chứa chữ cái (`a-z`, `A-Z`), chữ số (`0-9`) và dấu gạch dưới (`_`) |
| Whitespace         | Không cho phép                                                         |
| Special characters | Không cho phép                                                         |

### 3.2. Business Rules

| ID          | Rule                                                      |
| ----------- | --------------------------------------------------------- |
| BR-AUTH-001 | Email phải tồn tại trong hệ thống                         |
| BR-AUTH-002 | Password phải chính xác                                   |
| BR-AUTH-003 | Tài khoản phải có trạng thái `ACTIVE` mới được đăng nhập  |
| BR-AUTH-004 | Tài khoản `INACTIVE` không được đăng nhập                 |
| BR-AUTH-005 | Access Token có thời hạn 15 phút                          |
| BR-AUTH-006 | Refresh Token có thời hạn 30 ngày                         |
| BR-AUTH-007 | Refresh Token không được lưu trực tiếp trong database     |
| BR-AUTH-008 | Hệ thống lưu hash của Refresh Token trong bảng `sessions` |
| BR-AUTH-009 | Mỗi lần đăng nhập thành công tạo một Session mới          |

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/auth/login
```

### 4.2. Required Configuration

| Requirement  | Required | Value              | Description            |
| ------------ | -------- | ------------------ | ---------------------- |
| Content-Type | Yes      | `application/json` | Định dạng request body |

### 4.3. Body

```json
{
  "email": "lecturer01@utc.edu.vn",
  "password": "Password123"
}
```

| Field      | Type   | Required | Description     |
| ---------- | ------ | -------- | --------------- |
| `email`    | string | Yes      | Email đăng nhập |
| `password` | string | Yes      | Mật khẩu        |

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJ...",
    "user": {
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
}
```

| Field                          | Type              | Description                |
| ------------------------------ | ----------------- | -------------------------- | ------------------------------------------------------ |
| `accessToken`                  | string            | Token dùng để xác thực API |
| `data.user.id`                 | string (UUID)     | No                         | ID tài khoản                                           |
| `data.user.employeeCode`       | string            | No                         | Mã giảng viên/cán bộ                                   |
| `data.user.fullName`           | string            | No                         | Họ và tên                                              |
| `data.user.email`              | string            | No                         | Email tài khoản                                        |
| `data.user.phone`              | string\| null     | Yes                        | Số điện thoại                                          |
| `data.user.department`         | string\| null     | Yes                        | Khoa/bộ môn                                            |
| `data.user.role`               | string            | No                         | `LECTURER` hoặc `ADMIN`                                |
| `data.user.status`             | string            | No                         | `ACTIVE` hoặc `INACTIVE`                               |
| `data.user.mustChangePassword` | boolean           | No                         | Cho biết người dùng có bắt buộc đổi mật khẩu hay không |
| `data.user.createdAt`          | string (ISO 8601) | No                         | Thời điểm tạo tài khoản                                |
| `data.user.updatedAt`          | string (ISO 8601) | No                         | Thời điểm cập nhật tài khoản gần nhất                  |

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- Email bị bỏ trống.
- Email không đúng format.
- Password bị bỏ trống
- Password không dúng format.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Invalid Credentials

**HTTP Status:** `401 Unauthorized`

**When:**

- Email không tồn tại.
- Password không chính xác.

**Response:**

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### 5.3. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:**

- Tài khoản có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "Account is inactive"
}
```

## 8. Diagrams

### 8.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Nhập email và password]

    B --> C[Validate input]

    C -->|Invalid| D[Return 400 Bad Request]
    C -->|Valid| E[Tìm User theo email]

    E -->|Không tồn tại| F[Return 401 Invalid credentials]
    E -->|Tồn tại| G{User status = ACTIVE?}

    G -->|Không| H[Return 403 Account inactive]
    G -->|Có| I[Verify password]

    I -->|Sai| F
    I -->|Đúng| J[Generate sessionId]

    J --> K[Generate Access Token<br/>TTL: 15 phút]

    K --> L[Generate Refresh Token<br/>TTL: 30 ngày]

    L --> M[Hash Refresh Token]

    M --> N[Tạo Session và lưu<br/>refreshTokenHash]

    N --> O[Set Refresh Token Cookie]

    O --> P[Return 200 Login successful<br/>Access Token + User]

    P --> Q([End])

    D --> Q
    F --> Q
    H --> Q
```

### 8.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Route as Auth Route
    participant Middleware as Auth Middleware
    participant Validators as Auth Validators
    participant Controller as Auth Controller
    participant Service as Auth Service
    participant DB as Prisma / PostgreSQL
    participant Password as Password Utils
    participant JWT as JWT Utils

    User->>Client: Nhập email + password

    Client->>Route: POST /api/v1/auth/login

    Route->>Middleware: validateLogin

    Middleware->>Validators: Validate req.body

    alt Validation thất bại
        Validators-->>Middleware: Validation Error
        Middleware-->>Client: 400 Bad Request
        Client-->>User: Hiển thị lỗi validation

    else Validation thành công
        Validators-->>Middleware: Validated data
        Middleware->>Controller: next()

        Controller->>Service: login(email, password)

        Service->>DB: findUserByEmail(email)
        DB-->>Service: User / null

        alt User không tồn tại
            Service-->>Controller: 401 Invalid credentials
            Controller-->>Client: 401 Unauthorized

        else User tồn tại

            Service->>Service: Kiểm tra status

            alt User INACTIVE
                Service-->>Controller: 403 Account inactive
                Controller-->>Client: 403 Forbidden

            else User ACTIVE

                Service->>Password: compare(password, passwordHash)
                Password-->>Service: true / false

                alt Password sai
                    Service-->>Controller: 401 Invalid credentials
                    Controller-->>Client: 401 Unauthorized

                else Password đúng

                    Service->>Service: create sessionId

                    Service->>JWT: generateAccessToken(user)
                    JWT-->>Service: Access Token

                    Service->>JWT: generateRefreshToken(user, sessionId)
                    JWT-->>Service: Refresh Token

                    Service->>Password: hash(refreshToken)
                    Password-->>Service: refreshTokenHash

                    Service->>DB: create Session(sessionId, refreshTokenHash)
                    DB-->>Service: Session created

                    Service-->>Controller: Login result

                    Controller->>Controller: Set refreshToken cookie

                    Controller-->>Client: 200 OK + Access Token + User
                    Client-->>User: Đăng nhập thành công
                end
            end
        end
    end
```
