# Location List API

> Cho phép Admin lấy danh sách địa điểm hiện có để lựa chọn khi thực hiện thêm và cập nhật phòng trong hệ thống CampusBook.

## 1. Overview (Tổng quan)

| Field      | Value               |
| ---------- | ------------------- |
| Feature ID | ROOM-LOCATION       |
| Feature    | Room Management     |
| API        | Location List       |
| Priority   | High                |
| Actor      | Admin               |
| Method     | GET                 |
| Endpoint   | `/api/v1/locations` |
| Status     | Implemented         |

## 2. Purpose (Mục đích)

Cho phép quản trị viên lấy danh sách địa điểm hiện có trong hệ thống để phục vụ chức năng quản lý phòng.

Frontend sử dụng API này để hiển thị danh sách địa điểm trong biểu mẫu thêm và cập nhật phòng.

Thông tin địa điểm được sử dụng để xác định `locationId` khi thực hiện các thao tác quản lý phòng.

API trả về các thông tin:

- `id`: ID địa điểm, sử dụng làm `locationId` khi tạo hoặc cập nhật phòng.
- `code`: Mã địa điểm.
- `name`: Tên địa điểm.
- `type`: Loại địa điểm.
- `status`: Trạng thái địa điểm.
- `description`: Mô tả địa điểm.

API có các đặc điểm:

- Chỉ đọc dữ liệu địa điểm.
- Không tạo, cập nhật hoặc xóa địa điểm.
- Bao gồm cả địa điểm `ACTIVE` và `INACTIVE`.
- Trả về danh sách rỗng nếu hệ thống chưa có địa điểm.

## 3. Requirements

### 3.1. Input Validation

Không có query parameters hoặc request body.

### 3.2. Business Rules

| ID              | Rule                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------- |
| BR-LOC-LIST-001 | Chỉ người dùng đã đăng nhập với role `ADMIN` được phép truy cập API.                           |
| BR-LOC-LIST-002 | API phải trả về cả địa điểm có trạng thái `ACTIVE` và `INACTIVE`.                              |
| BR-LOC-LIST-003 | Danh sách địa điểm phải được sắp xếp theo trạng thái, sau đó theo tên tăng dần.                |
| BR-LOC-LIST-004 | Không loại bỏ địa điểm `INACTIVE` vì các phòng hiện tại có thể vẫn tham chiếu đến địa điểm đó. |
| BR-LOC-LIST-005 | Nếu chưa có địa điểm nào, API trả về danh sách rỗng với HTTP `200 OK`.                         |
| BR-LOC-LIST-006 | API chỉ thực hiện truy vấn dữ liệu, không được thay đổi thông tin hoặc trạng thái địa điểm.    |
| BR-LOC-LIST-007 | Nếu cần ưu tiên trạng thái, địa điểm `ACTIVE` được hiển thị trước `INACTIVE`.                  |

**Giải thích:**

- BR-LOC-LIST-001: Đảm bảo chỉ quản trị viên có quyền quản lý phòng mới có thể lấy danh sách địa điểm.
- BR-LOC-LIST-002: Đảm bảo frontend vẫn có thể hiển thị địa điểm cũ khi chỉnh sửa phòng.
- BR-LOC-LIST-003: Giúp danh sách địa điểm có thứ tự nhất quán.
- BR-LOC-LIST-004: Tránh mất khả năng tham chiếu đến địa điểm đã ngừng hoạt động.
- BR-LOC-LIST-005: Không xem trường hợp chưa có địa điểm là lỗi hệ thống.
- BR-LOC-LIST-006: Đảm bảo API tuân thủ mục đích chỉ đọc dữ liệu.
- BR-LOC-LIST-007: Là đề xuất về thứ tự ưu tiên trạng thái, cần xác nhận với implementation.

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/locations
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                      |
| ------------- | -------- | ----------------------- | -------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của tài khoản Admin |
| Content-Type  | No       | None                    | API không có request body        |
| Accept        | No       | `application/json`      | Định dạng response mong muốn     |

**Authentication:**

- Yêu cầu Access Token hợp lệ và chưa hết hạn.
- Tài khoản tương ứng phải tồn tại và có trạng thái `ACTIVE`.

**Authorization:**

- Chỉ người dùng có role `ADMIN` được phép truy cập.
- Người dùng có role `LECTURER` không được phép truy cập API.

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

**Case 1: Hệ thống có danh sách địa điểm**

```json
{
  "success": true,
  "message": "Locations retrieved successfully",
  "data": [
    {
      "id": "a1b2c3d4-e5f6-4789-8123-456789abcdef",
      "code": "BLD-A",
      "name": "Tòa nhà A",
      "type": "BUILDING",
      "status": "ACTIVE",
      "description": null
    },
    {
      "id": "b1b2c3d4-e5f6-4789-8123-456789abcdef",
      "code": "BLD-B",
      "name": "Tòa nhà B",
      "type": "BUILDING",
      "status": "INACTIVE",
      "description": "Tòa nhà tạm ngừng sử dụng"
    }
  ]
}
```

**Case 2: Hệ thống chưa có địa điểm**

```json
{
  "success": true,
  "message": "Locations retrieved successfully",
  "data": []
}
```

**Response Fields:**

| Field                | Type           | Description                                          |
| -------------------- | -------------- | ---------------------------------------------------- |
| `success`            | boolean        | Trạng thái xử lý request                             |
| `message`            | string         | Thông báo kết quả                                    |
| `data`               | array          | Danh sách địa điểm                                   |
| `data[].id`          | UUID           | ID dùng làm `locationId` khi tạo hoặc cập nhật phòng |
| `data[].code`        | string         | Mã địa điểm                                          |
| `data[].name`        | string         | Tên địa điểm                                         |
| `data[].type`        | enum           | Loại địa điểm: `BUILDING`, `OUTDOOR`                 |
| `data[].status`      | enum           | Trạng thái: `ACTIVE`, `INACTIVE`                     |
| `data[].description` | string \| null | Mô tả địa điểm                                       |

**Response Rules:**

- `data` luôn là một mảng.
- Trả về cả địa điểm `ACTIVE` và `INACTIVE`.
- Danh sách được sắp xếp theo trạng thái, sau đó theo tên tăng dần.
- Nếu áp dụng đề xuất BR-LOC-LIST-007, địa điểm `ACTIVE` được ưu tiên trước `INACTIVE`.
- Các địa điểm có cùng trạng thái được sắp xếp theo `name` tăng dần.
- `description` có thể nhận giá trị `null`.
- Không có địa điểm thì trả về `data: []`.

## 5. Error Responses

### 5.1. Authentication Token Required

**HTTP Status:** `401 Unauthorized`

**When:**

- Không có `Authorization` header.
- `Authorization` header không bắt đầu bằng `Bearer `.
- Bearer Token bị thiếu hoặc rỗng.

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

### 5.4. User Inactive

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã xác thực thành công nhưng tài khoản có trạng thái `INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.5. Authorization Error

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã được xác thực nhưng role không thuộc danh sách role được phép truy cập.
- Người dùng có role `LECTURER` cố gắng truy cập API dành cho Admin.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.6. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Xảy ra lỗi không mong muốn trong quá trình xử lý API.
- Không thể truy vấn dữ liệu do lỗi hệ thống hoặc lỗi kết nối cơ sở dữ liệu.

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
    A([Start]) --> B[Admin gửi GET /locations]
    B --> C{Access Token hợp lệ?}

    C -->|Không| D[Return 401 Unauthorized]
    C -->|Có| E{Tài khoản ACTIVE?}

    E -->|Không| F[Return 403 User Inactive]
    E -->|Có| G{Role ADMIN?}

    G -->|Không| H[Return 403 Forbidden]
    G -->|Có| I[Lấy danh sách địa điểm]

    I --> J[Sắp xếp theo trạng thái và tên]
    J --> K{Có địa điểm?}

    K -->|Có| L[Trả về danh sách địa điểm]
    K -->|Không| M[Trả về data rỗng]

    L --> N[Return 200 OK]
    M --> N

    D --> O([End])
    F --> O
    H --> O
    N --> O
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Location Route
    participant Auth as Protected Route
    participant Role as Role Middleware
    participant Controller as Location Controller
    participant Service as Location Service
    participant Repository as Location Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Mở biểu mẫu quản lý phòng
    Client->>Route: GET /api/v1/locations

    Route->>Auth: Verify Access Token

    alt Token không hợp lệ hoặc hết hạn
        Auth-->>Client: 401 Unauthorized
    else Token hợp lệ
        Auth->>Auth: Kiểm tra tài khoản

        alt Tài khoản INACTIVE
            Auth-->>Client: 403 User Inactive
        else Tài khoản ACTIVE
            Auth->>Role: Kiểm tra role ADMIN

            alt Không có quyền ADMIN
                Role-->>Client: 403 Forbidden
            else Có quyền ADMIN
                Role->>Controller: next()

                Controller->>Service: getLocations()
                Service->>Repository: findLocations()

                Repository->>DB: SELECT locations ORDER BY status, name
                DB-->>Repository: Location records

                Repository-->>Service: Locations
                Service-->>Controller: Locations

                Controller-->>Client: 200 OK + data[]
                Client-->>Admin: Hiển thị danh sách địa điểm
            end
        end
    end
```
