import bcrypt from "bcrypt";

import prisma from "../src/config/database.js";

async function main() {
  console.log("🔄 Cleaning old test data...");

  await prisma.user.deleteMany();

  console.log("🌱 Creating sample users...");

  const passwordHash = await bcrypt.hash("Password123", 10);
  const adminPasswordHash = await bcrypt.hash("Admin_123", 10);

  const users = await prisma.user.createMany({
    data: [
      {
        employeeCode: "GV001",
        fullName: "Nguyễn Văn An",
        email: "an.nguyen@test.com",
        phone: "0901234567",
        department: "Công nghệ thông tin",
        passwordHash,
        role: "LECTURER",
        status: "ACTIVE",
        mustChangePassword: false,
      },

      {
        employeeCode: "GV002",
        fullName: "Trần Văn Bình",
        email: "binh.tran@test.com",
        phone: "0901234568",
        department: "Công nghệ thông tin",
        passwordHash,
        role: "LECTURER",
        status: "INACTIVE",
        mustChangePassword: false,
      },

      {
        employeeCode: "AD001",
        fullName: "Admin System",
        email: "admin@test.com",
        phone: "0901234569",
        department: "Quản trị hệ thống",
        passwordHash: adminPasswordHash,
        role: "ADMIN",
        status: "ACTIVE",
        mustChangePassword: false,
      },

      {
        employeeCode: "GV003",
        fullName: "Lê Văn Cường",
        email: "cuong.le@test.com",
        phone: "0901234570",
        department: "Công nghệ thông tin",
        passwordHash,
        role: "LECTURER",
        status: "ACTIVE",
        mustChangePassword: true,
      },
    ],
  });

  console.log(`👥 Created ${users.count} users`);

  const allUsers = await prisma.user.findMany({
    select: {
      id: true,
      employeeCode: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      mustChangePassword: true,
      createdAt: true,
    },
  });

  console.log("\n📋 Current users:");
  console.table(allUsers);

  console.log("✅ Seed completed");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
