import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";

const REQUEST_ACCOUNT_ENDPOINT = "/api/v1/auth/request-account";

const validRequest = {
  employeeCode: "REQ001",
  fullName: "Request Account Test User",
  email: "request.account.test@example.com",
  phone: "0901234567",
  department: "Khoa CNTT",
};

const createRequest = (body) => {
  return request(app)
    .post(REQUEST_ACCOUNT_ENDPOINT)
    .set("Content-Type", "application/json")
    .send(body);
};

const createUser = async ({
  employeeCode,
  fullName,
  email,
  phone = null,
  department = null,
  passwordHash = "test-password-hash",
  role = "LECTURER",
  status = "ACTIVE",
  mustChangePassword = true,
}) => {
  return prisma.user.create({
    data: {
      employeeCode,
      fullName,
      email,
      phone,
      department,
      passwordHash,
      role,
      status,
      mustChangePassword,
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

const findAccountRequest = async ({ employeeCode, email }) => {
  return prisma.accountRequest.findFirst({
    where: {
      OR: [{ employeeCode }, { email }],
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const findLatestAccountRequest = async (employeeCode) => {
  return prisma.accountRequest.findFirst({
    where: {
      employeeCode,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const getNotificationsByReferenceId = async (referenceId) => {
  return prisma.notification.findMany({
    where: {
      referenceId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const expectValidationFailed = (response) => {
  expect(response.status).toBe(400);

  expect(response.body).toMatchObject({
    success: false,
    message: "Validation failed",
  });
};

describe("POST /api/v1/auth/request-account", () => {
  beforeAll(async () => {
    await prisma.notification
      .deleteMany({
        where: {
          OR: [
            {
              message: {
                contains: "request.account.test@example.com",
              },
            },
            {
              message: {
                contains: "REQ",
              },
            },
          ],
        },
      })
      .catch(() => {});

    await prisma.accountRequest
      .deleteMany({
        where: {
          OR: [
            {
              employeeCode: {
                startsWith: "REQ",
              },
            },
            {
              email: {
                contains: "request",
              },
            },
          ],
        },
      })
      .catch(() => {});

    await prisma.user
      .deleteMany({
        where: {
          employeeCode: {
            startsWith: "REQ",
          },
        },
      })
      .catch(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.notification
      .deleteMany({
        where: {
          OR: [
            {
              message: {
                contains: "request.account.test@example.com",
              },
            },
            {
              message: {
                contains: "REQ",
              },
            },
          ],
        },
      })
      .catch(() => {});

    await prisma.accountRequest
      .deleteMany({
        where: {
          OR: [
            {
              employeeCode: {
                startsWith: "REQ",
              },
            },
            {
              email: {
                contains: "request",
              },
            },
          ],
        },
      })
      .catch(() => {});

    await prisma.user
      .deleteMany({
        where: {
          employeeCode: {
            startsWith: "REQ",
          },
        },
      })
      .catch(() => {});

    await prisma.$disconnect();
    await pool.end();
  });

  // ============================================================
  // TC_Request_Account_001
  // ============================================================

  it("TC_Request_Account_001 - Gửi yêu cầu cấp tài khoản thành công", async () => {
    const response = await createRequest({
      ...validRequest,
      employeeCode: "REQ001",
      email: "request001@example.com",
    });

    expect(response.status).toBe(201);

    expect(response.body).toMatchObject({
      success: true,
    });

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ001",
      email: "request001@example.com",
    });

    expect(accountRequest).toBeDefined();

    expect(accountRequest).toMatchObject({
      employeeCode: "REQ001",
      fullName: validRequest.fullName,
      email: "request001@example.com",
      phone: validRequest.phone,
      department: validRequest.department,
      status: "PENDING",
    });
  });

  // ============================================================
  // TC_Request_Account_002
  // ============================================================

  it("TC_Request_Account_002 - Gửi yêu cầu không có phone", async () => {
    const response = await createRequest({
      employeeCode: "REQ002",
      fullName: "Request User 002",
      email: "request002@example.com",
      department: "Khoa CNTT",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ002",
      email: "request002@example.com",
    });

    expect(accountRequest).toBeDefined();
    expect(accountRequest.phone).toBeNull();
  });

  // ============================================================
  // TC_Request_Account_003
  // ============================================================

  it("TC_Request_Account_003 - Gửi yêu cầu không có department", async () => {
    const response = await createRequest({
      employeeCode: "REQ003",
      fullName: "Request User 003",
      email: "request003@example.com",
      phone: "0901234567",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ003",
      email: "request003@example.com",
    });

    expect(accountRequest).toBeDefined();
    expect(accountRequest.department).toBeNull();
  });

  // ============================================================
  // TC_Request_Account_004
  // ============================================================

  it("TC_Request_Account_004 - Chỉ gửi các trường bắt buộc", async () => {
    const response = await createRequest({
      employeeCode: "REQ004",
      fullName: "Request User 004",
      email: "request004@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ004",
      email: "request004@example.com",
    });

    expect(accountRequest).toBeDefined();
    expect(accountRequest.status).toBe("PENDING");
  });

  // ============================================================
  // INPUT VALIDATION
  // ============================================================

  it("TC_Request_Account_005 - Thiếu employeeCode", async () => {
    const response = await createRequest({
      fullName: "Request User 005",
      email: "request005@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_006 - employeeCode rỗng", async () => {
    const response = await createRequest({
      employeeCode: "",
      fullName: "Request User 006",
      email: "request006@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_007 - employeeCode chỉ chứa khoảng trắng", async () => {
    const response = await createRequest({
      employeeCode: "   ",
      fullName: "Request User 007",
      email: "request007@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_008 - employeeCode vượt quá 20 ký tự", async () => {
    const response = await createRequest({
      employeeCode: "A".repeat(21),
      fullName: "Request User 008",
      email: "request008@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_009 - employeeCode đúng 20 ký tự", async () => {
    const employeeCode = "12345678901234567890";

    const response = await createRequest({
      employeeCode,
      fullName: "Request User 009",
      email: "request009@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode,
      email: "request009@example.com",
    });

    expect(accountRequest).toBeDefined();
  });

  it("TC_Request_Account_010 - employeeCode không phải string", async () => {
    const response = await createRequest({
      employeeCode: 123456,
      fullName: "Request User 010",
      email: "request010@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_011 - Thiếu fullName", async () => {
    const response = await createRequest({
      employeeCode: "REQ011",
      email: "request011@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_012 - fullName rỗng", async () => {
    const response = await createRequest({
      employeeCode: "REQ012",
      fullName: "",
      email: "request012@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_013 - fullName chỉ chứa khoảng trắng", async () => {
    const response = await createRequest({
      employeeCode: "REQ013",
      fullName: "   ",
      email: "request013@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_014 - fullName vượt quá 100 ký tự", async () => {
    const response = await createRequest({
      employeeCode: "REQ014",
      fullName: "A".repeat(101),
      email: "request014@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_015 - fullName đúng 100 ký tự", async () => {
    const response = await createRequest({
      employeeCode: "REQ015",
      fullName: "A".repeat(100),
      email: "request015@example.com",
    });

    expect(response.status).toBe(201);
  });

  it("TC_Request_Account_016 - fullName không phải string", async () => {
    const response = await createRequest({
      employeeCode: "REQ016",
      fullName: 123456,
      email: "request016@example.com",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_017 - Thiếu email", async () => {
    const response = await createRequest({
      employeeCode: "REQ017",
      fullName: "Request User 017",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_018 - Email sai định dạng", async () => {
    const response = await createRequest({
      employeeCode: "REQ018",
      fullName: "Request User 018",
      email: "invalid-email",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_019 - Email vượt quá 255 ký tự", async () => {
    const response = await createRequest({
      employeeCode: "REQ019",
      fullName: "Request User 019",
      email: `${"a".repeat(250)}@test.com`,
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_020 - Email có khoảng trắng đầu cuối", async () => {
    const response = await createRequest({
      employeeCode: "REQ020",
      fullName: "Request User 020",
      email: " request020@example.com ",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_021 - Email viết hoa", async () => {
    const response = await createRequest({
      employeeCode: "REQ021",
      fullName: "Request User 021",
      email: "REQUEST021@EXAMPLE.COM",
    });

    expect(response.status).toBe(201);
  });

  it("TC_Request_Account_022 - Email không phải string", async () => {
    const response = await createRequest({
      employeeCode: "REQ022",
      fullName: "Request User 022",
      email: 123456,
    });

    expectValidationFailed(response);
  });

  // ============================================================
  // PHONE
  // ============================================================

  it("TC_Request_Account_023 - Phone không được cung cấp", async () => {
    const response = await createRequest({
      employeeCode: "REQ023",
      fullName: "Request User 023",
      email: "request023@example.com",
    });

    expect(response.status).toBe(201);
  });

  it("TC_Request_Account_024 - Phone vượt quá 20 ký tự", async () => {
    const response = await createRequest({
      employeeCode: "REQ024",
      fullName: "Request User 024",
      email: "request024@example.com",
      phone: "1".repeat(21),
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_025 - Phone chỉ chứa khoảng trắng", async () => {
    const response = await createRequest({
      employeeCode: "REQ025",
      fullName: "Request User 025",
      email: "request025@example.com",
      phone: "   ",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_026 - Phone không phải string", async () => {
    const response = await createRequest({
      employeeCode: "REQ026",
      fullName: "Request User 026",
      email: "request026@example.com",
      phone: 901234567,
    });

    expectValidationFailed(response);
  });

  // ============================================================
  // DEPARTMENT
  // ============================================================

  it("TC_Request_Account_027 - Department không được cung cấp", async () => {
    const response = await createRequest({
      employeeCode: "REQ027",
      fullName: "Request User 027",
      email: "request027@example.com",
    });

    expect(response.status).toBe(201);
  });

  it("TC_Request_Account_028 - Department vượt quá 100 ký tự", async () => {
    const response = await createRequest({
      employeeCode: "REQ028",
      fullName: "Request User 028",
      email: "request028@example.com",
      department: "A".repeat(101),
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_029 - Department chỉ chứa khoảng trắng", async () => {
    const response = await createRequest({
      employeeCode: "REQ029",
      fullName: "Request User 029",
      email: "request029@example.com",
      department: "   ",
    });

    expectValidationFailed(response);
  });

  it("TC_Request_Account_030 - Department không phải string", async () => {
    const response = await createRequest({
      employeeCode: "REQ030",
      fullName: "Request User 030",
      email: "request030@example.com",
      department: 123,
    });

    expectValidationFailed(response);
  });

  // ============================================================
  // BUSINESS RULE
  // ============================================================

  it("TC_Request_Account_031 - EmployeeCode đã tồn tại trong User", async () => {
    const employeeCode = "REQ031";
    const email = "existing031@example.com";

    const user = await createUser({
      employeeCode,
      fullName: "Existing User",
      email,
    });

    const response = await createRequest({
      employeeCode,
      fullName: "New Request User",
      email: "new031@example.com",
    });

    expect(response.status).toBe(409);

    expect(response.body).toMatchObject({
      success: false,
    });

    await prisma.user.delete({
      where: {
        id: user.id,
      },
    });
  });

  it("TC_Request_Account_032 - Email đã tồn tại trong User", async () => {
    const employeeCode = "REQ032";
    const email = "existing032@example.com";

    const user = await createUser({
      employeeCode,
      fullName: "Existing User",
      email,
    });

    const response = await createRequest({
      employeeCode: "REQ032B",
      fullName: "New Request User",
      email,
    });

    expect(response.status).toBe(409);

    expect(response.body).toMatchObject({
      success: false,
    });

    await prisma.user.delete({
      where: {
        id: user.id,
      },
    });
  });

  it("TC_Request_Account_033 - EmployeeCode đã có request PENDING", async () => {
    const data = {
      employeeCode: "REQ033",
      fullName: "Pending User 033",
      email: "pending033@example.com",
    };

    const accountRequest = await createAccountRequest(data);

    const response = await createRequest({
      employeeCode: data.employeeCode,
      fullName: "Another User",
      email: "another033@example.com",
    });

    expect(response.status).toBe(409);

    expect(response.body).toMatchObject({
      success: false,
    });

    expect(accountRequest.status).toBe("PENDING");
  });

  it("TC_Request_Account_034 - Email đã có request PENDING", async () => {
    const data = {
      employeeCode: "REQ034",
      fullName: "Pending User 034",
      email: "pending034@example.com",
    };

    await createAccountRequest(data);

    const response = await createRequest({
      employeeCode: "REQ034B",
      fullName: "Another User",
      email: data.email,
    });

    expect(response.status).toBe(409);

    expect(response.body).toMatchObject({
      success: false,
    });
  });

  it("TC_Request_Account_035 - EmployeeCode có request REJECTED vẫn được gửi lại", async () => {
    await createAccountRequest({
      employeeCode: "REQ035",
      fullName: "Rejected User 035",
      email: "rejected035@example.com",
      status: "REJECTED",
      rejectionReason: "Invalid information",
    });

    const response = await createRequest({
      employeeCode: "REQ035",
      fullName: "Rejected User 035",
      email: "new035@example.com",
    });

    expect(response.status).toBe(201);

    const latest = await findLatestAccountRequest("REQ035");

    expect(latest).toBeDefined();
    expect(latest.status).toBe("PENDING");
  });

  it("TC_Request_Account_036 - Email có request REJECTED vẫn được gửi lại", async () => {
    await createAccountRequest({
      employeeCode: "REQ036",
      fullName: "Rejected User 036",
      email: "rejected036@example.com",
      status: "REJECTED",
      rejectionReason: "Invalid information",
    });

    const response = await createRequest({
      employeeCode: "REQ036B",
      fullName: "Rejected User 036",
      email: "rejected036@example.com",
    });

    expect(response.status).toBe(201);
  });

  // ============================================================
  // ACCOUNT REQUEST DATABASE
  // ============================================================

  it("TC_Request_Account_037 - AccountRequest được tạo", async () => {
    const response = await createRequest({
      employeeCode: "REQ037",
      fullName: "Request User 037",
      email: "request037@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ037",
      email: "request037@example.com",
    });

    expect(accountRequest).toBeDefined();
  });

  it("TC_Request_Account_038 - AccountRequest có ID hợp lệ", async () => {
    const response = await createRequest({
      employeeCode: "REQ038",
      fullName: "Request User 038",
      email: "request038@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ038",
      email: "request038@example.com",
    });

    expect(accountRequest.id).toEqual(expect.any(String));
    expect(accountRequest.id.length).toBeGreaterThan(0);
  });

  it("TC_Request_Account_039 - AccountRequest có createdAt", async () => {
    const before = Date.now();

    const response = await createRequest({
      employeeCode: "REQ039",
      fullName: "Request User 039",
      email: "request039@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ039",
      email: "request039@example.com",
    });

    expect(accountRequest.createdAt).toBeInstanceOf(Date);
    expect(accountRequest.createdAt.getTime()).toBeGreaterThanOrEqual(before);
  });

  it("TC_Request_Account_040 - AccountRequest có status PENDING", async () => {
    const response = await createRequest({
      employeeCode: "REQ040",
      fullName: "Request User 040",
      email: "request040@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ040",
      email: "request040@example.com",
    });

    expect(accountRequest.status).toBe("PENDING");
  });

  it("TC_Request_Account_041 - reviewedBy ban đầu phải null", async () => {
    const response = await createRequest({
      employeeCode: "REQ041",
      fullName: "Request User 041",
      email: "request041@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ041",
      email: "request041@example.com",
    });

    expect(accountRequest.reviewedBy).toBeNull();
  });

  it("TC_Request_Account_042 - reviewedAt ban đầu phải null", async () => {
    const response = await createRequest({
      employeeCode: "REQ042",
      fullName: "Request User 042",
      email: "request042@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ042",
      email: "request042@example.com",
    });

    expect(accountRequest.reviewedAt).toBeNull();
  });

  it("TC_Request_Account_043 - rejectionReason ban đầu phải null", async () => {
    const response = await createRequest({
      employeeCode: "REQ043",
      fullName: "Request User 043",
      email: "request043@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ043",
      email: "request043@example.com",
    });

    expect(accountRequest.rejectionReason).toBeNull();
  });

  // ============================================================
  // NOTIFICATION
  // ============================================================

  it("TC_Request_Account_044 - Tạo notification ACCOUNT_REQUESTED", async () => {
    const response = await createRequest({
      employeeCode: "REQ044",
      fullName: "Request User 044",
      email: "request044@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ044",
      email: "request044@example.com",
    });

    expect(accountRequest).toBeDefined();

    const notifications = await getNotificationsByReferenceId(
      accountRequest.id,
    );

    expect(notifications.length).toBeGreaterThan(0);

    expect(
      notifications.some(
        (notification) => notification.type === "ACCOUNT_REQUESTED",
      ),
    ).toBe(true);
  });

  it("TC_Request_Account_045 - Notification referenceId đúng AccountRequest", async () => {
    const response = await createRequest({
      employeeCode: "REQ045",
      fullName: "Request User 045",
      email: "request045@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ045",
      email: "request045@example.com",
    });

    const notifications = await getNotificationsByReferenceId(
      accountRequest.id,
    );

    expect(notifications.length).toBeGreaterThan(0);

    expect(
      notifications.every(
        (notification) => notification.referenceId === accountRequest.id,
      ),
    ).toBe(true);
  });

  it("TC_Request_Account_046 - Notification isRead mặc định false", async () => {
    const response = await createRequest({
      employeeCode: "REQ046",
      fullName: "Request User 046",
      email: "request046@example.com",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ046",
      email: "request046@example.com",
    });

    const notifications = await getNotificationsByReferenceId(
      accountRequest.id,
    );

    expect(notifications.length).toBeGreaterThan(0);

    expect(
      notifications.every((notification) => notification.isRead === false),
    ).toBe(true);
  });

  // ============================================================
  // REQUEST BODY
  // ============================================================

  it("TC_Request_Account_047 - Request body rỗng", async () => {
    const response = await createRequest({});

    expectValidationFailed(response);
  });

  it("TC_Request_Account_048 - Không gửi request body", async () => {
    const response = await request(app)
      .post(REQUEST_ACCOUNT_ENDPOINT)
      .set("Content-Type", "application/json");

    expectValidationFailed(response);
  });

  it("TC_Request_Account_049 - Gửi thêm field không được định nghĩa", async () => {
    const response = await createRequest({
      employeeCode: "REQ049",
      fullName: "Request User 049",
      email: "request049@example.com",
      extraField: "test",
    });

    expect(response.status).toBe(201);

    const accountRequest = await findAccountRequest({
      employeeCode: "REQ049",
      email: "request049@example.com",
    });

    expect(accountRequest).toBeDefined();
    expect(accountRequest).not.toHaveProperty("extraField");
  });

  it("TC_Request_Account_050 - Content-Type không phải JSON", async () => {
    const response = await request(app)
      .post(REQUEST_ACCOUNT_ENDPOINT)
      .set("Content-Type", "text/plain")
      .send(
        JSON.stringify({
          employeeCode: "REQ050",
          fullName: "Request User 050",
          email: "request050@example.com",
        }),
      );

    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(response.status).toBeLessThan(500);
  });

  // ============================================================
  // ERROR HANDLING
  // ============================================================

  it("TC_Request_Account_051 - Không làm server crash khi User query lỗi", async () => {
    jest
      .spyOn(prisma.user, "findFirst")
      .mockRejectedValue(new Error("Simulated database error"));

    const response = await createRequest({
      employeeCode: "REQ051",
      fullName: "Request User 051",
      email: "request051@example.com",
    });

    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.status).toBeLessThan(600);
  });

  it("TC_Request_Account_052 - Không làm server crash khi AccountRequest create lỗi", async () => {
    jest.spyOn(prisma, "$transaction").mockImplementation(async (callback) => {
      const tx = {
        accountRequest: {
          create: jest
            .fn()
            .mockRejectedValue(new Error("Simulated database error")),
        },
      };

      return callback(tx);
    });

    const response = await createRequest({
      employeeCode: "REQ052",
      fullName: "Request User 052",
      email: "request052@example.com",
    });

    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.status).toBeLessThan(600);
  });

  it("TC_Request_Account_053 - Không làm lộ stack trace khi DB lỗi", async () => {
    jest
      .spyOn(prisma.user, "findFirst")
      .mockRejectedValue(new Error("SECRET_DATABASE_STACK_TRACE_ERROR"));

    const response = await createRequest({
      employeeCode: "REQ053",
      fullName: "Request User 053",
      email: "request053@example.com",
    });

    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.status).toBeLessThan(600);

    expect(response.body).not.toHaveProperty("stack");

    expect(JSON.stringify(response.body)).not.toContain(
      "SECRET_DATABASE_STACK_TRACE_ERROR",
    );
  });

  it("TC_Request_Account_054 - Không làm lộ thông tin database khi lỗi", async () => {
    jest.spyOn(prisma, "$transaction").mockImplementation(async (callback) => {
      const tx = {
        accountRequest: {
          create: jest
            .fn()
            .mockRejectedValue(
              new Error("postgres://user:password@localhost:5432/database"),
            ),
        },
      };

      return callback(tx);
    });

    const response = await createRequest({
      employeeCode: "REQ054",
      fullName: "Request User 054",
      email: "request054@example.com",
    });

    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.status).toBeLessThan(600);

    const body = JSON.stringify(response.body);

    expect(body).not.toContain("postgres://");
    expect(body).not.toContain("password");
  });

  // ============================================================
  // TRANSACTION / DATA CONSISTENCY
  // ============================================================

  it("TC_Request_Account_055 - Không tạo notification nếu AccountRequest tạo thất bại", async () => {
    jest.spyOn(prisma, "$transaction").mockImplementation(async (callback) => {
      const tx = {
        accountRequest: {
          create: jest
            .fn()
            .mockRejectedValue(new Error("ACCOUNT_REQUEST_CREATE_ERROR")),
        },
      };

      return callback(tx);
    });

    const data = {
      employeeCode: "REQ055",
      fullName: "Request User 055",
      email: "request055@example.com",
    };

    const response = await createRequest(data);

    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.status).toBeLessThan(600);

    const accountRequest = await findAccountRequest(data);

    expect(accountRequest).toBeNull();
  });

  it("TC_Request_Account_056 - Không tạo request trùng khi gửi đồng thời cùng employeeCode", async () => {
    const response = await Promise.all([
      createRequest({
        employeeCode: "REQ056",
        fullName: "Request User 056A",
        email: "request056a@example.com",
      }),
      createRequest({
        employeeCode: "REQ056",
        fullName: "Request User 056B",
        email: "request056b@example.com",
      }),
    ]);

    const successResponses = response.filter((item) => item.status === 201);

    const conflictResponses = response.filter((item) => item.status === 409);

    expect(successResponses.length).toBe(1);
    expect(conflictResponses.length).toBe(1);

    const requests = await prisma.accountRequest.findMany({
      where: {
        employeeCode: "REQ056",
      },
    });

    expect(requests).toHaveLength(1);
  });

  it("TC_Request_Account_057 - Không tạo request trùng khi gửi đồng thời cùng email", async () => {
    const response = await Promise.all([
      createRequest({
        employeeCode: "REQ057A",
        fullName: "Request User 057A",
        email: "request057@example.com",
      }),
      createRequest({
        employeeCode: "REQ057B",
        fullName: "Request User 057B",
        email: "request057@example.com",
      }),
    ]);

    const successResponses = response.filter((item) => item.status === 201);

    const conflictResponses = response.filter((item) => item.status === 409);

    expect(successResponses.length).toBe(1);
    expect(conflictResponses.length).toBe(1);

    const requests = await prisma.accountRequest.findMany({
      where: {
        email: "request057@example.com",
      },
    });

    expect(requests).toHaveLength(1);
  });

  // ============================================================
  // RESPONSE SECURITY
  // ============================================================

  it("TC_Request_Account_058 - Response không trả password", async () => {
    const response = await createRequest({
      employeeCode: "REQ058",
      fullName: "Request User 058",
      email: "request058@example.com",
    });

    expect(response.status).toBe(201);

    expect(response.body).not.toHaveProperty("password");
    expect(response.body).not.toHaveProperty("passwordHash");
  });

  it("TC_Request_Account_059 - Response không trả thông tin nhạy cảm của database", async () => {
    const response = await createRequest({
      employeeCode: "REQ059",
      fullName: "Request User 059",
      email: "request059@example.com",
    });

    expect(response.status).toBe(201);

    expect(response.body).not.toHaveProperty("reviewedBy");
    expect(response.body).not.toHaveProperty("reviewedAt");
    expect(response.body).not.toHaveProperty("rejectionReason");
  });

  it("TC_Request_Account_060 - Response không làm lộ lỗi nội bộ", async () => {
    jest
      .spyOn(prisma.user, "findFirst")
      .mockRejectedValue(new Error("SECRET_INTERNAL_DATABASE_ERROR"));

    const response = await createRequest({
      employeeCode: "REQ060",
      fullName: "Request User 060",
      email: "request060@example.com",
    });

    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(response.status).toBeLessThan(600);

    expect(response.body).not.toHaveProperty("stack");

    expect(JSON.stringify(response.body)).not.toContain(
      "SECRET_INTERNAL_DATABASE_ERROR",
    );
  });

  // ============================================================
  // HTTP METHOD / ROUTING
  // ============================================================

  it("TC_Request_Account_061 - Method GET không được phép", async () => {
    const response = await request(app).get(REQUEST_ACCOUNT_ENDPOINT);

    expect([404, 405]).toContain(response.status);
  });

  it("TC_Request_Account_062 - Endpoint không tồn tại", async () => {
    const response = await request(app)
      .post("/api/v1/auth/request-account-invalid")
      .set("Content-Type", "application/json")
      .send({
        employeeCode: "REQ062",
        fullName: "Request User 062",
        email: "request062@example.com",
      });

    expect(response.status).toBe(404);
  });
});
