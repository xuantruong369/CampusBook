import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";

const API_ENDPOINT = "/api/v1/auth/change-password";

const defaultPassword = "OldPassword123";
const defaultNewPassword = "NewPassword456";

const createUser = async ({ password = defaultPassword, ...user }) => {
  const passwordHash = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      ...user,
      passwordHash,
      mustChangePassword: false,
    },
  });
};

const createAccessToken = (userId, options = {}) => {
  return jwt.sign({ sub: userId }, env.ACCESS_TOKEN_SECRET, options);
};

const changePassword = (body, accessToken) => {
  const requestBuilder = request(app)
    .patch(API_ENDPOINT)
    .set("Content-Type", "application/json");

  if (accessToken !== undefined) {
    requestBuilder.set("Authorization", `Bearer ${accessToken}`);
  }

  return requestBuilder.send(body);
};

const createTestUser = async ({
  employeeCode,
  email,
  password = defaultPassword,
  role = "LECTURER",
  status = "ACTIVE",
}) => {
  return createUser({
    employeeCode,
    fullName: "Change Password Test User",
    email,
    password,
    role,
    status,
  });
};

const validBody = {
  currentPassword: defaultPassword,
  newPassword: defaultNewPassword,
  confirmPassword: defaultNewPassword,
};

const validationFailed = (response) => {
  expect(response.status).toBe(400);
  expect(response.body).toEqual({
    success: false,
    message: "Validation failed",
  });
};

const getUserAccessToken = (user) => createAccessToken(user.id);

describe("PATCH /api/v1/auth/change-password", () => {
  let activeUser;
  let activeUserAccessToken;
  let inactiveUser;
  let inactiveUserAccessToken;

  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            "change-password.active@test.com",
            "change-password.inactive@test.com",
          ],
        },
      },
    });

    activeUser = await createTestUser({
      employeeCode: "CPTEST001",
      email: "change-password.active@test.com",
    });

    inactiveUser = await createTestUser({
      employeeCode: "CPTEST002",
      email: "change-password.inactive@test.com",
      status: "INACTIVE",
    });

    activeUserAccessToken = getUserAccessToken(activeUser);
    inactiveUserAccessToken = getUserAccessToken(inactiveUser);
  });

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    await prisma.user.update({
      where: { id: activeUser.id },
      data: {
        passwordHash,
        status: "ACTIVE",
      },
    });

    await prisma.user.update({
      where: { id: inactiveUser.id },
      data: {
        passwordHash,
        status: "INACTIVE",
      },
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    if (activeUser?.id) {
      await prisma.user
        .delete({ where: { id: activeUser.id } })
        .catch(() => {});
    }

    if (inactiveUser?.id) {
      await prisma.user
        .delete({ where: { id: inactiveUser.id } })
        .catch(() => {});
    }

    await prisma.$disconnect();
    await pool.end();
  });

  // ============================================================
  // SUCCESS / INPUT VALIDATION
  // ============================================================

  it("TC_001 - Đổi mật khẩu thành công với dữ liệu hợp lệ", async () => {
    const response = await changePassword(validBody, activeUserAccessToken);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Password changed successfully",
    });

    expect(response.body).not.toHaveProperty("currentPassword");
    expect(response.body).not.toHaveProperty("newPassword");
    expect(response.body).not.toHaveProperty("confirmPassword");
    expect(response.body).not.toHaveProperty("passwordHash");
    expect(response.body).not.toHaveProperty("accessToken");
    expect(response.body).not.toHaveProperty("refreshToken");
  });

  it("TC_002 - Thiếu currentPassword", async () => {
    const response = await changePassword(
      {
        newPassword: defaultNewPassword,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_003 - Thiếu newPassword", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_004 - Thiếu confirmPassword", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_005 - currentPassword có kiểu dữ liệu không hợp lệ", async () => {
    const response = await changePassword(
      {
        currentPassword: 12345678,
        newPassword: defaultNewPassword,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_006 - newPassword có kiểu dữ liệu không hợp lệ", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: 12345678,
        confirmPassword: 12345678,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_007 - confirmPassword có kiểu dữ liệu không hợp lệ", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: defaultNewPassword,
        confirmPassword: 12345678,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  // ============================================================
  // PASSWORD LENGTH
  // ============================================================

  it("TC_008 - currentPassword có độ dài nhỏ hơn 8 ký tự", async () => {
    const response = await changePassword(
      {
        currentPassword: "Old1234",
        newPassword: defaultNewPassword,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_009 - currentPassword có đúng 8 ký tự", async () => {
    const user = await createTestUser({
      employeeCode: "CPTEST009",
      email: "change-password.tc009@test.com",
      password: "Old12345",
    });

    try {
      const response = await changePassword(
        {
          currentPassword: "Old12345",
          newPassword: defaultNewPassword,
          confirmPassword: defaultNewPassword,
        },
        getUserAccessToken(user),
      );

      expect(response.status).not.toBe(400);
    } finally {
      await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
    }
  });

  it("TC_010 - currentPassword có độ dài 101 ký tự", async () => {
    const response = await changePassword(
      {
        currentPassword: "A".repeat(101),
        newPassword: defaultNewPassword,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_011 - currentPassword có đúng 100 ký tự", async () => {
    const password = "A".repeat(100);

    const user = await createTestUser({
      employeeCode: "CPTEST011",
      email: "change-password.tc011@test.com",
      password,
    });

    try {
      const response = await changePassword(
        {
          currentPassword: password,
          newPassword: defaultNewPassword,
          confirmPassword: defaultNewPassword,
        },
        getUserAccessToken(user),
      );

      expect(response.status).not.toBe(400);
    } finally {
      await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
    }
  });

  it("TC_012 - newPassword có độ dài nhỏ hơn 8 ký tự", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: "New1234",
        confirmPassword: "New1234",
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_013 - newPassword có đúng 8 ký tự", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: "New12345",
        confirmPassword: "New12345",
      },
      activeUserAccessToken,
    );

    expect(response.status).not.toBe(400);
  });

  it("TC_014 - newPassword có độ dài 101 ký tự", async () => {
    const password = "A".repeat(101);

    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: password,
        confirmPassword: password,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_015 - newPassword có đúng 100 ký tự", async () => {
    const password = "A".repeat(100);

    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: password,
        confirmPassword: password,
      },
      activeUserAccessToken,
    );

    expect(response.status).not.toBe(400);
  });

  it("TC_016 - confirmPassword có độ dài nhỏ hơn 8 ký tự", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: defaultNewPassword,
        confirmPassword: "New1234",
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_017 - confirmPassword có đúng 8 ký tự", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: "New12345",
        confirmPassword: "New12345",
      },
      activeUserAccessToken,
    );

    expect(response.status).not.toBe(400);
  });

  it("TC_018 - confirmPassword có độ dài 101 ký tự", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: defaultNewPassword,
        confirmPassword: "A".repeat(101),
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_019 - confirmPassword có đúng 100 ký tự", async () => {
    const password = "A".repeat(100);

    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: password,
        confirmPassword: password,
      },
      activeUserAccessToken,
    );

    expect(response.status).not.toBe(400);
  });

  // ============================================================
  // PASSWORD CHARACTER / BUSINESS VALIDATION
  // ============================================================

  it("TC_020 - Password chứa khoảng trắng", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: "New Password456",
        confirmPassword: "New Password456",
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_021 - Password chứa ký tự đặc biệt", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: "NewPassword@123",
        confirmPassword: "NewPassword@123",
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_022 - Password chứa dấu gạch dưới hợp lệ", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: "New_Password123",
        confirmPassword: "New_Password123",
      },
      activeUserAccessToken,
    );

    expect(response.status).not.toBe(400);
  });

  it("TC_023 - newPassword không giống confirmPassword", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: "NewPassword123",
        confirmPassword: "NewPassword456",
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_024 - newPassword giống currentPassword", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: defaultPassword,
        confirmPassword: defaultPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_025 - currentPassword không chính xác", async () => {
    const response = await changePassword(
      {
        currentPassword: "WrongPassword123",
        newPassword: defaultNewPassword,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Current password is incorrect",
    });
  });

  // ============================================================
  // AUTHENTICATION
  // ============================================================

  it("TC_026 - Không gửi Authorization header", async () => {
    const response = await changePassword(validBody);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication token is required",
    });
  });

  it("TC_027 - Authorization không có Bearer", async () => {
    const response = await request(app)
      .patch(API_ENDPOINT)
      .set("Content-Type", "application/json")
      .set("Authorization", activeUserAccessToken)
      .send(validBody);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication token is required",
    });
  });

  it("TC_028 - Access Token không hợp lệ", async () => {
    const response = await changePassword(validBody, "invalid-access-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid or expired access token",
    });
  });

  it("TC_029 - Access Token đã hết hạn", async () => {
    const expiredToken = createAccessToken(activeUser.id, {
      expiresIn: -1,
    });

    const response = await changePassword(validBody, expiredToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid or expired access token",
    });
  });

  it("TC_030 - Access Token bị thay đổi", async () => {
    const validToken = activeUserAccessToken;

    const modifiedToken = `${validToken.slice(0, -1)}${
      validToken.endsWith("a") ? "b" : "a"
    }`;

    const response = await changePassword(validBody, modifiedToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid or expired access token",
    });
  });

  it("TC_031 - User trong Access Token không còn tồn tại", async () => {
    const user = await createTestUser({
      employeeCode: "CPTEST031",
      email: "change-password.tc031@test.com",
    });

    const token = getUserAccessToken(user);

    await prisma.user.delete({
      where: { id: user.id },
    });

    const response = await changePassword(validBody, token);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authenticated user no longer exists",
    });
  });

  it("TC_032 - Tài khoản người dùng ở trạng thái INACTIVE", async () => {
    const response = await changePassword(validBody, inactiveUserAccessToken);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "User account is inactive",
    });
  });

  // ============================================================
  // BODY / HTTP REQUEST
  // ============================================================

  it("TC_033 - Body không có dữ liệu", async () => {
    const response = await request(app)
      .patch(API_ENDPOINT)
      .set("Content-Type", "application/json")
      .set("Authorization", `Bearer ${activeUserAccessToken}`);

    validationFailed(response);
  });

  it("TC_034 - Body là object rỗng", async () => {
    const response = await changePassword({}, activeUserAccessToken);

    validationFailed(response);
  });

  it("TC_035 - currentPassword là null", async () => {
    const response = await changePassword(
      {
        currentPassword: null,
        newPassword: defaultNewPassword,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_036 - newPassword là null", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: null,
        confirmPassword: defaultNewPassword,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_037 - confirmPassword là null", async () => {
    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: defaultNewPassword,
        confirmPassword: null,
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });

  it("TC_038 - Request thiếu Content-Type được yêu cầu", async () => {
    const response = await request(app)
      .patch(API_ENDPOINT)
      .set("Authorization", `Bearer ${activeUserAccessToken}`)
      .send(JSON.stringify(validBody));

    expect(response.status).not.toBe(200);
  });

  it("TC_039 - Gửi phương thức GET thay cho PATCH", async () => {
    const response = await request(app).get(API_ENDPOINT);

    expect(response.status).not.toBe(200);
  });

  it("TC_040 - Gửi phương thức POST thay cho PATCH", async () => {
    const response = await request(app)
      .post(API_ENDPOINT)
      .set("Content-Type", "application/json")
      .send(validBody);

    expect(response.status).not.toBe(200);
  });

  it("TC_041 - Gọi sai endpoint", async () => {
    const response = await request(app)
      .patch(`${API_ENDPOINT}/invalidMethod`)
      .set("Content-Type", "application/json")
      .set("Authorization", `Bearer ${activeUserAccessToken}`)
      .send(validBody);

    expect(response.status).not.toBe(200);
  });

  // ============================================================
  // RESPONSE / SECURITY
  // ============================================================

  it("TC_042 - Response thành công có đúng cấu trúc", async () => {
    const response = await changePassword(validBody, activeUserAccessToken);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Password changed successfully",
    });
  });

  it("TC_043 - Response thành công không chứa thông tin mật khẩu", async () => {
    const response = await changePassword(validBody, activeUserAccessToken);

    expect(response.status).toBe(200);
    expect(response.body).not.toHaveProperty("currentPassword");
    expect(response.body).not.toHaveProperty("newPassword");
    expect(response.body).not.toHaveProperty("confirmPassword");
    expect(response.body).not.toHaveProperty("passwordHash");
    expect(response.body).not.toHaveProperty("accessToken");
    expect(response.body).not.toHaveProperty("refreshToken");
  });

  it("TC_044 - Mật khẩu mới được hash trước khi lưu", async () => {
    const password = defaultNewPassword;

    const response = await changePassword(
      {
        currentPassword: defaultPassword,
        newPassword: password,
        confirmPassword: password,
      },
      activeUserAccessToken,
    );

    expect(response.status).toBe(200);

    const user = await prisma.user.findUnique({
      where: { id: activeUser.id },
    });

    expect(user.passwordHash).not.toBe(password);
    expect(await bcrypt.compare(password, user.passwordHash)).toBe(true);
  });

  it("TC_045 - User chỉ có thể thay đổi mật khẩu của chính mình", async () => {
    const userA = await createTestUser({
      employeeCode: "CPTEST045A",
      email: "change-password.tc045a@test.com",
      password: defaultPassword,
    });

    const userB = await createTestUser({
      employeeCode: "CPTEST045B",
      email: "change-password.tc045b@test.com",
      password: defaultPassword,
    });

    try {
      const userBHashBefore = userB.passwordHash;

      const response = await changePassword(
        {
          currentPassword: defaultPassword,
          newPassword: defaultNewPassword,
          confirmPassword: defaultNewPassword,
        },
        getUserAccessToken(userA),
      );

      expect(response.status).toBe(200);

      const [updatedA, updatedB] = await Promise.all([
        prisma.user.findUnique({
          where: { id: userA.id },
        }),
        prisma.user.findUnique({
          where: { id: userB.id },
        }),
      ]);

      expect(
        await bcrypt.compare(defaultNewPassword, updatedA.passwordHash),
      ).toBe(true);

      expect(updatedB.passwordHash).toBe(userBHashBefore);
    } finally {
      await prisma.user.delete({ where: { id: userA.id } }).catch(() => {});

      await prisma.user.delete({ where: { id: userB.id } }).catch(() => {});
    }
  });

  it("TC_046 - Body chứa userId không thuộc thiết kế", async () => {
    const anotherUser = await createTestUser({
      employeeCode: "CPTEST046",
      email: "change-password.tc046@test.com",
    });

    try {
      const response = await changePassword(
        {
          ...validBody,
          userId: anotherUser.id,
        },
        activeUserAccessToken,
      );

      expect(response.status).toBe(200);

      const [currentUser, anotherUserAfter] = await Promise.all([
        prisma.user.findUnique({
          where: { id: activeUser.id },
        }),
        prisma.user.findUnique({
          where: { id: anotherUser.id },
        }),
      ]);

      expect(
        await bcrypt.compare(defaultNewPassword, currentUser.passwordHash),
      ).toBe(true);

      expect(
        await bcrypt.compare(defaultPassword, anotherUserAfter.passwordHash),
      ).toBe(true);
    } finally {
      await prisma.user
        .delete({ where: { id: anotherUser.id } })
        .catch(() => {});
    }
  });

  it("TC_047 - Xác minh mật khẩu mới được hash sau khi currentPassword đúng", async () => {
    const beforeUser = await prisma.user.findUnique({
      where: { id: activeUser.id },
    });

    const response = await changePassword(validBody, activeUserAccessToken);

    expect(response.status).toBe(200);

    const afterUser = await prisma.user.findUnique({
      where: { id: activeUser.id },
    });

    expect(afterUser.passwordHash).not.toBe(beforeUser.passwordHash);

    expect(afterUser.passwordHash).not.toBe(defaultNewPassword);

    expect(
      await bcrypt.compare(defaultNewPassword, afterUser.passwordHash),
    ).toBe(true);
  });

  // ============================================================
  // ERROR HANDLING
  // ============================================================

  it("TC_048 - Lỗi database trong quá trình cập nhật mật khẩu", async () => {
    jest
      .spyOn(prisma.user, "update")
      .mockRejectedValue(new Error("Simulated database error"));

    const response = await changePassword(validBody, activeUserAccessToken);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      message: "Internal Server Error",
    });
  });

  it("TC_049 - Lỗi hashing ngoài dự kiến", async () => {
    jest
      .spyOn(bcrypt, "hash")
      .mockRejectedValue(new Error("Simulated hashing error"));

    const response = await changePassword(validBody, activeUserAccessToken);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      message: "Internal Server Error",
    });
  });

  it("TC_050 - Request có nhiều trường mật khẩu không hợp lệ đồng thời", async () => {
    const response = await changePassword(
      {
        currentPassword: "Old1234",
        newPassword: "New Pass123",
        confirmPassword: "Different123",
      },
      activeUserAccessToken,
    );

    validationFailed(response);
  });
});
