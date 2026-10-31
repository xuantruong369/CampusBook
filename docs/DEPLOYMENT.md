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

## Production environment variables

Vercel frontend:

- Set `VITE_API_URL` to the Render API URL ending in `/api/v1`.

Render backend:

- Set `NODE_ENV=production`.
- Set `FRONTEND_URL` to the exact Vercel origin, for example
  `https://your-project.vercel.app` (no trailing slash).
- The refresh-token cookie uses `SameSite=None; Secure` in production so it can
  be sent on credentialed requests between the Vercel and Render domains.

Both settings are required: the browser needs the cross-site cookie attributes,
and the API must allow the frontend origin through credentialed CORS. Some
browsers may still block third-party cookies. Custom frontend and backend
domains under the same site are more reliable.
