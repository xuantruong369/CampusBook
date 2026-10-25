# Lecturer Status Counts API

> API thống kê số lượng giảng viên theo trạng thái tài khoản trong hệ thống CampusBook.

## 1. Overview (Tổng quan)

| Field      | Value                          |
| ---------- | ------------------------------ |
| Feature ID | UC-ADMIN-LECTURER-STATUS-COUNT |
| Feature    | Lecturer Management            |
| API        | Lecturer Status Counts         |
| Priority   | High                           |
| Actor      | ADMIN                          |
| Method     | GET                            |
| Endpoint   | `/api/v1/lecturers/counts`     |
| Status     | TODO                           |

## 2. Purpose (Mục đích)

Cho phép cán bộ quản lý (`ADMIN`) thống kê số lượng giảng viên theo trạng thái tài khoản trong hệ thống CampusBook.

API sử dụng bảng `users` để thống kê dựa trên hai thuộc tính:

- `role`: Xác định người dùng có phải giảng viên hay không.
- `status`: Xác định trạng thái tài khoản của giảng viên.

Kết quả thống kê bao gồm:

- Số lượng giảng viên có trạng thái `ACTIVE`.
- Số lượng giảng viên có trạng thái `INACTIVE`.
- Tổng số giảng viên trong hệ thống.

API chỉ thống kê tài khoản có `role = LECTURER`, không tính tài khoản `ADMIN`.

## 3. Requirements

### 3.1. Input Validation

API không nhận dữ liệu đầu vào từ Request Body, Path Parameters hoặc Query Parameters.

| Input                | Requirement                 |
| -------------------- | --------------------------- |
| Request Body         | Không yêu cầu               |
| Path Parameters      | Không yêu cầu               |
| Query Parameters     | Không yêu cầu               |
| Authorization Header | Bắt buộc                    |
| Access Token         | Phải hợp lệ và chưa hết hạn |

### 3.2. Business Rules

| ID                    | Rule                                                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| BR-LECTURER-COUNT-001 | Chỉ người dùng có role `ADMIN` được phép truy cập API.                                                                 |
| BR-LECTURER-COUNT-002 | Chỉ thống kê người dùng có `role = LECTURER`.                                                                          |
| BR-LECTURER-COUNT-003 | Số lượng giảng viên ACTIVE được xác định bằng số bản ghi có `role = LECTURER` và `status = ACTIVE`.                    |
| BR-LECTURER-COUNT-004 | Số lượng giảng viên INACTIVE được xác định bằng số bản ghi có `role = LECTURER` và `status = INACTIVE`.                |
| BR-LECTURER-COUNT-005 | Tổng số giảng viên bằng tổng số tài khoản có `role = LECTURER`, không phụ thuộc trạng thái.                            |
| BR-LECTURER-COUNT-006 | Tổng số giảng viên phải bằng tổng số giảng viên ACTIVE và INACTIVE vì ERD chỉ định nghĩa hai giá trị cho `UserStatus`. |
| BR-LECTURER-COUNT-007 | API chỉ đọc dữ liệu, không tạo, cập nhật hoặc xóa bản ghi trong database.                                              |
| BR-LECTURER-COUNT-008 | Kết quả thống kê được tính từ dữ liệu hiện có tại thời điểm truy vấn.                                                  |

### 3.3. Authentication & Authorization

#### Authentication

API yêu cầu người dùng đăng nhập và gửi Access Token hợp lệ trong Header.

| Requirement           | Value                  |
| --------------------- | ---------------------- |
| Authentication        | Required               |
| Authentication Method | JWT Access Token       |
| Header                | `Authorization`        |
| Token Format          | `Bearer <accessToken>` |

#### Authorization

| Role            | Permission                                              |
| --------------- | ------------------------------------------------------- |
| `ADMIN`         | Được phép thống kê số lượng giảng viên theo trạng thái. |
| `LECTURER`      | Không được phép truy cập API.                           |
| Unauthenticated | Không được phép truy cập API.                           |

## 4. API Specification

### 4.1. Endpoint

```http
GET /api/v1/lecturers/counts
```

### 4.2. Required Configuration

| Requirement   | Required | Value                  | Description                                  |
| ------------- | -------- | ---------------------- | -------------------------------------------- |
| Authorization | Yes      | `Bearer <accessToken>` | Xác thực người dùng và kiểm tra quyền ADMIN. |
| Accept        | No       | `application/json`     | Định dạng response mong muốn.                |

### 4.3. Body

None.

### 4.4. Params

None.

### 4.5. Query

None.

### 4.6. Success Response

**HTTP Status:** `200 OK`

**Response:**

```json
{
  "success": true,
  "message": "Lecturer counts retrieved successfully",
  "data": {
    "ACTIVE": 120,
    "INACTIVE": 15,
    "total": 135
  }
}
```

#### Response Fields

| Field           | Type    | Description                                     |
| --------------- | ------- | ----------------------------------------------- |
| `success`       | boolean | Cho biết request có thành công hay không.       |
| `message`       | string  | Thông báo kết quả xử lý.                        |
| `data`          | object  | Dữ liệu thống kê giảng viên.                    |
| `data.ACTIVE`   | integer | Số lượng giảng viên có trạng thái `ACTIVE`.     |
| `data.INACTIVE` | integer | Số lượng giảng viên có trạng thái `INACTIVE`.   |
| `data.total`    | integer | Tổng số giảng viên, không phân biệt trạng thái. |

#### Response Rules

- Các trường thống kê luôn được trả về, kể cả khi giá trị bằng `0`.
- Các giá trị thống kê phải là số nguyên không âm.
- `total = ACTIVE + INACTIVE`.
- Response không trả về thông tin cá nhân của giảng viên.
- Các số liệu trong ví dụ chỉ mang tính minh họa, không phải số liệu thực tế của database.

## 5. Error Responses

### 5.1. Missing Access Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Request không gửi Authorization Header.
- Request không cung cấp Access Token.

**Response:**

```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 5.2. Invalid Access Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Access Token không hợp lệ.
- Access Token đã hết hạn.
- Access Token không thể được xác thực.

**Response:**

```json
{
  "success": false,
  "message": "Invalid or expired access token"
}
```

### 5.3. Insufficient Permission

**HTTP Status:** `403 Forbidden`

**When:**

- Người dùng đã được xác thực nhưng có `role = LECTURER`.
- Người dùng không có quyền `ADMIN` để thực hiện thao tác thống kê.

**Response:**

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### 5.4. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database xảy ra lỗi khi truy vấn dữ liệu thống kê.
- Prisma gặp lỗi không thể xử lý trong quá trình thực hiện truy vấn.
- Hệ thống không thể hoàn thành request do lỗi nội bộ.

**Response:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

Không trả về thông tin chi tiết về lỗi database, stack trace hoặc dữ liệu nội bộ cho client.

## 6. Database Mapping

### 6.1. Source Table

Bảng được sử dụng: `users`.

| Database Column | Type | Usage                                                          |
| --------------- | ---- | -------------------------------------------------------------- |
| `id`            | UUID | Khóa định danh bản ghi người dùng.                             |
| `role`          | Enum | Lọc người dùng có giá trị `LECTURER`.                          |
| `status`        | Enum | Phân loại giảng viên theo trạng thái `ACTIVE` hoặc `INACTIVE`. |

### 6.2. Mapping Database to Response

| Điều kiện                               | Response Field  |
| --------------------------------------- | --------------- |
| `role = LECTURER AND status = ACTIVE`   | `data.ACTIVE`   |
| `role = LECTURER AND status = INACTIVE` | `data.INACTIVE` |
| `role = LECTURER`                       | `data.total`    |

### 6.3. Data Integrity

- Không cần tạo bảng mới.
- Không cần thêm cột mới.
- Không cần thêm enum mới.
- Không cần thay đổi ERD hiện tại.
- Không sử dụng `account_requests` để thống kê vì bảng này lưu yêu cầu cấp tài khoản, không phải tài khoản người dùng đã được tạo.
- Không tính `ADMIN` vào tổng số giảng viên.

## 7. Diagrams

### 7.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[ADMIN gửi GET request]
    B --> C{Access Token hợp lệ?}

    C -->|Không| D[Return 401 Unauthorized]
    C -->|Có| E{Role = ADMIN?}

    E -->|Không| F[Return 403 Forbidden]
    E -->|Có| G[Truy vấn bảng users]

    G --> H{Truy vấn thành công?}

    H -->|Không| I[Return 500 Internal Server Error]
    H -->|Có| J[Đếm LECTURER ACTIVE]
    J --> K[Đếm LECTURER INACTIVE]
    K --> L[Đếm tổng LECTURER]
    L --> M[Return 200 OK + Counts]
    M --> N([End])

    D --> N
    F --> N
    I --> N
```

### 7.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Route as Lecturer Route
    participant Auth as Protected Route
    participant Role as Role Middleware
    participant Controller as Lecturer Controller
    participant Service as Lecturer Service
    participant Repository as Lecturer Repository
    participant DB as Prisma / PostgreSQL

    Admin->>Client: Yêu cầu thống kê giảng viên
    Client->>Route: GET /api/v1/lecturers/counts
    Route->>Auth: Xác thực Access Token

    alt Token không hợp lệ
        Auth-->>Client: 401 Unauthorized
    else Token hợp lệ
        Auth->>Role: Kiểm tra role

        alt Role không phải ADMIN
            Role-->>Client: 403 Forbidden
        else Role là ADMIN
            Role->>Controller: next()
            Controller->>Service: getLecturerCounts()
            Service->>Repository: countLecturersByStatus()
            Repository->>DB: Đếm ACTIVE, INACTIVE và tổng LECTURER

            alt Truy vấn thất bại
                DB-->>Repository: Database Error
                Repository-->>Service: Query Error
                Service-->>Controller: Internal Error
                Controller-->>Client: 500 Internal Server Error
            else Truy vấn thành công
                DB-->>Repository: Counts
                Repository-->>Service: Lecturer Counts
                Service-->>Controller: Aggregated Counts
                Controller-->>Client: 200 OK + Counts
                Client-->>Admin: Hiển thị thống kê
            end
        end
    end
```
