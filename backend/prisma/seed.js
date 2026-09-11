import bcrypt from "bcrypt";
import crypto from "crypto";

import prisma from "../src/config/database.js";

async function main() {
  console.log("==============================================");
  console.log("🌱 CAMPUSBOOK DATABASE SEED");
  console.log("==============================================");

  // =========================================================
  // 1. CLEAN DATABASE
  // =========================================================

  console.log("\n🧹 Cleaning old data...");

  await prisma.notification.deleteMany();
  await prisma.session.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.facilityEquipment.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.facility.deleteMany();
  await prisma.floor.deleteMany();
  await prisma.location.deleteMany();
  await prisma.accountRequest.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Old data deleted");

  // =========================================================
  // 2. PASSWORD HASH
  // =========================================================

  console.log("\n🔐 Creating password hashes...");

  const lecturerPasswordHash = await bcrypt.hash("Password123", 10);
  const adminPasswordHash = await bcrypt.hash("Admin_123", 10);
  const defaultPasswordHash = await bcrypt.hash("Password123", 10);

  // =========================================================
  // 3. USERS
  // =========================================================

  console.log("\n👥 Creating users...");

  const admin = await prisma.user.create({
    data: {
      employeeCode: "AD001",
      fullName: "Admin System",
      email: "admin@test.com",
      phone: "0901000001",
      department: "Quản trị hệ thống",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      status: "ACTIVE",
      mustChangePassword: false,
    },
  });

  const lecturer1 = await prisma.user.create({
    data: {
      employeeCode: "GV001",
      fullName: "Nguyễn Văn An",
      email: "an.nguyen@test.com",
      phone: "0901000002",
      department: "Công nghệ thông tin",
      passwordHash: lecturerPasswordHash,
      role: "LECTURER",
      status: "ACTIVE",
      mustChangePassword: false,
    },
  });

  const lecturer2 = await prisma.user.create({
    data: {
      employeeCode: "GV002",
      fullName: "Trần Văn Bình",
      email: "binh.tran@test.com",
      phone: "0901000003",
      department: "Công nghệ thông tin",
      passwordHash: lecturerPasswordHash,
      role: "LECTURER",
      status: "INACTIVE",
      mustChangePassword: false,
    },
  });

  const lecturer3 = await prisma.user.create({
    data: {
      employeeCode: "GV003",
      fullName: "Lê Văn Cường",
      email: "cuong.le@test.com",
      phone: "0901000004",
      department: "Công nghệ thông tin",
      passwordHash: lecturerPasswordHash,
      role: "LECTURER",
      status: "ACTIVE",
      mustChangePassword: true,
    },
  });

  const lecturer4 = await prisma.user.create({
    data: {
      employeeCode: "GV004",
      fullName: "Phạm Thị Dung",
      email: "dung.pham@test.com",
      phone: "0901000005",
      department: "Kinh tế",
      passwordHash: defaultPasswordHash,
      role: "LECTURER",
      status: "ACTIVE",
      mustChangePassword: false,
    },
  });

  const lecturer5 = await prisma.user.create({
    data: {
      employeeCode: "GV005",
      fullName: "Hoàng Văn Nam",
      email: "nam.hoang@test.com",
      phone: "0901000006",
      department: "Ngoại ngữ",
      passwordHash: defaultPasswordHash,
      role: "LECTURER",
      status: "ACTIVE",
      mustChangePassword: false,
    },
  });

  const lecturer6 = await prisma.user.create({
    data: {
      employeeCode: "GV006",
      fullName: "Đỗ Thị Mai",
      email: "mai.do@test.com",
      phone: "0901000007",
      department: "Quản trị kinh doanh",
      passwordHash: defaultPasswordHash,
      role: "LECTURER",
      status: "INACTIVE",
      mustChangePassword: false,
    },
  });

  const users = [
    admin,
    lecturer1,
    lecturer2,
    lecturer3,
    lecturer4,
    lecturer5,
    lecturer6,
  ];

  console.log(`✅ Created ${users.length} users`);

  // =========================================================
  // 4. LOCATIONS
  // =========================================================

  console.log("\n📍 Creating locations...");

  const locationA = await prisma.location.create({
    data: {
      code: "T-A",
      name: "Tòa A",
      type: "BUILDING",
      status: "ACTIVE",
      description: "Tòa giảng đường A",
    },
  });

  const locationB = await prisma.location.create({
    data: {
      code: "T-B",
      name: "Tòa B",
      type: "BUILDING",
      status: "ACTIVE",
      description: "Tòa giảng đường B",
    },
  });

  const locationC = await prisma.location.create({
    data: {
      code: "T-C",
      name: "Tòa C",
      type: "BUILDING",
      status: "ACTIVE",
      description: "Tòa phòng thực hành và phòng máy",
    },
  });

  const locationSport = await prisma.location.create({
    data: {
      code: "SPORT",
      name: "Khu thể thao",
      type: "OUTDOOR",
      status: "ACTIVE",
      description: "Khu vực sân thể thao ngoài trời",
    },
  });

  const locationOld = await prisma.location.create({
    data: {
      code: "T-D",
      name: "Tòa D",
      type: "BUILDING",
      status: "INACTIVE",
      description: "Tòa nhà đang tạm ngưng sử dụng",
    },
  });

  const locations = [
    locationA,
    locationB,
    locationC,
    locationSport,
    locationOld,
  ];

  console.log(`✅ Created ${locations.length} locations`);

  // =========================================================
  // 5. FLOORS
  // =========================================================

  console.log("\n🏢 Creating floors...");

  const floorA1 = await prisma.floor.create({
    data: {
      locationId: locationA.id,
      floorNumber: 1,
    },
  });

  const floorA2 = await prisma.floor.create({
    data: {
      locationId: locationA.id,
      floorNumber: 2,
    },
  });

  const floorA3 = await prisma.floor.create({
    data: {
      locationId: locationA.id,
      floorNumber: 3,
    },
  });

  const floorB1 = await prisma.floor.create({
    data: {
      locationId: locationB.id,
      floorNumber: 1,
    },
  });

  const floorB2 = await prisma.floor.create({
    data: {
      locationId: locationB.id,
      floorNumber: 2,
    },
  });

  const floorB3 = await prisma.floor.create({
    data: {
      locationId: locationB.id,
      floorNumber: 3,
    },
  });

  const floorC1 = await prisma.floor.create({
    data: {
      locationId: locationC.id,
      floorNumber: 1,
    },
  });

  const floorC2 = await prisma.floor.create({
    data: {
      locationId: locationC.id,
      floorNumber: 2,
    },
  });

  const floorC3 = await prisma.floor.create({
    data: {
      locationId: locationC.id,
      floorNumber: 3,
    },
  });

  const floorD1 = await prisma.floor.create({
    data: {
      locationId: locationOld.id,
      floorNumber: 1,
    },
  });

  const floorD2 = await prisma.floor.create({
    data: {
      locationId: locationOld.id,
      floorNumber: 2,
    },
  });

  const floors = [
    floorA1,
    floorA2,
    floorA3,
    floorB1,
    floorB2,
    floorB3,
    floorC1,
    floorC2,
    floorC3,
    floorD1,
    floorD2,
  ];

  console.log(`✅ Created ${floors.length} floors`);

  // =========================================================
  // 6. EQUIPMENTS
  // =========================================================

  console.log("\n🖥️ Creating equipments...");

  const equipmentData = [
    {
      name: "Bàn",
      description: "Bàn học sinh viên",
    },
    {
      name: "Ghế",
      description: "Ghế sinh viên",
    },
    {
      name: "Điều hòa",
      description: "Hệ thống điều hòa",
    },
    {
      name: "Máy chiếu",
      description: "Máy chiếu phục vụ giảng dạy",
    },
    {
      name: "Máy tính",
      description: "Máy tính để bàn",
    },
    {
      name: "Loa",
      description: "Hệ thống loa",
    },
    {
      name: "Micro",
      description: "Micro không dây",
    },
    {
      name: "Bảng",
      description: "Bảng trắng",
    },
    {
      name: "Camera",
      description: "Camera phục vụ giám sát",
    },
    {
      name: "WiFi",
      description: "Thiết bị phát WiFi",
    },
  ];

  const equipments = [];

  for (const item of equipmentData) {
    const equipment = await prisma.equipment.create({
      data: item,
    });

    equipments.push(equipment);
  }

  console.log(`✅ Created ${equipments.length} equipments`);

  const equipmentMap = Object.fromEntries(
    equipments.map((equipment) => [equipment.name, equipment]),
  );

  // =========================================================
  // 7. FACILITIES
  // =========================================================

  console.log("\n🏫 Creating facilities...");

  const facilityData = [
    {
      locationId: locationA.id,
      floorId: floorA1.id,
      code: "A101",
      name: "Phòng học A101",
      type: "CLASSROOM",
      capacity: 60,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng học lý thuyết tầng 1",
    },
    {
      locationId: locationA.id,
      floorId: floorA1.id,
      code: "A102",
      name: "Phòng học A102",
      type: "CLASSROOM",
      capacity: 50,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng học lý thuyết",
    },
    {
      locationId: locationA.id,
      floorId: floorA1.id,
      code: "A103",
      name: "Phòng học A103",
      type: "CLASSROOM",
      capacity: 40,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Phòng học cần Admin phê duyệt",
    },
    {
      locationId: locationA.id,
      floorId: floorA2.id,
      code: "A201",
      name: "Phòng học A201",
      type: "CLASSROOM",
      capacity: 80,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng học lớn",
    },
    {
      locationId: locationA.id,
      floorId: floorA2.id,
      code: "A202",
      name: "Phòng học A202",
      type: "CLASSROOM",
      capacity: 70,
      bookingType: "APPROVAL",
      status: "MAINTENANCE",
      description: "Đang bảo trì máy chiếu",
    },
    {
      locationId: locationA.id,
      floorId: floorA3.id,
      code: "A301",
      name: "Hội trường A301",
      type: "HALL",
      capacity: 300,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Hội trường lớn",
    },
    {
      locationId: locationA.id,
      floorId: floorA3.id,
      code: "A302",
      name: "Hội trường A302",
      type: "HALL",
      capacity: 200,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Hội trường vừa",
    },
    {
      locationId: locationB.id,
      floorId: floorB1.id,
      code: "B101",
      name: "Phòng học B101",
      type: "CLASSROOM",
      capacity: 45,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng học tiêu chuẩn",
    },
    {
      locationId: locationB.id,
      floorId: floorB1.id,
      code: "B102",
      name: "Phòng học B102",
      type: "CLASSROOM",
      capacity: 45,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng học tiêu chuẩn",
    },
    {
      locationId: locationB.id,
      floorId: floorB2.id,
      code: "B201",
      name: "Phòng máy B201",
      type: "LAB",
      capacity: 40,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Phòng thực hành máy tính",
    },
    {
      locationId: locationB.id,
      floorId: floorB2.id,
      code: "B202",
      name: "Phòng máy B202",
      type: "LAB",
      capacity: 40,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Phòng thực hành lập trình",
    },
    {
      locationId: locationB.id,
      floorId: floorB3.id,
      code: "B301",
      name: "Phòng học B301",
      type: "CLASSROOM",
      capacity: 55,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng học tầng 3",
    },
    {
      locationId: locationC.id,
      floorId: floorC1.id,
      code: "C101",
      name: "Phòng máy C101",
      type: "LAB",
      capacity: 35,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Phòng thực hành CNTT",
    },
    {
      locationId: locationC.id,
      floorId: floorC1.id,
      code: "C102",
      name: "Phòng máy C102",
      type: "LAB",
      capacity: 35,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng thực hành",
    },
    {
      locationId: locationC.id,
      floorId: floorC2.id,
      code: "C201",
      name: "Phòng học C201",
      type: "CLASSROOM",
      capacity: 60,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Phòng học lý thuyết",
    },
    {
      locationId: locationC.id,
      floorId: floorC3.id,
      code: "C301",
      name: "Phòng học C301",
      type: "CLASSROOM",
      capacity: 50,
      bookingType: "AUTO",
      status: "INACTIVE",
      description: "Phòng tạm ngưng sử dụng",
    },
    {
      locationId: locationSport.id,
      floorId: null,
      code: "SPORT-F01",
      name: "Sân bóng đá",
      type: "FOOTBALL_FIELD",
      capacity: 22,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Sân bóng đá ngoài trời",
    },
    {
      locationId: locationSport.id,
      floorId: null,
      code: "SPORT-B01",
      name: "Sân cầu lông 01",
      type: "BADMINTON_COURT",
      capacity: 8,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Sân cầu lông",
    },
    {
      locationId: locationSport.id,
      floorId: null,
      code: "SPORT-B02",
      name: "Sân cầu lông 02",
      type: "BADMINTON_COURT",
      capacity: 8,
      bookingType: "AUTO",
      status: "ACTIVE",
      description: "Sân cầu lông",
    },
    {
      locationId: locationSport.id,
      floorId: null,
      code: "SPORT-BK01",
      name: "Sân bóng rổ",
      type: "BASKETBALL_COURT",
      capacity: 20,
      bookingType: "APPROVAL",
      status: "ACTIVE",
      description: "Sân bóng rổ ngoài trời",
    },
    {
      locationId: locationOld.id,
      floorId: floorD1.id,
      code: "D101",
      name: "Phòng học D101",
      type: "CLASSROOM",
      capacity: 50,
      bookingType: "AUTO",
      status: "INACTIVE",
      description: "Facility thuộc tòa nhà đang ngưng hoạt động",
    },
  ];

  const facilities = [];

  for (const item of facilityData) {
    const facility = await prisma.facility.create({
      data: item,
    });

    facilities.push(facility);
  }

  console.log(`✅ Created ${facilities.length} facilities`);

  const facilityMap = Object.fromEntries(
    facilities.map((facility) => [facility.code, facility]),
  );

  // =========================================================
  // 8. FACILITY EQUIPMENTS
  // =========================================================

  console.log("\n🔧 Creating facility equipments...");

  const facilityEquipmentData = [
    ["A101", "Bàn", 30],
    ["A101", "Ghế", 60],
    ["A101", "Điều hòa", 2],
    ["A101", "Máy chiếu", 1],
    ["A101", "Bảng", 1],
    ["A101", "WiFi", 1],

    ["A102", "Bàn", 25],
    ["A102", "Ghế", 50],
    ["A102", "Điều hòa", 2],
    ["A102", "Máy chiếu", 1],
    ["A102", "Bảng", 1],

    ["A103", "Bàn", 20],
    ["A103", "Ghế", 40],
    ["A103", "Điều hòa", 2],
    ["A103", "Máy chiếu", 1],
    ["A103", "Micro", 2],

    ["A201", "Bàn", 40],
    ["A201", "Ghế", 80],
    ["A201", "Điều hòa", 3],
    ["A201", "Máy chiếu", 1],
    ["A201", "Loa", 2],
    ["A201", "Bảng", 1],

    ["A301", "Ghế", 300],
    ["A301", "Điều hòa", 6],
    ["A301", "Máy chiếu", 2],
    ["A301", "Loa", 6],
    ["A301", "Micro", 6],
    ["A301", "Camera", 4],
    ["A301", "WiFi", 2],

    ["A302", "Ghế", 200],
    ["A302", "Điều hòa", 4],
    ["A302", "Máy chiếu", 2],
    ["A302", "Loa", 4],
    ["A302", "Micro", 4],

    ["B101", "Bàn", 23],
    ["B101", "Ghế", 45],
    ["B101", "Điều hòa", 2],
    ["B101", "Máy chiếu", 1],
    ["B101", "Bảng", 1],

    ["B102", "Bàn", 23],
    ["B102", "Ghế", 45],
    ["B102", "Điều hòa", 2],
    ["B102", "Máy chiếu", 1],

    ["B201", "Bàn", 40],
    ["B201", "Ghế", 40],
    ["B201", "Máy tính", 40],
    ["B201", "Điều hòa", 3],
    ["B201", "Máy chiếu", 1],
    ["B201", "WiFi", 2],

    ["B202", "Bàn", 40],
    ["B202", "Ghế", 40],
    ["B202", "Máy tính", 40],
    ["B202", "Điều hòa", 3],
    ["B202", "Máy chiếu", 1],

    ["B301", "Bàn", 28],
    ["B301", "Ghế", 55],
    ["B301", "Điều hòa", 2],
    ["B301", "Máy chiếu", 1],

    ["C101", "Bàn", 35],
    ["C101", "Ghế", 35],
    ["C101", "Máy tính", 35],
    ["C101", "Điều hòa", 3],
    ["C101", "Máy chiếu", 1],

    ["C102", "Bàn", 35],
    ["C102", "Ghế", 35],
    ["C102", "Máy tính", 35],
    ["C102", "Điều hòa", 3],

    ["C201", "Bàn", 30],
    ["C201", "Ghế", 60],
    ["C201", "Điều hòa", 2],
    ["C201", "Máy chiếu", 1],

    ["SPORT-F01", "Loa", 4],
    ["SPORT-F01", "Micro", 2],
    ["SPORT-F01", "Camera", 4],

    ["SPORT-B01", "Loa", 1],
    ["SPORT-B01", "Camera", 1],

    ["SPORT-B02", "Loa", 1],
    ["SPORT-BK01", "Loa", 2],
    ["SPORT-BK01", "Camera", 2],

    ["D101", "Bàn", 25],
    ["D101", "Ghế", 50],
  ];

  for (const [facilityCode, equipmentName, quantity] of facilityEquipmentData) {
    await prisma.facilityEquipment.create({
      data: {
        facilityId: facilityMap[facilityCode].id,
        equipmentId: equipmentMap[equipmentName].id,
        quantity,
      },
    });
  }

  console.log(
    `✅ Created ${facilityEquipmentData.length} facility-equipment relations`,
  );

  // =========================================================
  // 9. ACCOUNT REQUESTS
  // =========================================================

  console.log("\n📝 Creating account requests...");

  const accountRequestData = [
    {
      employeeCode: "GV007",
      fullName: "Nguyễn Thị Lan",
      email: "lan.nguyen@test.com",
      phone: "0902000001",
      department: "Công nghệ thông tin",
      status: "PENDING",
    },
    {
      employeeCode: "GV008",
      fullName: "Phạm Văn Hùng",
      email: "hung.pham@test.com",
      phone: "0902000002",
      department: "Kỹ thuật",
      status: "PENDING",
    },
    {
      employeeCode: "GV009",
      fullName: "Vũ Thị Hoa",
      email: "hoa.vu@test.com",
      phone: "0902000003",
      department: "Kinh tế",
      status: "PENDING",
    },
    {
      employeeCode: "GV010",
      fullName: "Đặng Văn Long",
      email: "long.dang@test.com",
      phone: "0902000004",
      department: "Ngoại ngữ",
      status: "PENDING",
    },
    {
      employeeCode: "GV011",
      fullName: "Bùi Thị Ngọc",
      email: "ngoc.bui@test.com",
      phone: "0902000005",
      department: "Quản trị kinh doanh",
      status: "APPROVED",
      reviewedBy: admin.id,
      reviewedAt: new Date("2026-09-05T09:00:00"),
    },
    {
      employeeCode: "GV012",
      fullName: "Trần Minh Đức",
      email: "duc.tran@test.com",
      phone: "0902000006",
      department: "Công nghệ thông tin",
      status: "APPROVED",
      reviewedBy: admin.id,
      reviewedAt: new Date("2026-09-04T10:00:00"),
    },
    {
      employeeCode: "GV013",
      fullName: "Lý Văn Sơn",
      email: "son.ly@test.com",
      phone: "0902000007",
      department: "Kỹ thuật",
      status: "REJECTED",
      reviewedBy: admin.id,
      reviewedAt: new Date("2026-09-03T14:00:00"),
      rejectionReason: "Thông tin đăng ký không hợp lệ",
    },
    {
      employeeCode: "GV014",
      fullName: "Nguyễn Văn Phúc",
      email: "phuc.nguyen@test.com",
      phone: "0902000008",
      department: "Kinh tế",
      status: "REJECTED",
      reviewedBy: admin.id,
      reviewedAt: new Date("2026-09-02T15:30:00"),
      rejectionReason: "Email không thuộc hệ thống trường",
    },
    {
      employeeCode: "GV015",
      fullName: "Đỗ Văn Thành",
      email: "thanh.do@test.com",
      phone: "0902000009",
      department: "Công nghệ thông tin",
      status: "REJECTED",
      reviewedBy: admin.id,
      reviewedAt: new Date("2026-09-01T08:30:00"),
      rejectionReason: "Đã tồn tại tài khoản",
    },
  ];

  const accountRequests = [];

  for (const item of accountRequestData) {
    const request = await prisma.accountRequest.create({
      data: item,
    });

    accountRequests.push(request);
  }

  console.log(`✅ Created ${accountRequests.length} account requests`);

  // =========================================================
  // 10. BOOKINGS
  // =========================================================

  console.log("\n📅 Creating bookings...");

  const bookingData = [
    {
      facilityId: facilityMap["A101"].id,
      userId: lecturer1.id,
      startAt: new Date("2026-09-14T07:30:00"),
      endAt: new Date("2026-09-14T09:30:00"),
      purpose: "Giảng dạy môn Lập trình Web",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-10T08:00:00"),
    },
    {
      facilityId: facilityMap["A101"].id,
      userId: lecturer3.id,
      startAt: new Date("2026-09-14T09:45:00"),
      endAt: new Date("2026-09-14T11:45:00"),
      purpose: "Giảng dạy môn Cơ sở dữ liệu",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["A102"].id,
      userId: lecturer4.id,
      startAt: new Date("2026-09-14T13:30:00"),
      endAt: new Date("2026-09-14T15:30:00"),
      purpose: "Giảng dạy môn Marketing",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-10T09:00:00"),
    },
    {
      facilityId: facilityMap["A103"].id,
      userId: lecturer1.id,
      startAt: new Date("2026-09-15T07:30:00"),
      endAt: new Date("2026-09-15T09:30:00"),
      purpose: "Họp nhóm nghiên cứu",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["A201"].id,
      userId: lecturer5.id,
      startAt: new Date("2026-09-15T09:45:00"),
      endAt: new Date("2026-09-15T11:45:00"),
      purpose: "Giảng dạy tiếng Anh chuyên ngành",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-10T10:00:00"),
    },
    {
      facilityId: facilityMap["A301"].id,
      userId: lecturer1.id,
      startAt: new Date("2026-09-16T08:00:00"),
      endAt: new Date("2026-09-16T11:00:00"),
      purpose: "Hội thảo công nghệ thông tin",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["A302"].id,
      userId: lecturer4.id,
      startAt: new Date("2026-09-16T13:00:00"),
      endAt: new Date("2026-09-16T16:00:00"),
      purpose: "Seminar chuyên ngành",
      status: "REJECTED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-10T11:00:00"),
      rejectionReason: "Thời gian sử dụng không phù hợp",
    },
    {
      facilityId: facilityMap["B101"].id,
      userId: lecturer3.id,
      startAt: new Date("2026-09-17T07:30:00"),
      endAt: new Date("2026-09-17T09:30:00"),
      purpose: "Giảng dạy môn Kiến trúc máy tính",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-10T13:00:00"),
    },
    {
      facilityId: facilityMap["B102"].id,
      userId: lecturer5.id,
      startAt: new Date("2026-09-17T09:45:00"),
      endAt: new Date("2026-09-17T11:45:00"),
      purpose: "Giảng dạy ngoại ngữ",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["B201"].id,
      userId: lecturer1.id,
      startAt: new Date("2026-09-18T07:30:00"),
      endAt: new Date("2026-09-18T10:30:00"),
      purpose: "Thực hành lập trình Java",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-10T14:00:00"),
    },
    {
      facilityId: facilityMap["B202"].id,
      userId: lecturer3.id,
      startAt: new Date("2026-09-18T13:30:00"),
      endAt: new Date("2026-09-18T16:30:00"),
      purpose: "Thực hành Node.js",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["B301"].id,
      userId: lecturer4.id,
      startAt: new Date("2026-09-19T07:30:00"),
      endAt: new Date("2026-09-19T09:30:00"),
      purpose: "Giảng dạy quản trị kinh doanh",
      status: "CANCELLED",
      cancelledAt: new Date("2026-09-11T08:00:00"),
    },
    {
      facilityId: facilityMap["C101"].id,
      userId: lecturer1.id,
      startAt: new Date("2026-09-20T07:30:00"),
      endAt: new Date("2026-09-20T10:30:00"),
      purpose: "Thực hành Python",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-11T09:00:00"),
    },
    {
      facilityId: facilityMap["C102"].id,
      userId: lecturer5.id,
      startAt: new Date("2026-09-20T13:30:00"),
      endAt: new Date("2026-09-20T16:30:00"),
      purpose: "Thực hành cơ sở dữ liệu",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["C201"].id,
      userId: lecturer3.id,
      startAt: new Date("2026-09-21T07:30:00"),
      endAt: new Date("2026-09-21T09:30:00"),
      purpose: "Giảng dạy môn Phân tích thiết kế hệ thống",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-11T10:00:00"),
    },
    {
      facilityId: facilityMap["SPORT-F01"].id,
      userId: lecturer4.id,
      startAt: new Date("2026-09-21T16:00:00"),
      endAt: new Date("2026-09-21T18:00:00"),
      purpose: "Hoạt động thể thao giảng viên",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["SPORT-B01"].id,
      userId: lecturer1.id,
      startAt: new Date("2026-09-22T17:00:00"),
      endAt: new Date("2026-09-22T19:00:00"),
      purpose: "Giao lưu cầu lông",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-11T11:00:00"),
    },
    {
      facilityId: facilityMap["SPORT-B02"].id,
      userId: lecturer5.id,
      startAt: new Date("2026-09-22T17:00:00"),
      endAt: new Date("2026-09-22T19:00:00"),
      purpose: "Giao lưu cầu lông",
      status: "CANCELLED",
      cancelledAt: new Date("2026-09-11T12:00:00"),
    },
    {
      facilityId: facilityMap["SPORT-BK01"].id,
      userId: lecturer3.id,
      startAt: new Date("2026-09-23T17:00:00"),
      endAt: new Date("2026-09-23T19:00:00"),
      purpose: "Hoạt động bóng rổ",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["A101"].id,
      userId: lecturer4.id,
      startAt: new Date("2026-09-24T07:30:00"),
      endAt: new Date("2026-09-24T09:30:00"),
      purpose: "Giảng dạy môn Kinh tế học",
      status: "REJECTED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-11T13:00:00"),
      rejectionReason: "Facility đã được ưu tiên cho lớp học chính khóa",
    },
    {
      facilityId: facilityMap["A102"].id,
      userId: lecturer1.id,
      startAt: new Date("2026-09-24T09:45:00"),
      endAt: new Date("2026-09-24T11:45:00"),
      purpose: "Giảng dạy lập trình",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-11T14:00:00"),
    },
    {
      facilityId: facilityMap["B201"].id,
      userId: lecturer3.id,
      startAt: new Date("2026-09-25T07:30:00"),
      endAt: new Date("2026-09-25T10:30:00"),
      purpose: "Thực hành cấu trúc dữ liệu",
      status: "PENDING",
    },
    {
      facilityId: facilityMap["C101"].id,
      userId: lecturer5.id,
      startAt: new Date("2026-09-25T13:30:00"),
      endAt: new Date("2026-09-25T16:30:00"),
      purpose: "Thực hành trí tuệ nhân tạo",
      status: "CONFIRMED",
      approvedBy: admin.id,
      approvedAt: new Date("2026-09-11T15:00:00"),
    },
    {
      facilityId: facilityMap["C102"].id,
      userId: lecturer4.id,
      startAt: new Date("2026-09-26T07:30:00"),
      endAt: new Date("2026-09-26T09:30:00"),
      purpose: "Thực hành SQL",
      status: "CANCELLED",
      cancelledAt: new Date("2026-09-11T16:00:00"),
    },
  ];

  const bookings = [];

  for (const item of bookingData) {
    const booking = await prisma.booking.create({
      data: item,
    });

    bookings.push(booking);
  }

  console.log(`✅ Created ${bookings.length} bookings`);

  // =========================================================
  // 11. NOTIFICATIONS
  // =========================================================

  console.log("\n🔔 Creating notifications...");

  const notifications = [];

  const notificationData = [
    {
      userId: admin.id,
      type: "ACCOUNT_REQUESTED",
      title: "Có yêu cầu cấp tài khoản mới",
      message: "Nguyễn Thị Lan vừa gửi yêu cầu cấp tài khoản.",
      referenceId: accountRequests[0].id,
      isRead: false,
    },
    {
      userId: admin.id,
      type: "ACCOUNT_REQUESTED",
      title: "Có yêu cầu cấp tài khoản mới",
      message: "Phạm Văn Hùng vừa gửi yêu cầu cấp tài khoản.",
      referenceId: accountRequests[1].id,
      isRead: false,
    },
    {
      userId: admin.id,
      type: "ACCOUNT_REQUESTED",
      title: "Có yêu cầu cấp tài khoản mới",
      message: "Vũ Thị Hoa vừa gửi yêu cầu cấp tài khoản.",
      referenceId: accountRequests[2].id,
      isRead: true,
    },
    {
      userId: admin.id,
      type: "ACCOUNT_REQUESTED",
      title: "Có yêu cầu cấp tài khoản mới",
      message: "Đặng Văn Long vừa gửi yêu cầu cấp tài khoản.",
      referenceId: accountRequests[3].id,
      isRead: false,
    },

    {
      userId: lecturer1.id,
      type: "BOOKING_APPROVED",
      title: "Booking đã được duyệt",
      message: "Booking phòng A101 ngày 14/09 đã được Admin duyệt.",
      referenceId: bookings[0].id,
      isRead: false,
    },
    {
      userId: lecturer3.id,
      type: "BOOKING_APPROVED",
      title: "Booking đã được duyệt",
      message: "Booking phòng B101 ngày 17/09 đã được Admin duyệt.",
      referenceId: bookings[7].id,
      isRead: true,
    },
    {
      userId: lecturer4.id,
      type: "BOOKING_APPROVED",
      title: "Booking đã được duyệt",
      message: "Booking phòng A102 ngày 14/09 đã được Admin duyệt.",
      referenceId: bookings[2].id,
      isRead: false,
    },
    {
      userId: lecturer5.id,
      type: "BOOKING_APPROVED",
      title: "Booking đã được duyệt",
      message: "Booking phòng A201 ngày 15/09 đã được Admin duyệt.",
      referenceId: bookings[4].id,
      isRead: true,
    },

    {
      userId: lecturer4.id,
      type: "BOOKING_REJECTED",
      title: "Booking bị từ chối",
      message: "Booking hội trường A302 đã bị từ chối.",
      referenceId: bookings[6].id,
      isRead: false,
    },
    {
      userId: lecturer4.id,
      type: "BOOKING_REJECTED",
      title: "Booking bị từ chối",
      message: "Booking phòng A101 đã bị từ chối.",
      referenceId: bookings[19].id,
      isRead: true,
    },

    {
      userId: lecturer4.id,
      type: "BOOKING_CANCELLED",
      title: "Booking đã bị hủy",
      message: "Booking phòng B301 ngày 19/09 đã được hủy.",
      referenceId: bookings[11].id,
      isRead: false,
    },
    {
      userId: lecturer5.id,
      type: "BOOKING_CANCELLED",
      title: "Booking đã bị hủy",
      message: "Booking sân cầu lông B02 ngày 22/09 đã được hủy.",
      referenceId: bookings[17].id,
      isRead: true,
    },

    {
      userId: lecturer3.id,
      type: "ACCOUNT_APPROVED",
      title: "Tài khoản đã được duyệt",
      message: "Yêu cầu cấp tài khoản của bạn đã được duyệt.",
      referenceId: accountRequests[5].id,
      isRead: true,
    },
    {
      userId: lecturer1.id,
      type: "ACCOUNT_APPROVED",
      title: "Tài khoản đã được duyệt",
      message: "Tài khoản giảng viên của bạn đã được kích hoạt.",
      referenceId: accountRequests[4].id,
      isRead: false,
    },
    {
      userId: lecturer2.id,
      type: "ACCOUNT_REJECTED",
      title: "Yêu cầu tài khoản bị từ chối",
      message: "Yêu cầu cấp tài khoản không được chấp thuận.",
      referenceId: accountRequests[6].id,
      isRead: false,
    },
    {
      userId: lecturer6.id,
      type: "ACCOUNT_REJECTED",
      title: "Yêu cầu tài khoản bị từ chối",
      message: "Yêu cầu cấp tài khoản của bạn đã bị từ chối.",
      referenceId: accountRequests[7].id,
      isRead: true,
    },
  ];

  for (const item of notificationData) {
    const notification = await prisma.notification.create({
      data: item,
    });

    notifications.push(notification);
  }

  console.log(`✅ Created ${notifications.length} notifications`);

  // =========================================================
  // 12. SESSIONS
  // =========================================================

  console.log("\n🔑 Creating sessions...");

  const createRefreshHash = (value) =>
    crypto.createHash("sha256").update(value).digest("hex");

  const now = new Date();

  const sessionData = [
    {
      userId: admin.id,
      refreshTokenHash: createRefreshHash("admin-refresh-token-001"),
      expiresAt: new Date("2026-10-11T22:00:00"),
      createdAt: new Date("2026-09-10T08:00:00"),
      revokedAt: null,
    },
    {
      userId: admin.id,
      refreshTokenHash: createRefreshHash("admin-refresh-token-002"),
      expiresAt: new Date("2026-10-01T22:00:00"),
      createdAt: new Date("2026-09-01T08:00:00"),
      revokedAt: new Date("2026-09-05T10:00:00"),
    },
    {
      userId: lecturer1.id,
      refreshTokenHash: createRefreshHash("lecturer1-refresh-token-001"),
      expiresAt: new Date("2026-10-10T22:00:00"),
      createdAt: new Date("2026-09-10T09:00:00"),
      revokedAt: null,
    },
    {
      userId: lecturer1.id,
      refreshTokenHash: createRefreshHash("lecturer1-refresh-token-002"),
      expiresAt: new Date("2026-09-20T22:00:00"),
      createdAt: new Date("2026-08-20T09:00:00"),
      revokedAt: new Date("2026-09-01T09:00:00"),
    },
    {
      userId: lecturer3.id,
      refreshTokenHash: createRefreshHash("lecturer3-refresh-token-001"),
      expiresAt: new Date("2026-10-10T22:00:00"),
      createdAt: new Date("2026-09-10T10:00:00"),
      revokedAt: null,
    },
    {
      userId: lecturer4.id,
      refreshTokenHash: createRefreshHash("lecturer4-refresh-token-001"),
      expiresAt: new Date("2026-10-05T22:00:00"),
      createdAt: new Date("2026-09-05T11:00:00"),
      revokedAt: null,
    },
    {
      userId: lecturer5.id,
      refreshTokenHash: createRefreshHash("lecturer5-refresh-token-001"),
      expiresAt: new Date("2026-09-25T22:00:00"),
      createdAt: new Date("2026-08-25T11:00:00"),
      revokedAt: new Date("2026-09-08T11:00:00"),
    },
    {
      userId: lecturer2.id,
      refreshTokenHash: createRefreshHash("lecturer2-refresh-token-001"),
      expiresAt: new Date("2026-09-30T22:00:00"),
      createdAt: new Date("2026-08-30T11:00:00"),
      revokedAt: null,
    },
  ];

  for (const item of sessionData) {
    await prisma.session.create({
      data: item,
    });
  }

  console.log(`✅ Created ${sessionData.length} sessions`);

  // =========================================================
  // 13. SUMMARY
  // =========================================================

  console.log("\n==============================================");
  console.log("📊 SEED SUMMARY");
  console.log("==============================================");

  const [
    userCount,
    locationCount,
    floorCount,
    facilityCount,
    equipmentCount,
    facilityEquipmentCount,
    bookingCount,
    notificationCount,
    sessionCount,
    accountRequestCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.location.count(),
    prisma.floor.count(),
    prisma.facility.count(),
    prisma.equipment.count(),
    prisma.facilityEquipment.count(),
    prisma.booking.count(),
    prisma.notification.count(),
    prisma.session.count(),
    prisma.accountRequest.count(),
  ]);

  console.table({
    users: userCount,
    locations: locationCount,
    floors: floorCount,
    facilities: facilityCount,
    equipments: equipmentCount,
    facilityEquipments: facilityEquipmentCount,
    bookings: bookingCount,
    notifications: notificationCount,
    sessions: sessionCount,
    accountRequests: accountRequestCount,
  });

  // =========================================================
  // 14. LOGIN ACCOUNTS
  // =========================================================

  console.log("\n==============================================");
  console.log("🔐 TEST LOGIN ACCOUNTS");
  console.log("==============================================");

  console.table([
    {
      role: "ADMIN",
      employeeCode: "AD001",
      email: "admin@test.com",
      password: "Admin_123",
      status: "ACTIVE",
      mustChangePassword: false,
    },
    {
      role: "LECTURER",
      employeeCode: "GV001",
      email: "an.nguyen@test.com",
      password: "Password123",
      status: "ACTIVE",
      mustChangePassword: false,
    },
    {
      role: "LECTURER",
      employeeCode: "GV002",
      email: "binh.tran@test.com",
      password: "Password123",
      status: "INACTIVE",
      mustChangePassword: false,
    },
    {
      role: "LECTURER",
      employeeCode: "GV003",
      email: "cuong.le@test.com",
      password: "Password123",
      status: "ACTIVE",
      mustChangePassword: true,
    },
    {
      role: "LECTURER",
      employeeCode: "GV004",
      email: "dung.pham@test.com",
      password: "Password123",
      status: "ACTIVE",
      mustChangePassword: false,
    },
    {
      role: "LECTURER",
      employeeCode: "GV005",
      email: "nam.hoang@test.com",
      password: "Password123",
      status: "ACTIVE",
      mustChangePassword: false,
    },
    {
      role: "LECTURER",
      employeeCode: "GV006",
      email: "mai.do@test.com",
      password: "Password123",
      status: "INACTIVE",
      mustChangePassword: false,
    },
  ]);

  console.log("\n==============================================");
  console.log("✅ SEED COMPLETED SUCCESSFULLY");
  console.log("==============================================");
}

main()
  .catch((error) => {
    console.error("\n❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
