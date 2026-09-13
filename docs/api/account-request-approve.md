# Approve Account Request API

> Cho phép cán bộ quản lý phê duyệt yêu cầu cấp tài khoản. Sau khi phê duyệt, hệ thống tạo tài khoản người dùng, sinh mật khẩu tạm thời và gửi thông tin tài khoản đến email của người yêu cầu.

## 1. Overview (Tổng quan)

| Field      | Value                                   |
| ---------- | --------------------------------------- |
| Feature ID | UC-03                                   |
| Feature    | Account Request Management              |
| API        | Approve Account Request                 |
| Priority   | High                                    |
| Actor      | Admin                                   |
| Method     | PATCH                                   |
| Endpoint   | `/api/v1/account-requests/{id}/approve` |
| Status     | TODO                                    |

## 2. Purpose (Mục đích)

Cho phép `ADMIN` phê duyệt một yêu cầu cấp tài khoản đang ở trạng thái `PENDING`.

Khi phê duyệt thành công, hệ thống:

1. Kiểm tra account request.
2. Kiểm tra request đang ở trạng thái `PENDING`.
3. Tạo tài khoản trong bảng `users`.
4. Sử dụng thông tin từ `account_requests` để tạo user.
5. Sinh mật khẩu tạm thời.
6. Hash mật khẩu trước khi lưu vào database.
7. Tạo user với:
   - `role = LECTURER`
   - `status = ACTIVE`
   - `mustChangePassword = true`

8. Cập nhật account request:
   - `status = APPROVED`
   - `reviewedBy = ID của Admin`
   - `reviewedAt = thời điểm hiện tại`

9. Gửi thông tin tài khoản đến email của người yêu cầu.

Password hoặc `passwordHash` không được trả về trong API response.

## 3. Requirements

### 3.1. Input Validation

### Path Parameter: `id`

| Rule       | Requirement                |
| ---------- | -------------------------- |
| Type       | `string`                   |
| Required   | Yes                        |
| Format     | UUID                       |
| Whitespace | Không được có khoảng trắng |
| Nullable   | No                         |

`id` phải là UUID hợp lệ và tương ứng với `account_requests.id`.

### Authentication

API yêu cầu Access Token.

Header:

```http
Authorization: Bearer <access_token>
```

### Authorization

Chỉ user có:

```text
role = ADMIN
```

được phép gọi API.

User có:

```text
role = LECTURER
```

không được phép phê duyệt account request.

### 3.2. Business Rules

| ID                     | Rule                                                                               |
| ---------------------- | ---------------------------------------------------------------------------------- |
| BR-ACCOUNT-APPROVE-001 | Chỉ user có role`ADMIN` được phép approve account request                          |
| BR-ACCOUNT-APPROVE-002 | Account request phải tồn tại trước khi approve                                     |
| BR-ACCOUNT-APPROVE-003 | Chỉ account request có status`PENDING` mới được approve                            |
| BR-ACCOUNT-APPROVE-004 | Thông tin user mới được lấy từ account request                                     |
| BR-ACCOUNT-APPROVE-005 | `employeeCode` của user mới phải không trùng với user hiện có                      |
| BR-ACCOUNT-APPROVE-006 | `email` của user mới phải không trùng với user hiện có                             |
| BR-ACCOUNT-APPROVE-007 | User mới được tạo với role`LECTURER`                                               |
| BR-ACCOUNT-APPROVE-008 | User mới được tạo với status`ACTIVE`                                               |
| BR-ACCOUNT-APPROVE-009 | User mới phải có`mustChangePassword = true`                                        |
| BR-ACCOUNT-APPROVE-010 | Hệ thống phải sinh mật khẩu tạm thời cho user mới                                  |
| BR-ACCOUNT-APPROVE-011 | Plaintext password không được lưu vào database                                     |
| BR-ACCOUNT-APPROVE-012 | Chỉ`passwordHash` được lưu vào `users.passwordHash`                                |
| BR-ACCOUNT-APPROVE-013 | Account request được chuyển từ`PENDING` sang `APPROVED` sau khi approve thành công |
| BR-ACCOUNT-APPROVE-014 | `reviewedBy` phải lưu ID của Admin thực hiện approve                               |
| BR-ACCOUNT-APPROVE-015 | `reviewedAt` phải lưu thời điểm Admin approve request                              |
| BR-ACCOUNT-APPROVE-016 | Thông tin tài khoản được gửi đến email của account request                         |
| BR-ACCOUNT-APPROVE-017 | Password không được trả về API response                                            |
| BR-ACCOUNT-APPROVE-018 | Không được tạo thêm session khi cấp tài khoản                                      |

### Account Creation Mapping

Thông tin từ `account_requests` được sử dụng để tạo `users` như sau:

| `account_requests` | `users`        |
| ------------------ | -------------- |
| `employeeCode`     | `employeeCode` |
| `fullName`         | `fullName`     |
| `email`            | `email`        |
| `phone`            | `phone`        |
| `department`       | `department`   |

Các giá trị do hệ thống xác định:

| `users` Field        | Value                       |
| -------------------- | --------------------------- |
| `passwordHash`       | Hash của temporary password |
| `role`               | `LECTURER`                  |
| `status`             | `ACTIVE`                    |
| `mustChangePassword` | `true`                      |
| `createdAt`          | Current timestamp           |
| `updatedAt`          | Current timestamp           |

### Account Request Update

Sau khi tạo user thành công:

| Field             | Value                  |
| ----------------- | ---------------------- |
| `status`          | `APPROVED`             |
| `reviewedBy`      | Authenticated Admin ID |
| `reviewedAt`      | Current timestamp      |
| `rejectionReason` | `NULL`                 |

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/account-requests/{id}/approve
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description             |
| ------------- | -------- | ----------------------- | ----------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của Admin  |
| Content-Type  | Yes      | `application/json`      | Request body format     |
| Email Service | Yes      | External Email Service  | Gửi thông tin tài khoản |

### 4.3. Body

None.

API không yêu cầu request body.

Thông tin để tạo user được lấy từ `account_requests`.

### 4.4. Params

#### Path Parameter

| Parameter | Type   | Required | Description              |
| --------- | ------ | -------- | ------------------------ |
| `id`      | string | Yes      | UUID của account request |

Ví dụ:

```http
PATCH /api/v1/account-requests/550e8400-e29b-41d4-a716-446655440000/approve
```

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Account request approved successfully",
  "data": {
    "accountRequest": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "status": "APPROVED",
      "reviewedBy": "admin-user-uuid",
      "reviewedAt": "2026-09-13T08:00:00.000Z"
    },
    "user": {
      "id": "user-uuid",
      "employeeCode": "GV001",
      "fullName": "Nguyen Van A",
      "email": "lecturer01@utc.edu.vn",
      "role": "LECTURER",
      "status": "ACTIVE",
      "mustChangePassword": true
    },
    "email": {
      "sent": true
    }
  }
}
```

### Response Fields

| Field                       | Type    | Description                                    |
| --------------------------- | ------- | ---------------------------------------------- |
| `accountRequest.id`         | string  | ID của account request                         |
| `accountRequest.status`     | string  | Trạng thái mới của request                     |
| `accountRequest.reviewedBy` | string  | ID Admin xử lý                                 |
| `accountRequest.reviewedAt` | string  | Thời điểm approve                              |
| `user.id`                   | string  | ID user mới                                    |
| `user.employeeCode`         | string  | Mã cán bộ                                      |
| `user.fullName`             | string  | Họ tên                                         |
| `user.email`                | string  | Email tài khoản                                |
| `user.role`                 | string  | Role của user                                  |
| `user.status`               | string  | Trạng thái user                                |
| `user.mustChangePassword`   | boolean | User có bắt buộc đổi password hay không        |
| `email.sent`                | boolean | Email thông tin tài khoản đã được gửi hay chưa |

**Không trả về:**

- `password`
- `passwordHash`
- Access Token
- Refresh Token
- Session
- Security secret

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `id` bị thiếu.
- `id` không phải UUID hợp lệ.
- `id` chứa dữ liệu không đúng format.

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

- User đã xác thực nhưng `role` không phải `ADMIN`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.7. Account Inactive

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

### 5.8. Account Request Not Found

**HTTP Status:** `404 Not Found`

**When:**

- Account request với `id` được cung cấp không tồn tại.

**Response:**

```json
{
  "success": false,
  "message": "Account request not found"
}
```

### 5.9. Account Request Already Processed

**HTTP Status:** `409 Conflict`

**When:**

- Account request có `status = APPROVED`.
- Account request có `status = REJECTED`.

API chỉ cho phép approve request có:

```text
status = PENDING
```

**Response:**

```json
{
  "success": false,
  "message": "Account request has already been processed"
}
```

### 5.10. Employee Code Already Exists

**HTTP Status:** `409 Conflict`

**When:**

- `account_requests.employeeCode` đã tồn tại trong `users.employeeCode`.

**Response:**

```json
{
  "success": false,
  "message": "Employee code already exists"
}
```

### 5.11. Email Already Exists

**HTTP Status:** `409 Conflict`

**When:**

- `account_requests.email` đã tồn tại trong `users.email`.

**Response:**

```json
{
  "success": false,
  "message": "Email already exists"
}
```

### 5.12. Database Constraint Violation

**HTTP Status:** `409 Conflict`

**When:**

- Vi phạm unique constraint của `users.employeeCode`.
- Vi phạm unique constraint của `users.email`.
- Database phát hiện conflict khi tạo user.

**Response:**

```json
{
  "success": false,
  "message": "Account creation conflicts with existing data"
}
```

### 5.13. Email Delivery Failure

**HTTP Status:** `500 Internal Server Error`

**When:**

- User và account request đã được tạo/cập nhật thành công nhưng external email service không gửi được email thông tin tài khoản.

**Response:**

```json
{
  "success": false,
  "message": "Account was created but account information email could not be sent"
}
```

**Lưu ý:**

Lỗi gửi email xảy ra sau database transaction nên không được giả định rằng database có thể rollback theo email service.

Account request có thể đã ở trạng thái:

```text
APPROVED
```

và user có thể đã được tạo thành công mặc dù email thất bại.

### 5.14. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Unexpected application error.
- Database connection failure.
- Unexpected external service error.
- Unexpected error trong quá trình xử lý.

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
    A([Start]) --> B[Receive PATCH request]

    B --> C[Authenticate Access Token]

    C -->|Missing / Invalid / Expired| D[Return 401 Unauthorized]
    C -->|Authenticated| E[Check authenticated user]

    E -->|User does not exist| F[Return 401 Authenticated user no longer exists]
    E -->|User exists| G[Check user role]

    G -->|Role is not ADMIN| H[Return 403 Forbidden]
    G -->|Role is ADMIN| I[Check user status]

    I -->|INACTIVE| J[Return 403 Account inactive]
    I -->|ACTIVE| K[Validate path parameter id]

    K -->|Invalid UUID / Missing / Invalid format| L[Return 400 Validation failed]
    K -->|Valid| M[Find Account Request]

    M -->|Not found| N[Return 404 Account request not found]
    M -->|Found| O{Status = PENDING?}

    O -->|No| P[Return 409 Already processed]
    O -->|Yes| Q[Check employeeCode uniqueness]

    Q -->|Already exists| R[Return 409 Employee code already exists]
    Q -->|Available| S[Check email uniqueness]

    S -->|Already exists| T[Return 409 Email already exists]
    S -->|Available| U[Generate temporary password]

    U --> V[Hash temporary password]
    V --> W[Begin Database Transaction]

    W --> X[Create User]
    X --> Y[Update Account Request]

    Y --> Z[Commit Transaction]

    Z --> AA[Send account information email]

    AA -->|Success| AB[Return 200 OK]
    AA -->|Failure| AC[Return 500 Email delivery failure]

    D --> AD([End])
    F --> AD
    H --> AD
    J --> AD
    L --> AD
    N --> AD
    P --> AD
    R --> AD
    T --> AD
    AB --> AD
    AC --> AD
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Account Request Route
    participant Auth as Auth Middleware
    participant Role as Role Middleware
    participant Validator as Validator
    participant Controller as Account Request Controller
    participant Service as Account Request Service
    participant DB as Prisma / PostgreSQL
    participant Password as Password Utils
    participant Email as Email Service

    Admin->>Client: Approve account request
    Client->>Route: PATCH /api/v1/account-requests/{id}/approve

    Route->>Auth: Authenticate Access Token

    alt Authentication failed
        Auth-->>Client: 401 Unauthorized
    else Authentication successful
        Auth->>Role: Check authenticated user role

        alt Authenticated user no longer exists
            Auth-->>Client: 401 Authenticated user no longer exists
        else User exists
            alt User is not ADMIN
                Role-->>Client: 403 Forbidden
            else User is ADMIN
                Role->>Role: Check user status

                alt User is INACTIVE
                    Role-->>Client: 403 Account inactive
                else User is ACTIVE
                    Role->>Validator: Validate request params

                    alt Validation failed
                        Validator-->>Client: 400 Validation failed
                    else Validation successful
                        Validator->>Controller: next()
                        Controller->>Service: approveAccountRequest(id, adminId)

                        Service->>DB: Find account request by id
                        DB-->>Service: Account Request / null

                        alt Account request not found
                            Service-->>Controller: 404 Not Found
                            Controller-->>Client: 404 Account request not found
                        else Account request found
                            Service->>Service: Check status = PENDING

                            alt Request already processed
                                Service-->>Controller: 409 Conflict
                                Controller-->>Client: 409 Already processed
                            else Request is PENDING
                                Service->>DB: Check employeeCode
                                DB-->>Service: Existing User / null

                                alt Employee code already exists
                                    Service-->>Controller: 409 Conflict
                                    Controller-->>Client: 409 Employee code already exists
                                else Employee code available
                                    Service->>DB: Check email
                                    DB-->>Service: Existing User / null

                                    alt Email already exists
                                        Service-->>Controller: 409 Conflict
                                        Controller-->>Client: 409 Email already exists
                                    else Email available
                                        Service->>Password: Generate temporary password
                                        Password-->>Service: Temporary password

                                        Service->>Password: Hash temporary password
                                        Password-->>Service: passwordHash

                                        Service->>DB: BEGIN Transaction
                                        Service->>DB: Create User
                                        DB-->>Service: User created

                                        Service->>DB: Update Account Request
                                        DB-->>Service: Request approved

                                        Service->>DB: COMMIT Transaction

                                        Service->>Email: Send account information
                                        Email-->>Service: Email sent / failed

                                        alt Email sent successfully
                                            Service-->>Controller: Approval result
                                            Controller-->>Client: 200 OK
                                            Client-->>Admin: Account approved
                                        else Email delivery failed
                                            Service-->>Controller: Email delivery error
                                            Controller-->>Client: 500 Email delivery failure
                                        end
                                    end
                                end
                            end
                        end
                    end
                end
            end
        end
    end
```
