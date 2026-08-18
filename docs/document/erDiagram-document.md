## Khai báo ERD

```mermaid
erDiagram
```

## Khai báo một bảng

```text
TABLE_NAME {
datatype column
datatype column
}

```

**Ví dụ:**

```mermaid
erDiagram

Users {
    UUID id PK
    VARCHAR username UK
    VARCHAR nickname
    VARCHAR ghost_id UK
    TEXT avatar_url
    TEXT avatar_public_id
    TEXT about_me
    TEXT public_key
    VARCHAR recovery_key_hash
    TIMESTAMP created_at
    TIMESTAMP updated_at
}
```

## Kiểu dữ liệu

- UUID
- INT
- BIGINT
- VARCHAR
- TEXT
- BOOLEAN
- DATE
- TIMESTAMP
- JSON
- ENUM
- FLOAT
- DOUBLE
- DECIMAL

## Đánh dấu khóa

- PK
- FK
- UK

## Quan hệ One-to-One

```mermaid
erDiagram
    A ||--|| B : "Tên quan hệ"

```

## Quan hệ One-to-Many

```mermaid
erDiagram
A ||--o{ B : "Tên quan hệ"
```

## Quan hệ Many-to-One

```mermaid
erDiagram
A }o--|| B : "Tên quan hệ"
```

## Quan hệ Many-to-Many

- Dùng bảng trung gian

## Tên quan hệ

- Sau dấu :
