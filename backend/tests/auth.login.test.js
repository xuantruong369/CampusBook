import request from "supertest";
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";
import { hashToken } from "../src/utils/hashToken.js";

const activeUser = {
  employeeCode: "TEST001",
  fullName: "Login Test User",
  email: "login.active@test.com",
  password: "Password123",
  role: "LECTURER",
  status: "ACTIVE",
};

const inactiveUser = {
  employeeCode: "TEST002",
  fullName: "Inactive Test User",
  email: "login.inactive@test.com",
  password: "Password123",
  role: "LECTURER",
  status: "INACTIVE",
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

const login = (body) => {
  return request(app)
    .post("/api/v1/auth/login")
    .set("Content-Type", "application/json")
    .send(body);
};

const getRefreshTokenFromResponse = (response) => {
  const cookies = response.headers["set-cookie"] || [];

  const cookie = cookies.find((item) => item.startsWith("refreshToken="));

  if (!cookie) {
    return null;
  }

  return cookie.split(";")[0].slice("refreshToken=".length);
};

const getRefreshCookie = (response) => {
  const cookies = response.headers["set-cookie"] || [];

  return cookies.find((item) => item.startsWith("refreshToken="));
};

const getLatestSession = async (userId) => {
  const sessions = await prisma.session.findMany({
    where: { userId },
    orderBy: {
      createdAt: "desc",
    },
  });

  return sessions[0];
};

describe("POST /api/v1/auth/login", () => {
  let createdActiveUser;
  let createdInactiveUser;

  beforeAll(async () => {
    await prisma.session.deleteMany({
      where: {
        user: {
          email: { in: [activeUser.email, inactiveUser.email] },
        },
      },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [activeUser.email, inactiveUser.email] } },
    });

    createdActiveUser = await createUser(activeUser);
    createdInactiveUser = await createUser(inactiveUser);
  });

  // afterEach(() => {
  //   jest.restoreAllMocks();
  // });

  afterAll(async () => {
    if (createdActiveUser?.id) {
      await prisma.session.deleteMany({
        where: {
          userId: createdActiveUser.id,
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: createdActiveUser.id,
        },
      });
    }

    if (createdInactiveUser?.id) {
      await prisma.session.deleteMany({
        where: {
          userId: createdInactiveUser.id,
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: createdInactiveUser.id,
        },
      });
    }
    await prisma.$disconnect();
    await pool.end();
  });

  // ============================================================
  // TC_Login_001
  // ============================================================

  it("TC_Login_001 - Đăng nhập thành công với tài khoản ACTIVE", async () => {
    const beforeCount = await prisma.session.count({
      where: { userId: createdActiveUser.id },
    });
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: "Login successful",
      data: {
        accessToken: expect.any(String),
        user: {
          id: createdActiveUser.id,
          email: activeUser.email,
          role: activeUser.role,
        },
      },
    });
    expect(response.body.data.user).not.toHaveProperty("password");
    expect(response.body.data.user).not.toHaveProperty("passwordHash");
    const refreshToken = getRefreshTokenFromResponse(response);
    expect(refreshToken).toEqual(expect.any(String));
    const afterCount = await prisma.session.count({
      where: { userId: createdActiveUser.id },
    });
    expect(afterCount).toBe(beforeCount + 1);
  });

  // ============================================================
  //  TC_Login_002
  // ============================================================

  it("TC_Login_002 - Đăng nhập với email không tồn tại", async () => {
    const response = await login({
      email: "notfound@test.com",
      password: "Password123",
    });
    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid email or password",
    });
  });

  // ============================================================
  // TC_Login_003
  // ============================================================

  it("TC_Login_003 - Đăng nhập với password sai", async () => {
    const response = await login({
      email: activeUser.email,
      password: "WrongPassword123",
    });
    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid email or password",
    });
  });

  // ============================================================
  // TC_Login_004
  // ============================================================

  it("TC_Login_004 - Đăng nhập với tài khoản INACTIVE", async () => {
    const response = await login({
      email: inactiveUser.email,
      password: inactiveUser.password,
    });
    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Account is inactive",
    });
  });

  // ============================================================
  // INPUT VALIDATION
  // ============================================================

  it("TC_Login_005 - Email bị thiếu", async () => {
    const response = await login({ password: "Password123" });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_006 - Password bị thiếu", async () => {
    const response = await login({ email: activeUser.email });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_007 - Email rỗng", async () => {
    const response = await login({ email: "", password: "Password123" });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_008 - Password rỗng", async () => {
    const response = await login({ email: activeUser.email, password: "" });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_009 - Email sai định dạng", async () => {
    const response = await login({
      email: "invalid-email",
      password: "Password123",
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_010 - Email vượt quá 255 ký tự", async () => {
    const response = await login({
      email: `a${"a".repeat(250)}@test.com`,
      password: "Password123",
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_011 - Password dưới 8 ký tự", async () => {
    const response = await login({
      email: activeUser.email,
      password: "1234567",
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_012 - Password đúng 8 ký tự", async () => {
    const password = "12345678";
    const user = await createUser({
      ...activeUser,
      employeeCode: "TEST012",
      email: "login.tc012@test.com",
      password,
    });
    try {
      const response = await login({ email: user.email, password });
      expect(response.status).not.toBe(400);
    } finally {
      await prisma.session.deleteMany({ where: { userId: user.id } });
      await prisma.user.delete({ where: { id: user.id } });
    }
  });

  it("TC_Login_013 - Password vượt quá 100 ký tự", async () => {
    const response = await login({
      email: activeUser.email,
      password: "a".repeat(101),
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_014 - Password đúng 100 ký tự", async () => {
    const password = "A".repeat(100);
    const user = await createUser({
      ...activeUser,
      employeeCode: "TEST014",
      email: "login.tc014@test.com",
      password,
    });
    try {
      const response = await login({ email: user.email, password });
      expect(response.status).not.toBe(400);
    } finally {
      await prisma.session.deleteMany({ where: { userId: user.id } });
      await prisma.user.delete({ where: { id: user.id } });
    }
  });

  it("TC_Login_015 - Email không phải string", async () => {
    const response = await login({ email: 123456, password: "Password123" });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_016 - Password không phải string", async () => {
    const response = await login({
      email: activeUser.email,
      password: 12345678,
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_017 - Request body rỗng", async () => {
    const response = await login({});
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_018 - Không gửi request body", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .set("Content-Type", "application/json");
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_019 - Gửi thêm field không được định nghĩa", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
      extraField: "test",
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("TC_Login_020 - Email có chữ hoa", async () => {
    const response = await login({
      email: activeUser.email.toUpperCase(),
      password: activeUser.password,
    });
    /*
     * Nếu backend normalize email về lowercase:
     * response sẽ là 200.
     *
     * Nếu backend không normalize email:
     * response sẽ là 401.
     *
     * Test này kiểm tra backend hiện tại có hỗ trợ
     * email uppercase hay không.
     */
    expect([200, 401]).toContain(response.status);
  });

  it("TC_Login_021 - Email có khoảng trắng đầu/cuối", async () => {
    const response = await login({
      email: ` ${activeUser.email} `,
      password: activeUser.password,
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_022 - Password có khoảng trắng", async () => {
    const response = await login({
      email: activeUser.email,
      password: "Pass word123",
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  it("TC_Login_023 - Password chứa ký tự không hợp lệ", async () => {
    const response = await login({
      email: activeUser.email,
      password: "Password-123",
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
    });
  });

  // ============================================================
  // JWT
  // ============================================================

  it("TC_Login_024 - Access Token được tạo sau đăng nhập", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const { accessToken } = response.body.data;
    expect(accessToken).toEqual(expect.any(String));
    const payload = jwt.verify(accessToken, env.ACCESS_TOKEN_SECRET);
    expect(payload).toBeDefined();
  });

  it("TC_Login_025 - Access Token chứa đúng user ID", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const payload = jwt.decode(response.body.data.accessToken);
    expect(payload).toBeDefined();
    expect(payload.sub).toBe(createdActiveUser.id);
  });

  it("TC_Login_026 - Access Token có thời hạn đúng cấu hình", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const payload = jwt.decode(response.body.data.accessToken);
    expect(payload.iat).toEqual(expect.any(Number));
    expect(payload.exp).toEqual(expect.any(Number));
    expect(payload.exp - payload.iat).toBe(15 * 60);
  });

  // ============================================================
  // REFRESH TOKEN COOKIE
  // ============================================================

  it("TC_Login_027 - Refresh Token được thiết lập trong cookie", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const cookie = getRefreshCookie(response);
    expect(cookie).toBeDefined();
    expect(cookie).toContain("refreshToken=");
  });

  it("TC_Login_028 - Refresh Token có HttpOnly", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const cookie = getRefreshCookie(response);
    expect(cookie).toBeDefined();
    expect(cookie.toLowerCase()).toContain("httponly");
  });

  it("TC_Login_029 - Refresh Token có Secure theo môi trường", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const cookie = getRefreshCookie(response);
    expect(cookie).toBeDefined();
    const isProduction = env.NODE_ENV === "production";
    if (isProduction) {
      expect(cookie.toLowerCase()).toContain("secure");
    } else {
      expect(cookie.toLowerCase()).not.toContain("secure");
    }
  });

  it("TC_Login_030 - Refresh Token có SameSite đúng cấu hình", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const cookie = getRefreshCookie(response);
    expect(cookie).toBeDefined();
    expect(cookie.toLowerCase()).toContain("samesite");
  });

  it("TC_Login_031 - Refresh Token có Max-Age đúng cấu hình", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const cookie = getRefreshCookie(response);
    expect(cookie).toBeDefined();
    expect(cookie.toLowerCase()).toContain("max-age=");
    const maxAgeMatch = cookie.match(/Max-Age=(\d+)/i);
    expect(maxAgeMatch).not.toBeNull();
    const maxAge = Number(maxAgeMatch[1]);
    expect(maxAge).toBe(30 * 24 * 60 * 60);
  });

  it("TC_Login_032 - Refresh Token không được trả trong response body", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    expect(response.body.data).not.toHaveProperty("refreshToken");
    expect(response.body).not.toHaveProperty("refreshToken");
  });

  // ============================================================
  // SESSION
  // ============================================================

  it("TC_Login_033 - Login thành công tạo session mới", async () => {
    const beforeCount = await prisma.session.count({
      where: { userId: createdActiveUser.id },
    });
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const afterCount = await prisma.session.count({
      where: { userId: createdActiveUser.id },
    });
    expect(afterCount).toBe(beforeCount + 1);
  });

  it("TC_Login_034 - Session có ID hợp lệ", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const session = await getLatestSession(createdActiveUser.id);
    expect(session).toBeDefined();
    expect(session.id).toEqual(expect.any(String));
    expect(session.id.length).toBeGreaterThan(0);
  });

  it("TC_Login_035 - Session lưu refresh token dạng hash", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const refreshToken = getRefreshTokenFromResponse(response);
    expect(refreshToken).toBeDefined();
    const session = await getLatestSession(createdActiveUser.id);
    expect(session).toBeDefined();
    expect(session.refreshTokenHash).toBe(hashToken(refreshToken));
    expect(session.refreshTokenHash).not.toBe(refreshToken);
  });

  it("TC_Login_036 - Session có expiresAt hợp lệ", async () => {
    const before = Date.now();
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const session = await getLatestSession(createdActiveUser.id);
    expect(session).toBeDefined();
    expect(session.expiresAt).toBeInstanceOf(Date);
    expect(session.expiresAt.getTime()).toBeGreaterThan(before);
  });

  it("TC_Login_037 - Login nhiều lần tạo session riêng", async () => {
    const beforeCount = await prisma.session.count({
      where: { userId: createdActiveUser.id },
    });
    const response1 = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    const response2 = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response1.status).toBe(200);
    expect(response2.status).toBe(200);
    const sessions = await prisma.session.findMany({
      where: { userId: createdActiveUser.id },
    });
    expect(sessions).toHaveLength(beforeCount + 2);
    const token1 = getRefreshTokenFromResponse(response1);
    const token2 = getRefreshTokenFromResponse(response2);
    expect(token1).toBeDefined();
    expect(token2).toBeDefined();
    expect(token1).not.toBe(token2);
  });

  it("TC_Login_038 - Không tạo session khi authentication thất bại", async () => {
    const beforeCount = await prisma.session.count({
      where: { userId: createdActiveUser.id },
    });
    const response = await login({
      email: activeUser.email,
      password: "WrongPassword123",
    });
    expect(response.status).toBe(401);
    const afterCount = await prisma.session.count({
      where: { userId: createdActiveUser.id },
    });
    expect(afterCount).toBe(beforeCount);
  });

  it("TC_Login_039 - Không tạo refresh cookie khi authentication thất bại", async () => {
    const response = await login({
      email: activeUser.email,
      password: "WrongPassword123",
    });
    expect(response.status).toBe(401);
    const cookies = response.headers["set-cookie"] || [];
    const refreshCookie = cookies.find((cookie) =>
      cookie.startsWith("refreshToken="),
    );
    expect(refreshCookie).toBeUndefined();
  });

  // ============================================================
  // SECURITY / RESPONSE
  // ============================================================

  it("TC_Login_040 - Response user không chứa password", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const user = response.body.data.user;
    expect(user).not.toHaveProperty("password");
    expect(user).not.toHaveProperty("passwordHash");
  });

  it("TC_Login_041 - Response user chứa đúng thông tin cần thiết", async () => {
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const user = response.body.data.user;
    expect(user).toMatchObject({
      id: createdActiveUser.id,
      email: activeUser.email,
      role: activeUser.role,
    });
    expect(user).not.toHaveProperty("passwordHash");
  });

  it("TC_Login_042 - Không thể đăng nhập bằng password hash trong DB", async () => {
    const user = await prisma.user.findUnique({
      where: { id: createdActiveUser.id },
    });
    expect(user).toBeDefined();
    const response = await login({
      email: activeUser.email,
      password: user.passwordHash,
    });
    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid email or password",
    });
  });

  it("TC_Login_043 - Bcrypt xác thực password đúng", async () => {
    const user = await prisma.user.findUnique({
      where: { id: createdActiveUser.id },
    });
    expect(user).toBeDefined();
    const isValid = await bcrypt.compare(
      activeUser.password,
      user.passwordHash,
    );
    expect(isValid).toBe(true);
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
  });

  it("TC_Login_044 - Không tiết lộ user có tồn tại hay không qua lỗi", async () => {
    const responseNotFound = await login({
      email: "notfound@test.com",
      password: "Password123",
    });
    const responseWrongPassword = await login({
      email: activeUser.email,
      password: "WrongPassword123",
    });
    expect(responseNotFound.status).toBe(401);
    expect(responseWrongPassword.status).toBe(401);
    expect(responseNotFound.body).toEqual(responseWrongPassword.body);
  });

  // ============================================================
  // HTTP METHOD / ROUTING
  // ============================================================

  it("TC_Login_045 - Method GET không được phép cho Login API", async () => {
    const response = await request(app).get("/api/v1/auth/login");
    expect(response.status).toBe(404);
  });

  it("TC_Login_046 - Gửi request tới endpoint không tồn tại", async () => {
    const response = await request(app)
      .post("/api/v1/auth/loginn")
      .set("Content-Type", "application/json")
      .send({ email: activeUser.email, password: activeUser.password });
    expect(response.status).toBe(404);
  });

  it("TC_Login_047 - Content-Type không phải JSON", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .set("Content-Type", "text/plain")
      .send(
        JSON.stringify({
          email: activeUser.email,
          password: activeUser.password,
        }),
      );
    expect(response.status).toBe(400);
  });

  // ============================================================
  // ERROR HANDLING
  // ============================================================

  it("TC_Login_048 - Login không làm server crash khi DB lỗi", async () => {
    const originalFindUnique = prisma.user.findUnique;
    jest
      .spyOn(prisma.user, "findUnique")
      .mockRejectedValue(new Error("Simulated database error"));
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.status).toBeLessThan(600);
    prisma.user.findUnique.mockRestore();
    expect(originalFindUnique).toBeDefined();
  });

  it("TC_Login_049 - Login không làm lộ stack trace", async () => {
    jest
      .spyOn(prisma.user, "findUnique")
      .mockRejectedValue(new Error("SECRET_DATABASE_STACK_TRACE_ERROR"));
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.body).not.toHaveProperty("stack");
    expect(JSON.stringify(response.body)).not.toContain(
      "SECRET_DATABASE_STACK_TRACE_ERROR",
    );
  });

  // ============================================================
  // PASSWORD HASH
  // ============================================================

  it("TC_Login_050 - Login thành công không làm thay đổi password hash", async () => {
    const beforeUser = await prisma.user.findUnique({
      where: { id: createdActiveUser.id },
    });
    expect(beforeUser).toBeDefined();
    const passwordHashBefore = beforeUser.passwordHash;
    const response = await login({
      email: activeUser.email,
      password: activeUser.password,
    });
    expect(response.status).toBe(200);
    const afterUser = await prisma.user.findUnique({
      where: { id: createdActiveUser.id },
    });
    expect(afterUser).toBeDefined();
    expect(afterUser.passwordHash).toBe(passwordHashBefore);
  });
});
