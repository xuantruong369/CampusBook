# Update User Profile API

## 1. Overview (Tổng quan)

| Field      | Value                   |
| ---------- | ----------------------- |
| Feature ID | UC-XX (TBD)             |
| Feature    | User Profile Management |
| API        | Update User Profile     |
| Priority   | High                    |
| Actor      | Lecturer / Admin        |
| Method     | PATCH                   |
| Endpoint   | `/api/v1/users/me`      |
| Status     | TODO                    |

## 2. Purpose (Mục đích)

Cho phép người dùng đã đăng nhập cập nhật thông tin cá nhân của chính mình trong hệ thống CampusBook.

Người dùng có thể cập nhật các thông tin sau:

- Họ và tên (`fullName`).
- Email (`email`).
- Số điện thoại (`phone`).
- Khoa hoặc bộ môn (`department`).

Sau khi cập nhật thành công, hệ thống trả về thông tin người dùng mới nhất.

API sử dụng `protectedRoute` để xác thực Access Token và kiểm tra trạng thái tài khoản trước khi xử lý yêu cầu.

API không cho phép người dùng tự thay đổi các thông tin định danh và bảo mật như `id`, `employeeCode`, `passwordHash`, `role`, `status` và `mustChangePassword`.

Việc thay đổi mật khẩu phải được thực hiện thông qua API riêng.

## 3. Requirements

### 3.1. Input Validation

Request body phải là một JSON object và chứa ít nhất một trường được phép cập nhật.

#### `fullName`

| Rule        | Requirement                                            |
| ----------- | ------------------------------------------------------ |
| Type        | `string`                                               |
| Required    | No                                                     |
| Nullable    | No                                                     |
| Max length  | 100                                                    |
| Whitespace  | Không cho phép giá trị rỗng hoặc chỉ chứa khoảng trắng |
| Description | Họ và tên người dùng                                   |

Quy tắc đề xuất:

- Nếu được cung cấp, `fullName` phải là chuỗi hợp lệ.
- Sau khi loại bỏ khoảng trắng ở đầu và cuối, giá trị không được rỗng.
- Không được vượt quá 100 ký tự.
- Nếu không gửi trường này, giữ nguyên giá trị hiện tại.

#### `email`

| Rule             | Requirement                                 |
| ---------------- | ------------------------------------------- |
| Type             | `string`                                    |
| Required         | No                                          |
| Nullable         | No                                          |
| Format           | Email hợp lệ                                |
| Max length       | 255                                         |
| Whitespace       | Không cho phép khoảng trắng ở đầu hoặc cuối |
| Case sensitivity | Không phân biệt chữ hoa và chữ thường       |
| Uniqueness       | Không được trùng email của tài khoản khác   |

Quy tắc đề xuất:

- Nếu được cung cấp, email phải đúng định dạng.
- Email không được rỗng hoặc vượt quá 255 ký tự.
- Không cho phép khoảng trắng ở đầu hoặc cuối.
- Việc kiểm tra trùng email phải không phân biệt chữ hoa và chữ thường, nhất quán với `Request Account API`.
- Không được từ chối email chỉ vì nó đang được sử dụng bởi chính tài khoản hiện tại.
- Nếu không gửi trường này, giữ nguyên email hiện tại.

Lưu ý: Database có ràng buộc `UNIQUE` trên `users.email`, nhưng tài liệu database hiện tại chưa xác định rõ cơ chế đảm bảo tính duy nhất không phân biệt chữ hoa và chữ thường. Cần xác nhận cách chuẩn hóa và truy vấn email trước khi triển khai.

#### `phone`

| Rule        | Requirement                                            |
| ----------- | ------------------------------------------------------ |
| Type        | `string` hoặc `null`                                   |
| Required    | No                                                     |
| Nullable    | Yes                                                    |
| Max length  | 20                                                     |
| Whitespace  | Không cho phép chỉ chứa khoảng trắng nếu được cung cấp |
| Description | Số điện thoại người dùng                               |

Quy tắc đề xuất:

- Nếu được cung cấp dưới dạng chuỗi, giá trị không được chỉ chứa khoảng trắng.
- Không được vượt quá 20 ký tự.
- Cho phép gửi `null` để xóa số điện thoại.
- Nếu không gửi trường này, giữ nguyên số điện thoại hiện tại.
- Tài liệu hiện tại chưa quy định định dạng số điện thoại cụ thể.

#### `department`

| Rule        | Requirement                                            |
| ----------- | ------------------------------------------------------ |
| Type        | `string` hoặc `null`                                   |
| Required    | No                                                     |
| Nullable    | Yes                                                    |
| Max length  | 100                                                    |
| Whitespace  | Không cho phép chỉ chứa khoảng trắng nếu được cung cấp |
| Description | Khoa hoặc bộ môn công tác                              |

Quy tắc đề xuất:

- Nếu được cung cấp dưới dạng chuỗi, giá trị không được chỉ chứa khoảng trắng.
- Không được vượt quá 100 ký tự.
- Cho phép gửi `null` để xóa thông tin khoa hoặc bộ môn.
- Nếu không gửi trường này, giữ nguyên giá trị hiện tại.

### 3.2. Business Rules

| ID          | Rule                                                                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-USER-001 | API yêu cầu Access Token được gửi qua header`Authorization` theo định dạng `Bearer <token>`.                                                               |
| BR-USER-002 | Nếu thiếu Access Token, trả về`401 Authentication token is required`.                                                                                      |
| BR-USER-003 | Nếu Access Token không hợp lệ hoặc hết hạn, trả về`401 Invalid or expired access token`.                                                                   |
| BR-USER-004 | Nếu người dùng được xác thực không còn tồn tại trong database, trả về`401 Authenticated user no longer exists`.                                            |
| BR-USER-005 | Nếu tài khoản có`status = INACTIVE`, trả về `403 User account is inactive`.                                                                                |
| BR-USER-006 | Danh tính người dùng cần cập nhật được lấy từ`req.user` do `protectedRoute` thiết lập.                                                                     |
| BR-USER-007 | Người dùng chỉ được cập nhật thông tin của chính mình thông qua endpoint`/api/v1/users/me`.                                                                |
| BR-USER-008 | Chỉ cho phép cập nhật`fullName`, `email`, `phone` và `department`.                                                                                         |
| BR-USER-009 | Không cho phép cập nhật`id`, `employeeCode`, `passwordHash`, `role`, `status`, `mustChangePassword`, `createdAt` và `updatedAt` trực tiếp từ request body. |
| BR-USER-010 | Những trường không được gửi trong request body phải giữ nguyên giá trị hiện tại.                                                                           |
| BR-USER-011 | Request body phải chứa ít nhất một trường được phép cập nhật.                                                                                              |
| BR-USER-012 | `fullName` không được rỗng, chỉ chứa khoảng trắng hoặc có độ dài vượt quá 100 ký tự.                                                                       |
| BR-USER-013 | `email` phải hợp lệ, không rỗng, không vượt quá 255 ký tự và không có khoảng trắng ở đầu hoặc cuối.                                                        |
| BR-USER-014 | Email cập nhật không được trùng với email của tài khoản khác, không phân biệt chữ hoa và chữ thường.                                                       |
| BR-USER-015 | `phone` có thể nhận `null` để xóa thông tin; nếu là chuỗi thì không được vượt quá 20 ký tự.                                                                |
| BR-USER-016 | `department` có thể nhận `null` để xóa thông tin; nếu là chuỗi thì không được vượt quá 100 ký tự.                                                          |
| BR-USER-017 | Khi cập nhật thành công, hệ thống trả về HTTP`200 OK` và thông tin người dùng mới nhất.                                                                    |
| BR-USER-018 | Khi cập nhật`email` bị trùng, trả về HTTP `409 Conflict`.                                                                                                  |
| BR-USER-019 | Nếu database xảy ra lỗi ngoài các trường hợp đã xử lý, trả về HTTP`500 Internal Server Error`.                                                             |
| BR-USER-020 | `updatedAt` được cập nhật theo cơ chế quản lý thời gian của Prisma khi bản ghi được cập nhật.                                                              |

## 4. API Specification

### 4.1. Endpoint

```http
PATCH /api/v1/users/me
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description            |
| ------------- | -------- | ----------------------- | ---------------------- |
| Content-Type  | Yes      | `application/json`      | Định dạng request body |
| Authorization | Yes      | `Bearer <access_token>` | Access Token hợp lệ    |

### 4.3. Body

#### Example 1: Cập nhật họ tên và khoa

```json
{
  "fullName": "Nguyễn Văn A",
  "department": "Khoa Công nghệ thông tin"
}
```

#### Example 2: Cập nhật email

```json
{
  "email": "nguyenvana@utc.edu.vn"
}
```

#### Example 3: Xóa số điện thoại

```json
{
  "phone": null
}
```

#### Example 4: Cập nhật nhiều trường

```json
{
  "fullName": "Nguyễn Văn B",
  "email": "nguyenvanb@utc.edu.vn",
  "phone": "0901234567",
  "department": "Khoa Công nghệ thông tin"
}
```

#### Body Fields

| Field        | Type   | Required | Nullable | Description                    |
| ------------ | ------ | -------- | -------- | ------------------------------ |
| `fullName`   | string | No       | No       | Họ và tên người dùng           |
| `email`      | string | No       | No       | Email liên hệ                  |
| `phone`      | string | No       | Yes      | Số điện thoại;`null` để xóa    |
| `department` | string | No       | Yes      | Khoa hoặc bộ môn;`null` để xóa |

Các trường không được gửi sẽ giữ nguyên giá trị hiện tại.

Request body chỉ được chứa các trường trong danh sách trên. Các trường như `id`, `employeeCode`, `passwordHash`, `role`, `status` và `mustChangePassword` không được chấp nhận là trường cập nhật.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

Ví dụ response khi cập nhật thông tin thành công:

```json
{
  "success": true,
  "message": "User profile updated successfully",
  "data": {
    "id": "uuid-user-001",
    "employeeCode": "GV001",
    "fullName": "Nguyễn Văn A",
    "email": "nguyenvana@utc.edu.vn",
    "phone": "0901234567",
    "department": "Khoa Công nghệ thông tin",
    "role": "LECTURER",
    "status": "ACTIVE",
    "mustChangePassword": false,
    "createdAt": "2026-10-01T08:00:00.000Z",
    "updatedAt": "2026-10-12T08:30:00.000Z"
  }
}
```

| Field                     | Type              | Description                                       |
| ------------------------- | ----------------- | ------------------------------------------------- |
| `success`                 | boolean           | Cho biết request được xử lý thành công            |
| `message`                 | string            | Thông báo kết quả xử lý                           |
| `data.id`                 | string            | ID người dùng                                     |
| `data.employeeCode`       | string            | Mã cán bộ                                         |
| `data.fullName`           | string            | Họ và tên                                         |
| `data.email`              | string            | Email                                             |
| `data.phone`              | string hoặc`null` | Số điện thoại                                     |
| `data.department`         | string hoặc`null` | Khoa hoặc bộ môn                                  |
| `data.role`               | string            | Vai trò hiện tại của người dùng                   |
| `data.status`             | string            | Trạng thái tài khoản                              |
| `data.mustChangePassword` | boolean           | Cho biết người dùng có cần đổi mật khẩu hay không |
| `data.createdAt`          | string            | Thời điểm tạo tài khoản                           |
| `data.updatedAt`          | string            | Thời điểm cập nhật gần nhất                       |

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- Request body không phải JSON hợp lệ.
- `fullName` không đúng kiểu dữ liệu.
- `fullName` rỗng, chỉ chứa khoảng trắng hoặc vượt quá 100 ký tự.
- `email` không đúng kiểu dữ liệu hoặc định dạng.
- `email` rỗng, vượt quá 255 ký tự hoặc có khoảng trắng ở đầu/cuối.
- `phone` không đúng kiểu dữ liệu cho phép.
- `phone` vượt quá 20 ký tự hoặc chỉ chứa khoảng trắng.
- `department` không đúng kiểu dữ liệu cho phép.
- `department` vượt quá 100 ký tự hoặc chỉ chứa khoảng trắng.
- Request body không có trường cập nhật hợp lệ.
- Request body chứa trường không được hỗ trợ, nếu áp dụng quy tắc từ chối trường không xác định.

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

- Không có header `Authorization`.
- Header không có tiền tố `Bearer `.
- Token bị thiếu sau tiền tố `Bearer `.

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
- Access Token hết hạn.
- `verifyAccessToken` không thể xác minh token.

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

- Token được xác minh nhưng không tìm thấy người dùng tương ứng trong database.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

### 5.5. User Account Is Inactive

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng tồn tại nhưng có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.6. Email Already Exists

**HTTP Status:** `409 Conflict`

**When:**

- Email được gửi lên đã thuộc về một tài khoản khác.
- Việc so sánh email phải không phân biệt chữ hoa và chữ thường.
- Không xem email hiện tại của chính người dùng là email bị trùng.

**Response:**

```json
{
  "success": false,
  "message": "Email already exists"
}
```

### 5.7. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database xảy ra lỗi ngoài các lỗi constraint đã được xử lý.
- Không thể cập nhật bản ghi người dùng.
- Xảy ra exception không được xử lý.
- Hệ thống gặp lỗi ngoài dự kiến khi thực hiện nghiệp vụ cập nhật.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

Không trả về stack trace hoặc thông tin nội bộ của database cho client.

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Client gửi PATCH /api/v1/users/me]
    B --> C[Kiểm tra Authorization header]

    C -->|Thiếu token| D[Return 401 Authentication token is required]
    C -->|Có token| E[Xác minh Access Token]

    E -->|Token không hợp lệ hoặc hết hạn| F[Return 401 Invalid or expired access token]
    E -->|Token hợp lệ| G[Tìm user theo decodedUser.sub]

    G -->|Không tìm thấy user| H[Return 401 Authenticated user no longer exists]
    G -->|Tìm thấy user| I{User có INACTIVE?}

    I -->|Có| J[Return 403 User account is inactive]
    I -->|Không| K[Gán user vào req.user]

    K --> L[Validate request body]

    L -->|Không hợp lệ| M[Return 400 Validation failed]
    L -->|Hợp lệ| N[Kiểm tra email nếu có thay đổi]

    N -->|Email thuộc tài khoản khác| O[Return 409 Email already exists]
    N -->|Email hợp lệ hoặc không thay đổi| P[Chỉ cập nhật các trường được phép]

    P --> Q{Database cập nhật thành công?}

    Q -->|Unique constraint violation| O
    Q -->|Lỗi khác| R[Return 500 Internal Server Error]
    Q -->|Thành công| S[Lấy thông tin user mới nhất]

    S --> T[Return 200 User profile updated successfully]

    D --> U([End])
    F --> U
    H --> U
    J --> U
    M --> U
    O --> U
    R --> U
    T --> U
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Route as User Route
    participant Middleware as protectedRoute
    participant Controller as User Controller
    participant Service as User Service
    participant Repository as User Repository
    participant DB as Prisma / PostgreSQL

    User->>Client: Nhập thông tin cần cập nhật
    Client->>Route: PATCH /api/v1/users/me
    Note over Client,Route: Authorization: Bearer access_token

    Route->>Middleware: protectedRoute(req, res, next)

    Middleware->>Middleware: Kiểm tra Authorization header
    alt Thiếu token
        Middleware-->>Client: 401 Authentication token is required
    else Có token
        Middleware->>Middleware: verifyAccessToken(token)

        alt Token không hợp lệ hoặc hết hạn
            Middleware-->>Client: 401 Invalid or expired access token
        else Token hợp lệ
            Middleware->>Repository: findUserById(decodedUser.sub)
            Repository->>DB: Tìm user theo ID
            DB-->>Repository: User / null
            Repository-->>Middleware: User / null

            alt User không tồn tại
                Middleware-->>Client: 401 Authenticated user no longer exists
            else User tồn tại
                alt User có status INACTIVE
                    Middleware-->>Client: 403 User account is inactive
                else User ACTIVE
                    Middleware->>Middleware: Gán req.user
                    Middleware->>Controller: next()
                    Controller->>Service: updateUserProfile(req.user, req.body)

                    Service->>Service: Validate các trường cập nhật

                    alt Validation thất bại
                        Service-->>Controller: Validation Error
                        Controller-->>Client: 400 Validation failed
                    else Validation thành công
                        opt Request có thay đổi email
                            Service->>Repository: Kiểm tra email trùng
                            Repository->>DB: Tìm tài khoản khác có email tương ứng
                            DB-->>Repository: User / null
                            Repository-->>Service: User / null
                        end

                        alt Email thuộc tài khoản khác
                            Service-->>Controller: Email conflict
                            Controller-->>Client: 409 Email already exists
                        else Email hợp lệ
                            Service->>Repository: Cập nhật các trường được phép
                            Repository->>DB: UPDATE users
                            DB-->>Repository: Updated user / Error
                            Repository-->>Service: Updated user / Error

                            alt Unique constraint violation
                                Service-->>Controller: Email conflict
                                Controller-->>Client: 409 Email already exists
                            else Database error khác
                                Service-->>Controller: Internal error
                                Controller-->>Client: 500 Internal Server Error
                            else Cập nhật thành công
                                Service-->>Controller: User profile updated
                                Controller-->>Client: 200 User profile updated successfully
                                Client-->>User: Hiển thị thông tin mới
                            end
                        end
                    end
                end
            end
        end
    end
```
