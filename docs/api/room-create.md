# Room Create API

> Cho phép cán bộ quản lý tạo mới một phòng trong hệ thống.

## 1. Overview (Tổng quan)

| Field      | Value           |
| ---------- | --------------- |
| Feature ID | UC-11           |
| Feature    | Room Management |
| API        | Room Create     |
| Priority   | High            |
| Actor      | Admin           |
| Method     | POST            |
| Endpoint   | `/api/v1/rooms` |
| Status     | TODO            |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý tạo mới một phòng/cơ sở vật chất trong hệ thống.

Thông tin phòng được lưu trong bảng `facilities` thông qua model `Facility`.

Sau khi tạo phòng thành công, hệ thống:

* Tạo một bản ghi mới trong bảng `facilities`.
* Tự động tạo `id` cho phòng.
* Gán `status = ACTIVE` nếu client không cung cấp trạng thái.
* Gán `bookingType = AUTO` nếu client không cung cấp hình thức đặt phòng.
* Liên kết phòng với `Location` thông qua `locationId`.
* Liên kết phòng với `Floor` thông qua `floorId` nếu được cung cấp.

## 3. Requirements

### 3.1. Input Validation

#### `locationId`

| Rule        | Requirement                         |
| ----------- | ----------------------------------- |
| Type        | `string`                            |
| Required    | Yes                                 |
| Format      | UUID                                |
| Other Rules | Phải tồn tại trong bảng `locations` |

#### `floorId`

| Rule        | Requirement                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------- |
| Type        | `string` hoặc `null`                                                                            |
| Required    | No                                                                                              |
| Format      | UUID                                                                                            |
| Other Rules | Nếu được cung cấp phải tồn tại trong bảng `floors` và thuộc `locationId` được gửi trong request |

#### `code`

| Rule        | Requirement                           |
| ----------- | ------------------------------------- |
| Type        | `string`                              |
| Required    | Yes                                   |
| Max length  | 30                                    |
| Whitespace  | Không được chỉ chứa khoảng trắng      |
| Other Rules | Phải duy nhất trong bảng `facilities` |

#### `name`

| Rule       | Requirement                      |
| ---------- | -------------------------------- |
| Type       | `string`                         |
| Required   | Yes                              |
| Max length | 100                              |
| Whitespace | Không được chỉ chứa khoảng trắng |

#### `type`

| Rule           | Requirement                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------- |
| Type           | `string`                                                                                     |
| Required       | Yes                                                                                          |
| Allowed Values | `CLASSROOM`, `LAB`, `HALL`, `FOOTBALL_FIELD`, `BADMINTON_COURT`, `BASKETBALL_COURT`, `OTHER` |

#### `capacity`

| Rule        | Requirement                        |
| ----------- | ---------------------------------- |
| Type        | `integer`                          |
| Required    | No                                 |
| Other Rules | Nếu được cung cấp phải lớn hơn `0` |

> `capacity` là nullable trong database.

#### `bookingType`

| Rule           | Requirement        |
| -------------- | ------------------ |
| Type           | `string`           |
| Required       | No                 |
| Allowed Values | `AUTO`, `APPROVAL` |
| Default        | `AUTO`             |

#### `description`

| Rule        | Requirement                      |
| ----------- | -------------------------------- |
| Type        | `string` hoặc `null`             |
| Required    | No                               |
| Other Rules | Có thể bỏ qua hoặc truyền `null` |

### 3.2. Business Rules

| ID          | Rule                                                                                  |
| ----------- | ------------------------------------------------------------------------------------- |
| BR-ROOM-001 | Chỉ Admin mới được phép tạo phòng.                                                    |
| BR-ROOM-002 | `locationId` phải tồn tại trong hệ thống.                                             |
| BR-ROOM-003 | Nếu `floorId` được cung cấp thì Floor phải tồn tại.                                   |
| BR-ROOM-004 | Nếu `floorId` được cung cấp thì Floor phải thuộc `locationId` được gửi trong request. |
| BR-ROOM-005 | `code` của phòng phải là duy nhất trong hệ thống.                                     |
| BR-ROOM-006 | `capacity` nếu được cung cấp phải lớn hơn `0`.                                        |
| BR-ROOM-007 | `floorId` có thể `NULL` vì trường `floorId` trong `facilities` là nullable.           |
| BR-ROOM-008 | Nếu không cung cấp `bookingType`, hệ thống sử dụng giá trị mặc định `AUTO`.           |
| BR-ROOM-009 | Phòng mới được tạo có `status = ACTIVE`.                                              |
| BR-ROOM-010 | Không được tạo phòng nếu `code` đã tồn tại.                                           |

> **Lưu ý:** Schema hiện tại chưa quy định rõ việc `floorId` có bắt buộc đối với `Location` loại `BUILDING` hay phải `NULL` đối với `OUTDOOR`. Vì vậy rule này chưa được áp đặt trong API.

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/rooms
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description            |
| ------------- | -------- | ----------------------- | ---------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của Admin |
| Content-Type  | Yes      | `application/json`      | Định dạng request body |

### 4.3. Body

```json
{
  "locationId": "550e8400-e29b-41d4-a716-446655440000",
  "floorId": "550e8400-e29b-41d4-a716-446655440001",
  "code": "A101",
  "name": "Phòng học A101",
  "type": "CLASSROOM",
  "capacity": 50,
  "bookingType": "APPROVAL",
  "description": "Phòng học tầng 1"
}
```

| Field         | Type           | Required | Description                |
| ------------- | -------------- | -------- | -------------------------- |
| `locationId`  | string         | Yes      | ID của Location chứa phòng |
| `floorId`     | string | null  | No       | ID của Floor chứa phòng    |
| `code`        | string         | Yes      | Mã phòng                   |
| `name`        | string         | Yes      | Tên phòng                  |
| `type`        | string         | Yes      | Loại phòng                 |
| `capacity`    | integer | null | No       | Sức chứa của phòng         |
| `bookingType` | string         | No       | Hình thức đặt phòng        |
| `description` | string | null  | No       | Mô tả phòng                |

> Client không gửi `id`, `status`, `createdAt` hoặc `updatedAt`. Các field này do hệ thống/database xử lý.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `201 Created`

```json
{
  "success": true,
  "message": "Room created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "locationId": "550e8400-e29b-41d4-a716-446655440000",
    "floorId": "550e8400-e29b-41d4-a716-446655440001",
    "code": "A101",
    "name": "Phòng học A101",
    "type": "CLASSROOM",
    "capacity": 50,
    "bookingType": "APPROVAL",
    "status": "ACTIVE",
    "description": "Phòng học tầng 1",
    "createdAt": "2026-09-11T09:00:00.000Z",
    "updatedAt": "2026-09-11T09:00:00.000Z"
  }
}
```

| Field              | Type           | Description                            |
| ------------------ | -------------- | -------------------------------------- |
| `success`          | boolean        | Cho biết request được xử lý thành công |
| `message`          | string         | Thông báo kết quả                      |
| `data`             | object         | Thông tin phòng vừa tạo                |
| `data.id`          | string         | ID của phòng                           |
| `data.locationId`  | string         | ID của Location                        |
| `data.floorId`     | string | null  | ID của Floor                           |
| `data.code`        | string         | Mã phòng                               |
| `data.name`        | string         | Tên phòng                              |
| `data.type`        | string         | Loại phòng                             |
| `data.capacity`    | integer | null | Sức chứa                               |
| `data.bookingType` | string         | Hình thức đặt phòng                    |
| `data.status`      | string         | Trạng thái phòng                       |
| `data.description` | string | null  | Mô tả phòng                            |
| `data.createdAt`   | string         | Thời điểm tạo                          |
| `data.updatedAt`   | string         | Thời điểm cập nhật                     |

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

* `locationId` bị bỏ trống.
* `locationId` không đúng định dạng UUID.
* `floorId` không đúng định dạng UUID.
* `code` bị bỏ trống.
* `code` vượt quá 30 ký tự.
* `name` bị bỏ trống.
* `name` vượt quá 100 ký tự.
* `type` không thuộc danh sách `FacilityType`.
* `capacity` không phải số nguyên.
* `capacity <= 0`.
* `bookingType` không thuộc `AUTO`, `APPROVAL`.
* Dữ liệu đầu vào không đúng kiểu dữ liệu.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:**

* Không gửi Access Token.
* Access Token không đúng format.
* Access Token không hợp lệ hoặc đã hết hạn.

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

### 5.3. Forbidden

**HTTP Status:** `403 Forbidden`

**When:**

* Người dùng đã đăng nhập nhưng không có role `ADMIN`.
* Lecturer cố gắng tạo phòng.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.4. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:**

* User có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.5. Location Not Found

**HTTP Status:** `404 Not Found`

**When:**

* `locationId` không tồn tại trong bảng `locations`.

**Response:**

```json
{
  "success": false,
  "message": "Location not found"
}
```

### 5.6. Floor Not Found

**HTTP Status:** `404 Not Found`

**When:**

* `floorId` được cung cấp nhưng không tồn tại trong bảng `floors`.

**Response:**

```json
{
  "success": false,
  "message": "Floor not found"
}
```

### 5.7. Invalid Floor Location

**HTTP Status:** `400 Bad Request`

**When:**

* `floorId` tồn tại nhưng Floor không thuộc `locationId` được gửi trong request.

**Response:**

```json
{
  "success": false,
  "message": "Floor does not belong to the specified location"
}
```

### 5.8. Duplicate Room Code

**HTTP Status:** `409 Conflict`

**When:**

* `code` đã tồn tại trong bảng `facilities`.

**Response:**

```json
{
  "success": false,
  "message": "Room code already exists"
}
```

### 5.9. Database Constraint Error

**HTTP Status:** `409 Conflict`

**When:**

* Request vi phạm database constraint trong quá trình tạo phòng.

**Response:**

```json
{
  "success": false,
  "message": "The request violates a database constraint"
}
```

### 5.10. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

* Database xảy ra lỗi.
* Không thể tạo phòng.
* Hệ thống xảy ra exception không được xử lý.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## 6. Database

### 6.1. Create Facility

Khi request hợp lệ và không vi phạm business rules, hệ thống tạo một bản ghi trong bảng `facilities`.

```text
facilities

------------------------------------------------

id             = UUID tự động tạo

location_id    = locationId từ request

floor_id       = floorId từ request hoặc NULL

code           = A101

name           = Phòng học A101

type           = CLASSROOM

capacity       = 50

booking_type   = APPROVAL

status         = ACTIVE

description    = Phòng học tầng 1

created_at     = CURRENT_TIMESTAMP

updated_at     = CURRENT_TIMESTAMP
```

> `status` mặc định là `ACTIVE` theo Prisma schema.

> `booking_type` mặc định là `AUTO` nếu client không cung cấp.

### 6.2. Database Relationships

Phòng được liên kết với:

```text
Location
   |
   | 1:N
   |
Facility
   |
   | N:1
   |
Floor
```

Trong đó:

* `facilities.location_id` tham chiếu `locations.id`.
* `facilities.floor_id` tham chiếu `floors.id`.
* `floor_id` có thể `NULL`.

## 7. Transaction

API tạo phòng chỉ tạo một bản ghi chính trong `facilities`, do đó không bắt buộc phải sử dụng transaction cho riêng thao tác INSERT.

Tuy nhiên, trước khi tạo phòng hệ thống cần kiểm tra:

```text
1. Kiểm tra Location tồn tại

2. Nếu có floorId:
   Kiểm tra Floor tồn tại

3. Nếu có floorId:
   Kiểm tra Floor thuộc Location

4. Tạo Facility

5. Trả về kết quả
```

Đối với `code`, không nên chỉ dựa vào việc kiểm tra trước khi insert để đảm bảo uniqueness trong trường hợp có nhiều request đồng thời.

Database constraint:

```text
facilities.code UNIQUE
```

phải được sử dụng như lớp bảo vệ cuối cùng và lỗi duplicate cần được chuyển thành `409 Conflict`.

## 8. Diagrams

### 8.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Admin gửi thông tin tạo phòng]

    B --> C[Validate input]

    C -->|Invalid| D[Return 400 Bad Request]

    C -->|Valid| E[Xác thực Access Token]

    E -->|Invalid| F[Return 401 Unauthorized]

    E -->|Valid| G[Kiểm tra Role]

    G -->|Không phải ADMIN| H[Return 403 Forbidden]

    G -->|ADMIN| I[Tìm Location]

    I -->|Không tồn tại| J[Return 404 Location Not Found]

    I -->|Tồn tại| K{Có floorId?}

    K -->|Không| N[Tạo Facility]

    K -->|Có| L[Tìm Floor]

    L -->|Không tồn tại| M[Return 404 Floor Not Found]

    L -->|Tồn tại| O{Floor thuộc Location?}

    O -->|Không| P[Return 400 Invalid Floor Location]

    O -->|Có| N

    N --> Q{Code đã tồn tại?}

    Q -->|Có| R[Return 409 Duplicate Room Code]

    Q -->|Không| S[Create Facility]

    S --> T[Set status = ACTIVE]

    T --> U[Return 201 Created]

    D --> V([End])
    F --> V
    H --> V
    J --> V
    M --> V
    P --> V
    R --> V
    U --> V
```

### 8.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor Admin
    participant Client
    participant Route as Room Route
    participant Auth as Auth Middleware
    participant Role as Role Middleware
    participant Validator as Room Validator
    participant Controller as Room Controller
    participant Service as Room Service
    participant Repository as Room Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Nhập thông tin phòng

    Client->>Route: POST /api/v1/rooms

    Route->>Auth: Verify Access Token

    alt Token không hợp lệ
        Auth-->>Client: 401 Unauthorized
    else Token hợp lệ

        Auth->>Role: Check User Role

        alt User không phải ADMIN
            Role-->>Client: 403 Forbidden
        else User là ADMIN

            Role->>Validator: Validate req.body

            alt Validation thất bại
                Validator-->>Client: 400 Bad Request
            else Validation thành công

                Validator->>Controller: Validated data

                Controller->>Service: createRoom(data)

                Service->>Repository: findLocationById(locationId)
                Repository->>DB: Find Location
                DB-->>Repository: Location / null
                Repository-->>Service: Location result

                alt Location không tồn tại
                    Service-->>Controller: Location Not Found
                    Controller-->>Client: 404 Not Found
                else Location tồn tại

                    opt floorId được cung cấp

                        Service->>Repository: findFloorById(floorId)
                        Repository->>DB: Find Floor
                        DB-->>Repository: Floor / null
                        Repository-->>Service: Floor result

                        alt Floor không tồn tại
                            Service-->>Controller: Floor Not Found
                            Controller-->>Client: 404 Not Found
                        else Floor tồn tại
                            Service->>Service: Kiểm tra Floor thuộc Location
                        end

                    end

                    Service->>Repository: createFacility(data)

                    Repository->>DB: INSERT facilities

                    alt code bị trùng
                        DB-->>Repository: Unique Constraint Error
                        Repository-->>Service: Duplicate Code
                        Service-->>Controller: 409 Conflict
                        Controller-->>Client: 409 Room Code Already Exists
                    else Tạo thành công
                        DB-->>Repository: Created Facility
                        Repository-->>Service: Facility
                        Service-->>Controller: Created Room
                        Controller-->>Client: 201 Created
                        Client-->>Admin: Tạo phòng thành công
                    end

                end
            end
        end
    end
```
