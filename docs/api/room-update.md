# Room Update API

> API cập nhật thông tin một phòng/cơ sở vật chất trong hệ thống CampusBook.

## 1. Overview

| Field          | Value                   |
| -------------- | ----------------------- |
| Use Case       | UC-11 - Room Management |
| Resource       | Room                    |
| Actor          | Admin                   |
| Priority       | High                    |
| Method         | `PUT`                   |
| Endpoint       | `/api/v1/rooms/{id}`    |
| Authentication | Required                |
| Authorization  | `ADMIN`                 |
| Status         | TODO                    |

> **Note:** Trong database không có bảng `rooms`. Resource `Room` được ánh xạ vào bảng `facilities`.

---

## 2. Purpose

API cho phép **Admin** cập nhật thông tin của một phòng/cơ sở vật chất đã tồn tại.

Thông tin có thể cập nhật:

* Location.
* Floor.
* Room code.
* Room name.
* Room type.
* Capacity.
* Booking type.
* Status.
* Description.

API không thay đổi:

* `id`.
* `created_at`.

---

## 3. Requirements

### 3.1. Input Validation

#### Path Parameter

| Field | Type | Required | Validation  | Status    |
| ----- | ---- | -------: | ----------- | --------- |
| `id`  | UUID |      Yes | UUID hợp lệ | Confirmed |

#### Request Body

| Field         | Type           | Required | Validation                          | Status    |
| ------------- | -------------- | -------: | ----------------------------------- | --------- |
| `locationId`  | UUID           |       No | UUID hợp lệ                         | Confirmed |
| `floorId`     | UUID / null    |       No | UUID hợp lệ nếu có                  | Confirmed |
| `code`        | String         |       No | Không rỗng, phải unique             | Confirmed |
| `name`        | String         |       No | Không rỗng                          | Confirmed |
| `type`        | Enum           |       No | Facility type hợp lệ                | Confirmed |
| `capacity`    | Integer / null |       No | Nếu có thì `> 0`                    | Confirmed |
| `bookingType` | Enum           |       No | `AUTO`, `APPROVAL`                  | Confirmed |
| `status`      | Enum           |       No | `ACTIVE`, `MAINTENANCE`, `INACTIVE` | Confirmed |
| `description` | String / null  |       No | Có thể null                         | Confirmed |

> **Design:** `PUT` được sử dụng theo hướng cập nhật toàn bộ các field được phép cập nhật nếu được gửi trong request. Field không gửi sẽ được giữ nguyên.
>
> **Status:** Proposed. Nếu project thống nhất `PUT` phải gửi toàn bộ editable fields, validator/service cần được điều chỉnh tương ứng.

### 3.2. Business Rules

#### BR-01 - Authentication

Request phải có JWT Bearer Token hợp lệ.

**Status:** Confirmed.

---

#### BR-02 - Authorization

Chỉ user có role `ADMIN` được phép cập nhật room.

User có role `LECTURER` không được phép sử dụng API này.

**Status:** Confirmed.

---

#### BR-03 - Room phải tồn tại

`id` phải tham chiếu đến một record tồn tại trong bảng `facilities`.

Nếu không tồn tại, API trả về `404`.

**Status:** Confirmed.

---

#### BR-04 - Location phải tồn tại

Nếu request cập nhật `locationId`, location tương ứng phải tồn tại trong bảng `locations`.

**Status:** Confirmed.

---

#### BR-05 - Floor phải tồn tại

Nếu request có `floorId`, floor tương ứng phải tồn tại trong bảng `floors`.

**Status:** Confirmed.

---

#### BR-06 - Floor phải thuộc Location

Nếu request có `floorId`, floor phải thuộc location đang được sử dụng bởi facility.

Nếu request đồng thời cập nhật `locationId` và `floorId`, cần kiểm tra:

```text
floor.location_id === locationId
```

Nếu chỉ cập nhật `floorId`, cần kiểm tra floor thuộc `facility.location_id` hiện tại.

**Status:** Proposed.

---

#### BR-07 - Outdoor Location không có Floor

Nếu location có:

```text
type = OUTDOOR
```

thì `floorId` nên được đặt `null`.

**Status:** Proposed.

---

#### BR-08 - Room Code phải unique

`facilities.code` là unique.

Khi cập nhật `code`, code mới không được trùng với một facility khác.

Facility hiện tại có thể giữ nguyên code của chính nó.

**Status:** Confirmed.

---

#### BR-09 - Capacity

Nếu `capacity` được truyền, giá trị phải lớn hơn `0`.

**Status:** Confirmed.

---

#### BR-10 - Không được thay đổi ID

`facilities.id` được lấy từ path parameter và không được phép cập nhật thông qua request body.

**Status:** Confirmed.

---

#### BR-11 - Không thay đổi Created At

`created_at` là thông tin hệ thống và không được client cập nhật.

**Status:** Confirmed.

---

#### BR-12 - Updated At

Khi cập nhật thành công, `updated_at` phải được cập nhật.

**Status:** Confirmed.

---

#### BR-13 - Equipment

API update room không trực tiếp cập nhật bảng `facility_equipments`.

Việc thêm/xóa/cập nhật equipment nên được xử lý bằng API/resource riêng.

**Status:** Proposed.

---

#### BR-14 - Booking đang tồn tại

API update room không tự động cập nhật hoặc hủy các booking hiện tại của room.

Nếu thay đổi `status` sang `MAINTENANCE` hoặc `INACTIVE`, business rule đối với booking hiện tại cần được xác định riêng.

**Status:** TBD.

---

## 4. API Specification

### 4.1. Endpoint

```http
PUT /api/v1/rooms/{id}
```

### 4.2. Required Configuration

#### Authorization Header

```http
Authorization: Bearer <access_token>
```

#### Content-Type

```http
Content-Type: application/json
```

### 4.3. Body

Ví dụ cập nhật đầy đủ:

```json
{
  "locationId": "efa6d0af-b9be-4b73-9b25-4e4a2d8d1234",
  "floorId": "8c4a4d7e-8b9d-4f3a-9d52-123456789abc",
  "code": "A302",
  "name": "Phòng học A302",
  "type": "CLASSROOM",
  "capacity": 60,
  "bookingType": "AUTO",
  "status": "ACTIVE",
  "description": "Phòng học lý thuyết"
}
```

Ví dụ chỉ cập nhật một số field:

```json
{
  "name": "Phòng học A302 - Updated",
  "capacity": 70
}
```

### 4.4. Params

| Parameter | Type | Required | Description                  |
| --------- | ---- | -------: | ---------------------------- |
| `id`      | UUID |      Yes | ID của facility cần cập nhật |

Ví dụ:

```text
/api/v1/rooms/f0ed6581-15b0-4297-a426-3d06f0671267
```

### 4.5. Query

Không có query parameter.

### 4.6. Success Response

**HTTP 200 OK**

```json
{
  "success": true,
  "message": "Room updated successfully",
  "data": {
    "id": "f0ed6581-15b0-4297-a426-3d06f0671267",
    "locationId": "efa6d0af-b9be-4b73-9b25-4e4a2d8d1234",
    "floorId": "8c4a4d7e-8b9d-4f3a-9d52-123456789abc",
    "code": "A302",
    "name": "Phòng học A302",
    "type": "CLASSROOM",
    "capacity": 60,
    "bookingType": "AUTO",
    "status": "ACTIVE",
    "description": "Phòng học lý thuyết",
    "createdAt": "2026-09-18T10:00:00.000Z",
    "updatedAt": "2026-09-18T11:00:00.000Z"
  }
}
```

---

## 5. Error Responses

### 5.1. Validation Error

**HTTP 400 Bad Request**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "errors": {
    "id": "Invalid UUID",
    "capacity": "Capacity must be greater than 0"
  }
}
```

---

### 5.2. Authentication Error

**HTTP 401 Unauthorized**

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

Các trường hợp:

* Không có Authorization header.
* Authorization không đúng format Bearer.
* Token rỗng.
* Token không hợp lệ.
* Token hết hạn.

---

### 5.3. Permission Error

**HTTP 403 Forbidden**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

Xảy ra khi user không có role `ADMIN`.

---

### 5.4. Inactive Account

**HTTP 403 Forbidden**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

---

### 5.5. Room Not Found

**HTTP 404 Not Found**

```json
{
  "success": false,
  "code": "ROOM_NOT_FOUND",
  "message": "Room not found"
}
```

---

### 5.6. Location Not Found

**HTTP 404 Not Found**

```json
{
  "success": false,
  "code": "LOCATION_NOT_FOUND",
  "message": "Location not found"
}
```

---

### 5.7. Floor Not Found

**HTTP 404 Not Found**

```json
{
  "success": false,
  "code": "FLOOR_NOT_FOUND",
  "message": "Floor not found"
}
```

---

### 5.8. Invalid Floor Location

**HTTP 400 Bad Request**

```json
{
  "success": false,
  "code": "INVALID_FLOOR_LOCATION",
  "message": "Floor does not belong to the specified location"
}
```

**Status:** Proposed.

---

### 5.9. Duplicate Room Code

**HTTP 409 Conflict**

```json
{
  "success": false,
  "code": "ROOM_CODE_ALREADY_EXISTS",
  "message": "Room code already exists"
}
```

Xảy ra khi `code` mới đã được sử dụng bởi một facility khác.

**Status:** Confirmed về unique constraint; HTTP `409` và error code là Proposed.

---

### 5.10. Internal Server Error

**HTTP 500 Internal Server Error**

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
    A[Admin gửi PUT /rooms/:id] --> B[Auth Middleware]

    B -->|Unauthenticated| X1[401 Unauthorized]
    B --> C[Role Middleware]

    C -->|Not ADMIN| X2[403 Forbidden]
    C --> D[Validate Request]

    D -->|Invalid| X3[400 Validation Error]
    D --> E[Room Controller]

    E --> F[Room Service]
    F --> G[Find Room by ID]

    G -->|Not Found| X4[404 Room Not Found]
    G --> H{Có locationId thay đổi?}

    H -->|Yes| I[Check Location]
    I -->|Not Found| X5[404 Location Not Found]
    I --> J{Có floorId?}

    H -->|No| J

    J -->|Yes| K[Check Floor]
    K -->|Not Found| X6[404 Floor Not Found]
    K --> L[Validate Floor belongs to Location]

    L -->|Invalid| X7[400 Invalid Floor Location]
    L --> M[Check Room Code]

    J -->|No / null| M

    M -->|Duplicate| X8[409 Conflict]
    M --> N[Update Facility]

    N --> O[(PostgreSQL)]
    O --> P[Return Updated Room]
    P --> Q[200 OK]
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Route
    participant Auth as Auth Middleware
    participant Role as Role Middleware
    participant Validator
    participant Controller
    participant Service
    participant Repository
    participant DB as PostgreSQL

    Admin->>Route: PUT /api/v1/rooms/:id

    Route->>Auth: Verify JWT
    Auth-->>Route: Authenticated user

    Route->>Role: Check ADMIN role
    Role-->>Route: Authorized

    Route->>Validator: Validate params + body
    Validator-->>Route: Valid

    Route->>Controller: updateRoom(req, res)

    Controller->>Service: updateRoom(id, data)

    Service->>Repository: findById(id)
    Repository->>DB: SELECT facility
    DB-->>Repository: Facility

    alt Room not found
        Repository-->>Service: null
        Service-->>Controller: ROOM_NOT_FOUND
        Controller-->>Admin: 404 Not Found
    else Room exists

        alt locationId provided
            Service->>Repository: findLocationById(locationId)
            Repository->>DB: SELECT location
            DB-->>Repository: Location
        end

        alt floorId provided
            Service->>Repository: findFloorById(floorId)
            Repository->>DB: SELECT floor
            DB-->>Repository: Floor
            Service->>Service: Validate floor belongs to location
        end

        alt code changed
            Service->>Repository: findByCode(code)
            Repository->>DB: SELECT facility by code
            DB-->>Repository: Existing facility / null
        end

        alt Duplicate code
            Service-->>Controller: ROOM_CODE_ALREADY_EXISTS
            Controller-->>Admin: 409 Conflict
        else Valid update
            Service->>Repository: updateFacility(id, data)
            Repository->>DB: UPDATE facility
            DB-->>Repository: Updated facility
            Repository-->>Service: Updated facility
            Service-->>Controller: Updated facility
            Controller-->>Admin: 200 OK
        end
    end
```

## 7. Design Notes

### 7.1. Resource Mapping

API resource:

```text
Room
```

Database entity:

```text
facilities
```

Không có bảng `rooms`.

---

### 7.2. Editable Fields

Các field được phép cập nhật:

```text
locationId
floorId
code
name
type
capacity
bookingType
status
description
```

Không cho phép client cập nhật:

```text
id
createdAt
updatedAt
```

`updatedAt` được hệ thống cập nhật khi update thành công.

---

### 7.3. Location và Floor Consistency

Khi thay đổi `locationId`, cần xác định cách xử lý `floorId`.

Ví dụ room hiện tại:

```text
locationId = A
floorId    = A-F1
```

Client thay đổi:

```text
locationId = B
```

nhưng vẫn giữ:

```text
floorId = A-F1
```

Trường hợp này phải bị từ chối vì floor không thuộc location mới.

**Recommendation:** nếu `locationId` thay đổi và `floorId` không được gửi trong request, service nên yêu cầu client xác định lại `floorId` hoặc tự đặt `floorId = null` tùy business rule.

**Status:** TBD.

---

### 7.4. Equipment

API không cập nhật:

```text
facility_equipments
```

Nếu room có equipment:

```text
facilities
    │
    └── facility_equipments
              │
              └── equipments
```

việc quản lý quan hệ này nên được xử lý riêng.

**Status:** Proposed.

---

### 7.5. Booking Impact

Thay đổi room có thể ảnh hưởng đến booking hiện tại, đặc biệt khi:

```text
status = MAINTENANCE
```

hoặc:

```text
status = INACTIVE
```

API hiện tại không tự động:

* Hủy booking.
* Reject booking.
* Gửi notification.
* Thay đổi booking status.

Business rule cho trường hợp này cần được xác định ở API booking/schedule.

**Status:** TBD.

---

### 7.6. Transaction

Nếu chỉ update một record trong `facilities`, transaction không bắt buộc.

Nếu trong tương lai update đồng thời:

```text
facilities
+
facility_equipments
+
notifications
```

thì cần sử dụng transaction để đảm bảo atomicity.

**Status:** Proposed.

---

### 7.7. Concurrency

`facilities.code` có unique constraint.

Do đó, kiểm tra duplicate trước khi update không đủ để đảm bảo tuyệt đối trong trường hợp hai request đồng thời sử dụng cùng một code.

Database vẫn là consistency boundary.

Nếu database phát sinh unique constraint violation, service cần chuyển lỗi thành:

```text
ROOM_CODE_ALREADY_EXISTS
```

**Status:** Proposed.

---

### 7.8. Implementation Mapping

API dự kiến được triển khai theo kiến trúc:

```text
PUT /api/v1/rooms/:id
        ↓
room.route.js
        ↓
auth middleware
        ↓
role middleware (ADMIN)
        ↓
room validator
        ↓
room.controller.js
        ↓
room.service.js
        ↓
room.repository.js
        ↓
Prisma
        ↓
PostgreSQL
```

Business logic thuộc `room.service.js`.

Database access thuộc `room.repository.js`.

HTTP response thuộc `room.controller.js`.

Route chỉ chịu trách nhiệm khai báo endpoint và middleware.
