import { env } from "./env.js";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

// 1. Tạo một connection pool từ thư viện 'pg' sử dụng biến môi trường DATABASE_URL
export const pool = new pg.Pool({ connectionString: env.DATABASE_URL });

// 2. Bọc pool đó vào bộ chuyển đổi Driver Adapter của Prisma v7
const adapter = new PrismaPg(pool);

// 3. Truyền adapter bắt buộc này vào hàm khởi tạo PrismaClient
const prisma = new PrismaClient({ adapter });

export default prisma;
