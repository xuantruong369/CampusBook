# Booking Create API

> Cho phép giảng viên tạo yêu cầu đăng ký đặt phòng theo thời gian sử dụng.

## 1. Overview (Tổng quan)

| Field      | Value                    |
| ---------- | ------------------------ |
| Feature ID | UC-03, UC-08            |
| Feature    | Booking                  |
| API        | Create Booking           |
| Priority   | High                     |
| Actor      | Lecturer                 |
| Method     | POST                     |
| Endpoint   | `/api/v1/bookings`       |
| Status     | TODO                     |

---

## 2. Purpose (Mục đích)

Cho phép giảng viên gửi yêu cầu đăng ký sử dụng phòng học hoặc cơ sở vật chất.

Sau khi tạo thành công, hệ thống sẽ:

- Lưu thông tin vào bảng `bookings`.
- Kiểm tra trùng lịch trước khi tạo.
- Thiết lập trạng thái ban đầu là `PENDING`.
- Gửi thông báo đến cán bộ quản lý để chờ duyệt.

---

## 3. Requirements

### 3.1. Input Validation

#### `facilityId`

| Rule      | Requirement            |
| --------- | ---------------------- |
| Type      | `UUID`                 |
| Required  | Yes                    |
| Format    | UUID hợp lệ            |
| Other Rule| Phải tồn tại trong DB  |

#### `startAt`

| Rule      | Requirement            |
| --------- | ---------------------- |
| Type      | `datetime`             |
| Required  | Yes                    |
| Format    | ISO 8601              |
| Other Rule| Phải nhỏ hơn `endAt`   |

#### `endAt`

| Rule      | Requirement            |
| --------- | ---------------------- |
| Type      | `datetime`             |
| Required  | Yes                    |
| Format    | ISO 8601              |
| Other Rule| Phải lớn hơn `startAt` |

#### `purpose`

| Rule       | Requirement                |
| ---------- | -------------------------- |
| Type       | `string`                   |
| Required   | Yes                        |
| Min Length | 5                          |
| Max Length | 255                        |
| Whitespace | Không được chỉ chứa khoảng trắng |

---

### 3.2. Business Rules

| ID | Rule |
|----|------|
| BR-BOOK-001 | Chỉ giảng viên đã đăng nhập mới được tạo yêu cầu |
| BR-BOOK-002 | Facility phải tồn tại và có trạng thái `ACTIVE` |
| BR-BOOK-003 | `startAt` phải nhỏ hơn `endAt` |
| BR-BOOK-004 | Không được đặt phòng trong khoảng thời gian đã có booking `PENDING` hoặc `CONFIRMED` bị trùng |
| BR-BOOK-005 | Booking mới luôn có trạng thái `PENDING` |
| BR-BOOK-006 | `approvedBy`, `approvedAt`, `rejectionReason`, `cancelledAt` phải để `NULL` khi tạo |
| BR-BOOK-007 | Sau khi tạo thành công, hệ thống tạo thông báo cho Admin |

---

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/bookings
```

### 4.2. Required Configuration

| Requirement | Required | Value | Description |
|------------|----------|-------|-------------|
| Authorization | Yes | `Bearer <access_token>` | Access Token của giảng viên |
| Content-Type | Yes | `application/json` | Định dạng request body |

### 4.3. Body

#### JSON Example

```json
{
  "facilityId": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
  "startAt": "2026-09-10T08:00:00Z",
  "endAt": "2026-09-10T10:00:00Z",
  "purpose": "Dạy bù môn Lập trình Web"
}
```

#### Fields

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `facilityId` | string (UUID) | Yes | ID phòng cần đặt |
| `startAt` | string (datetime) | Yes | Thời gian bắt đầu |
| `endAt` | string (datetime) | Yes | Thời gian kết thúc |
| `purpose` | string | Yes | Mục đích sử dụng |

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `201 Created`

#### Response

```json
{
  "success": true,
  "message": "Booking request created successfully",
  "data": {
    "id": "6cbf4c93-f52f-41e7-bd1f-8d73c2fa1234",
    "status": "PENDING",
    "facilityId": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
    "userId": "8d3aa902-9d42-4b22-a123-98ef12345678",
    "startAt": "2026-09-10T08:00:00Z",
    "endAt": "2026-09-10T10:00:00Z",
    "purpose": "Dạy bù môn Lập trình Web",
    "createdAt": "2026-09-06T09:30:15Z"
  }
}
```

#### Response Fields

| Field | Type | Description |
|------|------|-------------|
| `id` | string | ID booking |
| `status` | string | Trạng thái ban đầu (`PENDING`) |
| `facilityId` | string | ID phòng |
| `userId` | string | ID người đặt |
| `startAt` | string | Thời gian bắt đầu |
| `endAt` | string | Thời gian kết thúc |
| `purpose` | string | Mục đích sử dụng |
| `createdAt` | string | Thời điểm tạo |

---

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- Thiếu `facilityId`
- Sai định dạng UUID
- Thiếu thời gian
- `startAt >= endAt`
- Purpose quá ngắn hoặc vượt quá 255 ký tự

**Response**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

### 5.2. Unauthorized

**HTTP Status:** `401 Unauthorized`

**When:**

- Không gửi Access Token
- Token không hợp lệ hoặc hết hạn

**Response**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

---

### 5.3. Facility Not Found

**HTTP Status:** `404 Not Found`

**When:**

- Facility không tồn tại
- Facility đã bị `INACTIVE`

**Response**

```json
{
  "success": false,
  "message": "Facility not found"
}
```

---

### 5.4. Booking Conflict

**HTTP Status:** `409 Conflict`

**When:**

- Khoảng thời gian đăng ký bị trùng với booking `PENDING` hoặc `CONFIRMED`

**Response**

```json
{
  "success": false,
  "message": "Facility is already booked for the selected time"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Lecturer gửi yêu cầu đặt phòng]
    B --> C[Validate Input]
    C --> D{Hợp lệ?}

    D -- No --> E[Return 400 Validation Error]

    D -- Yes --> F[Kiểm tra Facility]

    F --> G{Facility ACTIVE?}

    G -- No --> H[Return 404 Facility Not Found]

    G -- Yes --> I[Kiểm tra lịch trùng]

    I --> J{Có trùng?}

    J -- Yes --> K[Return 409 Conflict]

    J -- No --> L[Tạo Booking]
    L --> M[Status = PENDING]
    M --> N[Tạo Notification cho Admin]
    N --> O[Return 201 Created]

    E --> P([End])
    H --> P
    K --> P
    O --> P
```

---

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor Lecturer
    participant Client
    participant Route as Booking Route
    participant Middleware as Auth Middleware
    participant Validator as Booking Validator
    participant Controller
    participant Service
    participant DB as PostgreSQL
    participant Notification

    Lecturer->>Client: Nhập thông tin đặt phòng
    Client->>Route: POST /api/v1/bookings

    Route->>Middleware: verifyAccessToken
    Middleware-->>Route: userId

    Route->>Validator: Validate body

    alt Validation thất bại
        Validator-->>Client: 400 Bad Request
    else Validation thành công
        Validator->>Controller: next()

        Controller->>Service: createBooking()

        Service->>DB: Kiểm tra Facility

        alt Facility không tồn tại
            DB-->>Service: null
            Service-->>Controller: 404 Not Found
            Controller-->>Client: Error
        else Facility tồn tại
            DB-->>Service: Facility

            Service->>DB: Kiểm tra booking trùng

            alt Có lịch trùng
                DB-->>Service: Conflict
                Service-->>Controller: 409 Conflict
                Controller-->>Client: Error
            else Không trùng
                DB-->>Service: OK

                Service->>DB: Insert Booking(PENDING)
                DB-->>Service: Booking Created

                Service->>Notification: Create notification
                Notification-->>Service: Done

                Service-->>Controller: Booking Result
                Controller-->>Client: 201 Created
            end
        end
    end
```