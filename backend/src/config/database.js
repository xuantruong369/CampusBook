import { env } from "./env.js";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const dbUrl = new URL(env.DATABASE_URL);

console.log("[DB HOST]", dbUrl.hostname);
console.log("[DB PORT]", dbUrl.port);
console.log("[DB DATABASE]", dbUrl.pathname);

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export default prisma;
