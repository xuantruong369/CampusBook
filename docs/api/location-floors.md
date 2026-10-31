# Location Floors API

> Lấy danh sách tầng thuộc một địa điểm để phục vụ chức năng thêm và cập nhật phòng trong hệ thống CampusBook.

## 1. Overview (Tổng quan)

| Field      | Value                                   |
| ---------- | --------------------------------------- |
| Feature ID | ROOM-LOCATION                           |
| Feature    | Room Management                         |
| API        | Location Floors                         |
| Priority   | High                                    |
| Actor      | Admin                                   |
| Method     | GET                                     |
| Endpoint   | `/api/v1/locations/{locationId}/floors` |
| Status     | Implemented                             |

## 2. Purpose (Mục đích)

Cho phép quản trị viên lấy danh sách các tầng đã được khai báo thuộc một địa điểm cụ thể.

API được sử dụng trong giao diện quản lý phòng, đặc biệt khi quản trị viên thực hiện thêm hoặc cập nhật phòng.

Sau khi chọn địa điểm, frontend gọi API này để lấy danh sách tầng tương ứng.

Thông tin trả về bao gồm:

- `id`: ID của tầng, được sử dụng làm giá trị `floorId` khi tạo hoặc cập nhật phòng.
- `floorNumber`: Số thứ tự của tầng, được sử dụng để hiển thị danh sách tầng trên giao diện.

API chỉ trả về những tầng thuộc địa điểm được chỉ định.

Nếu địa điểm chưa khai báo tầng, API trả về danh sách rỗng.

## 3. Requirements

### 3.1. Input Validation

#### `locationId`

| Rule       | Requirement                                                 |
| ---------- | ----------------------------------------------------------- |
| Type       | `string`                                                    |
| Required   | Yes                                                         |
| Format     | UUID hợp lệ                                                 |
| Whitespace | Không chấp nhận giá trị rỗng hoặc UUID có khoảng trắng thừa |

**Lưu ý:** Quy tắc UUID được xác nhận từ tài liệu API ban đầu. Quy tắc xử lý khoảng trắng thừa là đề xuất và cần đối chiếu với Zod schema hiện tại.

### 3.2. Business Rules

| ID               | Rule                                                                        |
| ---------------- | --------------------------------------------------------------------------- |
| BR-LOC-FLOOR-001 | Chỉ người dùng đã đăng nhập với role `ADMIN` được phép truy cập API.        |
| BR-LOC-FLOOR-002 | `locationId` phải tương ứng với một địa điểm tồn tại trong hệ thống.        |
| BR-LOC-FLOOR-003 | Chỉ trả về các tầng thuộc địa điểm có ID bằng `locationId` được cung cấp.   |
| BR-LOC-FLOOR-004 | Danh sách tầng phải được sắp xếp theo `floorNumber` tăng dần.               |
| BR-LOC-FLOOR-005 | Nếu địa điểm tồn tại nhưng chưa khai báo tầng, API trả về danh sách rỗng.   |
| BR-LOC-FLOOR-006 | ID tầng trả về phải được sử dụng làm `floorId` khi tạo hoặc cập nhật phòng. |
| BR-LOC-FLOOR-007 | Không được trả về tầng thuộc địa điểm khác.                                 |

**Giải thích các quy tắc:**

- BR-LOC-FLOOR-001: API thuộc module quản lý phòng và chỉ dành cho Admin.
- BR-LOC-FLOOR-002: Đảm bảo địa điểm được chọn tồn tại trước khi lấy danh sách tầng.
- BR-LOC-FLOOR-003: Đảm bảo dữ liệu tầng được phân loại đúng theo địa điểm.
- BR-LOC-FLOOR-004: Giúp frontend hiển thị tầng theo thứ tự tự nhiên.
- BR-LOC-FLOOR-005: Tránh trả về lỗi khi địa điểm hợp lệ nhưng chưa có tầng.
- BR-LOC-FLOOR-006: Đảm bảo frontend có thể sử dụng trực tiếp ID tầng trong các API quản lý phòng.
- BR-LOC-FLOOR-007: Ngăn dữ liệu tầng của địa điểm khác xuất hiện trong kết quả truy vấn.

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/locations/{locationId}/floors
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                      |
| ------------- | -------- | ----------------------- | -------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của tài khoản Admin |
| Content-Type  | No       | None                    | API không có request body        |
| Accept        | No       | `application/json`      | Định dạng response mong muốn     |

**Authentication:**

Yêu cầu Access Token hợp lệ và chưa hết hạn.

**Authorization:**

Chỉ người dùng có role `ADMIN` được phép truy cập.

### 4.3. Body

None.

### 4.4. Params

| Parameter    | Type | Required | Description                            |
| ------------ | ---- | -------- | -------------------------------------- |
| `locationId` | UUID | Yes      | ID của địa điểm cần lấy danh sách tầng |

**Example:**

```http
GET /api/v1/locations/550e8400-e29b-41d4-a716-446655440000/floors
```

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

**Case 1: Địa điểm có danh sách tầng**

```json
{
  "success": true,
  "message": "Location floors retrieved successfully",
  "data": [
    {
      "id": "f1b2c3d4-e5f6-4789-8123-456789abcdef",
      "floorNumber": 1
    },
    {
      "id": "a1b2c3d4-e5f6-4789-8123-456789abcdef",
      "floorNumber": 2
    },
    {
      "id": "b1b2c3d4-e5f6-4789-8123-456789abcdef",
      "floorNumber": 3
    }
  ]
}
```

**Case 2: Địa điểm chưa khai báo tầng**

```json
{
  "success": true,
  "message": "Location floors retrieved successfully",
  "data": []
}
```

**Response Fields:**

| Field                | Type    | Description                        |
| -------------------- | ------- | ---------------------------------- |
| `success`            | boolean | Trạng thái xử lý request           |
| `message`            | string  | Thông báo kết quả                  |
| `data`               | array   | Danh sách tầng thuộc địa điểm      |
| `data[].id`          | UUID    | ID của tầng, sử dụng làm `floorId` |
| `data[].floorNumber` | integer | Số thứ tự của tầng                 |

**Response Rules:**

- `data` luôn là một mảng.
- Các phần tử trong `data` được sắp xếp theo `floorNumber` tăng dần.
- Nếu không có tầng, `data` là mảng rỗng.
- Không trả về thông tin nhạy cảm hoặc dữ liệu không cần thiết cho chức năng quản lý phòng.

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- `locationId` không đúng định dạng UUID.
- `locationId` bị bỏ trống hoặc có giá trị không hợp lệ.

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
- Bearer Token bị thiếu hoặc rỗng.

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

- Access Token hợp lệ nhưng tài khoản người dùng tương ứng không còn tồn tại trong hệ thống.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

### 5.5. User Inactive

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

### 5.6. Authorization Error

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã được xác thực thành công nhưng role không thuộc danh sách role được phép truy cập.
- Người dùng có role `LECTURER` cố gắng truy cập API dành cho Admin.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.7. Location Not Found

**HTTP Status:** `404 Not Found`

**When:**

- `locationId` có định dạng UUID hợp lệ nhưng không tồn tại trong bảng `locations`.

**Response:**

```json
{
  "success": false,
  "message": "Location not found"
}
```

### 5.8. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Xảy ra lỗi không mong muốn trong quá trình xử lý API.
- Không thể thực hiện truy vấn dữ liệu do lỗi hệ thống hoặc lỗi kết nối cơ sở dữ liệu.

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
    A([Start]) --> B[Admin gửi request GET Location Floors]
    B --> C{Có Access Token hợp lệ?}

    C -->|Không| D[Return 401 Unauthorized]
    C -->|Có| E{User có trạng thái ACTIVE?}

    E -->|Không| F[Return 403 User Inactive]
    E -->|Có| G{User có role ADMIN?}

    G -->|Không| H[Return 403 Forbidden]
    G -->|Có| I{locationId có phải UUID hợp lệ?}

    I -->|Không| J[Return 400 Validation Error]
    I -->|Có| K[Tìm địa điểm theo locationId]

    K --> L{Địa điểm tồn tại?}

    L -->|Không| M[Return 404 Location Not Found]
    L -->|Có| N[Lấy danh sách tầng thuộc địa điểm]

    N --> O[Sắp xếp theo floorNumber tăng dần]
    O --> P[Return 200 OK và data]

    D --> Q([End])
    F --> Q
    H --> Q
    J --> Q
    M --> Q
    P --> Q
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Location Route
    participant Auth as Protected Route
    participant Role as Role Middleware
    participant Validator as Location Validator
    participant Controller as Location Controller
    participant Service as Location Service
    participant Repository as Location Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Chọn địa điểm
    Client->>Route: GET /locations/{locationId}/floors

    Route->>Auth: Verify Access Token

    alt Token không hợp lệ hoặc hết hạn
        Auth-->>Client: 401 Unauthorized
    else Token hợp lệ
        Auth->>Auth: Kiểm tra tài khoản ACTIVE

        alt Tài khoản INACTIVE
            Auth-->>Client: 403 User Inactive
        else Tài khoản ACTIVE
            Auth->>Role: Kiểm tra role ADMIN

            alt Không có quyền ADMIN
                Role-->>Client: 403 Forbidden
            else Có quyền ADMIN
                Role->>Validator: Validate locationId

                alt UUID không hợp lệ
                    Validator-->>Client: 400 Validation Error
                else UUID hợp lệ
                    Validator->>Controller: Chuyển request hợp lệ

                    Controller->>Service: getLocationFloors(locationId)

                    Service->>Repository: findLocationById(locationId)
                    Repository->>DB: SELECT location WHERE id = locationId
                    DB-->>Repository: Location / null
                    Repository-->>Service: Location / null

                    alt Địa điểm không tồn tại
                        Service-->>Controller: Location Not Found
                        Controller-->>Client: 404 Not Found
                    else Địa điểm tồn tại
                        Service->>Repository: findFloorsByLocationId(locationId)
                        Repository->>DB: SELECT floors WHERE locationId = locationId ORDER BY floorNumber ASC
                        DB-->>Repository: Floor records
                        Repository-->>Service: Floor records

                        Service-->>Controller: List of floors
                        Controller-->>Client: 200 OK + data[]
                        Client-->>Admin: Hiển thị danh sách tầng
                    end
                end
            end
        end
    end
```
