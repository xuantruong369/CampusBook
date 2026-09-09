# Room Detail API

> **Mô tả ngắn:** API lấy thông tin chi tiết của một phòng theo ID.

---

## 1. Overview (Tổng quan)

| Field          | Value                |
| -------------- | -------------------- |
| **Feature ID** | UC-07                |
| **Feature**    | Room Management      |
| **API**        | Room Detail          |
| **Priority**   | High                 |
| **Actor**      | Lecturer, Admin      |
| **Method**     | GET                  |
| **Endpoint**   | `/api/v1/rooms/{id}` |
| **Status**     | TODO                 |

### 1.1 Purpose (Mục đích)

API cho phép người dùng đã đăng nhập xem thông tin chi tiết của một phòng dựa trên `id`.

API được sử dụng khi người dùng chọn một phòng từ danh sách phòng để xem thêm thông tin trước khi thực hiện các thao tác như đặt phòng.

---

## 2. Requirements (Yêu cầu)

### 2.1 Input Validation

#### Room ID

| Rule     | Requirement     |
| -------- | --------------- |
| Type     | String          |
| Required | Yes             |
| Location | Path Parameter  |
| Format   | UUID            |
| Empty    | Không được rỗng |

### 2.2 Business Rules

| ID              | Rule                                                                        |
| --------------- | --------------------------------------------------------------------------- |
| **BR-ROOM-010** | Người dùng phải đăng nhập để xem thông tin phòng.                           |
| **BR-ROOM-011** | `id` phải là ID hợp lệ của phòng.                                           |
| **BR-ROOM-012** | Nếu phòng tồn tại, API trả về thông tin chi tiết của phòng.                 |
| **BR-ROOM-013** | Nếu phòng không tồn tại, API trả về `404 Not Found`.                        |
| **BR-ROOM-014** | Người dùng chỉ được xem các phòng thuộc phạm vi dữ liệu được phép truy cập. |
| **BR-ROOM-015** | API không thay đổi dữ liệu phòng.                                           |
| **BR-ROOM-016** | Thông tin trả về phải lấy từ database tại thời điểm request.                |

---

# 3. API Specification (Đặc tả API)

## 3.1 Endpoint

```http
GET /api/v1/rooms/{id}
```

### Authentication

API yêu cầu JWT Access Token.

```http
Authorization: Bearer <access_token>
```

---

## 3.2 Required Configuration

| Configuration       | Required |
| ------------------- | -------- |
| JWT Access Token    | Yes      |
| Database Connection | Yes      |

---

## 3.3 Body

API không sử dụng request body.

```http
GET /api/v1/rooms/{id}
```

---

## 3.4 Params

| Parameter | Type | Required | Description          |
| --------- | ---- | -------- | -------------------- |
| `id`      | UUID | Yes      | ID của phòng cần xem |

### Example

```http
GET /api/v1/rooms/550e8400-e29b-41d4-a716-446655440000
```

---

## 3.5 Query

API không sử dụng query parameters.

---

## 3.6 Success Response

### HTTP 200 OK

```http
HTTP/1.1 200 OK
Content-Type: application/json
```

```json
{
  "success": true,
  "message": "Room retrieved successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "A101",
    "status": "ACTIVE"
  }
}
```

### Response Fields

| Field         | Type    | Description              |
| ------------- | ------- | ------------------------ |
| `success`     | Boolean | Trạng thái request       |
| `message`     | String  | Thông báo kết quả        |
| `data`        | Object  | Thông tin chi tiết phòng |
| `data.id`     | UUID    | ID của phòng             |
| `data.name`   | String  | Tên hoặc mã phòng        |
| `data.status` | String  | Trạng thái phòng         |

---

# 4. Error Responses (Xử lý lỗi)

## 4.1 Validation Error

### When

Xảy ra khi `id` không đúng định dạng UUID hoặc bị thiếu.

### HTTP 400 Bad Request

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json
```

```json
{
  "success": false,
  "message": "Invalid room ID",
  "data": null
}
```

---

## 4.2 Unauthorized

### When

Access Token không được cung cấp, không hợp lệ hoặc đã hết hạn.

### HTTP 401 Unauthorized

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json
```

```json
{
  "success": false,
  "message": "Unauthorized",
  "data": null
}
```

---

## 4.3 Room Not Found

### When

Không tìm thấy phòng tương ứng với `id`.

### HTTP 404 Not Found

```http
HTTP/1.1 404 Not Found
Content-Type: application/json
```

```json
{
  "success": false,
  "message": "Room not found",
  "data": null
}
```

---

## 4.4 Internal Server Error

### When

Xảy ra lỗi không mong muốn trong quá trình xử lý request hoặc truy vấn database.

### HTTP 500 Internal Server Error

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/json
```

```json
{
  "success": false,
  "message": "Internal server error",
  "data": null
}
```

---

# 5. Database

API sử dụng database để tìm phòng theo `id`.

### Query Logic

```text
Request
   ↓
Room ID
   ↓
Find room by ID
   ↓
Database
   ↓
Room found?
   ├── Yes → Return room information
   └── No  → Return 404
```

### Example

```sql
SELECT *
FROM rooms
WHERE id = :roomId;
```

Nếu tìm thấy bản ghi, hệ thống lấy thông tin phòng và trả về response `200 OK`.

Nếu không tìm thấy, hệ thống trả về `404 Not Found`.

---

# 6. Diagrams

## 6.1 Activity Diagram

```mermaid
flowchart TD
    A([Start])
    B[/GET /api/v1/rooms/{id}/]
    C{Access Token valid?}
    D[Validate room ID]
    E{Room ID valid?}
    F[(Database)]
    G[Find room by ID]
    H{Room exists?}
    I[Build room detail response]
    J[/200 OK/]
    K[/400 Bad Request/]
    L[/401 Unauthorized/]
    M[/404 Not Found/]
    N[/500 Internal Server Error/]
    O([End])

    A --> B
    B --> C

    C -->|No| L
    L --> O

    C -->|Yes| D
    D --> E

    E -->|No| K
    K --> O

    E -->|Yes| F
    F --> G
    G --> H

    H -->|No| M
    M --> O

    H -->|Yes| I
    I --> J
    J --> O

    G -.->|Database error| N
    N --> O
```

---

## 6.2 Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Route as Room Route
    participant Auth as Auth Middleware
    participant Validator
    participant Controller as Room Controller
    participant Service as Room Service
    participant Repository as Room Repository
    participant DB as Database

    User->>Client: Select room
    Client->>Route: GET /api/v1/rooms/{id}

    Route->>Auth: Verify Access Token

    alt Token invalid
        Auth-->>Client: 401 Unauthorized
    else Token valid
        Auth->>Validator: Validate room ID

        alt Invalid room ID
            Validator-->>Client: 400 Bad Request
        else Valid room ID
            Validator->>Controller: Request valid
            Controller->>Service: getRoomById(id)
            Service->>Repository: findById(id)
            Repository->>DB: Find room by ID
            DB-->>Repository: Room data

            alt Room not found
                Repository-->>Service: null
                Service-->>Controller: Room not found
                Controller-->>Client: 404 Not Found
            else Room found
                Repository-->>Service: Room
                Service-->>Controller: Room detail
                Controller-->>Client: 200 OK + Room detail
            end
        end
    end
```

---

# 7. API Flow Summary

```text
GET /api/v1/rooms/{id}
        │
        ▼
Check Authentication
        │
        ├── Invalid ───────► 401 Unauthorized
        │
        ▼
Validate Room ID
        │
        ├── Invalid ───────► 400 Bad Request
        │
        ▼
Find Room by ID
        │
        ├── Not Found ─────► 404 Not Found
        │
        ▼
Return Room Detail
        │
        ▼
    200 OK
```

---

# 8. Relationship with Room List API

API `Room Detail` được sử dụng sau khi người dùng lấy danh sách phòng bằng `Room List API`.

```text
GET /api/v1/rooms
        │
        ▼
Room List
        │
        ▼
User selects a room
        │
        ▼
GET /api/v1/rooms/{id}
        │
        ▼
Room Detail
        │
        ▼
View room information
```

`Room List API` trả về danh sách các phòng, còn `Room Detail API` nhận `id` của một phòng cụ thể để lấy thông tin chi tiết của phòng đó.
