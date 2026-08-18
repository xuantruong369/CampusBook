## Khai báo

```mermaid
sequenceDiagram
```

## Participant

Khai báo đối tượng tham gia

```mermaid
sequenceDiagram

participant User
participant Frontend
participant Backend
```

Cú pháp: participant Tên

## Actor

Người dùng

```mermaid
sequenceDiagram

actor User
participant Backend
```

Cú pháp: actor User

## Message

```mermaid
sequenceDiagram

participant A
participant B
A->>B: Login
```

## Arrow

- Đồng bộ

```mermaid
sequenceDiagram

A->>B: Request
```

- Không đồng bộ

```mermaid
sequenceDiagram

A-)B: Send
```

- Response

```mermaid
sequenceDiagram
A->>B: Login
B-->>A: Success
```

- Dotted Arrow

```mermaid
sequenceDiagram

A-->>B: Temp
```

## Activate

Hiện thị đối tượng đang xử lý

```mermaid
sequenceDiagram

A->>B: Login
activate B
B-->>A: Success
deactivate B
```

## Notes

```mermaid
sequenceDiagram

participant User
Note right of User: Nhập mật khẩu
```

- Bên trái: Note left of User
- Giữa: Note over A,B

## Loop

```mermaid
sequenceDiagram

loop Retry
A->>B: Login
end
```

## Alt

Rẽ nhánh if else.

```mermaid
sequenceDiagram

A->>B: Login
alt Success
B-->>A: JWT
else Fail
B-->>A: Error
end
```

## Opt

Nếu có

```mermaid
sequenceDiagram
opt Remember me

A->>B: Save Cookie
end
```

## Par

Song song

```mermaid
sequenceDiagram

par Upload
A->>B: Upload Image
and
A->>C: Upload Avatar
end
```

## Critical

```mermaid
sequenceDiagram

critical Save Database
A->>B: Save
end
```

## Break

```mermaid
sequenceDiagram

break Invalid Password
B-->>A: Error
end
```

## Rect

Nhóm màu

```mermaid
sequenceDiagram

rect rgb(240, 240, 255)
A->>B: Login
end
```

## Destroy

```mermaid
sequenceDiagram
participant Cache

User->>Cache: Delete
destroy Cache
```

## Create

```mermaid
sequenceDiagram

User->>Database: Create User
create participant Session
```

## Autonumber

Đánh số bước

```mermaid
sequenceDiagram

autonumber
A->>B: Login
B-->A: Success
```

## Ví dụ Login

```mermaid
sequenceDiagram

autonumber

actor User
participant Frontend
participant Backend
participant Database

User->>Frontend: Login
Frontend->>Backend: POST /login
Backend->>Database: Find User
Database-->>Backend: User
Backend-->>Frontend: JWT
Frontend-->>User: Login Success
```

## Ví dụ Register

```mermaid
sequenceDiagram

autonumber

actor User
participant Frontend
participant Backend
participant Database

User->>Frontend: Register
Frontend->>Backend: POST /register
Backend->>Database: Save User
Database-->>Backend: OK
Backend-->>Frontend: Success
```

## Ví dụ Refresh Token

```mermaid
sequenceDiagram

autonumber

actor User
participant Frontend
participant Backend
participant Redis

Frontend->>Backend: Refresh Token
Backend->>Redis: Check Token
Redis-->>Backend: Valid
Backend-->>Frontend: New Access Token
```

## Ví dụ Send Message

```mermaid
sequenceDiagram

autonumber

actor User
participant Frontend
participant Backend
participant PostgreSQL
participant SocketIO
participant Friend

User->>Frontend: Type Message
Frontend->>Backend: POST Message
Backend->>PostgreSQL: Save Message
PostgreSQL-->>Backend: Saved
Backend->>SocketIO: Emit Message
SocketIO-->>Friend: Receive Message
Backend-->>Frontend: Success
```
