# Logout API

> Cho phép người dùng đăng xuất khỏi hệ thống bằng cách thu hồi Session hiện tại và xóa Refresh Token khỏi trình duyệt.

## 1. Overview (Tổng quan)

| Field      | Value                 |
| ---------- | --------------------- |
| Feature ID | UC-                   |
| Feature    | Authentication        |
| API        | Logout                |
| Priority   | High                  |
| Actor      | Lecturer, Admin       |
| Method     | POST                  |
| Endpoint   | `/api/v1/auth/logout` |
| Status     | TODO                  |

## 2. Purpose (Mục đích)

Cho phép người dùng đăng xuất khỏi hệ thống.

Sau khi đăng xuất thành công:

- Session hiện tại được thu hồi bằng cách cập nhật `revoked_at`.
- Refresh Token hiện tại không còn được sử dụng để cấp Access Token mới.
- Refresh Token Cookie được xóa khỏi trình duyệt.

Một người dùng có thể có nhiều Session tương ứng với nhiều thiết bị hoặc trình duyệt. Logout chỉ thu hồi **Session hiện tại**, không ảnh hưởng đến các Session khác.

## 3. Requirements

### 3.1. Authentication

Logout sử dụng Refresh Token được lưu trong HTTP Cookie để xác định Session hiện tại.

| Requirement   | Description    |
| ------------- | -------------- |
| Refresh Token | Bắt buộc       |
| Location      | HTTP Cookie    |
| Cookie name   | `refreshToken` |
| Access Token  | Không yêu cầu  |

### 3.2. Business Rules

| ID          | Rule                                                         |
| ----------- | ------------------------------------------------------------ |
| BR-AUTH-010 | Refresh Token phải được gửi thông qua HTTP Cookie            |
| BR-AUTH-011 | Refresh Token phải là JWT hợp lệ                             |
| BR-AUTH-012 | Refresh Token phải chứa `sessionId`                          |
| BR-AUTH-013 | Session tương ứng với `sessionId` phải tồn tại               |
| BR-AUTH-014 | Session chưa được thu hồi khi thực hiện logout               |
| BR-AUTH-015 | Refresh Token phải khớp với `refresh_token_hash` của Session |
| BR-AUTH-016 | Session được thu hồi bằng cách cập nhật `revoked_at`         |
| BR-AUTH-017 | Refresh Token Cookie phải được xóa sau khi logout thành công |
| BR-AUTH-018 | Logout một Session không được ảnh hưởng đến các Session khác |
| BR-AUTH-019 | Refresh Token không được lưu trực tiếp trong database        |

### 3.3. Session State

Bảng `sessions` không sử dụng field `status`. Trạng thái Session được xác định dựa trên `revoked_at` và `expires_at`.

| Condition                                     | Session State |
| --------------------------------------------- | ------------- |
| `revoked_at IS NULL` và `expires_at > NOW()`  | Active        |
| `revoked_at IS NOT NULL`                      | Revoked       |
| `revoked_at IS NULL` và `expires_at <= NOW()` | Expired       |

Khi logout thành công:

```text
revoked_at = CURRENT_TIMESTAMP
```

Session không bị xóa khỏi database.

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/auth/logout
```

### 4.2. Required Configuration

| Requirement  | Required | Value              | Description           |
| ------------ | -------- | ------------------ | --------------------- |
| Content-Type | No       | `application/json` | Request không có body |

### 4.3. Cookie

Request phải chứa Refresh Token Cookie:

```http
Cookie: refreshToken=eyJ...
```

| Cookie         | Type   | Required | Description                        |
| -------------- | ------ | -------- | ---------------------------------- |
| `refreshToken` | string | Yes      | Refresh Token của Session hiện tại |

### 4.4. Body

None.

### 4.5. Params

None.

### 4.6. Query

None.

### 4.7. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Logout successful"
}
```

Server đồng thời xóa Refresh Token Cookie:

```http
Set-Cookie: refreshToken=; Max-Age=0; HttpOnly; Secure; SameSite=Strict
```

## 5. Error Responses

### 5.1. Missing Refresh Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Request không chứa `refreshToken` Cookie.

**Response:**

```json
{
  "success": false,
  "message": "Refresh token is required"
}
```

### 5.2. Invalid Refresh Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Refresh Token không hợp lệ.
- JWT signature không hợp lệ.
- Refresh Token không chứa `sessionId`.

**Response:**

```json
{
  "success": false,
  "message": "Invalid refresh token"
}
```

### 5.3. Session Not Found

**HTTP Status:** `401 Unauthorized`

**When:**

- `sessionId` trong Refresh Token không tồn tại trong bảng `sessions`.

**Response:**

```json
{
  "success": false,
  "message": "Invalid session"
}
```

### 5.4. Session Already Revoked

**HTTP Status:** `401 Unauthorized`

**When:**

- `revoked_at IS NOT NULL`.

**Response:**

```json
{
  "success": false,
  "message": "Session has been revoked"
}
```

### 5.5. Refresh Token Mismatch

**HTTP Status:** `401 Unauthorized`

**When:**

- Refresh Token có JWT hợp lệ.
- Session tồn tại.
- Nhưng Refresh Token không khớp với `refresh_token_hash` được lưu trong Session.

**Response:**

```json
{
  "success": false,
  "message": "Invalid refresh token"
}
```

Không nên trả về thông báo cụ thể như `Refresh token hash mismatch` để tránh tiết lộ thông tin nội bộ.

### 5.6. Internal Server Error

**HTTP Status:** `500 Internal Server Error`

**When:**

- Database error.
- Lỗi khi xử lý JWT.
- Lỗi hệ thống khác.

**Response:**

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

Không trả về stack trace hoặc thông tin lỗi database cho client.

## 6. Logout Flow

Quy trình logout:

1. Client gửi `POST /api/v1/auth/logout`.
2. Server lấy `refreshToken` từ Cookie.
3. Server kiểm tra Refresh Token có tồn tại.
4. Server verify Refresh Token JWT.
5. Server lấy `sessionId` từ JWT payload.
6. Server tìm Session theo `sessionId`.
7. Server kiểm tra Session tồn tại.
8. Server kiểm tra `revoked_at`.
9. Server kiểm tra Refresh Token có khớp với `refresh_token_hash`.
10. Server cập nhật `revoked_at = CURRENT_TIMESTAMP`.
11. Server xóa Refresh Token Cookie.
12. Server trả về `200 OK`.

## 7. Database Operation

### 7.1. Tìm Session

Server sử dụng `sessionId` trong Refresh Token để tìm Session:

```text
sessions.id = refreshToken.sessionId
```

Query tương ứng:

```sql
SELECT
    id,
    user_id,
    refresh_token_hash,
    expires_at,
    created_at,
    revoked_at
FROM sessions
WHERE id = :sessionId;
```

### 7.2. Kiểm tra Session

Session hợp lệ để logout khi:

```text
Session tồn tại
AND revoked_at IS NULL
AND Refresh Token khớp với refresh_token_hash
```

### 7.3. Thu hồi Session

Khi logout thành công:

```sql
UPDATE sessions
SET revoked_at = CURRENT_TIMESTAMP
WHERE id = :sessionId
  AND revoked_at IS NULL;
```

Không xóa Session khỏi database.

Việc giữ lại Session giúp hệ thống lưu được lịch sử các phiên đăng nhập của người dùng.

## 8. Diagrams

### 8.1. Activity Diagram

```mermaid
flowchart TD

    A([Start]) --> B[Client gửi Logout Request]
    B --> C{Refresh Token Cookie tồn tại?}

    C -->|Không| D[Return 401<br/>Refresh token is required]
    C -->|Có| E[Verify Refresh Token JWT]

    E -->|Invalid| F[Return 401<br/>Invalid refresh token]
    E -->|Valid| G[Lấy sessionId từ JWT]

    G --> H[Tìm Session theo sessionId]

    H -->|Không tồn tại| I[Return 401<br/>Invalid session]
    H -->|Tồn tại| J{revoked_at IS NULL?}

    J -->|Không| K[Return 401<br/>Session has been revoked]
    J -->|Có| L[Verify Refresh Token<br/>với refresh_token_hash]

    L -->|Không khớp| M[Return 401<br/>Invalid refresh token]
    L -->|Khớp| N[UPDATE Session<br/>revoked_at = CURRENT_TIMESTAMP]

    N --> O[Xóa refreshToken Cookie]
    O --> P[Return 200<br/>Logout successful]

    P --> Q([End])

    D --> Q
    F --> Q
    I --> Q
    K --> Q
    M --> Q
```

### 8.2. Sequence Diagram

```mermaid
sequenceDiagram

    actor User
    participant Client
    participant Route as Auth Route
    participant Controller as Auth Controller
    participant Service as Auth Service
    participant JWT as JWT Utils
    participant Password as Password Utils
    participant DB as Prisma / PostgreSQL

    User->>Client: Chọn Logout

    Client->>Route: POST /api/v1/auth/logout<br/>Cookie: refreshToken

    Route->>Controller: logout(req, res)

    Controller->>Controller: Lấy refreshToken từ Cookie

    alt Refresh Token không tồn tại
        Controller-->>Client: 401 Refresh token is required
        Client-->>User: Logout failed

    else Refresh Token tồn tại

        Controller->>Service: logout(refreshToken)

        Service->>JWT: verifyRefreshToken(refreshToken)

        alt Refresh Token invalid
            JWT-->>Service: Error
            Service-->>Controller: 401 Invalid refresh token
            Controller-->>Client: 401 Unauthorized

        else Refresh Token valid
            JWT-->>Service: payload(sessionId)

            Service->>DB: findSessionById(sessionId)
            DB-->>Service: Session / null

            alt Session không tồn tại
                Service-->>Controller: 401 Invalid session
                Controller-->>Client: 401 Unauthorized

            else Session tồn tại

                Service->>Service: Kiểm tra revoked_at

                alt Session đã revoked
                    Service-->>Controller: 401 Session has been revoked
                    Controller-->>Client: 401 Unauthorized

                else Session chưa revoked

                    Service->>Password: compare(refreshToken,<br/>refresh_token_hash)
                    Password-->>Service: true / false

                    alt Refresh Token không khớp
                        Service-->>Controller: 401 Invalid refresh token
                        Controller-->>Client: 401 Unauthorized

                    else Refresh Token hợp lệ

                        Service->>DB: UPDATE Session<br/>revoked_at = CURRENT_TIMESTAMP
                        DB-->>Service: Session updated

                        Service-->>Controller: Logout successful

                        Controller->>Controller: Clear refreshToken Cookie
                        Controller-->>Client: 200 OK

                        Client-->>User: Đăng xuất thành công
                    end
                end
            end
        end
    end
```

## 9. Security Considerations

### 9.1. Refresh Token chỉ được gửi qua Cookie

Không gửi Refresh Token trong Request Body:

```json
{
  "refreshToken": "eyJ..."
}
```

Refresh Token được lưu trong `HttpOnly Cookie` để JavaScript phía client không thể trực tiếp đọc token.

### 9.2. Không trả Refresh Token trong Response

Logout response chỉ trả về trạng thái:

```json
{
  "success": true,
  "message": "Logout successful"
}
```

### 9.3. Không xóa Session

Không nên xóa record Session khi logout:

```sql
DELETE FROM sessions
WHERE id = :sessionId;
```

Thay vào đó:

```sql
UPDATE sessions
SET revoked_at = CURRENT_TIMESTAMP
WHERE id = :sessionId;
```

Điều này giúp giữ lịch sử Session.

### 9.4. Không revoke tất cả Session

Ví dụ một user có:

```text
Chrome  → Session A
Firefox → Session B
Mobile  → Session C
```

Logout trên Chrome:

```text
Session A → revoked
Session B → active
Session C → active
```

Logout thông thường chỉ revoke Session tương ứng với Refresh Token đang được sử dụng.

### 9.5. Cookie phải được xóa đúng cấu hình

Cookie khi xóa phải sử dụng các thuộc tính phù hợp với Cookie đã được tạo.

Ví dụ:

```js
res.clearCookie("refreshToken", {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
});
```

## 10. Expected Behavior

| Scenario                             | Expected Status | Expected Result                            |
| ------------------------------------ | --------------- | ------------------------------------------ |
| Refresh Token hợp lệ, Session active | 200             | `revoked_at` được cập nhật + Cookie bị xóa |
| Không có Refresh Token Cookie        | 401             | Logout thất bại                            |
| Refresh Token không hợp lệ           | 401             | Logout thất bại                            |
| Session không tồn tại                | 401             | Logout thất bại                            |
| Session đã revoked                   | 401             | Logout thất bại                            |
| Refresh Token không khớp hash        | 401             | Logout thất bại                            |
| Database error                       | 5xx             | Không leak thông tin nội bộ                |

## 11. Notes

Logout API chỉ thu hồi Session và Refresh Token hiện tại.

Access Token hiện tại **không bị vô hiệu hóa ngay lập tức**. Vì Access Token là JWT stateless với thời hạn 15 phút, nó vẫn có thể được sử dụng cho đến khi hết hạn.

Flow:

```text
Logout
   ↓
Verify Refresh Token
   ↓
Find Session
   ↓
Verify refresh_token_hash
   ↓
Set revoked_at = CURRENT_TIMESTAMP
   ↓
Clear refreshToken Cookie
   ↓
Access Token hiện tại vẫn có thể hợp lệ
   ↓
Access Token hết hạn
   ↓
Refresh Token không thể cấp Access Token mới
```

### Database Schema Consideration

> `refresh_token_hash VARCHAR(25)` cần được kiểm tra lại với cách hash Refresh Token đang sử dụng.

Nếu backend sử dụng `bcrypt.hash(refreshToken, ...)`, bcrypt hash thường có độ dài **60 ký tự**. Khi đó `VARCHAR(25)` không đủ để lưu hash.

Khuyến nghị:

```text
refresh_token_hash VARCHAR(60)
```

hoặc:

```text
refresh_token_hash VARCHAR(255)
```

Không nên giới hạn ở `VARCHAR(25)` nếu implementation hiện tại sử dụng bcrypt.
