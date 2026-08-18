## Khai báo Flowchart

```mermaid
flowchart TD
```

## Hướng của sơ đồ

## Từ trên xuống dưới

```mermaid
flowchart TD
A --> B
```

## Từ trái sang phải

```mermaid
flowchart LR
A --> B
```

## Từ phải sang trái

```mermaid
flowchart RL
A --> B
```

## Từ dưới lên trên

```mermaid
flowchart BT
A --> B
```

## Node (Nút)

## Hình chữ nhật

```mermaid
flowchart TD
A[Login]
```

## Bo góc

```mermaid
flowchart TD
A(Login)
```

## Hình tròn

```mermaid
flowchart TD
A((User))
```

## Hình thoi

```mermaid
flowchart TD
A{Password đúng?}
```

## Hình lục giác

```mermaid
flowchart TD
A{{API}}
```

## Input

```mermaid
flowchart TD
A[/Input/]
```

## Output

```mermaid
flowchart TD
A[\Output\]
```

## Hình bất đối xứng

```mermaid
flowchart TD
A>Display]
```

## Subroutine

```mermaid
flowchart TD
A[[Authenticate]]
```

## Database

```mermaid
flowchart TD
A[(Database)]
```

## Document

```mermaid
flowchart TD
A[/Document\]
```

## Mũi tên

## Bình thường

```mermaid
flowchart TD
A --> B
```

## Không mũi tên

```mermaid
flowchart TD
A --- B
```

## Nét đứt

```mermaid
flowchart TD
A -.-> B
```

## Đậm

```mermaid
flowchart TD
A ==> B
```

## Có nhãn

```mermaid
flowchart TD
A -->|Login| B
```

## Decision

```mermaid
flowchart TD
A{Password đúng?}
A -->|Yes| B
A -->|No| C
```

## Chuỗi nhiều bước

```mermaid
flowchart TD
A --> B --> C --> D
```

## Một node đến nhiều node

```mermaid
flowchart TD
A --> B
A --> C
A --> D
```

## Hội tụ

```mermaid
flowchart TD
B --> D
C --> D
```

## Subgraph

```mermaid
flowchart LR

subgraph Frontend
Login
Home
Chat
end

subgraph Backend
API
Redis
Postgres
end

Login --> API
```

## Style đổi màu

```mermaid
flowchart TD
A[Login]
style A fill:#90CAF9
```

## Class

```mermaid
flowchart TD
A:::success
classDef success fill:#4CAF50,color:white
```

## Link

```mermaid
flowchart TD
A --> B
click A "https://example.com"
```

## Comment

%% Đây là comment

## Node có nhiều dòng

```mermaid
flowchart TD
A["Login
Username
Password"]
```

## Emoji

```mermaid
flowchart TD
A["👤 User"]
A --> B
```

## Ví dụ Login Flow

```mermaid
flowchart TD

User((👤 User))

User --> Input[Nhập Email]

Input --> Password[Nhập Password]

Password --> Login[Nhấn Login]

Login --> Validate{Thông tin hợp lệ?}

Validate -->|Có| JWT[Tạo JWT]

Validate -->|Không| Error[Thông báo lỗi]

JWT --> Home[Trang chủ]

Error --> Password
```

## Ví dụ Register Flow

```mermaid
flowchart TD

User --> Register
Register --> Validate
Validate -->|OK| Hash
Hash --> Save
Save --> Success
Validate -->|Fail| Error
```

## Ví dụ Send Message

```mermaid
flowchart LR

User --> Frontend
Frontend --> Backend
Backend --> PostgreSQL
Backend --> SocketIO
SocketIO --> Receiver
```

## Ví dụ GhostChat Architecture

```mermaid
flowchart LR

subgraph Client
    User
    Browser
end

subgraph Frontend
    React
end

subgraph Backend
    Express
    SocketIO
    Redis
end

subgraph Database
    PostgreSQL
    Cloudinary
end

User --> Browser
Browser --> React
React --> Express
Express --> PostgreSQL
Express --> Redis
Express --> SocketIO
Express --> Cloudinary
```
