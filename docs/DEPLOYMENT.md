# GhostChat - Deployment Diagram

## Purpose (Mục đích)

Tài liệu này mô tả cách triển khai hệ thống CompusBook.

## Infrastructure (Cơ sở hạ tầng)

- Browser
- Vercel
- Render
- Neon PostgreSQL

## Diagram (Biểu đồ)

(Mermaid)

```mermaid
flowchart TB

User([User])

Browser["Web Browser"]

subgraph Vercel
    Frontend["React + Vite"]
end

subgraph Render
    Backend["Express API"]
end

subgraph Neon
    PostgreSQL[(PostgreSQL)]
end

User --> Browser
Browser -->|HTTPS| Frontend
Frontend -->|HTTPS REST API| Backend
Backend --> PostgreSQL
```

## Description (Mô tả)

Browser

- Nơi người dùng sử dụng CampusBook

Vercel

- Triển khai Frontend
- Giao diện
- Routing
- Gọi REST API

Render

- Triển khai Backend
- REST API
- Authentication
- Business Logic

Neon

- Lưu trữ dữ liệu
