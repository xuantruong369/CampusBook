import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";
import { authorize } from "../src/middleware/role.middleware.js";

const adminUser = {
  employeeCode: "ARTEST001",
  fullName: "Account Request Admin",
  email: "account.request.admin@test.com",
  password: "Password123",
  role: "ADMIN",
  status: "ACTIVE",
};

const inactiveAdminUser = {
  employeeCode: "ARTEST002",
  fullName: "Inactive Account Request Admin",
  email: "account.request.inactive.admin@test.com",
  password: "Password123",
  role: "ADMIN",
  status: "INACTIVE",
};

const lecturerUser = {
  employeeCode: "ARTEST003",
  fullName: "Account Request Lecturer",
  email: "account.request.lecturer@test.com",
  password: "Password123",
  role: "LECTURER",
  status: "ACTIVE",
};

const createUser = async ({ password, ...user }) => {
  const passwordHash = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      ...user,
      passwordHash,
      mustChangePassword: false,
    },
  });
};

const createAccountRequest = async ({
  employeeCode,
  fullName,
  email,
  phone = null,
  department = null,
  status = "PENDING",
  reviewedBy = null,
  reviewedAt = null,
  rejectionReason = null,
}) => {
  return prisma.accountRequest.create({
    data: {
      employeeCode,
      fullName,
      email,
      phone,
      department,
      status,
      reviewedBy,
      reviewedAt,
      rejectionReason,
    },
  });
};

const getAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: env.ACCESS_TOKEN_TTL,
    },
  );
};

const getAccountRequest = (id, accessToken) => {
  return request(app)
    .get(`/api/v1/account-requests/${id}`)
    .set("Authorization", `Bearer ${accessToken}`);
};

describe("GET /api/v1/account-requests/:id", () => {
  let createdAdminUser;
  let createdInactiveAdminUser;
  let createdLecturerUser;

  let pendingRequest;
  let approvedRequest;
  let rejectedRequest;
  let nullableRequest;

  let adminAccessToken;
  let inactiveAdminAccessToken;
  let lecturerAccessToken;

  beforeAll(async () => {
    await prisma.accountRequest.deleteMany({
      where: {
        email: {
          in: [
            "account.request.pending@test.com",
            "account.request.approved@test.com",
            "account.request.rejected@test.com",
            "account.request.nullable@test.com",
          ],
        },
      },
    });

    await prisma.session.deleteMany({
      where: {
        user: {
          email: {
            in: [adminUser.email, inactiveAdminUser.email, lecturerUser.email],
          },
        },
      },
    });

    await prisma.user.deleteMany({
      where: {
        email: {
          in: [adminUser.email, inactiveAdminUser.email, lecturerUser.email],
        },
      },
    });

    createdAdminUser = await createUser(adminUser);

    createdInactiveAdminUser = await createUser(inactiveAdminUser);

    createdLecturerUser = await createUser(lecturerUser);

    pendingRequest = await createAccountRequest({
      employeeCode: "REQ001",
      fullName: "Pending Account Request",
      email: "account.request.pending@test.com",
      phone: "0900000001",
      department: "Computer Science",
      status: "PENDING",
    });

    approvedRequest = await createAccountRequest({
      employeeCode: "REQ002",
      fullName: "Approved Account Request",
      email: "account.request.approved@test.com",
      phone: "0900000002",
      department: "Information Technology",
      status: "APPROVED",
      reviewedBy: createdAdminUser.id,
      reviewedAt: new Date(),
      rejectionReason: null,
    });

    rejectedRequest = await createAccountRequest({
      employeeCode: "REQ003",
      fullName: "Rejected Account Request",
      email: "account.request.rejected@test.com",
      phone: "0900000003",
      department: "Software Engineering",
      status: "REJECTED",
      reviewedBy: createdAdminUser.id,
      reviewedAt: new Date(),
      rejectionReason: "Thông tin đăng ký không hợp lệ",
    });

    nullableRequest = await createAccountRequest({
      employeeCode: "REQ004",
      fullName: "Nullable Account Request",
      email: "account.request.nullable@test.com",
      phone: null,
      department: null,
      status: "PENDING",
    });

    adminAccessToken = getAccessToken(createdAdminUser);
    inactiveAdminAccessToken = getAccessToken(createdInactiveAdminUser);
    lecturerAccessToken = getAccessToken(createdLecturerUser);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.accountRequest.deleteMany({
      where: {
        id: {
          in: [
            pendingRequest?.id,
            approvedRequest?.id,
            rejectedRequest?.id,
            nullableRequest?.id,
          ].filter(Boolean),
        },
      },
    });

    if (createdAdminUser?.id) {
      await prisma.session.deleteMany({
        where: {
          userId: createdAdminUser.id,
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: createdAdminUser.id,
        },
      });
    }

    if (createdInactiveAdminUser?.id) {
      await prisma.session.deleteMany({
        where: {
          userId: createdInactiveAdminUser.id,
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: createdInactiveAdminUser.id,
        },
      });
    }

    if (createdLecturerUser?.id) {
      await prisma.session.deleteMany({
        where: {
          userId: createdLecturerUser.id,
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: createdLecturerUser.id,
        },
      });
    }

    await prisma.$disconnect();
    await pool.end();
  });

  // ============================================================
  // SUCCESS RESPONSE
  // ============================================================

  it("TC_001 - Lấy chi tiết account request PENDING thành công", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      success: true,
      message: "Account request retrieved successfully",
      data: {
        id: pendingRequest.id,
        employeeCode: pendingRequest.employeeCode,
        fullName: pendingRequest.fullName,
        email: pendingRequest.email,
        phone: pendingRequest.phone,
        department: pendingRequest.department,
        status: "PENDING",
        reviewedBy: null,
        reviewedAt: null,
        rejectionReason: null,
        createdAt: expect.any(String),
      },
    });
  });

  it("TC_002 - Lấy chi tiết account request APPROVED thành công", async () => {
    const response = await getAccountRequest(
      approvedRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      success: true,
      message: "Account request retrieved successfully",
      data: {
        id: approvedRequest.id,
        employeeCode: approvedRequest.employeeCode,
        fullName: approvedRequest.fullName,
        email: approvedRequest.email,
        phone: approvedRequest.phone,
        department: approvedRequest.department,
        status: "APPROVED",
        reviewedBy: createdAdminUser.id,
        reviewedAt: expect.any(String),
        rejectionReason: null,
      },
    });

    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("APPROVED");
    expect(response.body.data.reviewedBy).toBe(createdAdminUser.id);
    expect(response.body.data.reviewedAt).toEqual(expect.any(String));
    expect(response.body.data.rejectionReason).toBeNull();
  });

  it("TC_003 - Lấy chi tiết account request REJECTED thành công", async () => {
    const response = await getAccountRequest(
      rejectedRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      success: true,
      message: "Account request retrieved successfully",
      data: {
        id: rejectedRequest.id,
        status: "REJECTED",
        reviewedBy: createdAdminUser.id,
        reviewedAt: expect.any(String),
        rejectionReason: "Thông tin đăng ký không hợp lệ",
      },
    });
  });

  it("TC_004 - Response chứa đầy đủ thông tin account request", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body).toHaveProperty("success");
    expect(response.body).toHaveProperty("message");
    expect(response.body).toHaveProperty("data");

    expect(response.body.data).toHaveProperty("id");
    expect(response.body.data).toHaveProperty("employeeCode");
    expect(response.body.data).toHaveProperty("fullName");
    expect(response.body.data).toHaveProperty("email");
    expect(response.body.data).toHaveProperty("phone");
    expect(response.body.data).toHaveProperty("department");
    expect(response.body.data).toHaveProperty("status");
    expect(response.body.data).toHaveProperty("reviewedBy");
    expect(response.body.data).toHaveProperty("reviewedAt");
    expect(response.body.data).toHaveProperty("rejectionReason");
    expect(response.body.data).toHaveProperty("createdAt");
  });

  it("TC_005 - Response trả đúng kiểu dữ liệu của các field", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    const { success, message, data } = response.body;

    expect(typeof success).toBe("boolean");
    expect(typeof message).toBe("string");

    expect(typeof data.id).toBe("string");
    expect(typeof data.employeeCode).toBe("string");
    expect(typeof data.fullName).toBe("string");
    expect(typeof data.email).toBe("string");
    expect(data.phone === null || typeof data.phone === "string").toBe(true);
    expect(
      data.department === null || typeof data.department === "string",
    ).toBe(true);
    expect(typeof data.status).toBe("string");
    expect(
      data.reviewedBy === null || typeof data.reviewedBy === "string",
    ).toBe(true);
    expect(
      data.reviewedAt === null || typeof data.reviewedAt === "string",
    ).toBe(true);
    expect(
      data.rejectionReason === null || typeof data.rejectionReason === "string",
    ).toBe(true);
    expect(typeof data.createdAt).toBe("string");
  });

  it("TC_006 - Không trả về dữ liệu bảo mật ngoài account request", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body.data).not.toHaveProperty("password");
    expect(response.body.data).not.toHaveProperty("passwordHash");
    expect(response.body.data).not.toHaveProperty("refreshToken");
    expect(response.body.data).not.toHaveProperty("refreshTokenHash");
  });

  // ============================================================
  // INPUT VALIDATION
  // ============================================================

  it("TC_007 - Thiếu id trên path bị từ chối", async () => {
    const response = await request(app)
      .get("/api/v1/account-requests/")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Route not found",
    });
  });

  it("TC_008 - id không phải UUID bị từ chối", async () => {
    const response = await getAccountRequest("abc123", adminAccessToken);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_009 - id có giá trị gần đúng UUID nhưng không hợp lệ", async () => {
    const response = await getAccountRequest(
      "550e8400-e29b-41d4-a716-44665544000Z",
      adminAccessToken,
    );

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_010 - id là chuỗi rỗng bị từ chối", async () => {
    const response = await request(app)
      .get("/api/v1/account-requests/")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Route not found",
    });
  });

  it("TC_011 - id hợp lệ nhưng account request không tồn tại", async () => {
    const nonExistingId = "550e8400-e29b-41d4-a716-446655440000";

    const response = await getAccountRequest(nonExistingId, adminAccessToken);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Account request not found",
    });
  });

  // ============================================================
  // AUTHENTICATION
  // ============================================================

  it("TC_012 - Không có Authorization header", async () => {
    const response = await request(app).get(
      `/api/v1/account-requests/${pendingRequest.id}`,
    );

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication token is required",
    });
  });

  it("TC_013 - Authorization header không có tiền tố Bearer", async () => {
    const response = await request(app)
      .get(`/api/v1/account-requests/${pendingRequest.id}`)
      .set("Authorization", adminAccessToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication token is required",
    });
  });

  it("TC_014 - Bearer token bị thiếu hoặc rỗng", async () => {
    const response = await request(app)
      .get(`/api/v1/account-requests/${pendingRequest.id}`)
      .set("Authorization", "Bearer");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication token is required",
    });
  });

  it("TC_015 - Access Token không hợp lệ", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      "invalid-access-token",
    );

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid or expired access token",
    });
  });

  it("TC_016 - Access Token đã hết hạn", async () => {
    const expiredToken = jwt.sign(
      {
        sub: createdAdminUser.id,
        role: createdAdminUser.role,
      },
      env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: -1,
      },
    );

    const response = await getAccountRequest(pendingRequest.id, expiredToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid or expired access token",
    });
  });

  it("TC_017 - Access Token hợp lệ nhưng user không còn tồn tại", async () => {
    const temporaryUser = await createUser({
      employeeCode: "ARTEST004",
      fullName: "Deleted Token User",
      email: "account.request.deleted.user@test.com",
      password: "Password123",
      role: "ADMIN",
      status: "ACTIVE",
    });

    const token = getAccessToken(temporaryUser);

    await prisma.user.delete({
      where: {
        id: temporaryUser.id,
      },
    });

    const response = await getAccountRequest(pendingRequest.id, token);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authenticated user no longer exists",
    });
  });

  it("TC_018 - Request chưa được xác thực", async () => {
    const requestWithoutUser = {};
    const response = {};
    const next = jest.fn();

    authorize("ADMIN")(requestWithoutUser, response, next);

    expect(next).toHaveBeenCalledTimes(1);

    const [error] = next.mock.calls[0];

    expect(error).toMatchObject({
      statusCode: 401,
      message: "Unauthorized",
    });
  });

  it("TC_019 - User INACTIVE bị từ chối", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      inactiveAdminAccessToken,
    );

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "User account is inactive",
    });
  });

  it("TC_020 - User ACTIVE nhưng không có role ADMIN bị từ chối", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      lecturerAccessToken,
    );

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "You do not have permission to access this resource",
    });
  });

  // ============================================================
  // BUSINESS RULE / STATUS
  // ============================================================

  it("TC_021 - Admin ACTIVE được phép truy cập account request ở mọi trạng thái", async () => {
    const pendingResponse = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    const approvedResponse = await getAccountRequest(
      approvedRequest.id,
      adminAccessToken,
    );

    const rejectedResponse = await getAccountRequest(
      rejectedRequest.id,
      adminAccessToken,
    );

    expect(pendingResponse.status).toBe(200);
    expect(approvedResponse.status).toBe(200);
    expect(rejectedResponse.status).toBe(200);

    expect(pendingResponse.body.data.status).toBe("PENDING");
    expect(approvedResponse.body.data.status).toBe("APPROVED");
    expect(rejectedResponse.body.data.status).toBe("REJECTED");
  });

  it("TC_022 - reviewedBy bằng null khi account request chưa được xử lý", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);
    expect(response.body.data.reviewedBy).toBeNull();
  });

  it("TC_023 - reviewedBy chứa ID Admin khi account request đã được xử lý", async () => {
    const response = await getAccountRequest(
      approvedRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);
    expect(response.body.data.reviewedBy).toBe(createdAdminUser.id);
  });

  it("TC_024 - Account request REJECTED trả đúng thông tin rejectionReason", async () => {
    const response = await getAccountRequest(
      rejectedRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("REJECTED");
    expect(response.body.data.reviewedBy).toBe(createdAdminUser.id);
    expect(response.body.data.reviewedAt).toEqual(expect.any(String));
    expect(response.body.data.rejectionReason).toBe(
      "Thông tin đăng ký không hợp lệ",
    );
  });

  it("TC_025 - Account request APPROVED có rejectionReason bằng null", async () => {
    const response = await getAccountRequest(
      approvedRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("APPROVED");
    expect(response.body.data.rejectionReason).toBeNull();
    expect(response.body.data.reviewedBy).toBe(createdAdminUser.id);
    expect(response.body.data.reviewedAt).toEqual(expect.any(String));
  });

  it("TC_026 - Account request PENDING có reviewedAt bằng null", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("PENDING");
    expect(response.body.data.reviewedAt).toBeNull();
    expect(response.body.data.reviewedBy).toBeNull();
    expect(response.body.data.rejectionReason).toBeNull();
  });

  // ============================================================
  // RESPONSE DATA
  // ============================================================

  it("TC_027 - Response trả đúng thông tin định danh account request", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body.data.id).toBe(pendingRequest.id);
    expect(response.body.data.employeeCode).toBe(pendingRequest.employeeCode);
    expect(response.body.data.fullName).toBe(pendingRequest.fullName);
    expect(response.body.data.email).toBe(pendingRequest.email);
  });

  it("TC_028 - Response trả đúng phone và department khi có dữ liệu", async () => {
    const response = await getAccountRequest(
      pendingRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body.data.phone).toBe(pendingRequest.phone);
    expect(response.body.data.department).toBe(pendingRequest.department);
  });

  it("TC_029 - Response trả null cho phone và department khi dữ liệu không có", async () => {
    const response = await getAccountRequest(
      nullableRequest.id,
      adminAccessToken,
    );

    expect(response.status).toBe(200);

    expect(response.body.data.phone).toBeNull();
    expect(response.body.data.department).toBeNull();
  });

  // ============================================================
  // HTTP METHOD / REQUEST CONFIGURATION
  // ============================================================

  it("TC_030 - GET request có body không được yêu cầu", async () => {
    const response = await request(app)
      .get(`/api/v1/account-requests/${pendingRequest.id}`)
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("TC_031 - Content-Type không bắt buộc đối với GET request", async () => {
    const response = await request(app)
      .get(`/api/v1/account-requests/${pendingRequest.id}`)
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("TC_032 - Sử dụng HTTP method không được thiết kế cho endpoint", async () => {
    const response = await request(app)
      .post(`/api/v1/account-requests/${pendingRequest.id}`)
      .set("Authorization", `Bearer ${adminAccessToken}`);

    /*
     * Expected Result của Test Case không quy định HTTP status cụ thể.
     * Chỉ yêu cầu endpoint không xử lý request như GET.
     *
     * Không tự hard-code 404 hoặc 405 khi chưa có API source code.
     */
    expect(response.request.method).toBe("POST");
    expect(response.status).not.toBe(200);
  });

  // ============================================================
  // INTERNAL SERVER ERROR
  // ============================================================

  it("TC_033 - Database hoặc dependency gặp lỗi trong quá trình truy vấn", async () => {
    jest
      .spyOn(prisma.accountRequest, "findUnique")
      .mockRejectedValue(new Error("Database connection failed"));

    const response = await request(app)
      .get(`/api/v1/account-requests/${pendingRequest.id}`)
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(response.status).toBe(500);

    expect(response.body).toEqual({
      success: false,
      message: "Internal Server Error",
    });
  });
});
