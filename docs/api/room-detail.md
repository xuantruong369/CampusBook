# Room Detail API

> **Mô tả ngắn:** `Room Detail API` — Cho phép giảng viên hoặc quản trị viên xem thông tin chi tiết của một phòng trong hệ thống.

---

## 1. Overview

| Field      | Value           |
| ---------- | --------------- |
| Feature ID | UC-07           |
| Module     | Room Management |
| API        | Room Detail     |
| Actor      | Lecturer, Admin |
| Priority   | High            |
| Status     | TODO            |

---

## 2. Purpose

Cho phép giảng viên hoặc quản trị viên xem thông tin chi tiết của một phòng/cơ sở dựa trên `id`.

API cung cấp các thông tin của phòng được lưu trong bảng `facilities`, bao gồm:

* Mã phòng.
* Tên phòng.
* Loại phòng.
* Sức chứa.
* Hình thức đăng ký.
* Trạng thái.
* Mô tả.
* Địa điểm chứa phòng.
* Tầng của phòng nếu có.
* Danh sách thiết bị được trang bị cho phòng.

API sử dụng dữ liệu từ các entity liên quan:

* `facilities`
* `locations`
* `floors`
* `facility_equipments`
* `equipments`

API không tạo, cập nhật hoặc xóa dữ liệu.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule        | Requirement                                     |
| ----------- | ----------------------------------------------- |
| Type        | `string`                                        |
| Required    | Yes                                             |
| Format      | UUID hợp lệ                                     |
| Other Rules | Phải là `id` của facility được truyền trong URL |

### 3.2. Business Rules

| ID                 | Rule                                                                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| BR-ROOM-DETAIL-001 | Chỉ người dùng đã đăng nhập mới được xem chi tiết phòng                                                                                |
| BR-ROOM-DETAIL-002 | `LECTURER` và `ADMIN` được phép sử dụng API                                                                                            |
| BR-ROOM-DETAIL-003 | `id` phải tham chiếu tới một record tồn tại trong bảng `facilities`                                                                    |
| BR-ROOM-DETAIL-004 | Nếu không tìm thấy facility tương ứng với `id`, API phải trả về `404 Not Found`                                                        |
| BR-ROOM-DETAIL-005 | Thông tin địa điểm của phòng được lấy từ `locations` thông qua `facilities.location_id`                                                |
| BR-ROOM-DETAIL-006 | Thông tin tầng được lấy từ `floors` thông qua `facilities.floor_id` nếu `floor_id` không `NULL`                                        |
| BR-ROOM-DETAIL-007 | Danh sách thiết bị của phòng được lấy thông qua quan hệ `facility_equipments` và `equipments`                                          |
| BR-ROOM-DETAIL-008 | Phòng có thể có `floorId = null`, do đó thông tin tầng có thể không tồn tại                                                            |
| BR-ROOM-DETAIL-009 | API chỉ trả về thông tin thuộc resource phòng và các dữ liệu liên quan cần thiết; không trả về thông tin nội bộ hoặc thông tin bảo mật |

> `BR-ROOM-DETAIL-001` và `BR-ROOM-DETAIL-002`: Confirmed từ Use Case và API contract.

> `BR-ROOM-DETAIL-003` → `BR-ROOM-DETAIL-009`: Derived từ ERD và quan hệ giữa các entity.

---

## 4. API Specification

### 4.1. Endpoint

| Method | URL                  |
| ------ | -------------------- |
| GET    | `/api/v1/rooms/{id}` |

```http
GET /api/v1/rooms/{id}
```

---

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                              |
| ------------- | -------- | ----------------------- | ---------------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của người dùng đã đăng nhập |
| Bearer Token  | Yes      | `<access_token>`        | Token dùng để xác thực request           |
| Cookie        | No       | None                    | API không yêu cầu Refresh Token Cookie   |
| Content-Type  | No       | None                    | Request không có Body                    |
| Other Headers | No       | None                    | Không yêu cầu header bổ sung             |

---

### 4.3. Body

None.

---

### 4.4. Params

Endpoint sử dụng `id` để xác định phòng cần xem.

```http
GET /api/v1/rooms/{id}
```

#### Parameters

| Parameter | Type   | Required | Description                              |
| --------- | ------ | -------- | ---------------------------------------- |
| `id`      | string | Yes      | UUID của facility/phòng cần xem chi tiết |

Ví dụ:

```http
GET /api/v1/rooms/550e8400-e29b-41d4-a716-446655440000
```

---

### 4.5. Query

None.

---

### 4.6. Success Response

**Status Code:** `200 OK`

#### Response

```json
{
  "success": true,
  "message": "Room retrieved successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "code": "A101",
    "name": "Phòng học A101",
    "type": "CLASSROOM",
    "capacity": 50,
    "bookingType": "APPROVAL",
    "status": "ACTIVE",
    "description": "Phòng học tầng 1",
    "location": {
      "id": "650e8400-e29b-41d4-a716-446655440000",
      "code": "A",
      "name": "Tòa nhà A",
      "type": "BUILDING",
      "status": "ACTIVE",
      "description": "Tòa nhà giảng đường"
    },
    "floor": {
      "id": "750e8400-e29b-41d4-a716-446655440000",
      "floorNumber": 1
    },
    "equipments": [
      {
        "id": "850e8400-e29b-41d4-a716-446655440000",
        "name": "Projector",
        "quantity": 1,
        "description": "Máy chiếu"
      }
    ]
  }
}
```

#### Response Fields

| Field                           | Type         | Description                                         |
| ------------------------------- | ------------ | --------------------------------------------------- |
| `success`                       | boolean      | Cho biết request có được xử lý thành công hay không |
| `message`                       | string       | Thông báo kết quả                                   |
| `data`                          | object       | Thông tin chi tiết của phòng                        |
| `data.id`                       | string       | UUID của facility/phòng                             |
| `data.code`                     | string       | Mã phòng                                            |
| `data.name`                     | string       | Tên phòng                                           |
| `data.type`                     | string       | Loại phòng                                          |
| `data.capacity`                 | integer/null | Sức chứa của phòng                                  |
| `data.bookingType`              | string       | Hình thức đăng ký: `AUTO` hoặc `APPROVAL`           |
| `data.status`                   | string       | Trạng thái: `ACTIVE`, `MAINTENANCE`, `INACTIVE`     |
| `data.description`              | string/null  | Mô tả phòng                                         |
| `data.location`                 | object       | Thông tin địa điểm chứa phòng                       |
| `data.location.id`              | string       | UUID của location                                   |
| `data.location.code`            | string       | Mã địa điểm                                         |
| `data.location.name`            | string       | Tên địa điểm                                        |
| `data.location.type`            | string       | Loại địa điểm: `BUILDING` hoặc `OUTDOOR`            |
| `data.location.status`          | string       | Trạng thái địa điểm                                 |
| `data.location.description`     | string/null  | Mô tả địa điểm                                      |
| `data.floor`                    | object/null  | Thông tin tầng của phòng                            |
| `data.floor.id`                 | string       | UUID của floor                                      |
| `data.floor.floorNumber`        | integer      | Số tầng                                             |
| `data.equipments`               | array        | Danh sách thiết bị của phòng                        |
| `data.equipments[].id`          | string       | UUID của equipment                                  |
| `data.equipments[].name`        | string       | Tên thiết bị                                        |
| `data.equipments[].quantity`    | integer      | Số lượng thiết bị tại phòng                         |
| `data.equipments[].description` | string/null  | Mô tả thiết bị                                      |

> `floor` có thể là `null` đối với facility không có `floor_id`.

---

## 5. Error Responses

### 5.1. Validation Error

**Status Code:** `400 Bad Request`

**When:**

* `id` bị bỏ trống.
* `id` không đúng kiểu dữ liệu yêu cầu.
* `id` không phải UUID hợp lệ.

**Response:**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "errors": {}
}
```

---

### 5.2. Authentication Required

**Status Code:** `401 Unauthorized`

**When:**

* Không có `Authorization` header.
* `Authorization` không bắt đầu bằng `Bearer`.
* Bearer Token bị thiếu hoặc rỗng.
* Access Token không hợp lệ hoặc đã hết hạn.
* User được xác thực không còn tồn tại.

**Response:**

```json
{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Authentication token is required"
}
```

Đối với Access Token không hợp lệ hoặc đã hết hạn:

```json
{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Invalid or expired access token"
}
```

---

### 5.3. Forbidden

**Status Code:** `403 Forbidden`

**When:**

* User đã đăng nhập nhưng role không phải `LECTURER` hoặc `ADMIN`.

**Response:**

```json
{
  "success": false,
  "code": "FORBIDDEN",
  "message": "You do not have permission to access this resource"
}
```

---

### 5.4. Account Inactive

**Status Code:** `403 Forbidden`

**When:**

* User đã xác thực nhưng có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "code": "ACCOUNT_INACTIVE",
  "message": "User account is inactive"
}
```

---

### 5.5. Room Not Found

**Status Code:** `404 Not Found`

**When:**

* Không tồn tại facility với `id` được truyền trong URL.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_NOT_FOUND",
  "message": "Room not found"
}
```

---

### 5.6. Internal Server Error

**Status Code:** `500 Internal Server Error`

**When:**

* Xảy ra lỗi không mong muốn trong quá trình truy vấn database hoặc xử lý request.

**Response:**

```json
{
  "success": false,
  "code": "INTERNAL_SERVER_ERROR",
  "message": "Internal server error"
}
```

Không trả raw Prisma error, SQL error hoặc thông tin database nội bộ cho client.

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Client gửi GET /api/v1/rooms/{id}]

    B --> C[Authentication Middleware]

    C -->|Token không hợp lệ| D[Return 401 Unauthorized]
    C -->|Token hợp lệ| E[Kiểm tra User]

    E -->|User không tồn tại| D
    E -->|User tồn tại| F{User status = ACTIVE?}

    F -->|Không| G[Return 403 Account inactive]
    F -->|Có| H[Authorization]

    H -->|Không phải LECTURER / ADMIN| I[Return 403 Forbidden]
    H -->|Được phép| J[Validate Path Parameter]

    J -->|Invalid UUID| K[Return 400 Bad Request]
    J -->|Valid| L[Tìm facility theo id]

    L -->|Không tồn tại| M[Return 404 Room Not Found]
    L -->|Tồn tại| N[Lấy thông tin Location]

    N --> O[Lấy thông tin Floor nếu có]

    O --> P[Lấy danh sách Equipment]

    P --> Q[Build Room Detail Response]

    Q --> R[Return 200 OK]

    R --> S([End])

    D --> S
    G --> S
    I --> S
    K --> S
    M --> S
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Route as Room Route
    participant Auth as Auth Middleware
    participant Role as Role Middleware
    participant Validator as Room Validator
    participant Controller as Room Controller
    participant Service as Room Service
    participant Repository as Room Repository
    participant DB as Prisma / PostgreSQL

    User->>Client: Chọn phòng cần xem chi tiết

    Client->>Route: GET /api/v1/rooms/{id}

    Route->>Auth: Verify Access Token

    alt Authentication thất bại
        Auth-->>Client: 401 Unauthorized
        Client-->>User: Hiển thị lỗi authentication

    else Authentication thành công
        Auth->>Role: Kiểm tra role

        alt Role không hợp lệ
            Role-->>Client: 403 Forbidden
            Client-->>User: Không có quyền truy cập

        else LECTURER / ADMIN
            Role->>Validator: Validate req.params.id

            alt Validation thất bại
                Validator-->>Client: 400 Bad Request
                Client-->>User: Hiển thị lỗi validation

            else Validation thành công
                Validator->>Controller: next()

                Controller->>Service: getRoomDetail(id)

                Service->>Repository: findRoomDetailById(id)

                Repository->>DB: Query facility by id
                DB-->>Repository: Facility / null

                alt Facility không tồn tại
                    Repository-->>Service: null
                    Service-->>Controller: Room Not Found
                    Controller-->>Client: 404 Not Found

                else Facility tồn tại
                    Repository->>DB: Query location
                    DB-->>Repository: Location

                    Repository->>DB: Query floor nếu có
                    DB-->>Repository: Floor / null

                    Repository->>DB: Query facility equipments
                    DB-->>Repository: Equipment list

                    Repository-->>Service: Room detail

                    Service->>Service: Build room detail result

                    Service-->>Controller: Room detail

                    Controller-->>Client: 200 OK + Room Detail
                    Client-->>User: Hiển thị thông tin phòng
                end
            end
        end
    end
```

## Design Notes

* API resource `/rooms/{id}` được ánh xạ tới entity `facilities`.
* Không tồn tại bảng `rooms` trong Database Design nên không tạo model/table `rooms`.
* `facilities.location_id` được sử dụng để lấy thông tin `locations`.
* `facilities.floor_id` được sử dụng để lấy thông tin `floors` khi giá trị không `NULL`.
* Quan hệ thiết bị được lấy thông qua `facility_equipments`, sau đó liên kết tới `equipments`.
* `facility_equipments.quantity` được trả về cùng từng thiết bị để thể hiện số lượng thiết bị tại phòng.
* API là read-only nên không cần Transaction.
* API không tạo Side Effect.
* Không có yêu cầu concurrency đặc biệt vì API chỉ đọc dữ liệu.
* `404 Not Found` áp dụng cho facility không tồn tại; không coi đây là lỗi validation vì UUID hợp lệ vẫn có thể không tồn tại trong database.
* Không trả `password_hash`, session, token hoặc bất kỳ dữ liệu bảo mật nào.
