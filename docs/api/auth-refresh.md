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

Refresh Token được gửi thông qua `HttpOnly Cookie`. Hệ thống xác thực Refresh Token, kiểm tra Session tương ứng trong database và xác thực Refresh Token bằng cách hash SHA-256 token nhận được rồi so sánh với `refreshTokenHash` đã lưu.

Session không sử dụng field `status`. Trạng thái Session được xác định dựa trên `revoked_at` và `expires_at`.

Sau khi Refresh Token hợp lệ, hệ thống:

- Lấy Refresh Token từ Cookie.
- Xác thực Refresh Token bằng `REFRESH_TOKEN_SECRET`.
- Kiểm tra Refresh Token chưa hết hạn.
- Lấy `sub` và `sessionId` từ Refresh Token.
- Tìm Session tương ứng trong database.
- Kiểm tra Session thuộc về User trong Refresh Token.
- Kiểm tra Session chưa bị revoke.
- Kiểm tra Session chưa hết hạn.
- Hash Refresh Token bằng SHA-256.
- So sánh hash với `refreshTokenHash` của Session.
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

| Rule          | Requirement                                                 |
| ------------- | ----------------------------------------------------------- |
| Source        | HttpOnly Cookie                                             |
| Required      | Yes                                                         |
| Type          | `string`                                                    |
| JWT           | Phải là JWT hợp lệ                                          |
| Signature     | Phải hợp lệ                                                 |
| Expiration    | Chưa hết hạn                                                |
| `sub`         | Phải tồn tại trong payload                                  |
| `sessionId`   | Phải tồn tại trong payload                                  |
| Session       | Phải tồn tại và thuộc User                                  |
| Session State | Không bị revoke và chưa hết hạn                             |
| Hash          | SHA-256 hash phải khớp với `refreshTokenHash` trong Session |

### 3.2. Business Rules

| ID          | Rule                                                                        |
| ----------- | --------------------------------------------------------------------------- |
| BR-AUTH-010 | Refresh Token phải được gửi qua Cookie                                      |
| BR-AUTH-011 | Refresh Token phải tồn tại                                                  |
| BR-AUTH-012 | Refresh Token phải là JWT hợp lệ                                            |
| BR-AUTH-013 | Refresh Token không được hết hạn                                            |
| BR-AUTH-014 | Refresh Token phải chứa `sub` và `sessionId`                                |
| BR-AUTH-015 | Session tương ứng với `sessionId` phải tồn tại                              |
| BR-AUTH-016 | Session phải thuộc về User có ID trùng với `sub` trong Refresh Token        |
| BR-AUTH-017 | Session không được bị revoke (`revoked_at IS NULL`)                         |
| BR-AUTH-018 | Session không được hết hạn (`expires_at > NOW()`)                           |
| BR-AUTH-019 | SHA-256 hash của Refresh Token phải khớp với `refreshTokenHash` của Session |
| BR-AUTH-020 | User phải tồn tại                                                           |
| BR-AUTH-021 | User phải có trạng thái `ACTIVE`                                            |
| BR-AUTH-022 | Access Token mới có thời hạn 15 phút                                        |
| BR-AUTH-023 | Refresh Token không được trả về trong response body                         |
| BR-AUTH-024 | Refresh Token không được lưu trực tiếp trong database                       |
| BR-AUTH-025 | Hệ thống sử dụng SHA-256 hash để xác thực Refresh Token                     |
| BR-AUTH-026 | Refresh Access Token không tạo Session mới                                  |

### 3.3. Session State

Bảng `sessions` không sử dụng field `status`.

Trạng thái Session được xác định dựa trên `revoked_at` và `expires_at`.

| Condition                                     | Session State |
| --------------------------------------------- | ------------- |
| `revoked_at IS NULL` và `expires_at > NOW()`  | Active        |
| `revoked_at IS NOT NULL`                      | Revoked       |
| `revoked_at IS NULL` và `expires_at <= NOW()` | Expired       |

Chỉ Session ở trạng thái `Active` mới được sử dụng để cấp Access Token mới.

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

Khi tạo Session trong quá trình Login, hệ thống tạo SHA-256 hash từ Refresh Token:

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

`bcrypt` được sử dụng để hash và xác thực Password. Refresh Token được hash bằng SHA-256 vì Refresh Token được hệ thống tạo với độ ngẫu nhiên cao và không do người dùng tự chọn.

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
- `sub` hoặc `sessionId` không tồn tại trong payload.
- Session không tồn tại.
- Session không thuộc về User có ID trùng với `sub`.
- Session đã bị revoke.
- Session đã hết hạn.
- SHA-256 hash của Refresh Token không khớp với `refreshTokenHash`.
- User tương ứng không tồn tại.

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

- Refresh Token JWT đã hết hạn.

**Response:**

```json
{
  "success": false,
  "message": "Refresh token expired"
}
```

> `Refresh token expired` chỉ áp dụng cho trường hợp JWT hết hạn. Session hết hạn trả về `Invalid refresh token` để không tiết lộ chi tiết trạng thái Session.

---

### 5.4. Session Invalid

**HTTP Status:** `401 Unauthorized`

**When:**

- Session không tồn tại.
- Session không thuộc về User trong Refresh Token.
- Session đã bị revoke.
- Session đã hết hạn.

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
6. Kiểm tra Refresh Token JWT có hết hạn hay không.
7. Lấy `sub` và `sessionId` từ payload.
8. Kiểm tra `sub` và `sessionId` có tồn tại.
9. Tìm Session theo `sessionId`.
10. Kiểm tra Session có tồn tại và thuộc User tương ứng với `sub`.
11. Kiểm tra Session chưa bị revoke (`revoked_at IS NULL`).
12. Kiểm tra Session chưa hết hạn (`expires_at > NOW()`).
13. Hash Refresh Token bằng SHA-256.
14. So sánh SHA-256 hash với `refreshTokenHash` trong Session.
15. Kiểm tra User có tồn tại.
16. Kiểm tra trạng thái User là `ACTIVE`.
17. Tạo Access Token mới với thời hạn 15 phút.
18. Trả về Access Token mới cho Client.

Refresh Access Token không tạo Session mới và không tạo Refresh Token mới.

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

    I --> J{sub và sessionId tồn tại?}

    J -->|Không| G
    J -->|Có| K[Tìm Session theo sessionId]

    K -->|Không tồn tại| G
    K -->|Tồn tại| L{Session thuộc về User?}

    L -->|Không| G
    L -->|Có| M{Session bị revoke?}

    M -->|Có| G
    M -->|Không| N{Session hết hạn?}

    N -->|Có| G
    N -->|Không| O[Hash Refresh Token bằng SHA-256]

    O --> P{Hash có khớp refreshTokenHash?}

    P -->|Không| G
    P -->|Có| Q{User tồn tại?}

    Q -->|Không| G
    Q -->|Có| R{User status = ACTIVE?}

    R -->|Không| S[Return 403 Account inactive]
    R -->|Có| T[Generate Access Token mới<br/>TTL: 15 phút]

    T --> U[Return 200 Access Token]

    E --> V([End])
    G --> V
    H --> V
    S --> V
    U --> V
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
    Note over Client,Route: Cookie gửi refreshToken

    Route->>Controller: refreshAccessToken()
    Controller->>Service: refreshAccessToken(refreshToken)

    alt Refresh Token không tồn tại
        Service-->>Controller: 401 Refresh token required
        Controller-->>Client: 401 Unauthorized

    else Refresh Token tồn tại
        Service->>JWT: verifyRefreshToken(refreshToken)

        alt JWT không hợp lệ
            JWT-->>Service: Invalid Token
            Service-->>Controller: 401 Invalid refresh token
            Controller-->>Client: 401 Unauthorized

        else JWT hết hạn
            JWT-->>Service: Token Expired
            Service-->>Controller: 401 Refresh token expired
            Controller-->>Client: 401 Unauthorized

        else JWT hợp lệ
            JWT-->>Service: sub + sessionId
            Service->>DB: findSessionById(sessionId)
            DB-->>Service: Session + User / null

            alt Session không tồn tại
                Service-->>Controller: 401 Invalid refresh token
                Controller-->>Client: 401 Unauthorized

            else Session tồn tại
                Service->>Service: Kiểm tra session.userId === sub

                alt Session không thuộc User
                    Service-->>Controller: 401 Invalid refresh token
                    Controller-->>Client: 401 Unauthorized

                else Session thuộc User
                    Service->>Service: Kiểm tra revokedAt

                    alt Session đã bị revoke
                        Service-->>Controller: 401 Invalid refresh token
                        Controller-->>Client: 401 Unauthorized

                    else Session chưa bị revoke
                        Service->>Service: Kiểm tra expiresAt

                        alt Session đã hết hạn
                            Service-->>Controller: 401 Invalid refresh token
                            Controller-->>Client: 401 Unauthorized

                        else Session còn hiệu lực
                            Service->>Hash: hashToken(refreshToken)
                            Hash-->>Service: SHA-256 hash

                            alt Hash không khớp refreshTokenHash
                                Service-->>Controller: 401 Invalid refresh token
                                Controller-->>Client: 401 Unauthorized

                            else Hash khớp
                                alt User không tồn tại
                                    Service-->>Controller: 401 Invalid refresh token
                                    Controller-->>Client: 401 Unauthorized

                                else User tồn tại
                                    Service->>Service: Kiểm tra user.status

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

Refresh Token được lưu với:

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

để hạn chế nguy cơ CSRF.

### 8.5. Session Validation

Refresh Token JWT hợp lệ không có nghĩa là Session vẫn còn hợp lệ.

Hệ thống phải kiểm tra đồng thời:

```text
JWT
├── Signature hợp lệ
└── Chưa hết hạn

Session
├── Tồn tại
├── Thuộc đúng User
├── revoked_at IS NULL
└── expires_at > NOW()
```

Nếu một trong các điều kiện không hợp lệ, hệ thống không cấp Access Token mới.

### 8.6. Refresh Token Rotation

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

Session được kiểm tra trước khi xác thực hash:

```js
if (!session || session.userId !== userId) {
  throw new ApiError(401, "Invalid refresh token");
}

if (session.revokedAt !== null) {
  throw new ApiError(401, "Invalid refresh token");
}

if (session.expiresAt <= new Date()) {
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

Password sử dụng `bcrypt` vì Password do người dùng tự tạo và có thể có entropy thấp. Refresh Token được hệ thống sinh ra với độ ngẫu nhiên cao nên SHA-256 phù hợp để hash và đối chiếu.

### Implementation Flow

```text
Refresh Token từ Cookie
        ↓
Verify JWT
        ↓
sub + sessionId
        ↓
Tìm Session
        ↓
Session tồn tại và thuộc đúng User?
        ↓
Session revoked?
        ↓
Session expired?
        ↓
SHA-256(refreshToken)
        ↓
Khớp refreshTokenHash?
        ↓
User tồn tại?
        ↓
User ACTIVE?
        ↓
Generate Access Token
```
