import prisma from "../src/config/database.js";

async function main() {
  console.log("🔄 Testing DB connection...");

  await prisma.$connect();

  console.log("✅ Database connected successfully");
}

main()
  .catch((err) => {
    console.error("❌ DB connection failed:", err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
