# Room Delete API

> **Mô tả ngắn:** `Room Delete API` — Cho phép Admin ngừng sử dụng một phòng trong hệ thống CampusBook bằng cách chuyển trạng thái phòng từ `ACTIVE` sang `INACTIVE`.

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

Thao tác DELETE không xóa vật lý phòng khỏi database. Hệ thống thực hiện **soft delete bằng cách chuyển trạng thái phòng từ ACTIVE sang INACTIVE**.

Khi phòng được chuyển sang INACTIVE:

- Record phòng vẫn được giữ trong database.
- Dữ liệu lịch sử booking của phòng không bị xóa.
- Phòng không được sử dụng cho các booking mới.
- Các booking tương lai của phòng phải được hủy.
- Người dùng có booking bị hủy phải được tạo notification tương ứng.
- Toàn bộ thao tác cập nhật phòng, hủy booking và tạo notification phải được xử lý trong cùng một transaction.

---

## 3. Requirements

### 3.1. Input Validation

#### `id`

| Rule           | Requirement                         |
| -------------- | ----------------------------------- |
| Type           | String                              |
| Required       | Yes                                 |
| Format         | UUID                                |
| Allowed Values | Không áp dụng                       |
| Other Rules    | Không được rỗng; phòng phải tồn tại |

> `id` được truyền dưới dạng path parameter.

---

### 3.2. Business Rules

| ID        | Rule                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------ |
| BR-RD-001 | Chỉ Admin được phép thực hiện thao tác ngừng sử dụng phòng.                                            |
| BR-RD-002 | Phòng được xác định bằng `id` trên URL.                                                                |
| BR-RD-003 | Nếu phòng không tồn tại, API phải trả về `404 Not Found`.                                              |
| BR-RD-004 | API chỉ cho phép chuyển phòng từ trạng thái `ACTIVE` sang `INACTIVE`.                                  |
| BR-RD-005 | Không xóa vật lý record phòng khỏi database.                                                           |
| BR-RD-006 | Dữ liệu lịch sử booking liên quan đến phòng không được xóa.                                            |
| BR-RD-007 | Sau khi chuyển sang `INACTIVE`, phòng không được sử dụng cho booking mới.                              |
| BR-RD-008 | Khi phòng chuyển từ `ACTIVE` sang `INACTIVE`, các booking tương lai của phòng phải được hủy.           |
| BR-RD-009 | Mỗi booking bị hủy phải tạo notification cho người dùng tương ứng.                                     |
| BR-RD-010 | Booking đã kết thúc trong quá khứ không được thay đổi chỉ vì phòng chuyển sang `INACTIVE`.             |
| BR-RD-011 | Chỉ các booking có start_at > NOW() và chưa ở trạng thái CANCELLED hoặc REJECTED mới được tự động hủy. |
| BR-RD-012 | Nếu phòng đã ở trạng thái `INACTIVE`, không thực hiện lại thao tác ngừng sử dụng.                      |
| BR-RD-013 | Việc cập nhật phòng, hủy booking và tạo notification phải được thực hiện trong cùng một transaction.   |
| BR-RD-014 | Nếu transaction thất bại, thay đổi trạng thái phòng, booking và notification phải được rollback.       |
| BR-RD-015 | Không được làm mất dữ liệu lịch sử của phòng sau khi phòng chuyển sang `INACTIVE`.                     |

---

## 4. API Specification

### 4.1. Endpoint

```http
DELETE /api/v1/rooms/:id
```

---

### 4.2. Required Configuration

| Requirement   | Required | Value                   | Description                          |
| ------------- | -------- | ----------------------- | ------------------------------------ |
| Authorization | Yes      | `Bearer <access_token>` | API yêu cầu người dùng đã đăng nhập. |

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
DELETE /api/v1/rooms/03f013e5-b1fb-401f-a9e8-6b1950da3d03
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
  "message": "Room deactivated successfully",
  "data": {
    "roomId": "0d3481d2-e5ab-44bb-8b85-deabeded04a7",
    "status": "INACTIVE",
    "cancelledBookingCount": 3
  }
}
```

#### Response Fields

| Field                        | Type    | Description                                    |
| ---------------------------- | ------- | ---------------------------------------------- |
| `success`                    | boolean | Cho biết request được xử lý thành công.        |
| `message`                    | string  | Thông báo kết quả thao tác.                    |
| `data`                       | object  | Thông tin tối thiểu của phòng vừa được xử lý.  |
| `data.roomId`                | string  | ID của phòng vừa được ngừng sử dụng.           |
| `data.status`                | string  | Trạng thái của phòng sau khi ngừng sử dụng.    |
| `data.cancelledBookingCount` | integer | Số lượng booking bị hủy trong quá trình xử lý. |

---

# 5. Error Responses

## 5.1. Validation Error

**Status Code:** `400 Bad Request`

**When:**

- `id` bị thiếu.
- `id` có format không hợp lệ.
- `id` không đáp ứng validation rule của Room ID.

**Response:**

```json
{
  "success": false,
  "message": "Validation failed"
}
```

---

## 5.2. Unauthorized

**Status Code:** `401 Unauthorized`

**When:**

- Không cung cấp access token.
- Access token không hợp lệ.
- Access token đã hết hạn.
- User chưa được xác thực.

**Response:**

```json
{
  "success": false,
  "message": "Authentication required"
}
```

---

## 5.3. Forbidden

**Status Code:** `403 Forbidden`

**When:**

- User đã đăng nhập nhưng không có role `ADMIN`.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to delete this room"
}
```

---

## 5.4. Room Not Found

**Status Code:** `404 Not Found`

**When:**

- Không tìm thấy phòng với `id` được cung cấp.
- Phòng không tồn tại trong database.

**Response:**

```json
{
  "success": false,
  "message": "Room not found"
}
```

---

## 5.5. Room Already Inactive

**Status Code:** `409 Conflict`

**When:**

- Phòng đã ở trạng thái không hoạt động.
- Request cố gắng ngừng sử dụng lại một phòng đã được ngừng sử dụng.

**Response:**

```json
{
  "success": false,
  "message": "Room is already inactive"
}
```

## 5.6. Internal Server Error

**Status Code:** `500 Internal Server Error`

**When:**

- Database error xảy ra trong quá trình xử lý.
- Transaction thất bại.
- Booking update thất bại.
- Notification creation thất bại.
- Unexpected server error.

**Response:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

# 6. Diagrams

## 6.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Receive DELETE request]
    B --> C[Authenticate User]

    C -->|Invalid| D[Return 401]
    C -->|Valid| E[Check Admin Role]

    E -->|Not ADMIN| F[Return 403]
    E -->|ADMIN| G[Validate Room ID]

    G -->|Invalid| H[Return 400]
    G -->|Valid| I[Find Room]

    I -->|Not Found| J[Return 404]
    I -->|Found| K{Room is ACTIVE?}

    K -->|No| L[Return 409]
    K -->|Yes| M[Begin Transaction]

    M --> N[Update Room to INACTIVE]
    N --> O[Find Eligible Future Bookings]
    O --> P[Cancel Eligible Bookings]
    P --> Q[Create Notifications]

    N -->|Error| R[Rollback Transaction]
    O -->|Error| R
    P -->|Error| R
    Q -->|Error| R

    Q -->|Success| T[Commit Transaction]

    R --> S[Return 500]
    T --> U[Return 200 Success]

    D --> V([End])
    F --> V
    H --> V
    J --> V
    L --> V
    S --> V
    U --> V
```

---

## 6.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Route as Room Route
    participant Auth as ProtectedRoute
    participant Role as Role Middleware
    participant Validator as Room Validator
    participant Controller as Room Controller
    participant Service as Room Service
    participant RoomRepo as Room Repository
    participant BookingRepo as Booking Repository
    participant NotificationRepo as Notification Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Route: DELETE /api/v1/rooms/{id}

    Route->>Auth: Verify access token

    alt Authentication failed
        Auth-->>Admin: 401 Unauthorized
    else Authentication successful
        Auth->>Role: Check ADMIN role

        alt Not ADMIN
            Role-->>Admin: 403 Forbidden
        else ADMIN
            Role->>Validator: Validate room ID

            alt Validation failed
                Validator-->>Admin: 400 Bad Request
            else Validation successful
                Validator->>Controller: Validation passed

                Controller->>Service: deleteRoom(id)

                Service->>RoomRepo: findRoomById(id)
                RoomRepo->>DB: Find Facility
                DB-->>RoomRepo: Facility / null
                RoomRepo-->>Service: Facility / null

                alt Room not found
                    Service-->>Controller: 404 Room Not Found
                    Controller-->>Admin: 404 Not Found
                else Room found
                    Service->>Service: Check Room Status

                    alt Room is not ACTIVE
                        Service-->>Controller: 409 Room Already Inactive
                        Controller-->>Admin: 409 Conflict
                    else Room is ACTIVE
                        Service->>DB: Begin Transaction

                        Service->>RoomRepo: deactivateRoom(id, tx)
                        RoomRepo->>DB: Update ACTIVE → INACTIVE

                        Service->>BookingRepo: findEligibleFutureBookings(id, tx)
                        BookingRepo->>DB: Find start_at > NOW()
                        DB-->>BookingRepo: Eligible Bookings
                        BookingRepo-->>Service: Eligible Bookings

                        loop Each eligible booking
                            Service->>BookingRepo: cancelBooking(bookingId, tx)
                            BookingRepo->>DB: Set status = CANCELLED
                            BookingRepo->>DB: Set cancelled_at

                            Service->>NotificationRepo: createNotification(..., tx)
                            NotificationRepo->>DB: Create BOOKING_CANCELLED
                        end

                        alt Transaction failed
                            DB-->>Service: Transaction Error
                            Service->>DB: Rollback Transaction
                            Service-->>Controller: 500 Internal Server Error
                            Controller-->>Admin: 500 Internal Server Error
                        else Transaction successful
                            Service->>DB: Commit Transaction
                            Service-->>Controller: Success
                            Controller-->>Admin: 200 OK
                        end
                    end
                end
            end
        end
    end
```

---
