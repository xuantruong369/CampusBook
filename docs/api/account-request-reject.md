# Reject Account Request API

> Cho phép cán bộ quản lý từ chối một yêu cầu cấp tài khoản đang ở trạng thái `PENDING`. Sau khi từ chối thành công, hệ thống gửi email thông báo kết quả và lý do từ chối đến email của người yêu cầu.

## 1. Overview (Tổng quan)

| Field      | Value                                  |
| ---------- | -------------------------------------- |
| Feature ID | TBD                                    |
| Feature    | Account Request Management             |
| API        | Reject Account Request                 |
| Priority   | High                                   |
| Actor      | Admin                                  |
| Method     | PATCH                                  |
| Endpoint   | `/api/v1/account-requests/{id}/reject` |
| Status     | TODO                                   |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý (`ADMIN`) từ chối một yêu cầu cấp tài khoản của người dùng.

Khi từ chối thành công, hệ thống cập nhật yêu cầu trong bảng `account_requests`:

- `status` → `REJECTED`
- `reviewed_by` → ID của Admin đang thực hiện thao tác
- `reviewed_at` → thời điểm xử lý
- `rejection_reason` → lý do từ chối

Sau khi cập nhật thành công, hệ thống gửi email thông báo đến địa chỉ:

```text
account_requests.email
```

Email phải thông báo:

- Yêu cầu cấp tài khoản đã bị từ chối.
- Lý do từ chối.
- Thông tin cần thiết để người yêu cầu biết kết quả xử lý.

API không tạo bản ghi trong bảng `users` khi từ chối yêu cầu.

API cũng không tạo notification trong bảng `notifications` vì người yêu cầu chưa nhất thiết có tài khoản trong `users`.

## 3. Requirements

### 3.1. Input Validation

#### Path Parameter: `id`

| Rule       | Requirement                  |
| ---------- | ---------------------------- |
| Type       | `string`                     |
| Required   | Yes                          |
| Format     | UUID hợp lệ                  |
| Whitespace | Không được chứa khoảng trắng |

`id` phải tương ứng với `account_requests.id`.

#### Body: `rejectionReason`

| Rule         | Requirement                                  |
| ------------ | -------------------------------------------- |
| Type         | `string`                                     |
| Required     | Yes                                          |
| Nullable     | No                                           |
| Empty string | Không cho phép                               |
| Whitespace   | Không cho phép giá trị chỉ chứa khoảng trắng |
| Max length   | TBD                                          |

> Database khai báo `rejection_reason` là `TEXT NULL`, do đó Database không bắt buộc độ dài hoặc bắt buộc nhập lý do. API đề xuất yêu cầu Admin cung cấp lý do khi từ chối.

### 3.2. Business Rules

| ID                    | Rule                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| BR-ACCOUNT-REJECT-001 | Chỉ người dùng có role`ADMIN` mới được từ chối account request.                                   |
| BR-ACCOUNT-REJECT-002 | Account request phải tồn tại trước khi xử lý.                                                     |
| BR-ACCOUNT-REJECT-003 | Chỉ account request có`status = PENDING` mới được từ chối.                                        |
| BR-ACCOUNT-REJECT-004 | Khi từ chối,`status` phải được chuyển thành `REJECTED`.                                           |
| BR-ACCOUNT-REJECT-005 | `reviewed_by` phải được cập nhật bằng ID của Admin thực hiện thao tác.                            |
| BR-ACCOUNT-REJECT-006 | `reviewed_at` phải được cập nhật tại thời điểm xử lý.                                             |
| BR-ACCOUNT-REJECT-007 | `rejection_reason` phải được lưu cùng với kết quả từ chối.                                        |
| BR-ACCOUNT-REJECT-008 | Request đã`APPROVED` hoặc `REJECTED` không được từ chối lại.                                      |
| BR-ACCOUNT-REJECT-009 | Khi từ chối thành công, hệ thống phải gửi email thông báo đến`account_requests.email`.            |
| BR-ACCOUNT-REJECT-010 | Email phải chứa kết quả từ chối và lý do từ chối.                                                 |
| BR-ACCOUNT-REJECT-011 | Không tạo User khi account request bị từ chối.                                                    |
| BR-ACCOUNT-REJECT-012 | Không sử dụng`notifications` để thông báo cho người yêu cầu vì account request chưa có `user_id`. |

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/account-requests/{id}/reject
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                         |
| ------------- | -------- | ----------------------- | ----------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của Admin              |
| Content-Type  | Yes      | `application/json`      | Định dạng request body              |
| Email Service | Yes      | TBD                     | Service dùng để gửi email thông báo |

Access Token phải xác định được user hiện tại.

API chỉ cho phép:

```text
role = ADMIN
```

### 4.3. Body

```json
{
  "rejectionReason": "Thông tin đăng ký chưa đầy đủ."
}
```

| Field             | Type   | Required | Description                         |
| ----------------- | ------ | -------- | ----------------------------------- |
| `rejectionReason` | string | Yes      | Lý do từ chối yêu cầu cấp tài khoản |

### 4.4. Params

#### `id`

| Field | Type | Required | Description                        |
| ----- | ---- | -------- | ---------------------------------- |
| `id`  | UUID | Yes      | ID của account request cần từ chối |

Ví dụ:

```http
PATCH /api/v1/account-requests/550e8400-e29b-41d4-a716-446655440000/reject
```

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Account request rejected successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "employeeCode": "GV004",
    "fullName": "Nguyen Van A",
    "email": "nguyenvana@utc.edu.vn",
    "phone": "0901234567",
    "department": "Khoa Công nghệ thông tin",
    "status": "REJECTED",
    "reviewedBy": "admin-user-uuid",
    "reviewedAt": "2026-09-13T16:30:00.000Z",
    "rejectionReason": "Thông tin đăng ký chưa đầy đủ.",
    "createdAt": "2026-09-13T15:00:00.000Z"
  }
}
```

| Field             | Type        | Description               |
| ----------------- | ----------- | ------------------------- |
| `id`              | string      | ID account request        |
| `employeeCode`    | string      | Mã cán bộ                 |
| `fullName`        | string      | Họ tên người yêu cầu      |
| `email`           | string      | Email người yêu cầu       |
| `phone`           | string/null | Số điện thoại             |
| `department`      | string/null | Khoa / bộ môn             |
| `status`          | string      | Trạng thái mới,`REJECTED` |
| `reviewedBy`      | string      | ID Admin đã xử lý         |
| `reviewedAt`      | string      | Thời điểm xử lý           |
| `rejectionReason` | string      | Lý do từ chối             |
| `createdAt`       | string      | Thời điểm tạo request     |

Không trả về:

- Password
- Password hash
- Access Token
- Refresh Token
- Secret
- Thông tin bảo mật nội bộ

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `id` không phải UUID hợp lệ.
- `rejectionReason` không được cung cấp.
- `rejectionReason` không phải string.
- `rejectionReason` là chuỗi rỗng.
- `rejectionReason` chỉ chứa whitespace.
- `rejectionReason` vượt quá giới hạn validation được quy định.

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

- Access token hợp lệ nhưng user tương ứng không còn tồn tại trong bảng `users`.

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

- User đã xác thực nhưng có `status = INACTIVE`.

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

- Không tồn tại `account_requests` với `id` được cung cấp.

**Response:**

```json
{
  "success": false,
  "message": "Account request not found"
}
```

### 5.9. Account Request Cannot Be Rejected

**HTTP Status:** `409 Conflict`

**When:**

- Account request có `status = APPROVED`.
- Account request có `status = REJECTED`.

Chỉ request có:

```text
status = PENDING
```

mới được phép reject.

**Response:**

```json
{
  "success": false,
  "message": "Account request cannot be rejected in its current status"
}
```

### 5.10. Email Notification Failed

**HTTP Status:** `500 Internal Server Error`

**When:**

- Account request đã được cập nhật thành `REJECTED` nhưng email service không thể gửi email thông báo.

**Response:**

```json
{
  "success": false,
  "message": "Account request rejected but notification email could not be sent"
}
```

> **Design Decision:** Việc xử lý transaction giữa Database và Email Service là vấn đề quan trọng. Database transaction không thể rollback email đã gửi. Vì vậy implementation cần xác định rõ strategy retry/email queue nếu hệ thống yêu cầu đảm bảo gửi email. Chi tiết này là **TBD** vì Database Design hiện tại không có bảng email queue/outbox.

### 5.11. Database Constraint Violation

**HTTP Status:** `409 Conflict`

**When:**

- Việc cập nhật dữ liệu vi phạm database constraint.

**Response:**

```json
{
  "success": false,
  "message": "Database constraint violation"
}
```

### 5.12. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database không khả dụng.
- Email service xảy ra lỗi ngoài phạm vi xử lý.
- Lỗi hệ thống không được xử lý.
- Lỗi ngoài các trường hợp được định nghĩa ở trên.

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
    A([Start]) --> B[Receive PATCH Request]

    B --> C[Authenticate Access Token]

    C -->|Không có Authorization header / Bearer token thiếu| D["401 Unauthorized<br/>Authentication token is required"]
    C -->|Access Token không hợp lệ hoặc hết hạn| E["401 Unauthorized<br/>Invalid or expired access token"]
    C -->|Access Token hợp lệ| F[Kiểm tra Authenticated User]

    F -->|User không còn tồn tại| G["401 Unauthorized<br/>Authenticated user no longer exists"]
    F -->|req.user không tồn tại| H["401 Unauthorized<br/>Unauthorized"]
    F -->|User tồn tại| I[Kiểm tra User Status]

    I -->|status = INACTIVE| J["403 Forbidden<br/>User account is inactive"]
    I -->|status = ACTIVE| K[Kiểm tra User Role]

    K -->|role != ADMIN| L["403 Forbidden<br/>You do not have permission to access this resource"]
    K -->|role = ADMIN| M[Validate Path Parameter và Request Body]

    M -->|id không phải UUID| N["400 Bad Request<br/>Validation failed"]
    M -->|rejectionReason thiếu / không phải string / rỗng / whitespace / vượt max length| N

    M -->|Valid| O[Find Account Request by ID]

    O -->|Không tồn tại| P["404 Not Found<br/>Account request not found"]
    O -->|Tồn tại| Q{Status = PENDING?}

    Q -->|APPROVED hoặc REJECTED| R["409 Conflict<br/>Account request cannot be rejected in its current status"]
    Q -->|PENDING| S[Update Account Request]

    S --> T["status = REJECTED"]
    T --> U["reviewed_by = Current Admin"]
    U --> V["reviewed_at = Current Time"]
    V --> W["rejection_reason = Request Body"]

    W --> X[Send Rejection Email]

    X -->|Email gửi thất bại| Y["500 Internal Server Error<br/>Account request rejected but notification email could not be sent"]
    X -->|Email gửi thành công| Z["200 OK<br/>Account request rejected successfully"]

    S -->|Database Constraint Violation| AA["409 Conflict<br/>Database constraint violation"]
    S -->|Database/System Error| AB["500 Internal Server Error<br/>Internal server error"]

    D --> AC([End])
    E --> AC
    G --> AC
    H --> AC
    J --> AC
    L --> AC
    N --> AC
    P --> AC
    R --> AC
    Y --> AC
    Z --> AC
    AA --> AC
    AB --> AC
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Account Request Route
    participant Auth as Auth Middleware
    participant Role as Role Middleware
    participant Validator as Account Request Validator
    participant Controller as Account Request Controller
    participant Service as Account Request Service
    participant DB as Prisma / PostgreSQL
    participant Email as Email Service

    Admin->>Client: Nhập rejectionReason
    Client->>Route: PATCH /api/v1/account-requests/{id}/reject

    Route->>Auth: Authenticate Access Token

    alt Không có Authorization header / Bearer token thiếu
        Auth-->>Client: 401 Unauthorized
        Note right of Auth: "Authentication token is required"
    else Access Token không hợp lệ hoặc hết hạn
        Auth-->>Client: 401 Unauthorized
        Note right of Auth: "Invalid or expired access token"
    else Access Token hợp lệ
        Auth->>Auth: Kiểm tra authenticated user

        alt User không còn tồn tại
            Auth-->>Client: 401 Unauthorized
            Note right of Auth: "Authenticated user no longer exists"
        else req.user không tồn tại
            Auth-->>Client: 401 Unauthorized
            Note right of Auth: "Unauthorized"
        else User tồn tại
            Auth->>Auth: Kiểm tra status

            alt User status = INACTIVE
                Auth-->>Client: 403 Forbidden
                Note right of Auth: "User account is inactive"
            else User status = ACTIVE
                Auth->>Role: Kiểm tra role

                alt User role != ADMIN
                    Role-->>Client: 403 Forbidden
                    Note right of Role: "You do not have permission to access this resource"
                else User role = ADMIN
                    Role->>Validator: Validate params + body

                    alt Validation thất bại
                        Validator-->>Client: 400 Bad Request
                        Note right of Validator: "Validation failed"
                    else Validation thành công
                        Validator->>Controller: next()

                        Controller->>Service: rejectAccountRequest(id, rejectionReason, adminId)

                        Service->>DB: Find account request by id

                        alt Account request không tồn tại
                            DB-->>Service: null
                            Service-->>Controller: 404 Not Found
                            Note right of Controller: "Account request not found"
                            Controller-->>Client: 404 Not Found
                        else Account request tồn tại
                            DB-->>Service: Account Request

                            Service->>Service: Kiểm tra status

                            alt Status = APPROVED hoặc REJECTED
                                Service-->>Controller: 409 Conflict
                                Note right of Controller: "Account request cannot be rejected in its current status"
                                Controller-->>Client: 409 Conflict
                            else Status = PENDING

                                Service->>DB: Update Account Request
                                Note right of DB: status = REJECTED
                                Note right of DB: reviewed_by = adminId
                                Note right of DB: reviewed_at = current time
                                Note right of DB: rejection_reason = rejectionReason

                                alt Database Constraint Violation
                                    DB-->>Service: Constraint Error
                                    Service-->>Controller: 409 Conflict
                                    Note right of Controller: "Database constraint violation"
                                    Controller-->>Client: 409 Conflict
                                else Database Update thành công
                                    DB-->>Service: Updated Account Request

                                    Service->>Email: Send rejection email
                                    Note right of Email: Recipient = account_requests.email
                                    Note right of Email: Include rejection result and rejection reason

                                    alt Email gửi thất bại
                                        Email-->>Service: Email delivery failed
                                        Service-->>Controller: Email notification error
                                        Controller-->>Client: 500 Internal Server Error
                                        Note right of Controller: "Account request rejected but notification email could not be sent"
                                    else Email gửi thành công
                                        Email-->>Service: Email sent
                                        Service-->>Controller: Rejected Account Request
                                        Controller-->>Client: 200 OK
                                        Note right of Client: "Account request rejected successfully"
                                        Client-->>Admin: Hiển thị kết quả từ chối
                                    end
                                end
                            end
                        end
                    end
                end
            end
        end
    end

    Note over Service,DB: Nếu xảy ra lỗi hệ thống ngoài các trường hợp trên
    Service-->>Controller: 500 Internal Server Error
    Note right of Controller: "Internal server error"
    Controller-->>Client: 500 Internal Server Error
```
