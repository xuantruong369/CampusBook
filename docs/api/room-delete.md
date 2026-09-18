# Room Delete API

> **Mô tả ngắn:** `Room Delete API` — Cho phép Admin ngừng sử dụng một phòng trong hệ thống CampusBook.

---

## 1. Overview

| Field      | Value                       |
| ---------- | --------------------------- |
| Feature ID | UC-11                       |
| Module     | Room Management             |
| API        | DELETE `/api/v1/rooms/{id}` |
| Actor      | Admin                       |
| Priority   | High                        |
| Status     | TODO                        |

---

## 2. Purpose

API cho phép **Admin ngừng sử dụng một phòng** trong hệ thống CampusBook.

Thay vì tiếp tục cho phòng xuất hiện trong danh sách phòng có thể sử dụng hoặc được chọn để đặt phòng, hệ thống phải chuyển phòng sang trạng thái không còn hoạt động theo cơ chế quản lý phòng hiện tại.

API phải đảm bảo:

* Chỉ người dùng có quyền Admin được thực hiện thao tác.
* Phòng được xác định chính xác thông qua `id`.
* Không được ngừng sử dụng một phòng không tồn tại.
* Không làm mất dữ liệu lịch sử liên quan đến phòng nếu hệ thống yêu cầu lưu lịch sử đặt phòng.
* Phòng sau khi ngừng sử dụng không được tiếp tục được sử dụng cho các booking mới.
* Các booking/lịch sử đã tồn tại phải được xử lý theo business rule của hệ thống.

> **Proposed:** API này sử dụng cơ chế **soft delete / inactive status** thay vì xóa vật lý record phòng khỏi database, nhằm bảo toàn dữ liệu lịch sử.

> **TBD:** Tên field/status cụ thể dùng để biểu diễn phòng không còn hoạt động phải được xác nhận theo Database Design.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule           | Requirement                           |
| -------------- | ------------------------------------- |
| Type           | String                                |
| Required       | Yes                                   |
| Format         | ID hợp lệ theo format của Room entity |
| Min Length     | Theo Database Design                  |
| Max Length     | Theo Database Design                  |
| Allowed Values | Không áp dụng                         |
| Other Rules    | Không được rỗng; phòng phải tồn tại   |

> **Assumption:** `id` được truyền dưới dạng path parameter và format cụ thể phụ thuộc vào primary key của Room trong Database Design.

---

### 3.2. Business Rules

| ID        | Rule                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| BR-RD-001 | Chỉ Admin được phép thực hiện thao tác ngừng sử dụng phòng.                                                  |
| BR-RD-002 | Phòng được xác định bằng `id` trên URL.                                                                      |
| BR-RD-003 | Nếu phòng không tồn tại, API phải trả về lỗi `404 Not Found`.                                                |
| BR-RD-004 | Phòng đã ở trạng thái không hoạt động không được xử lý như một phòng đang hoạt động.                         |
| BR-RD-005 | Ngừng sử dụng phòng không được làm mất dữ liệu lịch sử booking liên quan đến phòng.                          |
| BR-RD-006 | Phòng không hoạt động không được xuất hiện trong danh sách phòng có thể sử dụng cho booking mới.             |
| BR-RD-007 | Không được ngừng sử dụng phòng nếu thao tác đó vi phạm business constraint của hệ thống.                     |
| BR-RD-008 | Trạng thái phòng phải được cập nhật theo cơ chế trạng thái được định nghĩa trong Database Design.            |
| BR-RD-009 | Nếu phòng đang có booking/lịch sử liên quan, dữ liệu booking hiện tại không được tự ý xóa theo thao tác này. |
| BR-RD-010 | Nếu database sử dụng constraint để bảo vệ dữ liệu liên quan, implementation phải tuân thủ constraint đó.     |

> **Proposed:** Việc "delete" trong API được hiểu là **ngừng sử dụng phòng**, không phải physical delete.

> **TBD:** Cách xử lý booking đang `PENDING` hoặc `APPROVED` của phòng khi phòng bị ngừng sử dụng cần được xác nhận trong Booking Business Rules.

---

## 4. API Specification

### 4.1. Endpoint

| Method | URL                  |
| ------ | -------------------- |
| DELETE | `/api/v1/rooms/{id}` |

Ví dụ:

```http
DELETE /api/v1/rooms/ROOM_ID
```

---

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                                                   |
| ------------- | -------- | ----------------------- | ------------------------------------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | API yêu cầu người dùng đã đăng nhập.                          |
| Bearer Token  | Yes      | Access Token            | JWT access token hợp lệ của Admin.                            |
| Cookie        | TBD      | —                       | Chỉ sử dụng nếu authentication architecture hiện tại yêu cầu. |
| Content-Type  | No       | —                       | Request không có body.                                        |
| Other Headers | No       | —                       | Không yêu cầu.                                                |

Request phải chứa:

```http
Authorization: Bearer <access_token>
```

Authorization phải được kiểm tra ở backend.

---

### 4.3. Body

None.

API không yêu cầu Request Body.

---

### 4.4. Params

```http
DELETE /api/v1/rooms/{id}
```

#### Parameters

| Parameter | Type   | Required | Description                     |
| --------- | ------ | -------- | ------------------------------- |
| `id`      | String | Yes      | ID của phòng cần ngừng sử dụng. |

Ví dụ:

```http
DELETE /api/v1/rooms/room-001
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
  "message": "Room deleted successfully",
  "data": {
    "id": "room-001"
  }
}
```

> **Proposed:** Message có thể được chuẩn hóa thành `"Room deactivated successfully"` nếu project phân biệt rõ giữa `delete` và `deactivate`.

#### Response Fields

| Field     | Type    | Description                                   |
| --------- | ------- | --------------------------------------------- |
| `success` | boolean | Cho biết request được xử lý thành công.       |
| `message` | string  | Thông báo kết quả thao tác.                   |
| `data`    | object  | Thông tin tối thiểu của phòng vừa được xử lý. |
| `data.id` | string  | ID của phòng vừa được ngừng sử dụng.          |

> **TBD:** Response data chính xác phải được thống nhất với `room-create.md`, `room-update.md` và response convention thực tế của project.

---

# 5. Error Responses

## 5.1. Validation Error

**Status Code:** `400 Bad Request`

**When:**

* `id` bị thiếu.
* `id` có format không hợp lệ.
* `id` không đáp ứng validation rule của Room ID.

**Response:**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "errors": {
    "id": "Invalid room id"
  }
}
```

---

## 5.2. Unauthorized

**Status Code:** `401 Unauthorized`

**When:**

* Không cung cấp access token.
* Access token không hợp lệ.
* Access token đã hết hạn.
* User chưa được xác thực.

**Response:**

```json
{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Authentication required"
}
```

---

## 5.3. Forbidden

**Status Code:** `403 Forbidden`

**When:**

* User đã đăng nhập nhưng không có role `ADMIN`.

**Response:**

```json
{
  "success": false,
  "code": "FORBIDDEN",
  "message": "You do not have permission to delete this room"
}
```

---

## 5.4. Room Not Found

**Status Code:** `404 Not Found`

**When:**

* Không tìm thấy phòng với `id` được cung cấp.
* Phòng không tồn tại trong database.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_NOT_FOUND",
  "message": "Room not found"
}
```

---

## 5.5. Room Already Inactive

**Status Code:** `409 Conflict`

**When:**

* Phòng đã ở trạng thái không hoạt động.
* Request cố gắng ngừng sử dụng lại một phòng đã được ngừng sử dụng.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_ALREADY_INACTIVE",
  "message": "Room is already inactive"
}
```

> **TBD:** Nếu API được thiết kế theo hướng idempotent, trường hợp này có thể được xem là success thay vì `409 Conflict`. Cần thống nhất với business rule của Room Management.

---

## 5.6. Room Has Active Booking

**Status Code:** `409 Conflict`

**When:**

* Phòng đang có booking ở trạng thái không cho phép ngừng sử dụng.
* Business Rule của Booking yêu cầu phải xử lý các booking liên quan trước khi ngừng sử dụng phòng.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_HAS_ACTIVE_BOOKING",
  "message": "Room cannot be deactivated because it has active bookings"
}
```

> **TBD:** Cần xác định chính xác các booking status được xem là "active" và liệu phòng có được ngừng sử dụng khi tồn tại booking hay không.

---

## 5.7. Database Conflict

**Status Code:** `409 Conflict`

**When:**

* Database constraint ngăn không cho thao tác cập nhật trạng thái phòng.
* Có conflict với dữ liệu liên quan hoặc constraint của database.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_UPDATE_CONFLICT",
  "message": "Room could not be deactivated"
}
```

---

# 6. Diagrams

## 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive DELETE /rooms/{id}]
    B --> C[Authenticate User]
    C --> D{Authenticated?}

    D -- No --> E[Return 401 Unauthorized]
    D -- Yes --> F[Check Admin Role]

    F --> G{Is Admin?}
    G -- No --> H[Return 403 Forbidden]
    G -- Yes --> I[Validate Room ID]

    I --> J{Valid ID?}
    J -- No --> K[Return 400 Validation Error]
    J -- Yes --> L[Find Room]

    L --> M{Room Exists?}
    M -- No --> N[Return 404 Room Not Found]
    M -- Yes --> O{Room Already Inactive?}

    O -- Yes --> P[Return 409 Already Inactive]
    O -- No --> Q[Check Related Booking Constraints]

    Q --> R{Can Deactivate?}
    R -- No --> S[Return 409 Conflict]
    R -- Yes --> T[Deactivate Room]

    T --> U{Update Successful?}
    U -- No --> V[Return Error Response]
    U -- Yes --> W[Return 200 Success]

    W --> X([End])
    E --> X
    H --> X
    K --> X
    N --> X
    P --> X
    S --> X
    V --> X
```

---

## 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Route
    participant AuthMiddleware
    participant RoleMiddleware
    participant Validator
    participant Controller
    participant Service
    participant Repository
    participant Database

    Admin->>Route: DELETE /api/v1/rooms/{id}

    Route->>AuthMiddleware: Verify Access Token
    AuthMiddleware-->>Route: Authenticated User

    Route->>RoleMiddleware: Check ADMIN role
    RoleMiddleware-->>Route: Authorization Result

    Route->>Validator: Validate params
    Validator-->>Route: Validation Result

    Route->>Controller: deleteRoom(req, res, next)

    Controller->>Service: deleteRoom(id, user)

    Service->>Repository: findRoomById(id)
    Repository->>Database: Query Room
    Database-->>Repository: Room Result
    Repository-->>Service: Room

    Service->>Service: Check Room State
    Service->>Repository: Check Related Constraints

    Repository->>Database: Query Related Data
    Database-->>Repository: Related Data
    Repository-->>Service: Constraint Result

    Service->>Repository: deactivateRoom(id)
    Repository->>Database: Update Room Status
    Database-->>Repository: Updated Room
    Repository-->>Service: Updated Room

    Service-->>Controller: Result
    Controller-->>Admin: 200 OK
```

---

