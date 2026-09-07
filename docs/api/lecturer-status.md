# Update Lecturer Status API

> Cho phép quản trị viên khóa hoặc mở tài khoản của giảng viên.

## 1. Overview (Tổng quan)

| Field      | Value                           |
| ---------- | ------------------------------- |
| Feature ID | UC-XX                           |
| Feature    | Lecturer Management             |
| API        | Update Lecturer Status          |
| Priority   | High                            |
| Actor      | Admin                           |
| Method     | PATCH                           |
| Endpoint   | `/api/v1/lecturers/{id}/status` |
| Status     | Updated                         |

### Database Mapping

API sử dụng bảng `users`.

| API Field | Database Field | Type       | Description          |
| --------- | -------------- | ---------- | -------------------- |
| `id`      | `id`           | UUID       | ID giảng viên        |
| `status`  | `status`       | UserStatus | Trạng thái tài khoản |

Database định nghĩa:

```text
UserRole:
- LECTURER
- ADMIN

UserStatus:
- ACTIVE
- INACTIVE
```

`users.id` là UUID primary key, `role` sử dụng `UserRole`, và `status` sử dụng `UserStatus`.

---

## 2. Purpose (Mục đích)

Cho phép `ADMIN` thay đổi trạng thái tài khoản của một giảng viên.

API hỗ trợ hai thao tác:

```text
ACTIVE → INACTIVE
```

Khóa tài khoản giảng viên.

```text
INACTIVE → ACTIVE
```

Mở lại tài khoản giảng viên.

Khi tài khoản có trạng thái `INACTIVE`, giảng viên không được phép đăng nhập hoặc tiếp tục sử dụng các chức năng yêu cầu tài khoản hoạt động.

Database hiện tại sử dụng `status` để biểu diễn trạng thái tài khoản và không có một bảng riêng cho tài khoản giảng viên. Giảng viên và cán bộ quản lý đều được lưu trong bảng `users`.

---

# 3. Requirements

## 3.1. Input Validation

### `id`

| Rule     | Requirement    |
| -------- | -------------- |
| Type     | `string`       |
| Required | Yes            |
| Location | Path parameter |
| Format   | UUID           |
| Nullable | No             |

`id` phải là UUID hợp lệ tương ứng với `users.id`.

---

### `status`

| Rule           | Requirement          |
| -------------- | -------------------- |
| Type           | `string`             |
| Required       | Yes                  |
| Nullable       | No                   |
| Allowed Values | `ACTIVE`, `INACTIVE` |

`status` phải thuộc enum `UserStatus` được định nghĩa trong Database.

Không được truyền giá trị khác:

```text
ACTIVE
INACTIVE
```

Ví dụ không hợp lệ:

```json
{
  "status": "LOCKED"
}
```

```json
{
  "status": "DISABLED"
}
```

Database hiện không định nghĩa các trạng thái `LOCKED`, `DISABLED` hoặc trạng thái nào khác.

---

## Request Body

Body phải là JSON object.

Ví dụ hợp lệ:

```json
{
  "status": "INACTIVE"
}
```

hoặc:

```json
{
  "status": "ACTIVE"
}
```

### Quy định về `role`

API **không cho phép thay đổi `role`**.

Request chỉ được phép cung cấp field:

```text
status
```

Không hỗ trợ request:

```json
{
  "status": "INACTIVE",
  "role": "ADMIN"
}
```

API này chỉ chịu trách nhiệm thay đổi `status`.

Nếu request chứa `role`, API phải từ chối request theo cơ chế validation của API và **không được cập nhật `users.role`**.

---

# 3.2. Business Rules

| ID                     | Rule                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| BR-LECTURER-STATUS-001 | Chỉ người dùng có role`ADMIN` được phép thay đổi trạng thái tài khoản giảng viên.                                |
| BR-LECTURER-STATUS-002 | User được yêu cầu thay đổi trạng thái phải tồn tại.                                                              |
| BR-LECTURER-STATUS-003 | User được yêu cầu thay đổi trạng thái phải có role`LECTURER`.                                                    |
| BR-LECTURER-STATUS-004 | Trạng thái mới chỉ được phép là`ACTIVE` hoặc `INACTIVE`.                                                         |
| BR-LECTURER-STATUS-005 | Nếu trạng thái mới giống trạng thái hiện tại, API trả`200 OK` và không thực hiện thay đổi dữ liệu.               |
| BR-LECTURER-STATUS-006 | Khi tài khoản chuyển sang`INACTIVE`, tài khoản không được phép đăng nhập.                                        |
| BR-LECTURER-STATUS-007 | Khi tài khoản chuyển sang`INACTIVE`, các session đang hoạt động của tài khoản nên được thu hồi (revoke).         |
| BR-LECTURER-STATUS-008 | Khi tài khoản chuyển sang`ACTIVE`, tài khoản có thể đăng nhập lại nếu các điều kiện đăng nhập khác được đáp ứng. |
| BR-LECTURER-STATUS-009 | API không được thay đổi`role` của user; request chỉ được phép cập nhật `status`.                                 |
| BR-LECTURER-STATUS-010 | API chỉ thay đổi trạng thái tài khoản và không được thay đổi các thông tin khác của user.                        |

---

## Giải thích Business Rules

### BR-LECTURER-STATUS-001

API thực hiện thao tác quản trị tài khoản nên yêu cầu `ADMIN`.

Database chỉ định nghĩa hai role:

```text
LECTURER
ADMIN
```

Do đó không tạo thêm role mới như `MANAGER`, `STAFF` hoặc `SUPER_ADMIN`.

### BR-LECTURER-STATUS-003

Endpoint sử dụng:

```text
/lecturers/{id}
```

vì vậy resource mục tiêu được xác định là giảng viên.

Do Database lưu cả giảng viên và cán bộ quản lý trong cùng bảng `users`, hệ thống bắt buộc kiểm tra:

```text
user.role === LECTURER
```

Nếu user có:

```text
role = ADMIN
```

thì API **không được phép** thay đổi trạng thái của user đó.

### BR-LECTURER-STATUS-005

Request lặp lại với cùng status phải được xử lý theo nguyên tắc **idempotent**.

Ví dụ:

```text
Current status = ACTIVE
Request status = ACTIVE
```

Kết quả:

```text
200 OK
```

Không thực hiện database update.

Tương tự:

```text
Current status = INACTIVE
Request status = INACTIVE
```

Kết quả:

```text
200 OK
```

Không thực hiện database update.

### BR-LECTURER-STATUS-007

Khi tài khoản chuyển sang:

```text
ACTIVE → INACTIVE
```

hệ thống nên revoke các session đang hoạt động của lecturer.

Database có bảng `sessions` liên kết với `users`:

```text
USERS 1:N SESSIONS
```

và `sessions` có:

```text
revoked_at
```

Do đó khi khóa tài khoản, hệ thống có thể cập nhật `revoked_at` cho các session đang hoạt động.

Rule này hiện được đánh dấu **Proposed** vì Database Design chưa quy định đây là requirement bắt buộc.

### BR-LECTURER-STATUS-009

API chỉ cập nhật:

```text
users.status
```

API **không được cập nhật**:

```text
users.role
```

và không cho phép request sử dụng endpoint này để chuyển:

```text
LECTURER → ADMIN
```

hoặc:

```text
ADMIN → LECTURER
```

---

# 4. API Specification

## 4.1. Endpoint

```http
PATCH /api/v1/lecturers/{id}/status
```

---

## 4.2. Required Configuration

| Requirement   | Required | Value                  | Description            |
| ------------- | -------- | ---------------------- | ---------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token của Admin |
| Content-Type  | Yes      | `application/json`     | Định dạng request body |

Ví dụ:

```http
Authorization: Bearer eyJ...
Content-Type: application/json
```

Request phải được gửi bởi user có:

```text
role = ADMIN
```

---

# 4.3. Body

```json
{
  "status": "INACTIVE"
}
```

| Field    | Type   | Required | Description                  |
| -------- | ------ | -------- | ---------------------------- |
| `status` | string | Yes      | Trạng thái mới của tài khoản |

Allowed values:

```text
ACTIVE
INACTIVE
```

### Khóa tài khoản

```json
{
  "status": "INACTIVE"
}
```

### Mở tài khoản

```json
{
  "status": "ACTIVE"
}
```

### Không cho phép thay đổi role

Không hỗ trợ:

```json
{
  "status": "INACTIVE",
  "role": "ADMIN"
}
```

API này chỉ chịu trách nhiệm thay đổi:

```text
status
```

`role` không phải field được phép cập nhật.

---

# 4.4. Params

## `id`

| Field | Type   | Required | Description         |
| ----- | ------ | -------- | ------------------- |
| `id`  | string | Yes      | UUID của giảng viên |

Ví dụ:

```http
PATCH /api/v1/lecturers/550e8400-e29b-41d4-a716-446655440000/status
```

---

# 4.5. Query

None.

# 4.6. Success Response

**HTTP Status:** `200 OK`

Ví dụ khi khóa tài khoản:

```json
{
  "success": true,
  "message": "Lecturer account status updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "INACTIVE"
  }
}
```

Ví dụ khi mở tài khoản:

```json
{
  "success": true,
  "message": "Lecturer account status updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "ACTIVE"
  }
}
```

### Request lặp lại với cùng status

Nếu trạng thái hiện tại đã giống trạng thái yêu cầu:

```text
ACTIVE → ACTIVE
```

hoặc:

```text
INACTIVE → INACTIVE
```

API vẫn trả:

```text
200 OK
```

Response:

```json
{
  "success": true,
  "message": "Lecturer account status updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "INACTIVE"
  }
}
```

Không trả:

```text
409 Conflict
```

và không thực hiện database update khi status không thay đổi.

---

## Response Fields

| Field         | Type    | Description                 |
| ------------- | ------- | --------------------------- |
| `success`     | boolean | Cho biết request thành công |
| `message`     | string  | Thông báo kết quả           |
| `data.id`     | string  | UUID của giảng viên         |
| `data.status` | string  | Trạng thái mới              |

Không trả về:

```text
passwordHash
```

hoặc các thông tin bảo mật khác của user.

---

# 5. Error Responses

## 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

### When

- `id` không phải UUID hợp lệ.
- `status` bị bỏ trống.
- `status` không phải string.
- `status` không thuộc `ACTIVE`, `INACTIVE`.
- Request body không đúng cấu trúc yêu cầu.
- Request chứa field không được phép cập nhật như `role`.

Ví dụ:

```json
{
  "status": "LOCKED"
}
```

Hoặc:

```json
{
  "status": "INACTIVE",
  "role": "ADMIN"
}
```

### Response

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

# 5.2. Authentication Error — Missing Token

**HTTP Status:** `401 Unauthorized`

### When

- Không có `Authorization` header.
- `Authorization` header không bắt đầu bằng `Bearer `.
- Bearer token bị thiếu hoặc rỗng.

### Response

```json
{
  "success": false,
  "message": "Authentication token is required"
}
```

---

# 5.3. Authentication Error — Invalid Token

**HTTP Status:** `401 Unauthorized`

### When

- Access Token không hợp lệ.
- Access Token đã hết hạn.

### Response

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

---

# 5.4. Authenticated User No Longer Exists

**HTTP Status:** `401 Unauthorized`

### When

- Access Token hợp lệ.
- Nhưng user tương ứng với Access Token không còn tồn tại trong database.

### Response

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

---

# 5.5. Unauthorized

**HTTP Status:** `401 Unauthorized`

### When

`req.user` không tồn tại, nghĩa là request chưa được xác thực.

### Response

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

---

# 5.6. Authorization Error

**HTTP Status:** `403 Forbidden`

### When

User đã được xác thực nhưng:

```text
role != ADMIN
```

Chỉ `ADMIN` mới được phép gọi API thay đổi trạng thái lecturer.

### Response

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

---

# 5.7. Target Lecturer Not Found

**HTTP Status:** `404 Not Found`

### When

User với `id` được yêu cầu không tồn tại.

### Response

```json
{
  "success": false,
  "message": "Lecturer not found"
}
```

---

# 5.8. Target User Is Not a Lecturer

**HTTP Status:** `404 Not Found`

### When

User tồn tại nhưng:

```text
role != LECTURER
```

Ví dụ:

```text
role = ADMIN
```

Endpoint:

```text
/lecturers/{id}/status
```

**chỉ được phép tác động đến user có `role = LECTURER`**.

Do đó nếu ID thuộc về `ADMIN` hoặc user có role khác `LECTURER`, API trả:

```text
404 Not Found
```

Đề xuất sử dụng `404` thay vì `403` để API không cần tiết lộ rằng ID đó thuộc về một user khác role.

### Response

```json
{
  "success": false,
  "message": "Lecturer not found"
}
```

---

# 5.9. Idempotent Status Update

**HTTP Status:** `200 OK`

### When

Trạng thái yêu cầu giống với trạng thái hiện tại.

Ví dụ:

User hiện tại:

```text
status = INACTIVE
```

Request:

```json
{
  "status": "INACTIVE"
}
```

### Response

```json
{
  "success": true,
  "message": "Lecturer account status updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "INACTIVE"
  }
}
```

Tương tự:

```text
ACTIVE → ACTIVE
→ 200 OK

INACTIVE → INACTIVE
→ 200 OK
```

Đây là hành vi **idempotent**: gửi lại cùng một request không tạo ra lỗi và không làm thay đổi trạng thái đã có.

Không sử dụng `409 Conflict` cho trường hợp trạng thái mới giống trạng thái hiện tại.

---

# 5.10. Inactive Authenticated Account

**HTTP Status:** `403 Forbidden`

### When

- Request được gửi bởi user có trạng thái `INACTIVE`.
- Hệ thống kiểm tra trạng thái tài khoản trong authentication flow.

### Response

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

---

# 5.11. Database Constraint Violation

**HTTP Status:** `409 Conflict`

### When

Database từ chối thao tác do vi phạm constraint liên quan đến dữ liệu.

### Response

```json
{
  "success": false,
  "message": "Unable to update lecturer account status"
}
```

---

# 5.12. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

### When

- Lỗi không mong muốn xảy ra trong quá trình xử lý request.
- Database hoặc dependency gặp lỗi ngoài các trường hợp đã xác định.

### Response

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

Không trả về:

```text
stack trace
database error
SQL statement
password
token
secret
```

---

# 6. Diagrams

## 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive PATCH Request]

    B --> C[Validate Path Parameter and Request Body]

    C -->|Invalid| D[Return 400 Bad Request]

    C -->|Valid| E[Authenticate Access Token]

    E -->|Authentication Failed| F[Return 401 Unauthorized]

    E -->|Authenticated| G[Check User Role]

    G -->|Not ADMIN| H[Return 403 Forbidden]

    G -->|ADMIN| I[Find User by ID]

    I -->|Not Found| J[Return 404 Lecturer Not Found]

    I -->|Found| K{User role = LECTURER?}

    K -->|No| J

    K -->|Yes| L[Compare Current Status with Requested Status]

    L -->|Same Status| M[Return 200 OK - No Update]

    L -->|Different Status| N[Update users.status]

    N -->|Status = INACTIVE| O[Revoke Active Sessions]

    N -->|Status = ACTIVE| P[Keep Account Active]

    O --> Q[Return 200 OK]

    P --> Q

    D --> R([End])
    F --> R
    H --> R
    J --> R
    M --> R
    Q --> R
```

### Ghi chú về `Revoke Active Sessions`

Khi tài khoản chuyển từ:

```text
ACTIVE → INACTIVE
```

hệ thống nên thực hiện:

```text
Revoke Active Sessions
```

bằng cách cập nhật `sessions.revoked_at` đối với các session đang hoạt động của user.

Mục đích là ngăn việc người dùng tiếp tục sử dụng refresh session cũ sau khi tài khoản đã bị khóa.

Bước này là **Proposed** theo thiết kế hiện tại.

---

# 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Lecturer Route
    participant Auth as Auth Middleware
    participant Role as Authorization Middleware
    participant Validator as Status Validator
    participant Controller as Lecturer Controller
    participant Service as Lecturer Service
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Chọn khóa / mở tài khoản

    Client->>Route: PATCH /api/v1/lecturers/{id}/status

    Route->>Auth: Kiểm tra Access Token

    alt Authentication thất bại
        Auth-->>Client: 401 Unauthorized

    else Authentication thành công

        Auth->>Role: Kiểm tra role

        alt Không phải ADMIN
            Role-->>Client: 403 Forbidden

        else ADMIN

            Role->>Validator: Validate request

            alt Validation thất bại
                Validator-->>Client: 400 Bad Request

            else Validation thành công

                Validator->>Controller: next()

                Controller->>Service: updateLecturerStatus(id, status)

                Service->>DB: Tìm user theo id

                DB-->>Service: User / null

                alt User không tồn tại
                    Service-->>Controller: Lecturer not found
                    Controller-->>Client: 404 Not Found

                else User tồn tại

                    Service->>Service: Kiểm tra role = LECTURER

                    alt User không phải Lecturer
                        Service-->>Controller: Lecturer not found
                        Controller-->>Client: 404 Not Found

                    else User là Lecturer

                        Service->>Service: So sánh status hiện tại

                        alt Status không thay đổi
                            Service-->>Controller: Current status
                            Controller-->>Client: 200 OK

                        else Status thay đổi

                            Service->>DB: Update users.status

                            alt New status = INACTIVE

                                Service->>DB: Revoke active sessions
                                DB-->>Service: Sessions revoked

                            else New status = ACTIVE

                                Service->>Service: Keep account active

                            end

                            DB-->>Service: Updated User
                            Service-->>Controller: Updated status
                            Controller-->>Client: 200 OK

                        end
                    end
                end
            end
        end
    end

    Client-->>Admin: Hiển thị kết quả
```
