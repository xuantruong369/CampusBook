# Get Account Request List API

> Cho phép quản trị viên lấy danh sách yêu cầu cấp tài khoản, hỗ trợ tìm kiếm, lọc trạng thái và phân trang để phục vụ việc xét duyệt.

## 1. Overview (Tổng quan)

| Field      | Value                      |
| ---------- | -------------------------- |
| Feature ID | UC-XX                      |
| Feature    | Account Request Management |
| API        | Get Account Request List   |
| Priority   | High                       |
| Actor      | Admin                      |
| Method     | GET                        |
| Endpoint   | `/api/v1/account-requests` |
| Status     | TODO                       |

## 2. Purpose (Mục đích)

Cho phép quản trị viên lấy danh sách yêu cầu cấp tài khoản được gửi bởi những người chưa có tài khoản trong hệ thống.

API hỗ trợ:

- Xem danh sách yêu cầu cấp tài khoản.
- Lọc yêu cầu theo trạng thái `PENDING`, `APPROVED`, `REJECTED`.
- Tìm kiếm theo mã cán bộ, họ tên hoặc email.
- Phân trang để hạn chế lượng dữ liệu trả về trong một lần gọi.
- Xem thông tin người gửi, trạng thái yêu cầu và thông tin xử lý nếu có.

API chỉ đọc dữ liệu, không tạo mới, chỉnh sửa, phê duyệt hoặc từ chối yêu cầu cấp tài khoản.

## 3. Requirements

### 3.1. Input Validation

#### `page`

| Rule        | Requirement      |
| ----------- | ---------------- |
| Type        | Integer          |
| Required    | No               |
| Default     | `1`              |
| Minimum     | `1`              |
| Description | Số trang cần lấy |

#### `limit`

| Rule        | Requirement                      |
| ----------- | -------------------------------- |
| Type        | Integer                          |
| Required    | No                               |
| Default     | `10`                             |
| Minimum     | `1`                              |
| Maximum     | `100`                            |
| Description | Số yêu cầu tối đa trên một trang |

Giới hạn `100` là đề xuất nhằm hạn chế truy vấn trả về quá nhiều dữ liệu.

#### `status`

| Rule             | Requirement                       |
| ---------------- | --------------------------------- |
| Type             | String                            |
| Required         | No                                |
| Allowed Values   | `PENDING`, `APPROVED`, `REJECTED` |
| Case sensitivity | Phân biệt chữ hoa và chữ thường   |
| Description      | Lọc theo trạng thái yêu cầu       |

Nếu không truyền `status`, API trả về các yêu cầu thuộc tất cả trạng thái.

Giá trị không nằm trong danh sách cho phép phải bị từ chối.

#### `search`

| Rule        | Requirement                                                      |
| ----------- | ---------------------------------------------------------------- |
| Type        | String                                                           |
| Required    | No                                                               |
| Default     | Không áp dụng                                                    |
| Whitespace  | Loại bỏ khoảng trắng ở đầu và cuối                               |
| Empty Value | Chuỗi rỗng sau khi trim được xem như không có điều kiện tìm kiếm |
| Description | Tìm theo mã cán bộ, họ tên hoặc email                            |

Tìm kiếm không phân biệt chữ hoa và chữ thường là quy tắc đề xuất. Việc tìm kiếm sử dụng chuỗi con của các trường được hỗ trợ.

#### Validation chung

- Query parameter phải có kiểu dữ liệu hợp lệ.
- `page` và `limit` phải là số nguyên dương.
- `limit` không được vượt quá `100`.
- `status` phải thuộc enum `AccountRequestStatus` đã định nghĩa trong database.
- Các query parameter không được hỗ trợ nên bị từ chối để tránh lỗi gọi API do sai tên tham số.

### 3.2. Business Rules

| ID         | Rule                                                                                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-ARL-001 | Chỉ người dùng có role `ADMIN` mới được phép lấy danh sách yêu cầu cấp tài khoản.                                                                                |
| BR-ARL-002 | Người dùng phải được xác thực bằng Access Token hợp lệ.                                                                                                          |
| BR-ARL-003 | API chỉ đọc dữ liệu từ bảng `account_requests`, không làm thay đổi dữ liệu yêu cầu.                                                                              |
| BR-ARL-004 | Nếu không truyền `page`, hệ thống sử dụng trang `1`.                                                                                                             |
| BR-ARL-005 | Nếu không truyền `limit`, hệ thống trả tối đa `10` yêu cầu trong một trang.                                                                                      |
| BR-ARL-006 | Mỗi yêu cầu chỉ xuất hiện tối đa một lần trong danh sách trả về.                                                                                                 |
| BR-ARL-007 | Khi truyền `status`, chỉ trả về các yêu cầu có trạng thái tương ứng.                                                                                             |
| BR-ARL-008 | Khi truyền `search`, tìm kiếm theo `employee_code`, `full_name` hoặc `email`.                                                                                    |
| BR-ARL-009 | Mặc định sắp xếp theo `created_at DESC`, yêu cầu mới nhất xuất hiện trước. Khi trùng thời điểm tạo, sử dụng `id ASC` làm tiêu chí phụ để có thứ tự ổn định.      |
| BR-ARL-010 | Nếu không có yêu cầu phù hợp, API trả về danh sách rỗng, không coi đây là lỗi.                                                                                   |
| BR-ARL-011 | Chỉ trả về các trường cần thiết cho màn hình quản lý; không trả thông tin xác thực hoặc dữ liệu nội bộ không cần thiết.                                          |
| BR-ARL-012 | `reviewed_by`, `reviewed_at` và `rejection_reason` có thể không có giá trị nếu yêu cầu chưa được xử lý. API phải thể hiện các giá trị này là `null` khi phù hợp. |
| BR-ARL-013 | Thông tin Admin xử lý chỉ được trả về khi có `reviewed_by` hợp lệ và bản ghi người dùng tương ứng tồn tại.                                                       |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/account-requests
```

Ví dụ:

```http
GET /api/v1/account-requests?page=1&limit=10&status=PENDING&search=GV001
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                  |
| ------------- | -------- | ---------------------- | ---------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Xác thực người dùng          |
| Content-Type  | No       | Không áp dụng          | Request không có body        |
| Accept        | No       | `application/json`     | Định dạng response mong muốn |

**Authorization header:**

```http
Authorization: Bearer <accessToken>
```

Người dùng phải có role `ADMIN`.

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

| Parameter | Type    | Required | Default        | Description                                |
| --------- | ------- | -------- | -------------- | ------------------------------------------ |
| `page`    | integer | No       | `1`            | Trang cần lấy                              |
| `limit`   | integer | No       | `10`           | Số bản ghi mỗi trang, từ `1` đến `100`     |
| `status`  | string  | No       | Không lọc      | Lọc theo `PENDING`, `APPROVED`, `REJECTED` |
| `search`  | string  | No       | Không tìm kiếm | Tìm theo mã cán bộ, họ tên hoặc email      |

Ví dụ lấy tất cả yêu cầu:

```http
GET /api/v1/account-requests
```

Ví dụ lấy các yêu cầu đang chờ xử lý:

```http
GET /api/v1/account-requests?status=PENDING
```

Ví dụ tìm kiếm và phân trang:

```http
GET /api/v1/account-requests?page=2&limit=20&search=Nguyen
```

### 4.6. Success Response

**HTTP Status:** `200 OK`

#### Response JSON

```json
{
  "success": true,
  "message": "Account requests retrieved successfully",
  "data": {
    "items": [
      {
        "id": "9a47d13c-5d4f-4d62-a83b-6b1b31e6a102",
        "employeeCode": "GV001",
        "fullName": "Nguyen Van A",
        "email": "gva@example.com",
        "department": "Information Technology",
        "status": "PENDING",
        "createdAt": "2026-10-21T07:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalItems": 1,
      "totalPages": 1
    }
  }
}
```

#### Response Fields

| Field                        | Type              | Description                                        |
| ---------------------------- | ----------------- | -------------------------------------------------- |
| `success`                    | boolean           | Trạng thái thực hiện request                       |
| `message`                    | string            | Thông báo kết quả                                  |
| `data.items`                 | array             | Danh sách yêu cầu cấp tài khoản                    |
| `data.items[].id`            | string (UUID)     | ID yêu cầu                                         |
| `data.items[].employeeCode`  | string            | Mã cán bộ                                          |
| `data.items[].fullName`      | string            | Họ tên người yêu cầu                               |
| `data.items[].email`         | string            | Email người yêu cầu                                |
| `data.items[].department`    | string \| null    | Khoa hoặc bộ môn                                   |
| `data.items[].status`        | string            | Trạng thái: `PENDING`, `APPROVED`, `REJECTED`      |
| `data.items[].createdAt`     | string (ISO 8601) | Thời điểm gửi yêu cầu                              |
| `data.pagination.page`       | integer           | Trang hiện tại                                     |
| `data.pagination.limit`      | integer           | Số bản ghi tối đa mỗi trang                        |
| `data.pagination.totalItems` | integer           | Tổng số bản ghi thỏa mãn điều kiện lọc và tìm kiếm |
| `data.pagination.totalPages` | integer           | Tổng số trang                                      |

#### Empty Result

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Account requests retrieved successfully",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalItems": 0,
      "totalPages": 0
    }
  }
}
```

Nếu trang được yêu cầu vượt quá số trang hiện có, API trả về `200 OK` với `items: []` và thông tin phân trang thực tế.

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `page` không phải số nguyên.
- `page` nhỏ hơn `1`.
- `limit` không phải số nguyên.
- `limit` nhỏ hơn `1`.
- `limit` lớn hơn `100`.
- `status` không thuộc `PENDING`, `APPROVED`, `REJECTED`.
- `search` không phải chuỗi.
- Request chứa query parameter không được hỗ trợ.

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

- Access Token không hợp lệ.
- Access Token đã hết hạn.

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

- Access Token hợp lệ nhưng người dùng tương ứng không còn tồn tại trong database.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

### 5.5. Authorization Error

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã xác thực nhưng role không phải `ADMIN`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.6. Inactive Account

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã xác thực nhưng tài khoản có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

Quy tắc từ chối tài khoản `INACTIVE` được đề xuất để nhất quán với thiết kế xác thực của hệ thống.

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

Không trả stack trace, thông tin kết nối database hoặc chi tiết lỗi nội bộ cho client.

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive GET request]
    B --> C[Validate query parameters]

    C -->|Invalid| D[Return 400 Validation failed]
    C -->|Valid| E[Verify Access Token]

    E -->|Missing or invalid| F[Return 401 Unauthorized]
    E -->|Valid| G{User exists?}

    G -->|No| H[Return 401 User not found]
    G -->|Yes| I{User status ACTIVE?}

    I -->|No| J[Return 403 Account inactive]
    I -->|Yes| K{User role ADMIN?}

    K -->|No| L[Return 403 Forbidden]
    K -->|Yes| M[Apply status and search filters]

    M --> N[Query account_requests with pagination]
    N --> O[Count matching records]
    O --> P[Return 200 with items and pagination]
    P --> Q([End])

    D --> Q
    F --> Q
    H --> Q
    J --> Q
    L --> Q
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Admin Account Request Route
    participant Middleware as Protected Route
    participant Validator as Auth Middleware
    participant Controller as Controller
    participant Service as Service
    participant Repository as Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Mở danh sách yêu cầu cấp tài khoản
    Client->>Route: GET /api/v1/account-requests?page=1&limit=10
    Route->>Middleware: Xác thực Access Token

    alt Token không hợp lệ
        Middleware-->>Client: 401 Unauthorized
    else Token hợp lệ
        Middleware->>Middleware: Kiểm tra user tồn tại và ACTIVE

        alt User không tồn tại hoặc INACTIVE
            Middleware-->>Client: 401 hoặc 403
        else User ACTIVE
            Middleware->>Middleware: Kiểm tra role ADMIN

            alt Không phải ADMIN
                Middleware-->>Client: 403 Forbidden
            else ADMIN
                Middleware->>Validator: Validate query parameters

                alt Query không hợp lệ
                    Validator-->>Client: 400 Validation failed
                else Query hợp lệ
                    Validator->>Controller: Chuyển request hợp lệ
                    Controller->>Service: getAccountRequests(query)
                    Service->>Repository: findManyAndCount(query)
                    Repository->>DB: Query account_requests và reviewer
                    DB-->>Repository: Items và totalItems
                    Repository-->>Service: Kết quả truy vấn
                    Service-->>Controller: Danh sách và pagination
                    Controller-->>Client: 200 OK
                    Client-->>Admin: Hiển thị danh sách yêu cầu
                end
            end
        end
    end
```

---
