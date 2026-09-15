import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";
import { hashToken } from "../src/utils/hashToken.js";
import { randomUUID } from "node:crypto";

const testUser = {
  employeeCode: "LOGOUT001",
  fullName: "Logout Test User",
  email: "logout.test@test.com",
  role: "LECTURER",
  status: "ACTIVE",
};

const createUser = async () => {
  return prisma.user.create({
    data: {
      employeeCode: testUser.employeeCode,
      fullName: testUser.fullName,
      email: testUser.email,
      passwordHash: "test-password-hash",
      role: testUser.role,
      status: testUser.status,
      mustChangePassword: false,
    },
  });
};

const createRefreshToken = (userId, sessionId) => {
  return jwt.sign(
    {
      sub: userId,
      sessionId,
    },
    env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: env.REFRESH_TOKEN_TTL,
    },
  );
};

const createSession = async ({
  userId,
  revokedAt = null,
  refreshToken,
  expiresAt,
} = {}) => {
  const session = await prisma.session.create({
    data: {
      userId,
      refreshTokenHash: refreshToken
        ? hashToken(refreshToken)
        : hashToken(`placeholder-${randomUUID()}`),
      expiresAt: expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      revokedAt,
    },
  });

  if (!refreshToken) {
    const generatedRefreshToken = createRefreshToken(userId, session.id);

    return {
      session,
      refreshToken: generatedRefreshToken,
    };
  }

  return {
    session,
    refreshToken,
  };
};

const createSessionWithToken = async (userId, options = {}) => {
  const session = await prisma.session.create({
    data: {
      userId,
      refreshTokenHash: "temporary",
      expiresAt:
        options.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      revokedAt: options.revokedAt || null,
    },
  });

  const refreshToken = createRefreshToken(userId, session.id);

  const updatedSession = await prisma.session.update({
    where: {
      id: session.id,
    },
    data: {
      refreshTokenHash: hashToken(refreshToken),
    },
  });

  return {
    session: updatedSession,
    refreshToken,
  };
};

const createTokenWithPayload = (payload) => {
  return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_TTL,
  });
};

const logout = (refreshToken) => {
  const requestBuilder = request(app).post("/api/v1/auth/logout");

  if (refreshToken !== undefined) {
    requestBuilder.set("Cookie", `refreshToken=${refreshToken}`);
  }

  return requestBuilder;
};

const getSetCookie = (response) => {
  return response.headers["set-cookie"] || [];
};

const getRefreshClearCookie = (response) => {
  const cookies = getSetCookie(response);

  return cookies.find((cookie) => cookie.startsWith("refreshToken="));
};

describe("POST /api/v1/auth/logout", () => {
  let createdUser;

  beforeAll(async () => {
    await prisma.session.deleteMany({
      where: {
        user: {
          email: testUser.email,
        },
      },
    });

    await prisma.user.deleteMany({
      where: {
        email: testUser.email,
      },
    });

    createdUser = await createUser();
  });

  afterEach(async () => {
    jest.restoreAllMocks();

    if (createdUser?.id) {
      await prisma.session.deleteMany({
        where: {
          userId: createdUser.id,
        },
      });
    }
  });

  afterAll(async () => {
    if (createdUser?.id) {
      await prisma.session.deleteMany({
        where: {
          userId: createdUser.id,
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: createdUser.id,
        },
      });
    }

    await prisma.$disconnect();
    await pool.end();
  });

  // ============================================================
  // TC_001
  // ============================================================

  it("TC_001 - Đăng xuất thành công với Refresh Token hợp lệ", async () => {
    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
    );

    const before = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(before.revokedAt).toBeNull();

    const response = await logout(refreshToken);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Logout successful",
    });

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after).toBeDefined();
    expect(after.revokedAt).toBeInstanceOf(Date);
    expect(after.revokedAt.getTime()).toBeGreaterThanOrEqual(
      before.createdAt.getTime(),
    );

    const clearCookie = getRefreshClearCookie(response);

    expect(clearCookie).toBeDefined();
    expect(clearCookie.toLowerCase()).toMatch(/max-age=0|1970/);
  });

  // ============================================================
  // TC_002
  // ============================================================

  it("TC_002 - Không gửi Refresh Token Cookie", async () => {
    const response = await logout();

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token is required",
    });
  });

  // ============================================================
  // TC_003
  // ============================================================

  it("TC_003 - Refresh Token Cookie rỗng", async () => {
    const response = await logout("");

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty("success", false);
    expect(response.body).toHaveProperty("message");
    expect(response.body.message).toMatch(
      /Refresh token|Invalid refresh token/i,
    );
  });

  // ============================================================
  // TC_004
  // ============================================================

  it("TC_004 - Refresh Token không phải JWT hợp lệ", async () => {
    const response = await logout("invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_005
  // ============================================================

  it("TC_005 - Refresh Token có JWT signature không hợp lệ", async () => {
    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
    );

    const invalidSignatureToken =
      refreshToken.slice(0, -1) + (refreshToken.at(-1) === "a" ? "b" : "a");

    const response = await logout(invalidSignatureToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.revokedAt).toBeNull();
  });

  // ============================================================
  // TC_006
  // ============================================================

  it("TC_006 - Refresh Token không chứa sessionId", async () => {
    const refreshToken = createTokenWithPayload({
      sub: createdUser.id,
    });

    const response = await logout(refreshToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    const sessionCount = await prisma.session.count({
      where: {
        userId: createdUser.id,
      },
    });

    expect(sessionCount).toBe(0);
  });

  // ============================================================
  // TC_007
  // ============================================================

  it("TC_007 - Session không tồn tại", async () => {
    const nonexistentSessionId = randomUUID();

    const refreshToken = createTokenWithPayload({
      sub: createdUser.id,
      sessionId: nonexistentSessionId,
    });

    const response = await logout(refreshToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid session",
    });
  });

  // ============================================================
  // TC_008
  // ============================================================

  it("TC_008 - Session đã được thu hồi", async () => {
    const revokedAt = new Date(Date.now() - 60 * 1000);

    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
      {
        revokedAt,
      },
    );

    const response = await logout(refreshToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Session has been revoked",
    });

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.revokedAt).not.toBeNull();
    expect(after.revokedAt.getTime()).toBe(revokedAt.getTime());
  });

  // ============================================================
  // TC_009
  // ============================================================

  it("TC_009 - Refresh Token không khớp với hash của Session", async () => {
    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
    );

    const differentRefreshToken = createTokenWithPayload({
      sub: createdUser.id,
      sessionId: session.id,
      iat: Math.floor(Date.now() / 1000) - 10,
    });

    expect(differentRefreshToken).not.toBe(refreshToken);

    const response = await logout(differentRefreshToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    expect(response.body.message).not.toContain("hash");

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.revokedAt).toBeNull();
  });

  // ============================================================
  // TC_010
  // ============================================================

  it("TC_010 - Chỉ thu hồi Session hiện tại khi người dùng có nhiều Session", async () => {
    const sessionA = await createSessionWithToken(createdUser.id);
    const sessionB = await createSessionWithToken(createdUser.id);
    const sessionC = await createSessionWithToken(createdUser.id);

    const response = await logout(sessionA.refreshToken);

    expect(response.status).toBe(200);

    const sessions = await prisma.session.findMany({
      where: {
        id: {
          in: [sessionA.session.id, sessionB.session.id, sessionC.session.id],
        },
      },
    });

    const sessionMap = new Map(
      sessions.map((session) => [session.id, session]),
    );

    expect(sessionMap.get(sessionA.session.id).revokedAt).toBeInstanceOf(Date);

    expect(sessionMap.get(sessionB.session.id).revokedAt).toBeNull();
    expect(sessionMap.get(sessionC.session.id).revokedAt).toBeNull();
  });

  // ============================================================
  // TC_011
  // ============================================================

  it("TC_011 - Session không bị xóa khỏi database sau logout", async () => {
    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
    );

    const response = await logout(refreshToken);

    expect(response.status).toBe(200);

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after).toBeDefined();
    expect(after.id).toBe(session.id);
    expect(after.revokedAt).toBeInstanceOf(Date);
  });

  // ============================================================
  // TC_012
  // ============================================================

  it("TC_012 - Refresh Token không được lưu trực tiếp trong database", async () => {
    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
    );

    const before = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(before.refreshTokenHash).toBe(hashToken(refreshToken));
    expect(before.refreshTokenHash).not.toBe(refreshToken);

    const response = await logout(refreshToken);

    expect(response.status).toBe(200);

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.refreshTokenHash).toBe(hashToken(refreshToken));
    expect(after.refreshTokenHash).not.toBe(refreshToken);
  });

  // ============================================================
  // TC_013
  // ============================================================

  it("TC_013 - Xóa Refresh Token Cookie sau logout thành công", async () => {
    const { refreshToken } = await createSessionWithToken(createdUser.id);

    const response = await logout(refreshToken);

    expect(response.status).toBe(200);

    const cookie = getRefreshClearCookie(response);

    expect(cookie).toBeDefined();
    expect(cookie).toContain("refreshToken=");
    expect(cookie.toLowerCase()).toMatch(/max-age=0|1970/);
    expect(cookie.toLowerCase()).toContain("httponly");
    expect(cookie.toLowerCase()).toContain("samesite=strict");

    const isProduction = env.NODE_ENV === "production";

    if (isProduction) {
      expect(cookie.toLowerCase()).toContain("secure");
    } else {
      expect(cookie.toLowerCase()).not.toContain("secure");
    }
  });

  // ============================================================
  // TC_014
  // ============================================================

  it("TC_014 - Không yêu cầu Access Token khi logout", async () => {
    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
    );

    const response = await request(app)
      .post("/api/v1/auth/logout")
      .set("Cookie", `refreshToken=${refreshToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Logout successful",
    });

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.revokedAt).toBeInstanceOf(Date);
  });

  // ============================================================
  // TC_015
  // ============================================================

  it("TC_015 - Không chấp nhận Refresh Token trong Request Body thay cho Cookie", async () => {
    const { refreshToken } = await createSessionWithToken(createdUser.id);

    const response = await request(app)
      .post("/api/v1/auth/logout")
      .set("Content-Type", "application/json")
      .send({
        refreshToken,
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token is required",
    });
  });

  // ============================================================
  // TC_016
  // ============================================================

  it("TC_016 - Kiểm tra cấu trúc Success Response", async () => {
    const { refreshToken } = await createSessionWithToken(createdUser.id);

    const response = await logout(refreshToken);

    expect(response.status).toBe(200);
    expect(response.type).toMatch(/json/);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body).toHaveProperty("message", "Logout successful");
  });

  // ============================================================
  // TC_017
  // ============================================================

  it("TC_017 - Xử lý lỗi database khi tìm Session", async () => {
    const { refreshToken } = await createSessionWithToken(createdUser.id);

    jest
      .spyOn(prisma.session, "findUnique")
      .mockRejectedValueOnce(new Error("SECRET_DATABASE_STACK_TRACE_ERROR"));

    const response = await logout(refreshToken);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      message: "Internal Server Error",
    });

    expect(response.body).not.toHaveProperty("stack");
    expect(JSON.stringify(response.body)).not.toContain(
      "SECRET_DATABASE_STACK_TRACE_ERROR",
    );
  });

  // ============================================================
  // TC_018
  // ============================================================

  it("TC_018 - Xử lý lỗi khi xử lý JWT", async () => {
    const response = await logout("token_causing_jwt_processing_error");

    expect([401, 500]).toContain(response.status);
    expect(response.body).toHaveProperty("success", false);
    expect(response.body).toHaveProperty("message");

    expect(response.body).not.toHaveProperty("stack");
    expect(JSON.stringify(response.body)).not.toContain(
      "SECRET_DATABASE_STACK_TRACE_ERROR",
    );

    if (response.status === 401) {
      expect(response.body.message).toBe("Invalid refresh token");
    }

    if (response.status === 500) {
      expect(response.body.message).toBe("Internal Server Error");
    }
  });

  // ============================================================
  // TC_019
  // ============================================================

  it("TC_019 - Logout thất bại không làm thay đổi Session khi Refresh Token không hợp lệ", async () => {
    const { session } = await createSessionWithToken(createdUser.id);

    const before = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    const response = await logout("invalid-refresh-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.revokedAt).toBeNull();
    expect(after.revokedAt).toEqual(before.revokedAt);
  });

  // ============================================================
  // TC_020
  // ============================================================

  it("TC_020 - Logout Session hiện tại không làm mất khả năng hoạt động của Session khác", async () => {
    const sessionA = await createSessionWithToken(createdUser.id);
    const sessionB = await createSessionWithToken(createdUser.id);

    const logoutResponse = await logout(sessionA.refreshToken);

    expect(logoutResponse.status).toBe(200);

    const sessionBAfter = await prisma.session.findUnique({
      where: {
        id: sessionB.session.id,
      },
    });

    expect(sessionBAfter.revokedAt).toBeNull();

    const sessionBRefreshResponse = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", `refreshToken=${sessionB.refreshToken}`);

    expect(sessionBRefreshResponse.status).toBe(200);
    expect(sessionBRefreshResponse.body).toHaveProperty("success", true);
  });

  // ============================================================
  // TC_021
  // ============================================================

  it("TC_021 - Session chưa revoked nhưng Refresh Token không khớp hash", async () => {
    const { session } = await createSessionWithToken(createdUser.id);

    const invalidRefreshToken = createTokenWithPayload({
      sub: createdUser.id,
      sessionId: session.id,
      iat: Math.floor(Date.now() / 1000) - 10,
    });

    const before = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    const response = await logout(invalidRefreshToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    expect(response.body.message).not.toContain("hash");

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.revokedAt).toBeNull();
    expect(after.revokedAt).toEqual(before.revokedAt);
  });

  // ============================================================
  // TC_022
  // ============================================================

  it("TC_022 - Logout thành công không yêu cầu Request Body", async () => {
    const { session, refreshToken } = await createSessionWithToken(
      createdUser.id,
    );

    const response = await request(app)
      .post("/api/v1/auth/logout")
      .set("Cookie", `refreshToken=${refreshToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Logout successful",
    });

    const after = await prisma.session.findUnique({
      where: {
        id: session.id,
      },
    });

    expect(after.revokedAt).toBeInstanceOf(Date);

    const cookie = getRefreshClearCookie(response);

    expect(cookie).toBeDefined();
    expect(cookie.toLowerCase()).toMatch(/max-age=0|1970/);
  });
});
