# Schedule List API

> Cho phép cán bộ quản lý xem lịch của toàn bộ phòng trong hệ thống.

## 1. Overview (Tổng quan)

| Field | Value |
| --- | --- |
| Feature ID | UC-13 |
| Feature | Schedule Management |
| API | Schedule List |
| Priority | High |
| Actor | Admin |
| Method | GET |
| Endpoint | `/api/v1/schedule` |
| Status | TODO |

## 2. Purpose (Mục đích)

Cho phép Admin xem lịch của toàn bộ phòng dựa trên dữ liệu booking trong hệ thống.

API hỗ trợ lọc lịch theo khoảng thời gian, phòng và trạng thái booking để phục vụ chức năng quản lý lịch phòng.

Dữ liệu lịch được xây dựng từ quan hệ giữa `bookings` và `facilities`, gồm phòng được đặt, người đặt, thời gian bắt đầu, thời gian kết thúc, mục đích và trạng thái.

## 3. Requirements

### 3.1. Input Validation

#### `from`

| Rule | Requirement |
| --- | --- |
| Type | `string` |
| Required | No |
| Format | ISO 8601 Date/DateTime hợp lệ |
| Other Rules | Nếu có cả `from` và `to`, `from` phải nhỏ hơn `to` |

#### `to`

| Rule | Requirement |
| --- | --- |
| Type | `string` |
| Required | No |
| Format | ISO 8601 Date/DateTime hợp lệ |

#### `facilityId`

| Rule | Requirement |
| --- | --- |
| Type | `string` |
| Required | No |
| Format | UUID hợp lệ |

#### `status`

| Rule | Requirement |
| --- | --- |
| Type | `string` |
| Required | No |
| Allowed Values | `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED` |

### 3.2. Business Rules

| ID | Rule |
| --- | --- |
| BR-SCHEDULE-001 | Chỉ người dùng có role `ADMIN` được xem lịch toàn bộ phòng. |
| BR-SCHEDULE-002 | Lịch được lấy từ booking và facility tương ứng. |
| BR-SCHEDULE-003 | Nếu có `facilityId`, chỉ trả lịch của facility đó. |
| BR-SCHEDULE-004 | Nếu có `status`, chỉ trả booking có trạng thái tương ứng. |
| BR-SCHEDULE-005 | Nếu có `from` và `to`, trả booking có thời gian giao với khoảng được yêu cầu. |
| BR-SCHEDULE-006 | `from` phải nhỏ hơn `to` khi cả hai được cung cấp. |
| BR-SCHEDULE-007 | Kết quả cung cấp thông tin facility, thời gian, mục đích và trạng thái booking. |
| BR-SCHEDULE-008 | API chỉ đọc dữ liệu, không thay đổi booking hoặc facility. |

> **Proposed Rules:** Các query `from`, `to`, `facilityId`, `status` được đề xuất để hỗ trợ chức năng xem và lọc lịch. Tài liệu nguồn chưa quy định cụ thể bộ query của `GET /schedule`.

## 4. API Specification

### 4.1. Endpoint

| Method | URL |
| --- | --- |
| GET | `/api/v1/schedule` |

```http
GET /api/v1/schedule
```

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
| --- | --- | --- | --- |
| Authorization | Yes | `Bearer <access_token>` | Access Token của người dùng |
| Bearer Token | Yes | JWT hợp lệ | Token phải thuộc tài khoản có role `ADMIN` |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

```http
GET /api/v1/schedule?from=2026-09-20T00:00:00Z&to=2026-09-21T00:00:00Z&facilityId=550e8400-e29b-41d4-a716-446655440000&status=CONFIRMED
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `from` | string | No | Thời điểm bắt đầu khoảng cần xem |
| `to` | string | No | Thời điểm kết thúc khoảng cần xem |
| `facilityId` | string | No | UUID facility cần lọc |
| `status` | string | No | Trạng thái booking cần lọc |

### 4.6. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Schedule retrieved successfully",
  "data": [
    {
      "bookingId": "9fdd7604-39c5-4b9e-a7d2-9c42e522e421",
      "facility": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "code": "A101",
        "name": "Phòng A101"
      },
      "user": {
        "id": "f7e08c5e-8c6a-4c75-a805-07b279a00b90",
        "fullName": "Nguyễn Văn A"
      },
      "startAt": "2026-09-20T08:00:00.000Z",
      "endAt": "2026-09-20T10:00:00.000Z",
      "purpose": "Giảng dạy",
      "status": "CONFIRMED"
    }
  ]
}
```

Nếu không có lịch phù hợp, trả `200 OK` với `data: []`.

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**
- `from` hoặc `to` sai định dạng.
- `from >= to`.
- `facilityId` không phải UUID.
- `status` không thuộc enum Booking Status.

```json
{
  "success": false,
  "message": "Validation failed"
}
```

### 5.2. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:** Thiếu Access Token, token không hợp lệ hoặc hết hạn.

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.3. Forbidden

**HTTP Status:** `403 Forbidden`

**When:** Người dùng không có role `ADMIN`.

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.4. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:** Tài khoản có trạng thái `INACTIVE`.

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

### 5.5. Facility Not Found

**HTTP Status:** `404 Not Found`

**When:** Có `facilityId` nhưng facility tương ứng không tồn tại.

```json
{
  "success": false,
  "message": "Facility not found"
}
```

### 5.6. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:** Database hoặc quá trình truy vấn lịch xảy ra lỗi.

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Admin GET /schedule]
    B --> C[Authenticate]
    C -->|Invalid| D[401 Unauthorized]
    C -->|Valid| E{Role ADMIN?}
    E -->|No| F[403 Forbidden]
    E -->|Yes| G[Validate query]
    G -->|Invalid| H[400 Bad Request]
    G -->|Valid| I{facilityId provided?}
    I -->|Yes| J[Check Facility]
    J -->|Not found| K[404 Facility Not Found]
    J -->|Found| L[Query Schedule]
    I -->|No| L
    L --> M[Apply filters]
    M --> N[Load Booking + Facility + User]
    N --> O[200 Schedule List]
    O --> P([End])
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Route as Schedule Route
    participant Auth as Auth Middleware
    participant Validator as Schedule Validator
    participant Controller as Schedule Controller
    participant Service as Schedule Service
    participant DB as Prisma / PostgreSQL

    Admin->>Route: GET /api/v1/schedule?filters
    Route->>Auth: Verify token and ADMIN role
    Auth->>Validator: Validate query
    Validator->>Controller: Valid request
    Controller->>Service: getSchedule(filters)

    opt facilityId provided
        Service->>DB: Find facility
        DB-->>Service: Facility / null
    end

    alt Facility not found
        Service-->>Controller: Not found
        Controller-->>Admin: 404
    else Valid request
        Service->>DB: Query bookings + facility + user
        DB-->>Service: Schedule records
        Service-->>Controller: Schedule data
        Controller-->>Admin: 200 OK
    end
```
