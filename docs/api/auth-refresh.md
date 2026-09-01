# Refresh Access Token API

> Cho phép người dùng sử dụng Refresh Token để cấp Access Token mới khi Access Token hết hạn.

## 1. Overview (Tổng quan)

| Field      | Value                  |
| ---------- | ---------------------- |
| Feature ID | UC-                    |
| Feature    | Authentication         |
| API        | Refresh Access Token   |
| Priority   | High                   |
| Actor      | Lecturer, Admin        |
| Method     | POST                   |
| Endpoint   | `/api/v1/auth/refresh` |
| Status     | TODO                   |

---

## 2. Purpose (Mục đích)

Cho phép người dùng cấp lại `Access Token` mới bằng `Refresh Token`.

Refresh Token được gửi tự động thông qua `HttpOnly Cookie`. Hệ thống xác thực Refresh Token, kiểm tra Session tương ứng trong database và xác thực Refresh Token bằng cách hash SHA-256 token nhận được rồi so sánh với `refreshTokenHash` đã lưu.

Sau khi Refresh Token hợp lệ, hệ thống:

- Lấy Refresh Token từ Cookie.
- Xác thực Refresh Token bằng `REFRESH_TOKEN_SECRET`.
- Kiểm tra Refresh Token chưa hết hạn.
- Lấy `sub` và `sessionId` từ Refresh Token.
- Kiểm tra Session tương ứng trong database.
- Hash Refresh Token bằng SHA-256.
- So sánh hash với `refreshTokenHash` của Session.
- Kiểm tra User có tồn tại.
- Kiểm tra User đang ở trạng thái `ACTIVE`.
- Cấp `Access Token` mới có thời hạn 15 phút.
- Trả về Access Token mới cho Client.

Refresh Token không được trả về trong response body và không được lưu trực tiếp trong database.

---

## 3. Requirements

### 3.1. Input Validation

API không nhận Request Body.

Refresh Token được lấy từ Cookie.

#### `refreshToken`

| Rule        | Requirement                                                 |
| ----------- | ----------------------------------------------------------- |
| Source      | HttpOnly Cookie                                             |
| Required    | Yes                                                         |
| Type        | `string`                                                    |
| JWT         | Phải là JWT hợp lệ                                          |
| Signature   | Phải hợp lệ                                                 |
| Expiration  | Chưa hết hạn                                                |
| `sessionId` | Phải tồn tại trong payload                                  |
| Hash        | SHA-256 hash phải khớp với `refreshTokenHash` trong Session |

### 3.2. Business Rules

| ID          | Rule                                                                        |
| ----------- | --------------------------------------------------------------------------- |
| BR-AUTH-010 | Refresh Token phải được gửi qua Cookie                                      |
| BR-AUTH-011 | Refresh Token phải tồn tại                                                  |
| BR-AUTH-012 | Refresh Token phải là JWT hợp lệ                                            |
| BR-AUTH-013 | Refresh Token không được hết hạn                                            |
| BR-AUTH-014 | Refresh Token phải chứa `sessionId`                                         |
| BR-AUTH-015 | Session tương ứng với `sessionId` phải tồn tại                              |
| BR-AUTH-016 | SHA-256 hash của Refresh Token phải khớp với `refreshTokenHash` của Session |
| BR-AUTH-017 | User tương ứng phải tồn tại                                                 |
| BR-AUTH-018 | User phải có trạng thái `ACTIVE`                                            |
| BR-AUTH-019 | Access Token mới có thời hạn 15 phút                                        |
| BR-AUTH-020 | Refresh Token không được trả về trong response body                         |
| BR-AUTH-021 | Refresh Token không được lưu trực tiếp trong database                       |
| BR-AUTH-022 | Hệ thống sử dụng SHA-256 hash để xác thực Refresh Token                     |
| BR-AUTH-023 | Refresh Access Token không tạo Session mới                                  |

---

## 4. API Specification

### 4.1. Endpoint

```http
POST /api/v1/auth/refresh
```

### 4.2. Required Configuration

| Requirement  | Required | Value          | Description                    |
| ------------ | -------- | -------------- | ------------------------------ |
| Cookie       | Yes      | `refreshToken` | Cookie chứa Refresh Token      |
| Content-Type | No       | -              | API không yêu cầu Request Body |

### 4.3. Cookie

```http
Cookie: refreshToken=eyJ...
```

| Field          | Type   | Required | Description                        |
| -------------- | ------ | -------- | ---------------------------------- |
| `refreshToken` | string | Yes      | Token dùng để cấp Access Token mới |

Refresh Token được lưu trong Cookie với các thuộc tính:

| Attribute  | Description                                      |
| ---------- | ------------------------------------------------ |
| `HttpOnly` | Không cho phép JavaScript truy cập Refresh Token |
| `Secure`   | Chỉ gửi qua HTTPS trong Production               |
| `SameSite` | Hạn chế nguy cơ CSRF                             |
| `Max-Age`  | 30 ngày                                          |

### 4.4. Body

None.

### 4.5. Params

None.

### 4.6. Query

None.

### 4.7. Refresh Token Payload

Refresh Token sử dụng JWT với payload:

```json
{
  "sub": "uuid",
  "sessionId": "uuid",
  "iat": 1234567890,
  "exp": 1237159890
}
```

| Field       | Type   | Description              |
| ----------- | ------ | ------------------------ |
| `sub`       | string | ID của User              |
| `sessionId` | string | ID của Session           |
| `iat`       | number | Thời điểm token được tạo |
| `exp`       | number | Thời điểm token hết hạn  |

### 4.8. Refresh Token Hashing

Refresh Token không được lưu trực tiếp trong database.

Khi tạo Session trong quá trình Login, hệ thống tạo hash SHA-256 từ Refresh Token:

```js
const refreshTokenHash = hashToken(refreshToken);
```

Hàm hash:

```js
export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
```

Database chỉ lưu:

```text
refreshTokenHash
```

Khi thực hiện Refresh, hệ thống lấy Refresh Token từ Cookie và hash lại bằng SHA-256:

```js
const hashedRefreshToken = hashToken(refreshToken);
```

Sau đó so sánh với hash đã lưu trong Session:

```js
if (hashedRefreshToken !== session.refreshTokenHash) {
  throw new ApiError(401, "Invalid refresh token");
}
```

Hệ thống không sử dụng `bcrypt.compare()` để xác thực Refresh Token.

`bcrypt` được sử dụng cho việc xác thực Password, trong khi Refresh Token được xác thực bằng SHA-256 hash vì Refresh Token được hệ thống sinh ra với độ ngẫu nhiên cao.

### 4.9. Success Response

**HTTP Status:** `200 OK`

```json
{
  "success": true,
  "message": "Access token refreshed successfully",
  "data": {
    "accessToken": "eyJ..."
  }
}
```

| Field         | Type   | Description                           |
| ------------- | ------ | ------------------------------------- |
| `accessToken` | string | Access Token mới dùng để xác thực API |

Refresh Token không được trả về trong response body.

---

## 5. Error Responses

### 5.1. Refresh Token Missing

**HTTP Status:** `401 Unauthorized`

**When:**

- Cookie `refreshToken` không tồn tại.
- Refresh Token không được gửi từ Client.

**Response:**

```json
{
  "success": false,
  "message": "Refresh token is required"
}
```

---

### 5.2. Invalid Refresh Token

**HTTP Status:** `401 Unauthorized`

**When:**

- Refresh Token không phải JWT hợp lệ.
- JWT bị chỉnh sửa.
- JWT có chữ ký không hợp lệ.
- JWT không thể xác thực.
- `sessionId` không hợp lệ.
- Refresh Token hash không khớp với `refreshTokenHash`.
- Session không tồn tại.
- User không tồn tại.

**Response:**

```json
{
  "success": false,
  "message": "Invalid refresh token"
}
```

---

### 5.3. Refresh Token Expired

**HTTP Status:** `401 Unauthorized`

**When:**

- Refresh Token đã hết hạn.

**Response:**

```json
{
  "success": false,
  "message": "Refresh token expired"
}
```

---

### 5.4. Session Not Found

**HTTP Status:** `401 Unauthorized`

**When:**

- `sessionId` không tồn tại trong database.
- Session đã bị xóa.
- User đã logout khỏi Session tương ứng.

**Response:**

```json
{
  "success": false,
  "message": "Invalid refresh token"
}
```

---

### 5.5. Refresh Token Does Not Match Session

**HTTP Status:** `401 Unauthorized`

**When:**

- SHA-256 hash của Refresh Token không khớp với `refreshTokenHash` được lưu trong Session.

**Response:**

```json
{
  "success": false,
  "message": "Invalid refresh token"
}
```

---

### 5.6. Account Inactive

**HTTP Status:** `403 Forbidden`

**When:**

- User có `status = INACTIVE`.

**Response:**

```json
{
  "success": false,
  "message": "Account is inactive"
}
```

---

## 6. Process

1. Client gửi request `POST /api/v1/auth/refresh`.
2. Client gửi Cookie chứa Refresh Token.
3. Hệ thống lấy Refresh Token từ Cookie.
4. Kiểm tra Refresh Token có tồn tại hay không.
5. Xác thực Refresh Token bằng `REFRESH_TOKEN_SECRET`.
6. Kiểm tra Refresh Token có hết hạn hay không.
7. Lấy `sub` và `sessionId` từ payload.
8. Tìm Session theo `sessionId`.
9. Kiểm tra Session có tồn tại.
10. Hash Refresh Token bằng SHA-256.
11. So sánh SHA-256 hash với `refreshTokenHash` trong Session.
12. Tìm User theo `sub`.
13. Kiểm tra User có tồn tại.
14. Kiểm tra trạng thái User là `ACTIVE`.
15. Tạo Access Token mới với thời hạn 15 phút.
16. Trả về Access Token mới cho Client.

Refresh Access Token không tạo Session mới.

---

## 7. Diagrams

### 7.1. Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[Client gửi POST /auth/refresh]
    B --> C[Đọc Refresh Token từ Cookie]

    C --> D{Refresh Token tồn tại?}

    D -->|Không| E[Return 401 Refresh token required]
    D -->|Có| F[Verify Refresh Token JWT]

    F -->|Invalid| G[Return 401 Invalid refresh token]
    F -->|Expired| H[Return 401 Refresh token expired]
    F -->|Valid| I[Lấy sub và sessionId]

    I --> J[Tìm Session theo sessionId]

    J -->|Không tồn tại| G
    J -->|Tồn tại| K[Hash Refresh Token bằng SHA-256]

    K --> L{Hash có khớp refreshTokenHash?}

    L -->|Không| G
    L -->|Có| M[Tìm User theo sub]

    M -->|Không tồn tại| G
    M -->|Tồn tại| N{User status = ACTIVE?}

    N -->|Không| O[Return 403 Account inactive]
    N -->|Có| P[Generate Access Token mới<br/>TTL: 15 phút]

    P --> Q[Return 200 Access Token]

    E --> R([End])
    G --> R
    H --> R
    O --> R
    Q --> R
```

### 7.2. Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Route as Auth Route
    participant Controller as Auth Controller
    participant Service as Auth Service
    participant DB as Prisma / PostgreSQL
    participant JWT as JWT Utils
    participant Hash as Token Hash Utils

    User->>Client: Access Token hết hạn
    Client->>Route: POST /api/v1/auth/refresh
    Note over Client,Route: Cookie tự động gửi refreshToken

    Route->>Controller: refreshAccessToken()
    Controller->>Service: refreshAccessToken(refreshToken)

    alt Refresh Token không tồn tại
        Service-->>Controller: 401 Refresh token required
        Controller-->>Client: 401 Unauthorized

    else Refresh Token tồn tại
        Service->>JWT: verifyRefreshToken(refreshToken)

        alt Refresh Token không hợp lệ
            JWT-->>Service: Invalid Token
            Service-->>Controller: 401 Invalid refresh token
            Controller-->>Client: 401 Unauthorized

        else Refresh Token hết hạn
            JWT-->>Service: Token Expired
            Service-->>Controller: 401 Refresh token expired
            Controller-->>Client: 401 Unauthorized

        else Refresh Token hợp lệ
            JWT-->>Service: sub + sessionId

            Service->>DB: findSessionById(sessionId)
            DB-->>Service: Session / null

            alt Session không tồn tại
                Service-->>Controller: 401 Invalid refresh token
                Controller-->>Client: 401 Unauthorized

            else Session tồn tại
                Service->>Hash: hashToken(refreshToken)
                Hash-->>Service: SHA-256 hash

                alt Hash không khớp refreshTokenHash
                    Service-->>Controller: 401 Invalid refresh token
                    Controller-->>Client: 401 Unauthorized

                else Hash khớp
                    Service->>DB: findUserById(sub)
                    DB-->>Service: User / null

                    alt User không tồn tại
                        Service-->>Controller: 401 Invalid refresh token
                        Controller-->>Client: 401 Unauthorized

                    else User tồn tại
                        Service->>Service: Kiểm tra status

                        alt User INACTIVE
                            Service-->>Controller: 403 Account inactive
                            Controller-->>Client: 403 Forbidden

                        else User ACTIVE
                            Service->>JWT: generateAccessToken(user)
                            JWT-->>Service: New Access Token

                            Service-->>Controller: Access Token
                            Controller-->>Client: 200 OK + Access Token
                            Client-->>User: Cập nhật Access Token
                        end
                    end
                end
            end
        end
    end
```

---

## 8. Security Considerations

### 8.1. Refresh Token không lưu trực tiếp

Refresh Token chỉ được lưu phía Client trong `HttpOnly Cookie`.

Database chỉ lưu:

```text
refreshTokenHash
```

Điều này giúp hạn chế việc Refresh Token thực tế bị lộ nếu database bị truy cập trái phép.

### 8.2. HttpOnly Cookie

Refresh Token được lưu bằng:

```js
httpOnly: true;
```

JavaScript phía Client không thể trực tiếp đọc Refresh Token thông qua `document.cookie`.

### 8.3. Secure Cookie

Production sử dụng:

```js
secure: true;
```

để Cookie chỉ được gửi qua HTTPS.

Development có thể sử dụng:

```js
secure: false;
```

khi chạy API qua HTTP local.

### 8.4. SameSite

Cookie sử dụng:

```js
sameSite: "strict";
```

để hạn chế việc Cookie được gửi trong các request cross-site, giúp giảm nguy cơ CSRF.

### 8.5. Refresh Token Rotation

API Refresh hiện tại **không tạo Refresh Token mới và không tạo Session mới**.

Mỗi lần Refresh chỉ tạo Access Token mới.

---

## 9. Implementation Notes

Refresh Token được tạo trong quá trình Login và chứa `sub` cùng `sessionId`:

```js
jwt.sign(
  {
    sub: user.id,
    sessionId,
  },
  env.REFRESH_TOKEN_SECRET,
  {
    expiresIn: env.REFRESH_TOKEN_TTL,
  },
);
```

Hash Refresh Token trước khi lưu database:

```js
const refreshTokenHash = hashToken(refreshToken);
```

Khi Refresh:

```js
const hashedRefreshToken = hashToken(refreshToken);

if (hashedRefreshToken !== session.refreshTokenHash) {
  throw new ApiError(401, "Invalid refresh token");
}
```

Password và Refresh Token sử dụng cơ chế hash khác nhau:

```text
Password
    ↓
bcrypt
    ↓
passwordHash
    ↓
bcrypt.compare()

Refresh Token
    ↓
SHA-256
    ↓
refreshTokenHash
    ↓
hashToken(refreshToken) === refreshTokenHash
```

Mục đích của cả hai đều là không lưu secret gốc trong database, nhưng Password cần thuật toán hash chậm như bcrypt vì password do người dùng tạo có thể dễ đoán, trong khi Refresh Token được hệ thống sinh với entropy cao nên SHA-256 phù hợp cho việc lưu và đối chiếu hash.
