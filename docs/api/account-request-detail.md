# Get Account Request API

> Cho phép cán bộ quản lý xem chi tiết một yêu cầu cấp tài khoản trong hệ thống CampusBook.

## 1. Overview (Tổng quan)

| Field      | Value                           |
| ---------- | ------------------------------- |
| Feature ID | TBD                             |
| Feature    | Account Request Management      |
| API        | Get Account Request Detail      |
| Priority   | High                            |
| Actor      | Admin                           |
| Method     | GET                             |
| Endpoint   | `/api/v1/account-requests/{id}` |
| Status     | TODO                            |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý xem chi tiết một yêu cầu cấp tài khoản dựa trên `id` của yêu cầu.

API trả về các thông tin của yêu cầu trong bảng `account_requests`, bao gồm:

- Thông tin người yêu cầu.
- Trạng thái yêu cầu.
- Thông tin Admin đã xử lý nếu yêu cầu đã được xử lý.
- Thời điểm xử lý.
- Lý do từ chối nếu có.
- Thời điểm tạo yêu cầu.

API không trả về thông tin bảo mật như mật khẩu hoặc password hash vì bảng `account_requests` không lưu các thông tin này.

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule     | Requirement    |
| -------- | -------------- |
| Type     | `string`       |
| Required | Yes            |
| Format   | UUID hợp lệ    |
| Location | Path Parameter |

`id` phải là UUID hợp lệ và được sử dụng để xác định bản ghi trong bảng `account_requests`.

### 3.2. Business Rules

| ID                     | Rule                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| BR-ACCOUNT-REQUEST-001 | Chỉ user có role`ADMIN` được phép xem chi tiết account request.                               |
| BR-ACCOUNT-REQUEST-002 | Account request được truy vấn bằng`account_requests.id`.                                      |
| BR-ACCOUNT-REQUEST-003 | Account request phải tồn tại; nếu không tồn tại API trả về`404 Not Found`.                    |
| BR-ACCOUNT-REQUEST-004 | API được phép xem account request ở tất cả các trạng thái`PENDING`, `APPROVED` và `REJECTED`. |
| BR-ACCOUNT-REQUEST-005 | Nếu`reviewed_by` là `NULL`, `reviewedBy` trong response phải là `null`.                       |
| BR-ACCOUNT-REQUEST-006 | Nếu`reviewed_by` có giá trị, `reviewedBy` phải chứa ID của user đã xử lý yêu cầu.             |
| BR-ACCOUNT-REQUEST-007 | API không được trả về thông tin xác thực hoặc dữ liệu bảo mật không thuộc account request.    |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/account-requests/{id}
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                       |
| ------------- | -------- | ----------------------- | --------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | JWT Access Token                  |
| Content-Type  | No       | None                    | GET request không có request body |

### 4.3. Body

None.

### 4.4. Params

#### Path Parameter: `id`

```text
GET /api/v1/account-requests/550e8400-e29b-41d4-a716-446655440000
```

| Field | Type   | Required | Description              |
| ----- | ------ | -------- | ------------------------ |
| `id`  | string | Yes      | UUID của account request |

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Account request retrieved successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "employeeCode": "GV004",
    "fullName": "Nguyen Van A",
    "email": "nguyenvana@utc.edu.vn",
    "phone": "0912345678",
    "department": "Cong nghe thong tin",
    "status": "PENDING",
    "reviewedBy": null,
    "reviewedAt": null,
    "rejectionReason": null,
    "createdAt": "2026-09-13T07:00:00.000Z"
  }
}
```

| Field                  | Type    | Nullable | Description                                  |
| ---------------------- | ------- | -------- | -------------------------------------------- |
| `success`              | boolean | No       | Trạng thái xử lý API                         |
| `message`              | string  | No       | Thông báo kết quả                            |
| `data.id`              | string  | No       | ID của account request                       |
| `data.employeeCode`    | string  | No       | Mã cán bộ / giảng viên                       |
| `data.fullName`        | string  | No       | Họ và tên người yêu cầu                      |
| `data.email`           | string  | No       | Email người yêu cầu                          |
| `data.phone`           | string  | Yes      | Số điện thoại                                |
| `data.department`      | string  | Yes      | Khoa / bộ môn                                |
| `data.status`          | string  | No       | Trạng thái:`PENDING`, `APPROVED`, `REJECTED` |
| `data.reviewedBy`      | string  | Yes      | ID Admin đã xử lý yêu cầu                    |
| `data.reviewedAt`      | string  | Yes      | Thời điểm xử lý yêu cầu                      |
| `data.rejectionReason` | string  | Yes      | Lý do từ chối                                |
| `data.createdAt`       | string  | No       | Thời điểm gửi yêu cầu                        |

### Response theo trạng thái

#### Account Request đang `PENDING`

```json
{
  "status": "PENDING",
  "reviewedBy": null,
  "reviewedAt": null,
  "rejectionReason": null
}
```

#### Account Request đã `APPROVED`

```json
{
  "status": "APPROVED",
  "reviewedBy": "7b9f2c5e-1234-4567-8901-123456789abc",
  "reviewedAt": "2026-09-13T08:00:00.000Z",
  "rejectionReason": null
}
```

#### Account Request đã `REJECTED`

```json
{
  "status": "REJECTED",
  "reviewedBy": "7b9f2c5e-1234-4567-8901-123456789abc",
  "reviewedAt": "2026-09-13T08:00:00.000Z",
  "rejectionReason": "Thong tin khong hop le"
}
```

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `id` có giá trị nhưng không phải UUID hợp lệ.
- `id` không đúng định dạng theo validation schema.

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

- User đã xác thực nhưng tài khoản có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.8. Route Not Found

**HTTP Status:** `404 Not Found`

**When:**

- `id` bị thiếu trong path.
- URL không match với route `/api/v1/account-requests/:id`.
- Endpoint không tồn tại.

**Example:**

```http
GET /api/v1/account-requests/
```

**Response:**

```json
{
  "success": false,
  "message": "Route not found"
}
```

### 5.8. Account Request Not Found

**HTTP Status:** `404 Not Found`

**When:**

- Không tồn tại account request có `id` được yêu cầu.

**Response:**

```json
{
  "success": false,
  "message": "Account request not found"
}
```

### 5.9. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Xảy ra lỗi không mong muốn trong quá trình xử lý request.
- Database hoặc dependency gặp lỗi ngoài các trường hợp đã được xác định.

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
    A([Start]) --> B[Receive GET request]
    B --> C[Authenticate JWT]

    C -->|No token| D[Return 401 Authentication token is required]
    C -->|Invalid or expired token| E[Return 401 Invalid or expired access token]
    C -->|User not found| F[Return 401 Authenticated user no longer exists]
    C -->|req.user missing| G[Return 401 Unauthorized]
    C -->|Authenticated| H{User status = ACTIVE?}

    H -->|No| I[Return 403 User account is inactive]
    H -->|Yes| J{Role = ADMIN?}

    J -->|No| K[Return 403 Forbidden]
    J -->|Yes| L[Validate path parameter id]

    L -->|Invalid UUID| M[Return 400 Validation failed]
    L -->|Valid UUID| N[Find account request by id]

    N -->|Not found| O[Return 404 Account request not found]
    N -->|Found| P[Return 200 Account request detail]

    D --> Q([End])
    E --> Q
    F --> Q
    G --> Q
    I --> Q
    K --> Q
    M --> Q
    O --> Q
    P --> Q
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
    participant Repository as Account Request Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Request account request detail
    Client->>Route: GET /api/v1/account-requests/{id}

    Route->>Auth: Authenticate access token

    alt Missing authentication token
        Auth-->>Client: 401 Authentication token is required
    else Invalid or expired token
        Auth-->>Client: 401 Invalid or expired access token
    else Authenticated user not found
        Auth-->>Client: 401 Authenticated user no longer exists
    else req.user missing
        Auth-->>Client: 401 Unauthorized
    else Authentication successful
        Auth->>Role: Check user status and role

        alt User status is INACTIVE
            Role-->>Client: 403 User account is inactive
        else User status is ACTIVE

            alt User role is not ADMIN
                Role-->>Client: 403 Forbidden
            else User role is ADMIN
                Role->>Validator: Validate path parameter id

                alt Invalid UUID
                    Validator-->>Client: 400 Validation failed
                else Valid UUID
                    Validator->>Controller: next()
                    Controller->>Service: getAccountRequestById(id)
                    Service->>Repository: findAccountRequestById(id)
                    Repository->>DB: Find account request by id
                    DB-->>Repository: Account request / null
                    Repository-->>Service: Account request / null

                    alt Account request not found
                        Service-->>Controller: 404 Account request not found
                        Controller-->>Client: 404 Not Found
                    else Account request found
                        Service-->>Controller: Account request detail
                        Controller-->>Client: 200 OK + account request detail
                        Client-->>Admin: Display account request detail
                    end
                end
            end
        end
    end
```
