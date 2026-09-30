# Booking Create API

> Cho phép giảng viên tạo yêu cầu đăng ký đặt phòng theo thời gian sử dụng.

> Cơ chế xử lý booking phụ thuộc vào `booking_type` của facility.

## 1. Overview (Tổng quan)

| Field      | Value              |
| ---------- | ------------------ |
| Feature ID | UC-03, UC-08       |
| Feature    | Booking            |
| API        | Create Booking     |
| Priority   | High               |
| Actor      | Lecturer           |
| Method     | POST               |
| Endpoint   | `/api/v1/bookings` |
| Status     | TODO               |

---

## 2. Purpose (Mục đích)

Cho phép giảng viên đăng ký sử dụng một facility trong một khoảng thời gian cụ thể.

Hệ thống xác định cách xử lý booking dựa vào `booking_type` của facility:

- `AUTO`: booking được xác nhận ngay sau khi tạo thành công.
- `APPROVAL`: booking được tạo với trạng thái `PENDING` và chờ Admin duyệt.

Sau khi tạo thành công:

### Với `AUTO`

- Lưu booking vào bảng `bookings`.
- Trạng thái booking là `CONFIRMED`.
- Không cần Admin duyệt.
- Tạo notification cho Lecturer tạo booking.
- Notification có:
  - `type = BOOKING_APPROVED`
  - `referenceId = booking.id`
  - `userId = booking.userId`
  - `isRead = false`

### Với `APPROVAL`

- Lưu booking vào bảng `bookings`.
- Trạng thái booking là `PENDING`.
- Xác định đúng một Admin có:
  - `role = ADMIN`
  - `status = ACTIVE`

- Admin được chọn theo thứ tự:
  - `createdAt ASC`
  - nếu bằng nhau thì `id ASC`

- Tạo notification cho Admin được chọn.
- Notification có:
  - `type = BOOKING_REQUESTED`
  - `referenceId = booking.id`
  - `userId = admin.id`
  - `isRead = false`

Việc tạo Booking và Notification phải được thực hiện trong cùng một Database Transaction.

Việc kiểm tra conflict phải được xử lý an toàn trong trường hợp có nhiều request tạo booking đồng thời cho cùng một facility và cùng khoảng thời gian.

---

## 3. Requirements

## 3.1. Input Validation

### `facilityId`

| Rule     | Requirement |
| -------- | ----------- |
| Type     | `UUID`      |
| Required | Yes         |
| Format   | UUID hợp lệ |

### `startAt`

| Rule     | Requirement                        |
| -------- | ---------------------------------- |
| Type     | `datetime`                         |
| Required | Yes                                |
| Format   | ISO 8601                           |
| Timezone | Phải chứa timezone hoặc UTC offset |
| Minimum  | `startAt >= now`                   |
| Maximum  | `startAt <= now + 30 days`         |
| Time     | `startAt >= 07:00`                 |

### `endAt`

| Rule         | Requirement                        |
| ------------ | ---------------------------------- |
| Type         | `datetime`                         |
| Required     | Yes                                |
| Format       | ISO 8601                           |
| Timezone     | Phải chứa timezone hoặc UTC offset |
| Relationship | `endAt > startAt`                  |
| Time         | `endAt <= 21:30`                   |
| Date         | Cùng ngày với `startAt`            |

### `purpose`

| Rule       | Requirement |
| ---------- | ----------- |
| Type       | `string`    |
| Required   | Yes         |
| Min Length | 1           |
| Max Length | 255         |

Datetime phải sử dụng ISO 8601 và include timezone hoặc UTC offset.

Valid:

```text
2026-09-30T08:00:00Z
2026-09-30T15:00:00+07:00
```

Invalid:

```text
2026-09-30T08:00:00
```

Backend processes time in UTC for consistent comparisons/conflict checking.

Booking chỉ được tạo trong khung thời gian sử dụng của trường từ `07:00` đến `21:30`.

Booking có thể được chọn theo ca trên giao diện hoặc chọn thời gian tự do. Backend không yêu cầu `startAt` và `endAt` phải trùng với thời gian của một ca cụ thể.

`startAt` và `endAt` phải thuộc cùng một ngày.

## 3.2. Business Rules

| ID          | Rule                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-BOOK-001 | Chỉ giảng viên đã đăng nhập mới được tạo booking                                                                                                   |
| BR-BOOK-002 | `facilityId` phải tồn tại                                                                                                                          |
| BR-BOOK-003 | Facility phải có trạng thái `ACTIVE`                                                                                                               |
| BR-BOOK-004 | Không được tạo booking trùng thời gian với booking `PENDING` hoặc `CONFIRMED` của cùng facility                                                    |
| BR-BOOK-005 | `bookingType` của Facility quyết định trạng thái ban đầu của Booking                                                                               |
| BR-BOOK-006 | Facility có `bookingType = AUTO` thì Booking mới có trạng thái `CONFIRMED`                                                                         |
| BR-BOOK-007 | Facility có `bookingType = APPROVAL` thì Booking mới có trạng thái `PENDING`                                                                       |
| BR-BOOK-008 | Booking phải lưu `userId` lấy từ Access Token                                                                                                      |
| BR-BOOK-009 | Không nhận `userId` từ Request Body                                                                                                                |
| BR-BOOK-010 | Với `bookingType = AUTO`, Booking được tạo với trạng thái `CONFIRMED` và không yêu cầu Admin duyệt                                                 |
| BR-BOOK-011 | Với `bookingType = AUTO`, hệ thống phải tạo notification cho Lecturer tạo booking                                                                  |
| BR-BOOK-012 | Notification của booking `AUTO` có `type = BOOKING_APPROVED`                                                                                       |
| BR-BOOK-013 | Notification của booking `AUTO` có `referenceId = booking.id`                                                                                      |
| BR-BOOK-014 | Notification của booking `AUTO` có `userId = booking.userId`                                                                                       |
| BR-BOOK-015 | Với `bookingType = APPROVAL`, Booking được tạo với trạng thái `PENDING`                                                                            |
| BR-BOOK-016 | Với `bookingType = APPROVAL`, hệ thống phải tạo notification cho đúng một Admin                                                                    |
| BR-BOOK-017 | Admin nhận notification phải có `role = ADMIN` và `status = ACTIVE`                                                                                |
| BR-BOOK-018 | Request tạo booking không được phép truyền `adminId` để lựa chọn Admin xử lý                                                                       |
| BR-BOOK-019 | Khi `bookingType = APPROVAL`, hệ thống chọn một Admin `ACTIVE` theo thứ tự `createdAt ASC`, nếu bằng nhau thì `id ASC`                             |
| BR-BOOK-020 | Notification của booking `APPROVAL` có `type = BOOKING_REQUESTED`                                                                                  |
| BR-BOOK-021 | Notification của booking `APPROVAL` có `referenceId = booking.id`                                                                                  |
| BR-BOOK-022 | Notification của booking `APPROVAL` có `userId = admin.id` của Admin được chọn                                                                     |
| BR-BOOK-023 | Notification được tạo với `isRead = false`                                                                                                         |
| BR-BOOK-024 | Booking và Notification phải được tạo trong cùng một Database Transaction                                                                          |
| BR-BOOK-025 | Nếu không có Admin `ACTIVE` để nhận notification, toàn bộ transaction tạo booking phải rollback                                                    |
| BR-BOOK-026 | Khi transaction rollback, không được tồn tại Booking được tạo một phần                                                                             |
| BR-BOOK-027 | Booking chỉ được tạo nếu Facility còn `ACTIVE` tại thời điểm xử lý                                                                                 |
| BR-BOOK-028 | `startAt` không được nhỏ hơn thời điểm hiện tại                                                                                                    |
| BR-BOOK-029 | `endAt` phải lớn hơn `startAt`                                                                                                                     |
| BR-BOOK-030 | `startAt` không được vượt quá 30 ngày kể từ thời điểm hiện tại                                                                                     |
| BR-BOOK-031 | `startAt` phải từ `07:00` trở đi                                                                                                                   |
| BR-BOOK-032 | `endAt` không được vượt quá `21:30`                                                                                                                |
| BR-BOOK-033 | `startAt` và `endAt` phải thuộc cùng một ngày                                                                                                      |
| BR-BOOK-034 | `startAt` và `endAt` phải sử dụng ISO 8601 có timezone hoặc UTC offset                                                                             |
| BR-BOOK-035 | Backend phải chuẩn hóa thời gian về UTC trước khi so sánh và kiểm tra conflict                                                                     |
| BR-BOOK-036 | Hai khoảng thời gian được xem là trùng nếu `existing.startAt < new.endAt AND existing.endAt > new.startAt`                                         |
| BR-BOOK-037 | Booking có `endAt` bằng `startAt` của booking khác không được xem là conflict                                                                      |
| BR-BOOK-038 | Kiểm tra conflict phải được xử lý an toàn khi có nhiều request tạo booking đồng thời cho cùng facility                                             |
| BR-BOOK-039 | Không được chỉ dựa vào application-level conflict check để đảm bảo không có double booking khi xảy ra concurrent requests                          |
| BR-BOOK-040 | Database hoặc transaction locking phải đảm bảo hai request đồng thời không thể tạo booking `PENDING` hoặc `CONFIRMED` bị overlap cho cùng facility |
| BR-BOOK-041 | Nếu xảy ra conflict do concurrent request, request không tạo được booking phải trả về `409 Conflict`                                               |

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/bookings
```

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                 |
| ------------- | -------- | ----------------------- | --------------------------- |
| Authorization | Yes      | `Bearer <access_token>` | Access Token của giảng viên |
| Content-Type  | Yes      | `application/json`      | Định dạng request body      |

### 4.3. Body

```json
{
  "facilityId": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
  "startAt": "2026-09-30T08:00:00Z",
  "endAt": "2026-09-30T10:00:00Z",
  "purpose": "Dạy bù môn Lập trình Web"
}
```

Fields:

| Field        | Type              | Required | Description        |
| ------------ | ----------------- | -------- | ------------------ |
| `facilityId` | string (UUID)     | Yes      | ID phòng cần đặt   |
| `startAt`    | string (datetime) | Yes      | Thời gian bắt đầu  |
| `endAt`      | string (datetime) | Yes      | Thời gian kết thúc |
| `purpose`    | string            | Yes      | Mục đích sử dụng   |

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `201 Created`

AUTO:

```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": "6cbf4c93-f52f-41e7-bd1f-8d73c2fa1234",
    "status": "CONFIRMED",
    "facilityId": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
    "userId": "8d3aa902-9d42-4b22-a123-98ef12345678",
    "startAt": "2026-09-30T08:00:00Z",
    "endAt": "2026-09-30T10:00:00Z",
    "purpose": "Dạy bù môn Lập trình Web",
    "createdAt": "2026-09-30T02:30:15Z"
  }
}
```

APPROVAL:

```json
{
  "success": true,
  "message": "Booking request created successfully",
  "data": {
    "id": "6cbf4c93-f52f-41e7-bd1f-8d73c2fa1234",
    "status": "PENDING",
    "facilityId": "2a7d7a5f-19c3-4b4e-a5a1-8fd0a1b23456",
    "userId": "8d3aa902-9d42-4b22-a123-98ef12345678",
    "startAt": "2026-09-30T08:00:00Z",
    "endAt": "2026-09-30T10:00:00Z",
    "purpose": "Dạy bù môn Lập trình Web",
    "createdAt": "2026-09-30T02:30:15Z"
  }
}
```

Response fields:

| Field        | Type   | Description                                  |
| ------------ | ------ | -------------------------------------------- |
| `id`         | string | ID booking                                   |
| `status`     | string | `CONFIRMED` hoặc `PENDING` tùy `bookingType` |
| `facilityId` | string | ID facility                                  |
| `userId`     | string | ID người đặt                                 |
| `startAt`    | string | Thời gian bắt đầu                            |
| `endAt`      | string | Thời gian kết thúc                           |
| `purpose`    | string | Mục đích sử dụng                             |
| `createdAt`  | string | Thời điểm tạo                                |

## 5. Error Responses

### 5.1. Validation Error

**HTTP Status:** `400 Bad Request`

**When:**

- Thiếu `facilityId`.
- `facilityId` sai UUID.
- Thiếu `startAt`.
- `startAt` không phải DateTime hợp lệ.
- `startAt` không có timezone hoặc UTC offset.
- `startAt` nhỏ hơn thời điểm hiện tại.
- `startAt` vượt quá 30 ngày kể từ thời điểm hiện tại.
- `startAt` trước `07:00`.
- `startAt` và `endAt` không cùng ngày.
- Thiếu `endAt`.
- `endAt` không phải DateTime hợp lệ.
- `endAt` không có timezone hoặc UTC offset.
- `endAt <= startAt`.
- `endAt` vượt quá `21:30`.
- `purpose` rỗng.
- `purpose` vượt quá 255 ký tự.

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

- Không có `Authorization` header.
- `Authorization` header không bắt đầu bằng `Bearer `.
- Bearer token bị thiếu hoặc rỗng.

**Response:**

```json
{
  "success": false,
  "message": "Authentication token is required"
}
```

---

**HTTP Status:** `401 Unauthorized`

**When:**

- Access token không hợp lệ.
- Access token đã hết hạn.

**Response:**

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

---

**HTTP Status:** `401 Unauthorized`

**When:**

- Access token hợp lệ nhưng user tương ứng không còn tồn tại.

**Response:**

```json
{
  "success": false,
  "message": "Authenticated user no longer exists"
}
```

---

**HTTP Status:** `401 Unauthorized`

**When:**

- `req.user` không tồn tại, nghĩa là request chưa được xác thực.

**Response:**

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### 5.3. Forbidden

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã đăng nhập nhưng không có role `Lecturer`.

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

- User đã xác thực thành công nhưng tài khoản có trạng thái `INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "User account is inactive"
}
```

---

### 5.5. Facility Not Found

**HTTP Status:** `404 Not Found`

### When

- Facility không tồn tại.
- Facility có trạng thái `INACTIVE`.
- Facility có trạng thái `MAINTENANCE`.

### Response

```json
{
  "success": false,
  "message": "Facility not found"
}
```

---

### 5.6. Booking Conflict

**HTTP Status:** `409 Conflict`

**When:**

- Khoảng thời gian đăng ký bị trùng với booking `PENDING` hoặc `CONFIRMED`.
- Concurrent request tạo booking trùng thời gian và database/transaction-level protection phát hiện conflict.

**Response:**

```json
{
  "success": false,
  "message": "Facility is already booked for the selected time"
}
```

---

### 5.7. No Active Admin

**HTTP Status:** `503 Service Unavailable`

**When:**

- Facility có `bookingType = APPROVAL` nhưng không tồn tại Admin thỏa mãn `role = ADMIN` và `status = ACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "No active admin is available to process the booking"
}
```

---

## 6. Diagrams

### 6.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Lecturer gửi yêu cầu]

    B --> C[Verify Access Token]

    C --> D{Authenticated Lecturer?}

    D -- No --> E[Return 401]

    D -- Yes --> F[Zod Validate Input]

    F --> G{Valid?}

    G -- No --> H[Return 400]

    G -- Yes --> I[Find Facility]

    I --> J{Facility exists and ACTIVE?}

    J -- No --> K[Return 404]

    J -- Yes --> L[BEGIN TRANSACTION]

    L --> M[Re-check Facility]

    M --> N{Facility still ACTIVE?}

    N -- No --> O[ROLLBACK]

    O --> P[Return 404]

    N -- Yes --> Q[Check Booking Conflict]

    Q --> R{Conflict?}

    R -- Yes --> S[ROLLBACK]

    S --> T[Return 409]

    R -- No --> U[Apply concurrency protection]

    U --> V{Booking can be created safely?}

    V -- No --> W[ROLLBACK]

    W --> X[Return 409]

    V -- Yes --> Y{bookingType?}

    Y -- AUTO --> Z[Create Booking CONFIRMED]

    Z --> ZA[Create BOOKING_APPROVED Notification]

    ZA --> ZB[COMMIT]

    ZB --> ZC[Return 201]

    Y -- APPROVAL --> ZD[Find ACTIVE ADMIN]

    ZD --> ZE{Admin found?}

    ZE -- No --> ZF[ROLLBACK]

    ZF --> ZG[Return 503]

    ZE -- Yes --> ZH[Create Booking PENDING]

    ZH --> ZI[Create BOOKING_REQUESTED Notification]

    ZI --> ZJ[COMMIT]

    ZJ --> ZK[Return 201]

    E --> ZL([End])

    H --> ZL

    K --> ZL

    P --> ZL

    T --> ZL

    X --> ZL

    ZC --> ZL

    ZG --> ZL

    ZK --> ZL
```

### 6.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor Lecturer

    participant Client

    participant Route

    participant Middleware

    participant Zod

    participant Controller

    participant Service

    participant DB

    Lecturer->>Client: Tạo booking

    Client->>Route: POST /api/v1/bookings

    Route->>Middleware: verifyAccessToken

    Middleware-->>Route: userId

    Route->>Zod: Validate request body

    alt Validation failed

        Zod-->>Client: 400 Bad Request

    else Valid

        Zod->>Controller: next()

        Controller->>Service: createBooking(userId, data)

        Service->>DB: Find Facility

        alt Facility not found or inactive

            Service-->>Controller: 404 Not Found

            Controller-->>Client: 404 Not Found

        else Facility ACTIVE

            Service->>DB: BEGIN TRANSACTION

            Service->>DB: Re-check Facility

            alt Facility no longer ACTIVE

                Service->>DB: ROLLBACK

                Service-->>Controller: 404 Not Found

                Controller-->>Client: 404 Not Found

            else Facility still ACTIVE

                Service->>DB: Check Booking Conflict

                alt Conflict exists

                    Service->>DB: ROLLBACK

                    Service-->>Controller: 409 Conflict

                    Controller-->>Client: 409 Conflict

                else No conflict

                    Service->>DB: Apply concurrency protection

                    alt Concurrent conflict detected

                        Service->>DB: ROLLBACK

                        Service-->>Controller: 409 Conflict

                        Controller-->>Client: 409 Conflict

                    else Booking can be created

                        alt bookingType = AUTO

                            Service->>DB: Create Booking CONFIRMED

                            Service->>DB: Create BOOKING_APPROVED Notification

                            Service->>DB: COMMIT

                            DB-->>Service: Booking

                            Service-->>Controller: Booking Result

                            Controller-->>Client: 201 Created

                        else bookingType = APPROVAL

                            Service->>DB: Find ACTIVE ADMIN

                            alt No ACTIVE ADMIN

                                Service->>DB: ROLLBACK

                                Service-->>Controller: 503 Service Unavailable

                                Controller-->>Client: 503 Service Unavailable

                            else ACTIVE ADMIN found

                                Service->>DB: Create Booking PENDING

                                Service->>DB: Create BOOKING_REQUESTED Notification

                                Service->>DB: COMMIT

                                DB-->>Service: Booking

                                Service-->>Controller: Booking Result

                                Controller-->>Client: 201 Created

                            end

                        end

                    end

                end

            end

        end

    end
```
