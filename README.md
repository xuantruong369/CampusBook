# Khởi tạo backend

npm init -y
npm i express cors dotenv
npm i -D nodemon

# Khởi tạo frontend

npm create vite@latest .

npm i react-router axios lucide-react tailwindcss @tailwindcss/vite tailwindcss-animate zustand zod react-hook-form @hookform/resolvers sonner

npm i -D @types/node

# Kết nối cơ sở dữ liệu

npm init -y

npm install express

npm install express cors dotenv helmet @prisma/client @prisma/adapter-pg pg bcrypt jsonwebtoken zod

npm install -D prisma nodemon

npm install prisma @prisma/client

npx prisma init

run: bất cứ khi nào sửa file schema.prisma
npx prisma migrate dev --name init
npx prisma generate

Nếu kéo code từ git về làm teamwork
run: npx prisma migrate deploy
npx prisma generate

Cài Driver Adapter cho PostgreSql
npm install @prisma/adapter-pg pg

npx prisma studio

Sau khi viết xong file schema.prisma

Chạy:

```bash
npx prisma format
```

=> Chỉ format / căn chỉnh lại cú pháp Prisma schema.

Chạy:

```bash
npx prisma validate
```

=> Lệnh này kiểm tra schema có hợp lệ không. (Cú pháp, kiểu dữ liệu, ...)

Chạy:

```bash
npx prisma migrate dev --name init
```
