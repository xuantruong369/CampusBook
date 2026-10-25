# Get Lecturers API

> Cho phép Admin lấy danh sách giảng viên trong hệ thống.

## 1. Overview (Tổng quan)

| Field      | Value               |
| ---------- | ------------------- |
| Feature ID | TBD                 |
| Feature    | Lecturer Management |
| API        | Get Lecturers       |
| Priority   | Medium              |
| Actor      | Admin               |
| Method     | GET                 |
| Endpoint   | `/api/v1/lecturers` |
| Status     | TODO                |

## 2. Purpose (Mục đích)

Cho phép **Admin** đã được xác thực lấy danh sách các giảng viên trong hệ thống CampusBook.

API chỉ trả về các tài khoản trong bảng `users` có:

```text
role = LECTURER
```

API hỗ trợ phân trang và có thể lọc, tìm kiếm danh sách giảng viên thông qua Query Parameters.

Các thông tin liên quan đến authentication như `passwordHash` không được trả về trong response.

Chỉ người dùng có:

```text
role = ADMIN
```

được phép sử dụng API này.

---

# 3. Requirements

## 3.1. Input Validation

### `page`

| Rule     | Requirement |
| -------- | ----------- |
| Type     | `integer`   |
| Required | No          |
| Default  | `1`         |
| Minimum  | `1`         |

Nếu `page < 1`, API trả về `400 Bad Request`.

### `limit`

| Rule     | Requirement |
| -------- | ----------- |
| Type     | `integer`   |
| Required | No          |
| Default  | `20`        |
| Minimum  | `1`         |
| Maximum  | `100`       |

Nếu `limit < 1` hoặc `limit > 100`, API trả về `400 Bad Request`.

### `search`

| Rule       | Requirement |
| ---------- | ----------- |
| Type       | `string`    |
| Required   | No          |
| Max length | `100`       |

Nếu được cung cấp, `search` được sử dụng để tìm kiếm theo:

```text
users.fullName
users.employeeCode
```

### `status`

| Rule           | Requirement          |
| -------------- | -------------------- |
| Type           | `enum`               |
| Required       | No                   |
| Allowed values | `ACTIVE`, `INACTIVE` |
| Default        | `ACTIVE` — Proposed  |

### `department`

| Rule       | Requirement |
| ---------- | ----------- |
| Type       | `string`    |
| Required   | No          |
| Max length | `100`       |

Do `users.department` cho phép `NULL`, parameter này không bắt buộc.

### `sortBy`

| Rule           | Requirement                             |
| -------------- | --------------------------------------- |
| Type           | `enum`                                  |
| Required       | No                                      |
| Default        | `fullName`                              |
| Allowed values | `fullName`, `employeeCode`, `createdAt` |

### `sortOrder`

| Rule           | Requirement   |
| -------------- | ------------- |
| Type           | `enum`        |
| Required       | No            |
| Default        | `asc`         |
| Allowed values | `asc`, `desc` |

---

## 3.2. Business Rules

| ID              | Rule                                                                                  |
| --------------- | ------------------------------------------------------------------------------------- |
| BR-LECTURER-001 | Chỉ các user có `role = LECTURER` được trả về.                                        |
| BR-LECTURER-002 | User có `role = ADMIN` không được xuất hiện trong danh sách giảng viên.               |
| BR-LECTURER-003 | Chỉ user có `role = ADMIN` được phép sử dụng API.                                     |
| BR-LECTURER-004 | User có `role = LECTURER` không được phép sử dụng API.                                |
| BR-LECTURER-005 | Không trả về `passwordHash` hoặc thông tin authentication nhạy cảm.                   |
| BR-LECTURER-006 | Mặc định chỉ lấy giảng viên có `status = ACTIVE`. — Proposed                          |
| BR-LECTURER-007 | Nếu truyền `status`, chỉ trả về giảng viên có status tương ứng. — Proposed            |
| BR-LECTURER-008 | Nếu truyền `department`, chỉ trả về giảng viên thuộc department tương ứng. — Proposed |
| BR-LECTURER-009 | Nếu truyền `search`, tìm kiếm theo `fullName` hoặc `employeeCode`. — Proposed         |
| BR-LECTURER-010 | Nếu không có giảng viên phù hợp, API trả về danh sách rỗng với `200 OK`. — Proposed   |
| BR-LECTURER-011 | Pagination được áp dụng sau filtering, searching và sorting. — Proposed               |
| BR-LECTURER-012 | User đã xác thực nhưng có `status = INACTIVE` không được phép sử dụng API.            |

> **Lưu ý:** `BR-LECTURER-012` áp dụng cho **user đang gọi API**, không phải trạng thái của lecturer trong danh sách kết quả.

---

# 4. API Specification

## 4.1. Endpoint

```http
GET /api/v1/lecturers
```

## 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                              |
| ------------- | -------- | ----------------------- | ---------------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token dùng để xác thực người dùng |

Authorization:

```text
Allowed role:

ADMIN
```

Chỉ người dùng có `role = ADMIN` được phép truy cập API.

Nếu Access Token hợp lệ nhưng user có role `LECTURER`, API phải trả về:

```text
403 Forbidden
```

## 4.3. Body

None.

## 4.4. Params

None.

## 4.5. Query

### Phân trang

```http
GET /api/v1/lecturers?page=1&limit=20
```

### Tìm kiếm

```http
GET /api/v1/lecturers?search=Nguyen
```

### Lọc theo trạng thái

```http
GET /api/v1/lecturers?status=ACTIVE
```

### Lọc theo khoa / bộ môn

```http
GET /api/v1/lecturers?department=Information%20Technology
```

### Sắp xếp

```http
GET /api/v1/lecturers?sortBy=fullName&sortOrder=asc
```

### Kết hợp nhiều điều kiện

```http
GET /api/v1/lecturers?page=1&limit=20&search=Nguyen&status=ACTIVE&department=Information%20Technology&sortBy=fullName&sortOrder=asc
```

---

## 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Admin retrieved the lecturer list successfully",
  "data": {
    "items": [
      {
        "id": "67a71384-dde7-49d8-b87d-592a9738e7ac",
        "employeeCode": "GV001",
        "fullName": "Nguyễn Văn An",
        "email": "an.nguyen@test.com",
        "phone": "0395567205",
        "department": "Công nghệ thông tin",
        "status": "ACTIVE"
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

| Field                   | Type          | Description                |
| ----------------------- | ------------- | -------------------------- |
| `success`               | boolean       | Trạng thái request         |
| `message`               | string        | Thông báo kết quả          |
| `data`                  | array         | Danh sách giảng viên       |
| `data[].id`             | string        | ID giảng viên              |
| `data[].employeeCode`   | string        | Mã giảng viên              |
| `data[].fullName`       | string        | Họ và tên                  |
| `data[].email`          | string        | Email                      |
| `data[].phone`          | string / null | Số điện thoại              |
| `data[].department`     | string / null | Khoa / bộ môn              |
| `data[].status`         | string        | Trạng thái tài khoản       |
| `pagination.page`       | integer       | Trang hiện tại             |
| `pagination.limit`      | integer       | Số lượng bản ghi mỗi trang |
| `pagination.totalItems` | integer       | Tổng số giảng viên phù hợp |
| `pagination.totalPages` | integer       | Tổng số trang              |

Không trả về:

```text
passwordHash
mustChangePassword
```

---

# 5. Error Responses

## 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `page` không phải là `integer`.
- `page` nhỏ hơn `1`.
- `limit` không phải là `integer`.
- `limit` nhỏ hơn `1`.
- `limit` lớn hơn `100`.
- `search` không phải là `string`.
- `search` vượt quá `100` ký tự.
- `status` không thuộc `ACTIVE`, `INACTIVE`.
- `department` không phải là `string`.
- `department` vượt quá `100` ký tự.
- `sortBy` không thuộc `fullName`, `employeeCode`, `createdAt`.
- `sortOrder` không thuộc `asc`, `desc`.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

## 5.2. Authentication Error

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

---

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

---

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

---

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

## 5.3. Authorization Error

**HTTP Status:** `403 Forbidden`

**When:**

- User đã được xác thực nhưng `role` của user không nằm trong danh sách `allowedRoles`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

## 5.4. Inactive Account

**HTTP Status:** `403 Forbidden`

**When:**

- User đã xác thực thành công nhưng tài khoản có trạng thái `INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

## 5.5. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Có lỗi không mong muốn xảy ra trong quá trình truy vấn database hoặc xử lý request.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

Không trả về:

```text
stack trace
database error details
SQL query
database credentials
password_hash
internal security information
```

---

# 8. Diagrams

## 8.1. Activity Diagram

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Nhận yêu cầu GET /api/v1/lecturers]

    B --> C[Kiểm tra Authorization Header]

    C -->|Không có header / Không bắt đầu bằng Bearer / Token rỗng| D[Trả về 401 - Authentication token is required]
    D --> Z([Kết thúc])

    C -->|Có Bearer Token| E[Kiểm tra Access Token]

    E -->|Token không hợp lệ / hết hạn| F[Trả về 401 - Invalid or expired access token]
    F --> Z

    E -->|Token hợp lệ| G[Tìm user tương ứng]

    G -->|User không tồn tại| H[Trả về 401 - Authenticated user no longer exists]
    H --> Z

    G -->|User tồn tại| I[Kiểm tra req.user]

    I -->|req.user không tồn tại| J[Trả về 401 - Unauthorized]
    J --> Z

    I -->|req.user tồn tại| K[Kiểm tra trạng thái tài khoản]

    K -->|Status = INACTIVE| L[Trả về 403 - User account is inactive]
    L --> Z

    K -->|Status = ACTIVE| M[Kiểm tra Authorization]

    M -->|Role không nằm trong allowedRoles| N[Trả về 403 - You do not have permission to access this resource]
    N --> Z

    M -->|Role được phép| O[Kiểm tra Query Parameters]

    O -->|Không hợp lệ| P[Trả về 400 - Validation failed]
    P --> Z

    O -->|Hợp lệ| Q[Lọc người dùng có role = LECTURER]

    Q --> R[Áp dụng bộ lọc trạng thái]

    R --> S[Áp dụng bộ lọc khoa / bộ môn]

    S --> T[Thực hiện tìm kiếm theo họ tên hoặc mã giảng viên]

    T --> U[Thực hiện sắp xếp]

    U --> V[Thực hiện phân trang]

    V --> W[Truy vấn danh sách giảng viên từ Database]

    W -->|Có lỗi Database| X[Trả về 500 - Internal Server Error]
    X --> Z

    W -->|Truy vấn thành công| Y[Xây dựng dữ liệu trả về]

    Y --> AA[Loại bỏ các trường thông tin nhạy cảm]

    AA --> AB[Trả về 200 - Thành công]

    AB --> Z
```

---

## 8.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin as Admin
    participant Client as Client
    participant Route as Lecturer Route
    participant Auth as Middleware
    participant Validator as Lecturer Validator
    participant Controller as Lecturer Controller
    participant Service as Lecturer Service
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Yêu cầu lấy danh sách giảng viên
    Client->>Route: GET /api/v1/lecturers

    Route->>Auth: Kiểm tra Authorization Header

    alt Không có header / Không bắt đầu bằng Bearer / Token rỗng
        Auth-->>Client: 401 - Authentication token is required
        Client-->>Admin: Thông báo lỗi xác thực

    else Có Bearer Token
        Auth->>Auth: Verify Access Token

        alt Token không hợp lệ / hết hạn
            Auth-->>Client: 401 - Invalid or expired access token
            Client-->>Admin: Thông báo lỗi xác thực

        else Token hợp lệ
            Auth->>DB: Tìm user theo thông tin trong Access Token

            alt User không còn tồn tại
                DB-->>Auth: Không tìm thấy user
                Auth-->>Client: 401 - Authenticated user no longer exists
                Client-->>Admin: Thông báo user không còn tồn tại

            else User tồn tại
                Auth->>Auth: Kiểm tra req.user

                alt req.user không tồn tại
                    Auth-->>Client: 401 - Unauthorized
                    Client-->>Admin: Thông báo chưa được xác thực

                else req.user tồn tại
                    Auth->>Auth: Kiểm tra trạng thái tài khoản

                    alt Status = INACTIVE
                        Auth-->>Client: 403 - User account is inactive
                        Client-->>Admin: Thông báo tài khoản không hoạt động

                    else Status = ACTIVE
                        Auth->>Auth: Kiểm tra role

                        alt Role không nằm trong allowedRoles
                            Auth-->>Client: 403 - You do not have permission to access this resource
                            Client-->>Admin: Thông báo không có quyền truy cập

                        else Role được phép
                            Auth->>Validator: Kiểm tra Query Parameters

                            alt Dữ liệu không hợp lệ
                                Validator-->>Client: 400 - Validation failed
                                Client-->>Admin: Thông báo lỗi validation

                            else Dữ liệu hợp lệ
                                Validator->>Controller: Truyền Query Parameters đã kiểm tra

                                Controller->>Service: Lấy danh sách giảng viên

                                Service->>DB: Tìm users có role = LECTURER
                                DB-->>Service: Trả về danh sách giảng viên

                                Service->>Service: Áp dụng bộ lọc trạng thái
                                Service->>Service: Áp dụng bộ lọc khoa / bộ môn
                                Service->>Service: Tìm kiếm theo họ tên hoặc mã giảng viên
                                Service->>Service: Sắp xếp dữ liệu
                                Service->>Service: Phân trang dữ liệu
                                Service->>Service: Loại bỏ thông tin nhạy cảm

                                alt Database xảy ra lỗi
                                    DB-->>Service: Database Error
                                    Service-->>Controller: Internal Server Error
                                    Controller-->>Client: 500 - Internal Server Error
                                    Client-->>Admin: Thông báo lỗi hệ thống

                                else Truy vấn thành công
                                    Service-->>Controller: Danh sách giảng viên + thông tin phân trang
                                    Controller-->>Client: 200 - Thành công
                                    Client-->>Admin: Hiển thị danh sách giảng viên
                                end
                            end
                        end
                    end
                end
            end
        end
    end
```
