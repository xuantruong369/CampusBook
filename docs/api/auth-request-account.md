# Request Account API

> Cho phép cán bộ chưa có tài khoản gửi yêu cầu cấp tài khoản vào hệ thống và tạo thông báo cho Admin để xử lý yêu cầu.

## 1. Overview (Tổng quan)

| Field      | Value                          |
| ---------- | ------------------------------ |
| Feature ID | UC-02                          |
| Feature    | Authentication                 |
| API        | Request Account                |
| Priority   | High                           |
| Actor      | Lecturer                       |
| Method     | POST                           |
| Endpoint   | `/api/v1/auth/request-account` |
| Status     | TODO                           |

## 2. Purpose (Mục đích)

Cho phép giảng viên chưa có tài khoản trong hệ thống gửi yêu cầu xin cấp tài khoản bằng cách cung cấp thông tin cá nhân và thông tin công tác.

Sau khi yêu cầu được gửi thành công, hệ thống:

- Tạo một bản ghi mới trong bảng `account_requests`.
- Gán trạng thái của yêu cầu là `PENDING`.
- Lưu thời điểm gửi yêu cầu.
- Tạo thông báo cho Admin để thông báo có yêu cầu cấp tài khoản mới.
- Gán `reference_id` của thông báo bằng `id` của `account_requests`.
- Gán `is_read = FALSE` cho thông báo mới.

Admin có thể xem thông báo và truy cập đến yêu cầu cấp tài khoản tương ứng để xử lý.

## 3. Requirements

### 3.1. Input Validation

#### `employeeCode`

| Rule       | Requirement                          |
| ---------- | ------------------------------------ |
| Type       | `string`                             |
| Required   | Yes                                  |
| Max length | 20                                   |
| Whitespace | Không cho phép chỉ chứa khoảng trắng |

#### `fullName`

| Rule       | Requirement                          |
| ---------- | ------------------------------------ |
| Type       | `string`                             |
| Required   | Yes                                  |
| Max length | 100                                  |
| Whitespace | Không cho phép chỉ chứa khoảng trắng |

#### `email`

| Rule             | Requirement                              |
| ---------------- | ---------------------------------------- |
| Type             | `string`                                 |
| Required         | Yes                                      |
| Format           | `Email hợp lệ`                           |
| Max length       | 255                                      |
| Whitespace       | Không cho phép khoảng trắng ở đầu / cuối |
| Case sensitivity | Không phân biệt chữ hoa / thường         |

#### `phone`

| Rule       | Requirement                                            |
| ---------- | ------------------------------------------------------ |
| Type       | `string`                                               |
| Required   | No                                                     |
| Max length | 20                                                     |
| Whitespace | Không cho phép chỉ chứa khoảng trắng nếu được cung cấp |

#### `department`

| Rule       | Requirement                                            |
| ---------- | ------------------------------------------------------ |
| Type       | `string`                                               |
| Required   | No                                                     |
| Max length | 100                                                    |
| Whitespace | Không cho phép chỉ chứa khoảng trắng nếu được cung cấp |

### 3.2. Business Rules

| ID          | Rule                                                                            |
| ----------- | ------------------------------------------------------------------------------- |
| BR-AUTH-010 | Người dùng không cần đăng nhập để gửi yêu cầu cấp tài khoản                     |
| BR-AUTH-011 | Mỗi yêu cầu mới có `status = PENDING`                                           |
| BR-AUTH-012 | Hệ thống tự động tạo `id` cho yêu cầu                                           |
| BR-AUTH-013 | Hệ thống tự động lưu `createdAt` khi tạo yêu cầu                                |
| BR-AUTH-014 | `reviewedBy` có giá trị `NULL` khi yêu cầu mới được tạo                         |
| BR-AUTH-015 | `reviewedAt` có giá trị `NULL` khi yêu cầu mới được tạo                         |
| BR-AUTH-016 | `rejectionReason` có giá trị `NULL` khi yêu cầu mới được tạo                    |
| BR-AUTH-017 | Không được tạo yêu cầu nếu `employeeCode` đã tồn tại trong tài khoản            |
| BR-AUTH-018 | Không được tạo yêu cầu nếu `email` đã tồn tại trong tài khoản                   |
| BR-AUTH-019 | Không được tạo nhiều yêu cầu có cùng `employeeCode` đang ở trạng thái `PENDING` |
| BR-AUTH-020 | Không được tạo nhiều yêu cầu có cùng `email` đang ở trạng thái `PENDING`        |
| BR-AUTH-021 | Khi tạo yêu cầu thành công, hệ thống phải tạo notification cho Admin            |
| BR-AUTH-022 | Notification phải có `type = ACCOUNT_REQUESTED`                                 |
| BR-AUTH-023 | Notification phải có `referenceId` bằng `account_requests.id`                   |
| BR-AUTH-024 | Notification mới phải có `isRead = FALSE`                                       |
| BR-AUTH-025 | Notification phải được tạo cho Admin có quyền xử lý yêu cầu cấp tài khoản       |

> BR-AUTH-019 và BR-AUTH-020 được đảm bảo ở tầng database bằng partial unique index. Điều này giúp ngăn việc tạo request trùng ngay cả khi nhiều request được xử lý đồng thời.

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/auth/request-account
```

### 4.2. Required Configuration

| Requirement  | Required | Value              | Description            |
| ------------ | -------- | ------------------ | ---------------------- |
| Content-Type | Yes      | `application/json` | Định dạng request body |

### 4.3. Body

```json
{
  "employeeCode": "GV001",
  "fullName": "Nguyễn Văn A",
  "email": "nguyenvana@utc.edu.vn",
  "phone": "0901234567",
  "department": "Khoa Công nghệ thông tin"
}
```

| Field          | Type   | Required | Description      |
| -------------- | ------ | -------- | ---------------- |
| `employeeCode` | string | Yes      | Mã cán bộ        |
| `fullName`     | string | Yes      | Họ và tên        |
| `email`        | string | Yes      | Email liên hệ    |
| `phone`        | string | No       | Số điện thoại    |
| `department`   | string | No       | Khoa hoặc bộ môn |

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `201 Created`

```json
{
  "success": true,
  "message": "Account request submitted successfully"
}
```

| Field     | Type    | Description                            |
| --------- | ------- | -------------------------------------- |
| `success` | boolean | Cho biết request được xử lý thành công |
| `message` | string  | Thông báo kết quả xử lý                |

> `account_requests.id` và thông tin notification không bắt buộc phải trả về cho Guest. Client chỉ cần biết yêu cầu đã được tiếp nhận thành công.

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `employeeCode` bị bỏ trống hoặc vượt quá 20 ký tự.
- `fullName` bị bỏ trống hoặc vượt quá 100 ký tự.
- Email bị bỏ trống.
- Email không đúng format.
- Email vượt quá 255 ký tự.
- `phone` vượt quá 20 ký tự.
- `department` vượt quá 100 ký tự.
- Dữ liệu đầu vào không đúng kiểu dữ liệu.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Account Already Exists

**HTTP Status:** `409 Conflict`

**When:**

- `employeeCode` đã tồn tại trong hệ thống.
- Email đã được sử dụng bởi một tài khoản.

**Response:**

```json
{
  "success": false,
  "message": "Account already exists"
}
```

### 5.3. Pending Request Already Exists

**HTTP Status:** `409 Conflict`

**When:**

- Đã tồn tại yêu cầu có cùng `employeeCode` và `status = PENDING`.
- Đã tồn tại yêu cầu có cùng `email` và `status = PENDING`.
- Database phát hiện vi phạm partial unique index khi nhiều request được tạo đồng thời.

**Response:**

```json
{
  "success": false,
  "message": "Account request is already pending"
}
```

> Việc kiểm tra request PENDING trước khi tạo bản ghi giúp xử lý trường hợp thông thường. Partial unique index ở database là lớp bảo vệ cuối cùng để xử lý trường hợp nhiều request được tạo đồng thời.

### 5.4. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database xảy ra lỗi ngoài các lỗi constraint đã được xử lý.
- Không thể tạo `account_requests`.
- Không thể tạo notification.
- Hệ thống xảy ra exception không được xử lý.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## 6. Database

### 6.1. Create Account Request

Khi request hợp lệ và không vi phạm business rules, hệ thống tạo bản ghi trong bảng `account_requests`.

```text
account_requests

------------------------------------------------

id                = UUID tự động tạo

employee_code     = GV001

full_name         = Nguyễn Văn A

email             = nguyenvana@utc.edu.vn

phone             = 0901234567

department        = Khoa Công nghệ thông tin

status            = PENDING

reviewed_by       = NULL

reviewed_at       = NULL

rejection_reason  = NULL

created_at        = CURRENT_TIMESTAMP
```

### 6.2. Create Notification

Sau khi tạo `account_requests` thành công, hệ thống tạo notification cho Admin.

```text
notifications

------------------------------------------------

id                = UUID tự động tạo

user_id           = Admin ID

type              = ACCOUNT_REQUESTED

title             = Yêu cầu cấp tài khoản mới

message           = Có yêu cầu cấp tài khoản mới từ Nguyễn Văn A

reference_id      = account_requests.id

is_read           = FALSE

created_at        = CURRENT_TIMESTAMP
```

> `reference_id` dùng để liên kết notification với yêu cầu cấp tài khoản tương ứng trong bảng `account_requests`.

### 6.3. Pending Request Unique Constraints

Bảng `account_requests` sử dụng partial unique index để đảm bảo không tồn tại nhiều yêu cầu `PENDING` có cùng `employee_code` hoặc `email`.

```sql
CREATE UNIQUE INDEX "account_requests_pending_employee_code_key"
ON "account_requests"("employee_code")
WHERE "status" = 'PENDING';

CREATE UNIQUE INDEX "account_requests_pending_email_key"
ON "account_requests"("email")
WHERE "status" = 'PENDING';
```

Các constraint này đảm bảo:

| Constraint      | Quy tắc                                                         |
| --------------- | --------------------------------------------------------------- |
| `employee_code` | Chỉ được có tối đa một request `PENDING` cho cùng employee code |
| `email`         | Chỉ được có tối đa một request `PENDING` cho cùng email         |

Các request có trạng thái `APPROVED` hoặc `REJECTED` không bị giới hạn bởi hai partial unique index trên.

> Hai partial unique index này đặc biệt quan trọng trong trường hợp concurrent request. Ví dụ, hai request cùng gửi `employeeCode = REQ056` có thể cùng vượt qua bước kiểm tra tồn tại. Database sẽ đảm bảo chỉ một request được tạo thành công; request còn lại sẽ phát sinh unique constraint violation và phải được API chuyển thành HTTP `409 Conflict`.

### 6.4. Existing Query Indexes

Các index phục vụ truy vấn vẫn được giữ:

| Index                            | Ý nghĩa                                                  |
| -------------------------------- | -------------------------------------------------------- |
| `INDEX(status, created_at DESC)` | Admin lọc yêu cầu theo trạng thái                        |
| `INDEX(reviewed_by)`             | Xem các yêu cầu do một Admin đã xử lý                    |
| `INDEX(employee_code, status)`   | Hỗ trợ truy vấn yêu cầu theo `employee_code` và `status` |
| `INDEX(email, status)`           | Hỗ trợ truy vấn yêu cầu theo `email` và `status`         |

> `INDEX(employee_code, status)` và `INDEX(email, status)` phục vụ mục đích tối ưu truy vấn. Chúng không thay thế cho partial unique index trong việc đảm bảo uniqueness.

## 7. Transaction

Việc tạo `account_requests` và notification nên được thực hiện trong **cùng một database transaction**.

```text
BEGIN TRANSACTION

    1. Kiểm tra account đã tồn tại chưa

    2. Kiểm tra pending request đã tồn tại chưa

    3. CREATE account_requests

    4. CREATE notification cho Admin

COMMIT
```

Nếu phát hiện request PENDING trùng do partial unique index:

```text
UNIQUE CONSTRAINT VIOLATION
        ↓
ROLLBACK TRANSACTION
        ↓
RETURN 409 Conflict
```

Nếu tạo notification thất bại:

```text
ROLLBACK
```

Khi đó cả `account_requests` và notification đều không được lưu, tránh tình trạng có yêu cầu nhưng Admin không nhận được thông báo.

> Việc kiểm tra `PENDING` trước khi `CREATE` không đủ để chống race condition. Hai request đồng thời vẫn có thể cùng nhận kết quả "chưa tồn tại". Vì vậy partial unique index ở database là cơ chế đảm bảo cuối cùng.

## 8. Diagrams

### 8.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Nhập thông tin yêu cầu cấp tài khoản]

    B --> C[Validate input]

    C -->|Invalid| D[Return 400 Bad Request]

    C -->|Valid| E[Tìm User theo employeeCode hoặc email]

    E -->|Đã tồn tại| F[Return 409 Account already exists]

    E -->|Chưa tồn tại| G[Tìm Account Request đang PENDING]

    G -->|Đã tồn tại| H[Return 409 Account request already pending]

    G -->|Chưa tồn tại| I[Begin Transaction]

    I --> J[Tạo Account Request]

    J -->|Unique constraint violation| H

    J -->|Thành công| K[Set status = PENDING]

    K --> L[Set createdAt]

    L --> M[Find Admin users]

    M --> N[Create Notification cho Admin]

    N --> O[Set type = ACCOUNT_REQUESTED]

    O --> P[Set referenceId = accountRequest.id]

    P --> Q[Set isRead = FALSE]

    Q --> R{Transaction thành công?}

    R -->|No| S[Rollback Transaction]

    S --> T[Return 500 Internal Server Error]

    R -->|Yes| U[Commit Transaction]

    U --> V[Return 201 Account request submitted successfully]

    D --> W([End])

    F --> W

    H --> W

    T --> W

    V --> W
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

    User->>Client: Nhập thông tin yêu cầu cấp tài khoản

    Client->>Route: POST /api/v1/auth/request-account

    Route->>Middleware: validateRequestAccount

    Middleware->>Validators: Validate req.body

    alt Validation thất bại

        Validators-->>Middleware: Validation Error

        Middleware-->>Client: 400 Bad Request

        Client-->>User: Hiển thị lỗi validation

    else Validation thành công

        Validators-->>Middleware: Validated data

        Middleware->>Controller: next()

        Controller->>Service: requestAccount(data)

        Service->>DB: Check existing account

        DB-->>Service: User / null

        alt Account đã tồn tại

            Service-->>Controller: 409 Account already exists

            Controller-->>Client: 409 Conflict

            Client-->>User: Tài khoản đã tồn tại

        else Account chưa tồn tại

            Service->>DB: Check pending account request

            DB-->>Service: Request / null

            alt Pending request đã tồn tại

                Service-->>Controller: 409 Pending request

                Controller-->>Client: 409 Conflict

                Client-->>User: Yêu cầu đang chờ xử lý

            else Chưa có pending request

                Service->>DB: BEGIN TRANSACTION

                Service->>DB: Create account_requests

                alt Unique constraint violation

                    DB-->>Service: Prisma P2002

                    Service-->>Controller: 409 Pending request

                    Controller-->>Client: 409 Conflict

                    Client-->>User: Yêu cầu đang chờ xử lý

                else Create thành công

                    DB-->>Service: Account Request created

                    Service->>DB: Find Admin users

                    DB-->>Service: Admin user(s)

                    Service->>DB: Create notification

                    Note right of DB: type = ACCOUNT_REQUESTED
                    Note right of DB: referenceId = accountRequest.id
                    Note right of DB: isRead = FALSE

                    DB-->>Service: Notification created

                    Service->>DB: COMMIT TRANSACTION

                    Service-->>Controller: Request created successfully

                    Controller-->>Client: 201 Created

                    Client-->>User: Gửi yêu cầu thành công

                end

            end

        end

    end
```

## 9. Concurrency Handling

### 9.1. Concurrent Request với cùng `employeeCode`

Ví dụ hai request được gửi gần như đồng thời:

```text
Request A
employeeCode = REQ056

Request B
employeeCode = REQ056
```

Cả hai request có thể cùng vượt qua bước kiểm tra:

```text
Check pending request
        ↓
Không tìm thấy request
```

Sau đó cả hai cùng thực hiện `CREATE`.

Database xử lý:

```text
Request A → CREATE → SUCCESS
Request B → CREATE → UNIQUE CONSTRAINT VIOLATION
```

Kết quả:

```text
Request A → HTTP 201
Request B → HTTP 409
```

Database chỉ tồn tại:

```text
employee_code = REQ056
status = PENDING
```

một lần.

### 9.2. Concurrent Request với cùng `email`

Tương tự:

```text
Request A
email = request057@example.com

Request B
email = request057@example.com
```

Kết quả:

```text
Request A → HTTP 201
Request B → HTTP 409
```

Database chỉ tồn tại một request `PENDING` với email này.

### 9.3. Test Cases

Cơ chế này được kiểm tra bởi:

| Test Case                | Nội dung                                                      |
| ------------------------ | ------------------------------------------------------------- |
| `TC_Request_Account_056` | Không tạo request trùng khi gửi đồng thời cùng `employeeCode` |
| `TC_Request_Account_057` | Không tạo request trùng khi gửi đồng thời cùng email          |

Các test này xác nhận rằng việc chống duplicate không chỉ phụ thuộc vào application-level check mà còn được đảm bảo ở database level.
