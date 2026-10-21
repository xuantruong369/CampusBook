# Get Account Request Counts By Status API

> Lấy số lượng yêu cầu cấp tài khoản theo từng trạng thái.

## 1. Overview (Tổng quan)

| Field      | Value                                |
| ---------- | ------------------------------------ |
| Feature ID | UC-ADMIN-ACCOUNT-REQUEST-COUNT       |
| Feature    | Account Request Management           |
| API        | Get Account Request Counts By Status |
| Priority   | High                                 |
| Actor      | Admin                                |
| Method     | GET                                  |
| Endpoint   | `/api/v1/account-requests/counts`    |
| Status     | TODO                                 |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý (`ADMIN`) lấy số lượng yêu cầu cấp tài khoản theo từng trạng thái để hiển thị trên giao diện quản trị.

API trả về số lượng yêu cầu thuộc ba trạng thái:

- `PENDING`: Yêu cầu đang chờ xử lý.
- `APPROVED`: Yêu cầu đã được chấp thuận.
- `REJECTED`: Yêu cầu đã bị từ chối.

API trả về số lượng của cả ba trạng thái trong một response, kể cả khi một trạng thái không có yêu cầu nào.

## 3. Requirements

### 3.1. Input Validation

API không nhận dữ liệu đầu vào từ request body, path parameters hoặc query parameters.

Không cần validation dữ liệu đầu vào.

### 3.2. Business Rules

| ID                           | Rule                                                                                            |
| ---------------------------- | ----------------------------------------------------------------------------------------------- |
| BR-ACCOUNT-REQUEST-COUNT-001 | Chỉ người dùng có role `ADMIN` được phép lấy thống kê số lượng yêu cầu cấp tài khoản.           |
| BR-ACCOUNT-REQUEST-COUNT-002 | Hệ thống phải trả về số lượng yêu cầu theo từng trạng thái `PENDING`, `APPROVED` và `REJECTED`. |
| BR-ACCOUNT-REQUEST-COUNT-003 | Số lượng của mỗi trạng thái phải là số nguyên không âm.                                         |
| BR-ACCOUNT-REQUEST-COUNT-004 | Nếu một trạng thái không có yêu cầu nào, số lượng của trạng thái đó phải bằng `0`.              |
| BR-ACCOUNT-REQUEST-COUNT-005 | Số lượng phải phản ánh dữ liệu hiện có trong bảng `account_requests` tại thời điểm truy vấn.    |
| BR-ACCOUNT-REQUEST-COUNT-006 | API chỉ đọc dữ liệu và không được tạo, cập nhật hoặc xóa yêu cầu cấp tài khoản.                 |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/account-requests/counts
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                                     |
| ------------- | -------- | ---------------------- | ----------------------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Access Token hợp lệ của người dùng đã đăng nhập |
| Content-Type  | No       | None                   | Request không có body                           |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

**Response:**

```json
{
  "success": true,
  "message": "Account request counts retrieved successfully",
  "data": {
    "PENDING": 12,
    "APPROVED": 35,
    "REJECTED": 8,
    "total": 55
  }
}
```

**Response Fields:**

| Field           | Type    | Description                             |
| --------------- | ------- | --------------------------------------- |
| `success`       | boolean | Trạng thái xử lý request                |
| `message`       | string  | Thông báo kết quả                       |
| `data`          | object  | Thống kê số lượng yêu cầu cấp tài khoản |
| `data.PENDING`  | integer | Số yêu cầu đang chờ xử lý               |
| `data.APPROVED` | integer | Số yêu cầu đã được chấp thuận           |
| `data.REJECTED` | integer | Số yêu cầu đã bị từ chối                |
| `data.total`    | integer | Tổng số yêu cầu thuộc cả ba trạng thái  |

**Business Constraints:**

- `PENDING`, `APPROVED`, `REJECTED` và `total` phải là số nguyên không âm.
- `total` bằng tổng số lượng của ba trạng thái.
- Nếu không có yêu cầu nào, response phải trả về `0` cho cả ba trạng thái và `total`.
- Các giá trị trong ví dụ chỉ mang tính minh họa.

## 5. Error Responses

### 5.1. Authentication Token Required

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

### 5.2. Invalid or Expired Access Token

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

### 5.3. Authenticated User No Longer Exists

**HTTP Status:** `401 Unauthorized`

**When:**

- Access Token hợp lệ nhưng người dùng tương ứng không còn tồn tại trong hệ thống.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

### 5.4. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:**

- Request không có thông tin người dùng đã được xác thực trong `req.user`.

**Response:**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### 5.5. Forbidden

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã được xác thực nhưng role không phải `ADMIN`.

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

- Người dùng đã xác thực nhưng tài khoản có trạng thái `INACTIVE`, theo quy tắc xác thực tài khoản của hệ thống.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.7. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Xảy ra lỗi không mong muốn khi truy vấn hoặc tổng hợp số lượng yêu cầu cấp tài khoản.
- Cơ sở dữ liệu không thể xử lý truy vấn.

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
    B --> C{Access Token valid?}
    C -->|No| D[Return 401 Unauthorized]
    C -->|Yes| E{User exists and active?}
    E -->|No user| F[Return 401 Unauthorized]
    E -->|Inactive| G[Return 403 Forbidden]
    E -->|Active| H{Role is ADMIN?}
    H -->|No| I[Return 403 Forbidden]
    H -->|Yes| J[Count account requests by status]
    J --> K{Query successful?}
    K -->|No| L[Return 500 Internal Server Error]
    K -->|Yes| M[Build counts response]
    M --> N[Return 200 OK]
    D --> O([End])
    F --> O
    G --> O
    I --> O
    L --> O
    N --> O
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Account Request Route
    participant Auth as Protected Route
    participant Guard as Role Middleware
    participant Controller as Account Request Controller
    participant Service as Account Request Service
    participant Repository as Account Request Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Open account request dashboard
    Client->>Route: GET /api/v1/account-requests/counts
    Route->>Auth: Verify Access Token

    alt Token invalid or missing
        Auth-->>Client: 401 Unauthorized
    else Token valid
        Auth->>Guard: Check user role

        alt User is not ADMIN
            Guard-->>Client: 403 Forbidden
        else User is ADMIN
            Guard->>Controller: next()
            Controller->>Service: getCountsByStatus()
            Service->>Repository: countByStatus()
            Repository->>DB: Aggregate counts by status
            DB-->>Repository: Counts by status
            Repository-->>Service: Counts result
            Service-->>Controller: Formatted counts
            Controller-->>Client: 200 OK + counts
            Client-->>Admin: Display account request counts
        end
    end
```
