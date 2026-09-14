import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";
import { hashToken } from "../src/utils/hashToken.js";

const activeUserData = {
  employeeCode: "REFRESH001",
  fullName: "Refresh Active User",
  email: "refresh.active@test.com",
  password: "Password123",
  role: "LECTURER",
  status: "ACTIVE",
};

const inactiveUserData = {
  employeeCode: "REFRESH002",
  fullName: "Refresh Inactive User",
  email: "refresh.inactive@test.com",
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

const refresh = (cookie) => {
  const req = request(app).post("/api/v1/auth/refresh");

  if (cookie !== undefined) {
    req.set("Cookie", cookie);
  }

  return req;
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

const createRefreshToken = ({
  userId,
  sessionId,
  expiresIn = env.REFRESH_TOKEN_TTL,
  extraPayload = {},
  secret = env.REFRESH_TOKEN_SECRET,
}) => {
  return jwt.sign(
    {
      sub: userId,
      sessionId,
      ...extraPayload,
    },
    secret,
    {
      expiresIn,
    },
  );
};

const createSession = async ({
  userId,
  refreshToken,
  expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  revokedAt = null,
}) => {
  return prisma.session.create({
    data: {
      userId,
      refreshTokenHash: hashToken(refreshToken),
      expiresAt,
      revokedAt,
    },
  });
};

const createRefreshFixture = async ({
  user,
  sessionExpiresAt,
  revokedAt = null,
  tokenUserId,
  tokenSessionId,
  tokenExpiresIn = env.REFRESH_TOKEN_TTL,
  tokenSecret = env.REFRESH_TOKEN_SECRET,
}) => {
  const sessionId = tokenSessionId;

  const refreshToken = createRefreshToken({
    userId: tokenUserId ?? user.id,
    sessionId,
    expiresIn: tokenExpiresIn,
    secret: tokenSecret,
  });

  const session = await prisma.session.create({
    data: {
      ...(sessionId ? { id: sessionId } : {}),
      userId: user.id,
      refreshTokenHash: hashToken(refreshToken),
      expiresAt:
        sessionExpiresAt ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      revokedAt,
    },
  });

  return {
    refreshToken,
    session,
  };
};

const deleteUserData = async (userId) => {
  if (!userId) {
    return;
  }

  await prisma.session.deleteMany({
    where: {
      userId,
    },
  });

  await prisma.user.deleteMany({
    where: {
      id: userId,
    },
  });
};

describe("POST /api/v1/auth/refresh", () => {
  let createdActiveUser;
  let createdInactiveUser;

  beforeAll(async () => {
    await prisma.session.deleteMany({
      where: {
        user: {
          email: {
            in: [activeUserData.email, inactiveUserData.email],
          },
        },
      },
    });

    await prisma.user.deleteMany({
      where: {
        email: {
          in: [activeUserData.email, inactiveUserData.email],
        },
      },
    });

    createdActiveUser = await createUser(activeUserData);
    createdInactiveUser = await createUser(inactiveUserData);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await deleteUserData(createdActiveUser?.id);
    await deleteUserData(createdInactiveUser?.id);

    await prisma.$disconnect();
    await pool.end();
  });

  // ============================================================
  // TC_001
  // ============================================================

  it("TC_001 - Cấp Access Token thành công với Refresh Token hợp lệ", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const refreshCookie = getRefreshCookie(loginResponse);
    const refreshToken = getRefreshTokenFromResponse(loginResponse);

    expect(refreshCookie).toBeDefined();
    expect(refreshToken).toEqual(expect.any(String));

    const beforeCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    const response = await refresh(refreshCookie);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        accessToken: expect.any(String),
      },
    });

    expect(response.body.data).not.toHaveProperty("refreshToken");
    expect(response.body).not.toHaveProperty("refreshToken");

    const afterCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    expect(afterCount).toBe(beforeCount);
  });

  // ============================================================
  // TC_002
  // ============================================================

  it("TC_002 - Từ chối khi không gửi Refresh Token", async () => {
    const response = await refresh();

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token is required",
    });
  });

  // ============================================================
  // TC_003
  // ============================================================

  it("TC_003 - Từ chối khi Cookie không chứa giá trị Refresh Token", async () => {
    const response = await refresh("refreshToken=");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token is required",
    });
  });

  // ============================================================
  // TC_004
  // ============================================================

  it("TC_004 - Từ chối Refresh Token không phải JWT hợp lệ", async () => {
    const response = await refresh("refreshToken=invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_005
  // ============================================================

  it("TC_005 - Từ chối Refresh Token bị chỉnh sửa", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const refreshToken = getRefreshTokenFromResponse(loginResponse);
    expect(refreshToken).toEqual(expect.any(String));

    const modifiedToken =
      refreshToken.slice(0, -1) + (refreshToken.endsWith("a") ? "b" : "a");

    const response = await refresh(`refreshToken=${modifiedToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_006
  // ============================================================

  it("TC_006 - Từ chối Refresh Token có chữ ký không hợp lệ", async () => {
    const session = await prisma.session.create({
      data: {
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken("placeholder-token"),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId: session.id,
      secret: "wrong-refresh-token-secret",
    });

    await prisma.session.update({
      where: {
        id: session.id,
      },
      data: {
        refreshTokenHash: hashToken(token),
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_007
  // ============================================================

  it("TC_007 - Từ chối Refresh Token đã hết hạn", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
      expiresIn: -1,
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token expired",
    });
  });

  // ============================================================
  // TC_008
  // ============================================================

  it("TC_008 - Từ chối Refresh Token thiếu trường sub", async () => {
    const sessionId = crypto.randomUUID();

    const token = jwt.sign(
      {
        sessionId,
      },
      env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: env.REFRESH_TOKEN_TTL,
      },
    );

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_009
  // ============================================================

  it("TC_009 - Từ chối Refresh Token thiếu trường sessionId", async () => {
    const token = jwt.sign(
      {
        sub: createdActiveUser.id,
      },
      env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: env.REFRESH_TOKEN_TTL,
      },
    );

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_010
  // ============================================================

  it("TC_010 - Từ chối khi Session không tồn tại", async () => {
    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId: crypto.randomUUID(),
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_011
  // ============================================================

  it("TC_011 - Từ chối khi Session không thuộc User trong Refresh Token", async () => {
    const secondUser = await createUser({
      employeeCode: "REFRESH011",
      fullName: "Refresh User B",
      email: "refresh.userb@test.com",
      password: "Password123",
      role: "LECTURER",
      status: "ACTIVE",
    });

    try {
      const session = await prisma.session.create({
        data: {
          userId: createdActiveUser.id,
          refreshTokenHash: hashToken("temporary-token"),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          revokedAt: null,
        },
      });

      const token = createRefreshToken({
        userId: secondUser.id,
        sessionId: session.id,
      });

      const response = await refresh(`refreshToken=${token}`);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        message: "Invalid refresh token",
      });

      await prisma.session.delete({
        where: {
          id: session.id,
        },
      });
    } finally {
      await deleteUserData(secondUser.id);
    }
  });

  // ============================================================
  // TC_012
  // ============================================================

  it("TC_012 - Từ chối khi Session đã bị revoke", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: new Date(),
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_013
  // ============================================================

  it("TC_013 - Từ chối khi Session đã hết hạn", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() - 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_014
  // ============================================================

  it("TC_014 - Chấp nhận Session tại trạng thái Active", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const refreshCookie = getRefreshCookie(loginResponse);

    const session = await getLatestSession(createdActiveUser.id);

    expect(session).toBeDefined();
    expect(session.revokedAt).toBeNull();
    expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now());

    const response = await refresh(refreshCookie);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.accessToken).toEqual(expect.any(String));
  });

  // ============================================================
  // TC_015
  // ============================================================

  it("TC_015 - Từ chối Refresh Token có hash không khớp Session", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken("another-refresh-token"),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_016
  // ============================================================

  it("TC_016 - Xác thực Refresh Token bằng SHA-256 thay vì bcrypt", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const refreshToken = getRefreshTokenFromResponse(loginResponse);

    const session = await getLatestSession(createdActiveUser.id);

    expect(session).toBeDefined();
    expect(session.refreshTokenHash).toBe(hashToken(refreshToken));
    expect(session.refreshTokenHash).not.toBe(refreshToken);

    const compareSpy = jest.spyOn(bcrypt, "compare");

    const response = await refresh(getRefreshCookie(loginResponse));

    expect(response.status).toBe(200);
    expect(compareSpy).not.toHaveBeenCalled();
  });

  // ============================================================
  // TC_017
  // ============================================================

  it("TC_017 - Từ chối khi User tương ứng không tồn tại", async () => {
    const token = createRefreshToken({
      userId: crypto.randomUUID(),
      sessionId: crypto.randomUUID(),
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_018
  // ============================================================

  it("TC_018 - Từ chối Refresh Token của tài khoản INACTIVE", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdInactiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdInactiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Account is inactive",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_019
  // ============================================================

  it("TC_019 - Không cấp Access Token khi tài khoản INACTIVE dù các điều kiện khác hợp lệ", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdInactiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdInactiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Account is inactive",
    });
    expect(response.body.data).toBeUndefined();

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_020
  // ============================================================

  it("TC_020 - Access Token mới có thời hạn 15 phút", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await refresh(getRefreshCookie(loginResponse));

    expect(response.status).toBe(200);

    const accessToken = response.body.data.accessToken;

    expect(accessToken).toEqual(expect.any(String));

    const payload = jwt.decode(accessToken);

    expect(payload).toBeDefined();
    expect(payload.iat).toEqual(expect.any(Number));
    expect(payload.exp).toEqual(expect.any(Number));
    expect(payload.exp - payload.iat).toBe(15 * 60);
  });

  // ============================================================
  // TC_021
  // ============================================================

  it("TC_021 - Không trả Refresh Token trong response body", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await refresh(getRefreshCookie(loginResponse));

    expect(response.status).toBe(200);
    expect(response.body.data).not.toHaveProperty("refreshToken");
    expect(response.body).not.toHaveProperty("refreshToken");
  });

  // ============================================================
  // TC_022
  // ============================================================

  it("TC_022 - Không tạo Session mới khi Refresh thành công", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const beforeCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    const response = await refresh(getRefreshCookie(loginResponse));

    expect(response.status).toBe(200);

    const afterCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    expect(afterCount).toBe(beforeCount);
  });

  // ============================================================
  // TC_023
  // ============================================================

  it("TC_023 - Không tạo Refresh Token mới khi Refresh thành công", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const originalRefreshToken = getRefreshTokenFromResponse(loginResponse);

    const response = await refresh(getRefreshCookie(loginResponse));

    expect(response.status).toBe(200);
    expect(response.body.data).not.toHaveProperty("refreshToken");
    expect(response.body).not.toHaveProperty("refreshToken");

    const sessions = await prisma.session.findMany({
      where: {
        userId: createdActiveUser.id,
      },
    });

    expect(
      sessions.some(
        (session) =>
          session.refreshTokenHash === hashToken(originalRefreshToken),
      ),
    ).toBe(true);
  });

  // ============================================================
  // TC_024
  // ============================================================

  it("TC_024 - Response thành công có cấu trúc đúng", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await refresh(getRefreshCookie(loginResponse));

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Access token refreshed successfully");
    expect(response.body.data).toBeDefined();
    expect(response.body.data.accessToken).toEqual(expect.any(String));
  });

  // ============================================================
  // TC_025
  // ============================================================

  it("TC_025 - Response lỗi Refresh Token thiếu có cấu trúc đúng", async () => {
    const response = await refresh();

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token is required",
    });
    expect(response.body.data).toBeUndefined();
  });

  // ============================================================
  // TC_026
  // ============================================================

  it("TC_026 - Response lỗi Refresh Token không hợp lệ có cấu trúc đúng", async () => {
    const response = await refresh("refreshToken=invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_027
  // ============================================================

  it("TC_027 - Response lỗi Refresh Token hết hạn có cấu trúc đúng", async () => {
    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId: crypto.randomUUID(),
      expiresIn: -1,
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token expired",
    });
    expect(response.body.message).not.toBe("Invalid refresh token");
  });

  // ============================================================
  // TC_028
  // ============================================================

  it("TC_028 - Response lỗi tài khoản INACTIVE có cấu trúc đúng", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdInactiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdInactiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Account is inactive",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_029
  // ============================================================

  it("TC_029 - Không sử dụng Request Body để Refresh Token", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const cookie = getRefreshCookie(loginResponse);

    const response = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.accessToken).toEqual(expect.any(String));
  });

  // ============================================================
  // TC_030
  // ============================================================

  it("TC_030 - Từ chối Refresh Token có Session đã revoke dù JWT còn hạn", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: new Date(),
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_031
  // ============================================================

  it("TC_031 - Từ chối Refresh Token khi Session hết hạn dù JWT còn hạn", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() - 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
    expect(response.body.message).not.toBe("Refresh token expired");

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_032
  // ============================================================

  it("TC_032 - Từ chối Refresh Token hợp lệ về JWT nhưng không khớp hash Session", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken("different-token"),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    expect(hashToken(token)).not.toBe(session.refreshTokenHash);

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_033
  // ============================================================

  it("TC_033 - Từ chối khi sub và sessionId không cùng User", async () => {
    const secondUser = await createUser({
      employeeCode: "REFRESH033",
      fullName: "Refresh User B",
      email: "refresh.tc033@test.com",
      password: "Password123",
      role: "LECTURER",
      status: "ACTIVE",
    });

    try {
      const sessionId = crypto.randomUUID();

      const token = createRefreshToken({
        userId: secondUser.id,
        sessionId,
      });

      const session = await prisma.session.create({
        data: {
          id: sessionId,
          userId: createdActiveUser.id,
          refreshTokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          revokedAt: null,
        },
      });

      const response = await refresh(`refreshToken=${token}`);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        message: "Invalid refresh token",
      });

      await prisma.session.delete({
        where: {
          id: session.id,
        },
      });
    } finally {
      await deleteUserData(secondUser.id);
    }
  });

  // ============================================================
  // TC_034
  // ============================================================

  it("TC_034 - Không sử dụng Session có trạng thái Expired", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() - 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_035
  // ============================================================

  it("TC_035 - Không sử dụng Session có trạng thái Revoked", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: new Date(),
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_036
  // ============================================================

  it("TC_036 - Refresh Token không bị lưu trực tiếp trong database", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const refreshToken = getRefreshTokenFromResponse(loginResponse);

    expect(refreshToken).toEqual(expect.any(String));

    const session = await getLatestSession(createdActiveUser.id);

    expect(session).toBeDefined();
    expect(session.refreshTokenHash).toBe(hashToken(refreshToken));
    expect(session.refreshTokenHash).not.toBe(refreshToken);
  });

  // ============================================================
  // TC_037
  // ============================================================

  it("TC_037 - Refresh Token hợp lệ với User ACTIVE và Session Active", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const beforeCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    const response = await refresh(getRefreshCookie(loginResponse));

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        accessToken: expect.any(String),
      },
    });

    expect(response.body).not.toHaveProperty("refreshToken");
    expect(response.body.data).not.toHaveProperty("refreshToken");

    const afterCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    expect(afterCount).toBe(beforeCount);
  });

  // ============================================================
  // TC_038
  // ============================================================

  it("TC_038 - GET không được sử dụng thay cho POST Refresh Access Token", async () => {
    const response = await request(app).get("/api/v1/auth/refresh");

    expect(response.status).not.toBe(200);
    expect(response.body.data).toBeUndefined();
  });

  // ============================================================
  // TC_039
  // ============================================================

  it("TC_039 - PUT không được sử dụng thay cho POST Refresh Access Token", async () => {
    const response = await request(app).put("/api/v1/auth/refresh");

    expect(response.status).not.toBe(200);
    expect(response.body.data).toBeUndefined();
  });

  // ============================================================
  // TC_040
  // ============================================================

  it("TC_040 - DELETE không được sử dụng thay cho POST Refresh Access Token", async () => {
    const response = await request(app).delete("/api/v1/auth/refresh");

    expect(response.status).not.toBe(200);
    expect(response.body.data).toBeUndefined();
  });

  // ============================================================
  // TC_041
  // ============================================================

  it("TC_041 - Endpoint sai không thực hiện Refresh Access Token", async () => {
    const response = await request(app).post("/api/v1/auth/refresh-invalid");

    expect(response.status).toBe(404);
    expect(response.body.data).toBeUndefined();
  });

  // ============================================================
  // TC_042
  // ============================================================

  it("TC_042 - Từ chối Refresh Token có payload không chứa đầy đủ sub và sessionId", async () => {
    const token = jwt.sign({}, env.REFRESH_TOKEN_SECRET, {
      expiresIn: env.REFRESH_TOKEN_TTL,
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_043
  // ============================================================

  it("TC_043 - Từ chối khi Session không thuộc User dù Session còn Active", async () => {
    const secondUser = await createUser({
      employeeCode: "REFRESH043",
      fullName: "Refresh User B",
      email: "refresh.tc043@test.com",
      password: "Password123",
      role: "LECTURER",
      status: "ACTIVE",
    });

    try {
      const sessionId = crypto.randomUUID();

      const token = createRefreshToken({
        userId: secondUser.id,
        sessionId,
      });

      const session = await prisma.session.create({
        data: {
          id: sessionId,
          userId: createdActiveUser.id,
          refreshTokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          revokedAt: null,
        },
      });

      const response = await refresh(`refreshToken=${token}`);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        message: "Invalid refresh token",
      });

      await prisma.session.delete({
        where: {
          id: session.id,
        },
      });
    } finally {
      await deleteUserData(secondUser.id);
    }
  });

  // ============================================================
  // TC_044
  // ============================================================

  it("TC_044 - Từ chối khi User INACTIVE dù Session còn Active và hash khớp", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdInactiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdInactiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Account is inactive",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_045
  // ============================================================

  it("TC_045 - Từ chối token không hợp lệ trước khi cấp Access Token", async () => {
    const response = await refresh("refreshToken=invalid-jwt");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
    expect(response.body.data).toBeUndefined();
  });

  // ============================================================
  // TC_046
  // ============================================================

  it("TC_046 - Từ chối Refresh Token khi Session không tồn tại dù JWT hợp lệ", async () => {
    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId: crypto.randomUUID(),
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_047
  // ============================================================

  it("TC_047 - Từ chối Refresh Token khi hash không khớp dù Session Active", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken("different-token"),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_048
  // ============================================================

  it("TC_048 - Không trả Access Token khi Refresh Token bị revoke", async () => {
    const sessionId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: new Date(),
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
    expect(response.body.data?.accessToken).toBeUndefined();

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_049
  // ============================================================

  it("TC_049 - Không trả Access Token khi Refresh Token JWT hết hạn", async () => {
    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId: crypto.randomUUID(),
      expiresIn: -1,
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Refresh token expired",
    });
    expect(response.body.data?.accessToken).toBeUndefined();
  });

  // ============================================================
  // TC_050
  // ============================================================

  it("TC_050 - Không cấp Access Token khi User không tồn tại", async () => {
    const token = createRefreshToken({
      userId: crypto.randomUUID(),
      sessionId: crypto.randomUUID(),
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
    expect(response.body.data?.accessToken).toBeUndefined();
  });

  // ============================================================
  // TC_051
  // ============================================================

  it("TC_051 - Access Token mới không thay đổi Refresh Token hiện tại", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const refreshCookie = getRefreshCookie(loginResponse);
    const originalRefreshToken = getRefreshTokenFromResponse(loginResponse);

    const beforeCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    const response1 = await refresh(refreshCookie);

    expect(response1.status).toBe(200);
    expect(response1.body.data.accessToken).toEqual(expect.any(String));

    const response2 = await refresh(`refreshToken=${originalRefreshToken}`);

    expect(response2.status).toBe(200);
    expect(response2.body.data.accessToken).toEqual(expect.any(String));

    expect(response1.body.data.accessToken).not.toBe(
      response2.body.data.accessToken,
    );

    const afterCount = await prisma.session.count({
      where: {
        userId: createdActiveUser.id,
      },
    });

    expect(afterCount).toBe(beforeCount);
  });

  // ============================================================
  // TC_052
  // ============================================================

  it("TC_052 - Từ chối JWT có sub nhưng sessionId không hợp lệ", async () => {
    const token = createRefreshToken({
      userId: createdActiveUser.id,
      sessionId: crypto.randomUUID(),
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
  });

  // ============================================================
  // TC_053
  // ============================================================

  it("TC_053 - Từ chối JWT có sessionId nhưng sub không tồn tại", async () => {
    const sessionId = crypto.randomUUID();
    const nonExistingUserId = crypto.randomUUID();

    const token = createRefreshToken({
      userId: nonExistingUserId,
      sessionId,
    });

    const session = await prisma.session.create({
      data: {
        id: sessionId,
        userId: createdActiveUser.id,
        refreshTokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        revokedAt: null,
      },
    });

    const response = await refresh(`refreshToken=${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
    expect(response.body.data?.accessToken).toBeUndefined();

    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });
  });

  // ============================================================
  // TC_054
  // ============================================================

  it("TC_054 - Refresh thành công không yêu cầu Content-Type", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const refreshCookie = getRefreshCookie(loginResponse);

    const response = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", refreshCookie);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Access token refreshed successfully");
    expect(response.body.data.accessToken).toEqual(expect.any(String));
  });

  // ============================================================
  // TC_055
  // ============================================================

  it("TC_055 - Từ chối Refresh Token khi JWT hợp lệ nhưng sessionId bị thay đổi", async () => {
    const loginResponse = await login({
      email: activeUserData.email,
      password: activeUserData.password,
    });

    expect(loginResponse.status).toBe(200);

    const originalRefreshToken = getRefreshTokenFromResponse(loginResponse);

    const originalPayload = jwt.decode(originalRefreshToken);

    expect(originalPayload).toBeDefined();
    expect(originalPayload.sub).toBe(createdActiveUser.id);
    expect(originalPayload.sessionId).toBeDefined();

    const modifiedSessionId = crypto.randomUUID();

    const modifiedToken = jwt.sign(
      {
        sub: originalPayload.sub,
        sessionId: modifiedSessionId,
      },
      env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: env.REFRESH_TOKEN_TTL,
      },
    );

    const response = await refresh(`refreshToken=${modifiedToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid refresh token",
    });
    expect(response.body.data?.accessToken).toBeUndefined();
  });
});
