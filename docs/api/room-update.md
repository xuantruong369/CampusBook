# Update Room API

> **Mô tả ngắn:** `Update Room API` — Cho phép Admin cập nhật thông tin của một phòng/cơ sở vật chất trong hệ thống.

---

## 1. Overview

| Field      | Value                    |
| ---------- | ------------------------ |
| Feature ID | UC-11                    |
| Module     | Room Management          |
| API        | `PUT /api/v1/rooms/{id}` |
| Actor      | Admin                    |
| Priority   | High                     |
| Status     | TODO                     |

---

## 2. Purpose

API cho phép Admin cập nhật thông tin của một phòng/cơ sở vật chất (`Facility`) đã tồn tại trong hệ thống.

Các thông tin có thể cập nhật tương ứng với các thuộc tính của `Facility`, bao gồm vị trí, tầng, mã phòng, tên phòng, loại phòng, sức chứa, hình thức booking, trạng thái và mô tả.

API không cho phép thay đổi `id`, `createdAt` của Facility và không cập nhật thông tin thiết bị trực tiếp thông qua API này.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule        | Requirement                         |
| ----------- | ----------------------------------- |
| Type        | String                              |
| Required    | Yes                                 |
| Format      | UUID                                |
| Other Rules | Phải là ID của một Facility tồn tại |

#### `locationId`

| Rule        | Requirement                         |
| ----------- | ----------------------------------- |
| Type        | String                              |
| Required    | No                                  |
| Format      | UUID                                |
| Other Rules | Nếu được gửi, Location phải tồn tại |

#### `floorId`

| Rule        | Requirement                                     |
| ----------- | ----------------------------------------------- |
| Type        | String / null                                   |
| Required    | No                                              |
| Format      | UUID hoặc `null`                                |
| Other Rules | Nếu được gửi dưới dạng UUID, Floor phải tồn tại |

#### `code`

| Rule        | Requirement                         |
| ----------- | ----------------------------------- |
| Type        | String                              |
| Required    | No                                  |
| Max Length  | 30                                  |
| Other Rules | Phải unique trong bảng `facilities` |

#### `name`

| Rule       | Requirement |
| ---------- | ----------- |
| Type       | String      |
| Required   | No          |
| Max Length | 100         |

#### `type`

| Rule           | Requirement                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------- |
| Type           | Enum                                                                                         |
| Required       | No                                                                                           |
| Allowed Values | `CLASSROOM`, `LAB`, `HALL`, `FOOTBALL_FIELD`, `BADMINTON_COURT`, `BASKETBALL_COURT`, `OTHER` |

#### `capacity`

| Rule        | Requirement                    |
| ----------- | ------------------------------ |
| Type        | Integer / null                 |
| Required    | No                             |
| Other Rules | Nếu có giá trị, phải lớn hơn 0 |

> **Proposed:** Rule `capacity > 0` phù hợp với database design/ghi chú schema, nhưng Prisma schema hiện tại chưa khai báo `CHECK (capacity > 0)`.

#### `bookingType`

| Rule           | Requirement        |
| -------------- | ------------------ |
| Type           | Enum               |
| Required       | No                 |
| Allowed Values | `AUTO`, `APPROVAL` |

#### `status`

| Rule           | Requirement                         |
| -------------- | ----------------------------------- |
| Type           | Enum                                |
| Required       | No                                  |
| Allowed Values | `ACTIVE`, `MAINTENANCE`, `INACTIVE` |

#### `description`

| Rule        | Requirement                    |
| ----------- | ------------------------------ |
| Type        | String / null                  |
| Required    | No                             |
| Other Rules | Có thể gửi `null` để xóa mô tả |

### 3.2. Business Rules

| ID         | Rule                                                                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BR-UPD-001 | Người dùng phải đăng nhập để sử dụng API.                                                                                                                          |
| BR-UPD-002 | Chỉ user có role `ADMIN` được phép cập nhật Room.                                                                                                                  |
| BR-UPD-003 | User có status `INACTIVE` không được phép thực hiện API.                                                                                                           |
| BR-UPD-004 | Room phải tồn tại trong bảng `facilities`.                                                                                                                         |
| BR-UPD-005 | Nếu `locationId` được cập nhật, Location mới phải tồn tại.                                                                                                         |
| BR-UPD-006 | Nếu `floorId` được cung cấp, Floor phải tồn tại.                                                                                                                   |
| BR-UPD-007 | `floorId` phải thuộc về `locationId` của Facility sau khi cập nhật.                                                                                                |
| BR-UPD-008 | `code` phải unique trong bảng `facilities`, ngoại trừ chính Facility đang được cập nhật.                                                                           |
| BR-UPD-009 | `capacity`, nếu có giá trị, phải lớn hơn 0.                                                                                                                        |
| BR-UPD-010 | `id` của Facility không được thay đổi.                                                                                                                             |
| BR-UPD-011 | `createdAt` của Facility không được thay đổi.                                                                                                                      |
| BR-UPD-012 | `updatedAt` được cập nhật khi Facility được thay đổi.                                                                                                              |
| BR-UPD-013 | Thông tin `FacilityEquipment` không được cập nhật thông qua API này.                                                                                               |
| BR-UPD-014 | Không được tự động tạo Location hoặc Floor nếu dữ liệu tham chiếu không tồn tại.                                                                                   |
| BR-UPD-015 | Nếu `floorId` được gửi là `null`, Facility sẽ không còn liên kết với Floor.                                                                                        |
| BR-UPD-016 | Khi `status` được thay đổi từ `ACTIVE` sang `MAINTENANCE` hoặc `INACTIVE`, các Booking chưa bắt đầu của Facility đó phải được chuyển sang `CANCELLED`.             |
| BR-UPD-017 | Booking được xem là chưa bắt đầu khi `start_at > NOW()`. Booking đã bắt đầu hoặc đã kết thúc không bị tự động hủy bởi việc thay đổi trạng thái Room.               |
| BR-UPD-018 | Khi Booking bị tự động hủy do Room chuyển sang `MAINTENANCE` hoặc `INACTIVE`, hệ thống phải cập nhật `cancelled_at`.                                               |
| BR-UPD-019 | Khi Booking bị tự động hủy do Room chuyển sang `MAINTENANCE` hoặc `INACTIVE`, hệ thống phải tạo Notification loại `BOOKING_CANCELLED` cho người đã đặt Booking đó. |
| BR-UPD-020 | Nội dung Notification phải cho biết Booking bị hủy do Room chuyển sang trạng thái `MAINTENANCE` hoặc `INACTIVE` và yêu cầu người dùng đặt lại Room khác.           |
| BR-UPD-021 | Việc cập nhật Facility, hủy các Booking chưa bắt đầu và tạo Notification phải được xử lý trong cùng một transaction.                                               |
| BR-UPD-022 | Hệ thống không tự động chuyển Booking bị hủy sang một Room khác. Người dùng tự chọn và đặt lại Room phù hợp.                                                       |

---

## 4. API Specification

### 4.1. Endpoint

| Method | URL                  |
| ------ | -------------------- |
| `PUT`  | `/api/v1/rooms/{id}` |

```http
PUT /api/v1/rooms/{id}
```

---

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                        |
| ------------- | -------- | ----------------------- | ---------------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access token của user đã đăng nhập |
| Bearer Token  | Yes      | JWT                     | Token phải hợp lệ và chưa hết hạn  |
| Cookie        | No       | None                    | API không yêu cầu Cookie           |
| Content-Type  | Yes      | `application/json`      | Request Body sử dụng JSON          |
| Other Headers | No       | None                    | Không yêu cầu                      |

---

### 4.3. Body

> Các field được gửi trong Body sẽ được cập nhật; các field không gửi sẽ giữ nguyên giá trị hiện tại.
>
> **Status transition rule:** Nếu `status` được cập nhật từ `ACTIVE` sang `MAINTENANCE` hoặc `INACTIVE`, hệ thống phải xử lý các Booking chưa bắt đầu của Facility trong cùng transaction:
>
> 1. Chuyển Booking sang `CANCELLED`.
> 2. Cập nhật `cancelledAt`.
> 3. Tạo Notification `BOOKING_CANCELLED` cho từng người đặt.

#### JSON Example

```json
{
  "locationId": "550e8400-e29b-41d4-a716-446655440000",
  "floorId": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "code": "A201",
  "name": "Phòng học A201",
  "type": "CLASSROOM",
  "capacity": 50,
  "bookingType": "APPROVAL",
  "status": "ACTIVE",
  "description": "Phòng học tầng 2"
}
```

#### Fields

| Field         | Type                 | Required | Description                                     |
| ------------- | -------------------- | -------- | ----------------------------------------------- |
| `locationId`  | string (UUID)        | No       | ID của Location chứa Room                       |
| `floorId`     | string (UUID) / null | No       | ID của Floor; có thể `null`                     |
| `code`        | string               | No       | Mã Room, phải unique                            |
| `name`        | string               | No       | Tên Room                                        |
| `type`        | enum                 | No       | Loại Facility                                   |
| `capacity`    | integer / null       | No       | Sức chứa của Room                               |
| `bookingType` | enum                 | No       | Hình thức booking: `AUTO` hoặc `APPROVAL`       |
| `status`      | enum                 | No       | Trạng thái: `ACTIVE`, `MAINTENANCE`, `INACTIVE` |
| `description` | string / null        | No       | Mô tả Room                                      |

> `id`, `createdAt`, `updatedAt` không được nhận trong Request Body để thay đổi trực tiếp.

---

### 4.4. Params

```http
PUT /api/v1/rooms/{id}
```

#### Parameters

| Parameter | Type          | Required | Description                  |
| --------- | ------------- | -------- | ---------------------------- |
| `id`      | string (UUID) | Yes      | ID của Facility cần cập nhật |

---

### 4.5. Query

> API không có Query Parameters.

```text
None
```

#### Parameters

| Parameter | Type | Required | Default | Description                        |
| --------- | ---- | -------- | ------- | ---------------------------------- |
| None      | -    | -        | -       | API không sử dụng Query Parameters |

---

### 4.6. Success Response

**Status Code:** `200 OK`

#### Response

```json
{
  "success": true,
  "message": "Room updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "locationId": "550e8400-e29b-41d4-a716-446655440001",
    "floorId": "550e8400-e29b-41d4-a716-446655440002",
    "code": "A201",
    "name": "Phòng học A201",
    "type": "CLASSROOM",
    "capacity": 50,
    "bookingType": "APPROVAL",
    "status": "ACTIVE",
    "description": "Phòng học tầng 2",
    "createdAt": "2026-09-18T10:00:00.000Z",
    "updatedAt": "2026-09-18T12:00:00.000Z"
  }
}
```

#### Response Fields

| Field              | Type           | Description                            |
| ------------------ | -------------- | -------------------------------------- |
| `success`          | boolean        | Cho biết request được xử lý thành công |
| `message`          | string         | Thông báo kết quả cập nhật             |
| `data`             | object         | Thông tin Facility sau khi cập nhật    |
| `data.id`          | string         | ID của Facility                        |
| `data.locationId`  | string         | ID của Location                        |
| `data.floorId`     | string / null  | ID của Floor hoặc `null`               |
| `data.code`        | string         | Mã Facility                            |
| `data.name`        | string         | Tên Facility                           |
| `data.type`        | string         | Loại Facility                          |
| `data.capacity`    | integer / null | Sức chứa                               |
| `data.bookingType` | string         | Hình thức booking                      |
| `data.status`      | string         | Trạng thái Facility                    |
| `data.description` | string / null  | Mô tả Facility                         |
| `data.createdAt`   | string         | Thời điểm tạo Facility                 |
| `data.updatedAt`   | string         | Thời điểm cập nhật gần nhất            |

---

## 5. Error Responses

### 5.1. Validation Error

**Status Code:** `400 Bad Request`

**When:**

- `id` không phải UUID hợp lệ.
- Body chứa field không đúng kiểu dữ liệu.
- `type`, `bookingType` hoặc `status` không thuộc allowed values.
- `code` vượt quá 30 ký tự.
- `name` vượt quá 100 ký tự.
- `capacity` không phải integer hoặc nhỏ hơn hoặc bằng 0.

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

### 5.2. Authentication Error

**Status Code:** `401 Unauthorized`

**When:**

- Không gửi Authorization header.
- Authorization header không đúng format.
- Access token không hợp lệ hoặc đã hết hạn.

**Response:**

```json
{
  "success": false,
  "message": "Authentication token is required"
}
```

Hoặc:

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

---

### 5.3. Forbidden Error

**Status Code:** `403 Forbidden`

**When:**

- User đã đăng nhập nhưng không có role `ADMIN`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

---

### 5.4. Inactive Account

**Status Code:** `403 Forbidden`

**When:**

- User có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

---

### 5.5. Room Not Found

**Status Code:** `404 Not Found`

**When:**

- Không tìm thấy Facility với `id` được cung cấp.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_NOT_FOUND",
  "message": "Room not found"
}
```

---

### 5.6. Location Not Found

**Status Code:** `404 Not Found`

**When:**

- `locationId` được gửi nhưng Location tương ứng không tồn tại.

**Response:**

```json
{
  "success": false,
  "code": "LOCATION_NOT_FOUND",
  "message": "Location not found"
}
```

---

### 5.7. Floor Not Found

**Status Code:** `404 Not Found`

**When:**

- `floorId` được gửi nhưng Floor tương ứng không tồn tại.

**Response:**

```json
{
  "success": false,
  "code": "FLOOR_NOT_FOUND",
  "message": "Floor not found"
}
```

---

### 5.8. Invalid Floor Location

**Status Code:** `400 Bad Request`

**When:**

- `floorId` tồn tại nhưng Floor không thuộc Location được chọn.

**Response:**

```json
{
  "success": false,
  "code": "INVALID_FLOOR_LOCATION",
  "message": "Floor does not belong to the selected location"
}
```

> Quy tắc này là **Proposed**, vì Prisma schema hiện tại không có foreign key composite để trực tiếp đảm bảo `floor.location_id = facility.location_id`.

---

### 5.9. Duplicate Room Code

**Status Code:** `409 Conflict`

**When:**

- `code` mới đã được sử dụng bởi một Facility khác.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_CODE_ALREADY_EXISTS",
  "message": "Room code already exists"
}
```

> `code @unique` là **Confirmed** từ Prisma schema. HTTP `409` và error code `ROOM_CODE_ALREADY_EXISTS` là **Proposed**.

---

### 5.10. Room Update Conflict

**Status Code:** `409 Conflict`

**When:**

- Database từ chối thao tác update do foreign key hoặc constraint.
- Có conflict dữ liệu trong quá trình cập nhật.

**Response:**

```json
{
  "success": false,
  "code": "ROOM_UPDATE_CONFLICT",
  "message": "Room could not be updated because of a data conflict"
}
```

---

### 5.11. Internal Server Error

**Status Code:** `500 Internal Server Error`

**When:**

- Database error không thuộc các trường hợp đã xác định.
- Unexpected server error.

**Response:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive PUT Request]
    B --> C[Authenticate User]

    C -->|Invalid Token| D[Return 401]
    C -->|Valid Token| E[Check User Role]

    E -->|Not ADMIN| F[Return 403]
    E -->|ADMIN| G[Validate Input]

    G -->|Invalid| H[Return 400]
    G -->|Valid| I[Find Facility]

    I -->|Not Found| J[Return 404 Facility Not Found]
    I -->|Found| K[Validate Location and Floor]

    K -->|Location Not Found| L[Return 404]
    K -->|Floor Not Found| M[Return 404]
    K -->|Invalid Floor Location| N[Return 400]
    K -->|Valid| O[Check Facility Code]

    O -->|Duplicate Code| P[Return 409]
    O -->|Unique| Q{Status changes to MAINTENANCE or INACTIVE?}

    Q -->|No| R[Update Facility]

    Q -->|Yes| S[Begin Transaction]
    S --> T[Update Facility Status]
    T --> U[Find future bookings]
    U --> V[Cancel affected bookings]
    V --> W[Update cancelled_at]
    W --> X[Create BOOKING_CANCELLED notifications]
    X --> Y[Commit Transaction]

    R --> Z[Return 200]
    Y --> AB[Return 200]

    S -->|Conflict or Error| AC[Rollback and Return 409 or 500]

    D --> AD([End])
    F --> AD
    H --> AD
    J --> AD
    L --> AD
    M --> AD
    N --> AD
    P --> AD
    Z --> AD
    AB --> AD
    AC --> AD
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Route
    participant AuthMiddleware
    participant RoleMiddleware
    participant Controller
    participant Service
    participant Repository
    participant Database
    participant NotificationService

    Admin->>Route: PUT /api/v1/rooms/:id
    Route->>AuthMiddleware: Verify access token

    alt Invalid or missing token
        AuthMiddleware-->>Admin: 401 Unauthorized
    else Valid token
        AuthMiddleware->>RoleMiddleware: Check ADMIN role

        alt Not ADMIN
            RoleMiddleware-->>Admin: 403 Forbidden
        else ADMIN
            RoleMiddleware->>Controller: Continue request
            Controller->>Controller: Validate request
            Controller->>Service: updateRoom(id, data)

            Service->>Repository: findFacilityById(id)
            Repository->>Database: SELECT Facility

            alt Facility not found
                Database-->>Repository: Not found
                Repository-->>Service: null
                Service-->>Controller: ROOM_NOT_FOUND
                Controller-->>Admin: 404 Not Found
            else Facility found
                Service->>Repository: Validate Location/Floor
                Repository->>Database: SELECT Location/Floor

                alt Invalid reference
                    Database-->>Repository: Reference not found
                    Repository-->>Service: Error
                    Service-->>Controller: 404/400 Error
                    Controller-->>Admin: Error Response
                else References valid
                    Service->>Repository: Check Room Code
                    Repository->>Database: Find duplicate code

                    alt Duplicate code
                        Database-->>Repository: Existing Facility
                        Repository-->>Service: Duplicate
                        Service-->>Controller: ROOM_CODE_ALREADY_EXISTS
                        Controller-->>Admin: 409 Conflict
                    else Code available
                        Service->>Service: Check status transition

                        alt ACTIVE -> MAINTENANCE/INACTIVE
                            Service->>Repository: Begin transaction
                            Service->>Repository: Update Facility status
                            Repository->>Database: UPDATE facilities

                            Service->>Repository: Find future bookings
                            Repository->>Database: SELECT bookings WHERE start_at > NOW()

                            Service->>Repository: Cancel affected bookings
                            Repository->>Database: UPDATE bookings SET status=CANCELLED, cancelled_at=NOW()

                            Service->>NotificationService: Create BOOKING_CANCELLED notifications
                            NotificationService->>Database: INSERT notifications

                            Service->>Repository: Commit transaction
                            Repository-->>Service: Transaction committed
                            Service-->>Controller: Updated Facility
                            Controller-->>Admin: 200 OK

                        else Other update
                            Service->>Repository: updateFacility(id, data)
                            Repository->>Database: UPDATE facilities

                            alt Update conflict
                                Database-->>Repository: Constraint error
                                Repository-->>Service: Update conflict
                                Service-->>Controller: ROOM_UPDATE_CONFLICT
                                Controller-->>Admin: 409 Conflict
                            else Update successful
                                Database-->>Repository: Updated Facility
                                Repository-->>Service: Updated Facility
                                Service-->>Controller: Updated Facility
                                Controller-->>Admin: 200 OK
                            end
                        end
                    end
                end
            end
        end
    end
```
