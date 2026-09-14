# Auto Test Code Generator Prompt

## 1. Mục đích

Prompt này dùng để hướng dẫn AI tự động chuyển đổi **Test Case Excel** thành mã kiểm thử API tự động bằng **Jest + Supertest**.

Quy trình:

```text
API Design Document
        ↓
api-test-case-prompt.md
        ↓
Test Case Excel
        ↓
autotest-code-generator-prompt.md
        ↓
Jest + Supertest Test Code
        ↓
*.test.js
```

Mục tiêu là tạo ra file test có thể sử dụng trực tiếp trong project backend mà không cần viết lại thủ công từng Test Case.

---

# 2. Input

AI nhận các đầu vào sau:

### Input bắt buộc

Một file Excel chứa các Test Case API được tạo theo chuẩn của `api-test-case-prompt.md`.

File Excel phải có đúng các cột logic sau:

| Cột | Tên                                    |
| --- | -------------------------------------- |
| 1   | Mã ca kiểm thử (ID)                    |
| 2   | Tiêu đề ca kiểm thử (Test Case Title)  |
| 3   | Mô tả (Description)                    |
| 4   | Điều kiện tiên quyết (Pre-conditions)  |
| 5   | Bước thực hiện (Test Steps)            |
| 6   | Dữ liệu đầu vào (Test Data hoặc Input) |
| 7   | Kết quả mong đợi (Expected Result)     |
| 8   | Kết quả thực tế (Actual Result)        |
| 9   | Trạng thái (Status)                    |
| 10  | Mức độ ưu tiên (Priority)              |
| 11  | Mức độ nghiêm trọng (Severity)         |
| 12  | Tài liệu liên quan (Reference)         |
| 13  | Người kiểm thử (Tester)                |
| 14  | Ngày thực hiện (Execution Date)        |

Không có cột STT.

### Input bổ sung nếu có

Nếu project cung cấp thêm các file sau, AI có thể sử dụng để tạo test chính xác hơn:

- API Design Document
- Prisma Schema
- Database Schema
- API source code
- Validator
- Controller
- Service
- Middleware
- Error Handler
- Environment configuration
- Existing `.test.js` files

Nếu các file bổ sung không được cung cấp, AI **không được tự bịa implementation details**.

---

# 3. Source of Truth

Thứ tự ưu tiên nguồn thông tin:

```text
1. API source code hiện tại
2. API Design Document
3. Database / Prisma Schema
4. Existing test code
5. Test Case Excel
6. Các giả định hợp lý
```

Tuy nhiên:

- Test Case Excel quyết định **Test Case nào phải được sinh**.
- Source code quyết định **cách triển khai test**.
- Existing test code quyết định **coding convention**.
- API Design quyết định **business/API contract** khi source code không đủ thông tin.

Không được tự ý thay đổi Expected Result trong Excel chỉ vì implementation hiện tại khác với Test Case.

Nếu phát hiện mâu thuẫn giữa Test Case và source code:

- Không âm thầm sửa Test Case.
- Viết test theo Expected Result của Test Case.
- Nếu không thể tạo test hợp lệ, đánh dấu rõ trong phần comment của code.

---

# 4. Coding Convention

AI phải phân tích các file `.test.js` hiện có để xác định coding convention.

Ví dụ project mẫu:

```js
import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";
import { hashToken } from "../src/utils/hashToken.js";
```

AI phải ưu tiên giữ nguyên:

- ES Module syntax
- `import`
- Jest
- Supertest
- Prisma
- async/await
- naming convention
- helper function convention
- `describe`
- `it`
- `beforeAll`
- `afterEach`
- `afterAll`
- assertion style
- cleanup strategy
- cấu trúc file test

Không chuyển sang CommonJS nếu project đang sử dụng ES Module.

Không chuyển sang TypeScript nếu project đang sử dụng JavaScript.

Không tự ý đổi framework test.

---

# 5. Test Framework

Mặc định sử dụng:

```text
Jest
Supertest
Node.js
JavaScript ES Module
```

Ví dụ:

```js
import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
```

Không sử dụng framework khác nếu project không yêu cầu.

---

# 6. Phân tích Test Case Excel

AI phải đọc toàn bộ Test Case trong Excel trước khi bắt đầu sinh code.

Không sinh code ngay sau khi đọc từng dòng.

Phải thực hiện:

```text
Read Excel
    ↓
Group Test Cases
    ↓
Identify API
    ↓
Identify shared setup
    ↓
Identify shared data
    ↓
Identify dependencies
    ↓
Generate helpers
    ↓
Generate test cases
    ↓
Validate generated code
```

---

# 7. Group Test Case

Các Test Case có cùng:

- Endpoint
- HTTP Method
- API
- Authentication context
- Database context

nên được gom vào cùng một `describe()` nếu hợp lý.

Ví dụ:

```js
describe("POST /api/v1/auth/login", () => {
    ...
});
```

Không tạo một `describe()` riêng cho từng Test Case nếu các Test Case thuộc cùng một API.

---

# 8. Test Case ID

Mỗi Test Case phải được giữ nguyên ID từ Excel.

Ví dụ:

```text
TC_Login_001
TC_Login_002
TC_Login_003
```

ID phải xuất hiện trong tên test:

```js
it("TC_Login_001 - Đăng nhập thành công với tài khoản ACTIVE", async () => {
    ...
});
```

Không được:

- đổi ID
- bỏ ID
- tạo ID mới
- đánh số lại Test Case

---

# 9. Test Case Title

Tên `it()` phải dựa trên Test Case Title trong Excel.

Format:

```js
it("TC_ID - Test Case Title", async () => {
    ...
});
```

Ví dụ:

```js
it("TC_Login_003 - Đăng nhập với password sai", async () => {
    ...
});
```

---

# 10. Test Steps

AI phải chuyển Test Steps trong Excel thành hành động code.

Ví dụ Test Case:

```text
1. Gửi POST request tới /api/v1/auth/login
2. Truyền email hợp lệ
3. Truyền password sai
4. Kiểm tra HTTP status
5. Kiểm tra response body
```

Có thể chuyển thành:

```js
const response = await login({
  email: activeUser.email,
  password: "WrongPassword123",
});

expect(response.status).toBe(401);

expect(response.body).toEqual({
  success: false,
  message: "Invalid email or password",
});
```

Không cần comment từng Step nếu code đã thể hiện rõ hành động.

---

# 11. Test Data

Test Data trong Excel phải được chuyển thành dữ liệu sử dụng trong test.

Ví dụ:

```text
email = login.active@test.com
password = Password123
```

có thể được chuyển thành:

```js
const activeUser = {
  email: "login.active@test.com",
  password: "Password123",
};
```

Nếu Test Data được dùng nhiều Test Case, tạo constant/helper dùng chung.

Không lặp lại cùng một Test Data ở hàng chục Test Case nếu có thể tái sử dụng.

---

# 12. Test Data Isolation

AI phải đảm bảo Test Case không phụ thuộc không kiểm soát vào Test Case khác.

Không nên:

```js
it("TC_001", async () => {
  createdUser = await createUser();
});

it("TC_002", async () => {
  await login(createdUser);
});
```

nếu TC_002 chỉ chạy được sau TC_001.

Ưu tiên:

- tạo dữ liệu cần thiết trong từng test
- hoặc tạo dữ liệu dùng chung trong `beforeAll`
- hoặc tạo fixture/helper phù hợp

---

# 13. Database Test Data

Nếu Test Case yêu cầu dữ liệu database, AI có thể sử dụng Prisma.

Ví dụ:

```js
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
```

Chỉ sử dụng model, field và relation đã được xác nhận từ:

- Prisma Schema
- source code
- existing test
- API Design

Không được tự tạo field database không tồn tại.

---

# 14. Password / Hash

Nếu API sử dụng password hash, AI phải kiểm tra implementation trước khi tạo test.

Ví dụ nếu project sử dụng bcrypt:

```js
const passwordHash = await bcrypt.hash(password, 10);
```

Có thể sử dụng:

```js
await bcrypt.compare(password, passwordHash);
```

Không được giả định:

- thuật toán hash
- salt rounds
- database field
- password policy

nếu không có bằng chứng từ project.

---

# 15. Authentication

Nếu Test Case yêu cầu authentication, AI phải xác định API sử dụng:

- Access Token
- Bearer Token
- Cookie
- Session
- API Key
- hoặc cơ chế khác

Ví dụ Bearer Token:

```js
.set("Authorization", `Bearer ${accessToken}`)
```

Nếu sử dụng cookie:

```js
.set("Cookie", refreshCookie)
```

Không được tự tạo authentication mechanism không tồn tại trong project.

---

# 16. Authorization

Nếu Test Case kiểm tra Role/Permission, AI phải tạo dữ liệu phù hợp.

Ví dụ:

```js
const lecturerUser = ...
const adminUser = ...
```

Sau đó tạo token/session tương ứng.

Không được giả định role nếu role không xuất hiện trong API Design hoặc source code.

---

# 17. HTTP Method

HTTP method phải lấy từ Test Case/API Design.

Ví dụ:

```js
request(app).post("/api/v1/auth/login");
```

hoặc:

```js
request(app).get("/api/v1/users");
```

Không tự đổi method.

---

# 18. Endpoint

Endpoint phải được xác định chính xác.

Ví dụ:

```js
"/api/v1/auth/login";
```

Không được:

- thêm slash tùy ý
- đổi version API
- viết sai endpoint
- suy đoán endpoint

Nếu endpoint không xác định được, không được tự bịa.

---

# 19. Request Headers

Chỉ thêm header khi Test Case hoặc implementation yêu cầu.

Ví dụ:

```js
.set("Content-Type", "application/json")
```

Authentication:

```js
.set("Authorization", `Bearer ${token}`)
```

Không thêm header không cần thiết chỉ để làm code dài hơn.

---

# 20. Request Body

Request body phải khớp với Test Data.

Ví dụ:

```js
.send({
    email: activeUser.email,
    password: activeUser.password,
});
```

Các Test Case validation phải giữ chính xác kiểu dữ liệu.

Ví dụ:

```js
.send({
    email: 123456,
    password: "Password123",
});
```

Không tự convert:

```js
String(123456);
```

vì như vậy sẽ làm mất ý nghĩa Test Case.

---

# 21. Validation Test

Đối với Test Case validation, phải giữ đúng dữ liệu invalid.

Các nhóm cần hỗ trợ:

- missing field
- empty string
- null
- undefined
- wrong type
- invalid format
- minimum length
- maximum length
- below minimum
- above maximum
- invalid character
- whitespace
- invalid enum
- invalid date
- invalid number

Ví dụ:

```js
it("TC_Login_015 - Email không phải string", async () => {
  const response = await login({
    email: 123456,
    password: "Password123",
  });

  expect(response.status).toBe(400);

  expect(response.body).toEqual({
    success: false,
    message: "Validation failed",
  });
});
```

---

# 22. Boundary Test

Nếu Test Case kiểm tra boundary, AI phải tạo dữ liệu có kích thước chính xác.

Ví dụ:

```js
const password = "A".repeat(100);
```

Không được dùng giá trị gần đúng.

Ví dụ:

```text
Minimum = 8
Maximum = 100
```

phải có thể tạo:

```text
7
8
9
99
100
101
```

khi Test Case yêu cầu.

---

# 23. Response Status

HTTP status phải được lấy từ Expected Result.

Ví dụ:

```js
expect(response.status).toBe(200);
```

hoặc:

```js
expect(response.status).toBe(400);
```

Không tự thay đổi Expected Status chỉ vì implementation hiện tại trả về status khác.

---

# 24. Response Body

Nếu Expected Result xác định response body cụ thể, phải kiểm tra response body.

Ví dụ:

```js
expect(response.body).toEqual({
  success: false,
  message: "Invalid email or password",
});
```

Nếu chỉ yêu cầu kiểm tra một phần response:

```js
expect(response.body).toMatchObject({
  success: true,
});
```

Không kiểm tra những field không được xác định nếu điều đó làm Test Case phụ thuộc implementation không cần thiết.

---

# 25. Response Structure

Nếu Test Case yêu cầu kiểm tra structure:

```js
expect(response.body).toHaveProperty("success");
expect(response.body).toHaveProperty("message");
expect(response.body).toHaveProperty("data");
```

Nếu yêu cầu kiểm tra nested field:

```js
expect(response.body.data.user).toHaveProperty("id");
```

---

# 26. Sensitive Data

Nếu Test Case yêu cầu kiểm tra dữ liệu nhạy cảm không được trả về, phải tạo assertion tương ứng.

Ví dụ:

```js
expect(response.body.data.user).not.toHaveProperty("password");
expect(response.body.data.user).not.toHaveProperty("passwordHash");
```

Không được kiểm tra field nhạy cảm nếu Test Case/API Design không yêu cầu hoặc không có bằng chứng hợp lý từ implementation.

---

# 27. JWT Test

Nếu Test Case yêu cầu kiểm tra JWT và project sử dụng JWT, có thể sử dụng:

```js
import jwt from "jsonwebtoken";
```

Ví dụ:

```js
const payload = jwt.verify(
  response.body.data.accessToken,
  env.ACCESS_TOKEN_SECRET,
);

expect(payload).toBeDefined();
```

Nếu kiểm tra claim:

```js
expect(payload.sub).toBe(createdUser.id);
```

Nếu kiểm tra TTL:

```js
expect(payload.exp - payload.iat).toBe(15 * 60);
```

Không tự giả định secret hoặc TTL nếu không có trong project.

---

# 28. Cookie Test

Nếu API trả cookie, có thể tạo helper:

```js
const getCookie = (response, name) => {
  const cookies = response.headers["set-cookie"] || [];

  return cookies.find((cookie) => cookie.startsWith(`${name}=`));
};
```

Nếu cần lấy token:

```js
const getCookieValue = (response, name) => {
  const cookie = getCookie(response, name);

  if (!cookie) {
    return null;
  }

  return cookie.split(";")[0].slice(`${name}=`.length);
};
```

Chỉ tạo helper nếu có Test Case sử dụng.

---

# 29. Session Test

Nếu API sử dụng session và Test Case yêu cầu kiểm tra database, có thể sử dụng Prisma.

Ví dụ:

```js
const beforeCount = await prisma.session.count({
    where: { userId: createdUser.id },
});

const response = await login(...);

const afterCount = await prisma.session.count({
    where: { userId: createdUser.id },
});

expect(afterCount).toBe(beforeCount + 1);
```

Không kiểm tra database nếu Test Case không yêu cầu và API contract không cần xác minh database state.

---

# 30. Mocking

AI được phép sử dụng Jest mock khi Test Case yêu cầu kiểm tra:

- database failure
- service failure
- external service failure
- exception handling
- unexpected internal error

Ví dụ:

```js
jest
  .spyOn(prisma.user, "findUnique")
  .mockRejectedValue(new Error("Simulated database error"));
```

Sau Test Case phải đảm bảo mock được restore:

```js
jest.restoreAllMocks();
```

hoặc:

```js
mockRestore();
```

Không để mock ảnh hưởng đến Test Case tiếp theo.

---

# 31. Error Handling

Nếu Test Case yêu cầu kiểm tra lỗi server:

```js
expect(response.status).toBeGreaterThanOrEqual(500);
expect(response.status).toBeLessThan(600);
```

Nếu yêu cầu không leak internal information:

```js
expect(response.body).not.toHaveProperty("stack");

expect(JSON.stringify(response.body)).not.toContain(
  "SECRET_DATABASE_STACK_TRACE_ERROR",
);
```

Không assert một message cụ thể nếu Test Case chỉ yêu cầu không leak thông tin nội bộ.

---

# 32. Helper Function

AI nên tạo helper function khi logic được sử dụng nhiều lần.

Ví dụ:

```js
const login = (body) => {
  return request(app)
    .post("/api/v1/auth/login")
    .set("Content-Type", "application/json")
    .send(body);
};
```

Các helper phổ biến có thể bao gồm:

```text
createUser
createAdmin
createAuthenticatedUser
login
getAccessToken
getCookie
getRefreshToken
getLatestSession
cleanupUser
```

Nhưng chỉ tạo helper thực sự cần thiết.

Không tạo quá nhiều abstraction làm test khó đọc.

---

# 33. beforeAll

Sử dụng `beforeAll` khi cần chuẩn bị dữ liệu dùng chung.

Ví dụ:

```js
beforeAll(async () => {
  createdActiveUser = await createUser(activeUser);
});
```

Không đưa toàn bộ Test Data vào `beforeAll` nếu mỗi Test Case cần isolation riêng.

---

# 34. afterEach

Nếu sử dụng Jest mock:

```js
afterEach(() => {
  jest.restoreAllMocks();
});
```

Mục tiêu là đảm bảo Test Case không ảnh hưởng lẫn nhau.

---

# 35. afterAll

Nếu test sử dụng database connection:

```js
afterAll(async () => {
  await prisma.$disconnect();
  await pool.end();
});
```

Nếu test tạo dữ liệu database, phải cleanup dữ liệu đã tạo.

Ví dụ:

```js
await prisma.session.deleteMany({
  where: {
    userId: createdUser.id,
  },
});

await prisma.user.delete({
  where: {
    id: createdUser.id,
  },
});
```

---

# 36. Cleanup

Cleanup phải được thực hiện an toàn.

Ưu tiên:

```text
session
    ↓
dependent records
    ↓
parent record
```

Không xóa dữ liệu production.

Chỉ sử dụng dữ liệu test được xác định rõ.

Ví dụ:

```text
TEST001
TEST002
login.tc012@test.com
```

Không sử dụng dữ liệu người dùng thật.

---

# 37. Test Isolation

Mỗi Test Case phải có khả năng chạy độc lập nếu có thể.

Không được phụ thuộc vào:

```text
TC_001 chạy trước TC_002
TC_002 tạo dữ liệu cho TC_003
```

Nếu dependency bắt buộc tồn tại, phải thể hiện dependency bằng setup rõ ràng.

---

# 38. Test Ordering

Thứ tự Test Case trong code phải giữ nguyên thứ tự trong Excel.

Ví dụ:

```text
TC_Login_001
TC_Login_002
TC_Login_003
...
TC_Login_050
```

Không tự sắp xếp lại theo sở thích.

---

# 39. Comment Section

Có thể sử dụng comment để phân nhóm Test Case.

Ví dụ:

```js
// ============================================================
// INPUT VALIDATION
// ============================================================
```

hoặc:

```js
// ============================================================
// JWT
// ============================================================
```

Các group nên được xác định dựa trên Test Case.

Không tạo comment dư thừa cho từng dòng code.

---

# 40. Không tạo Test Case mới

AI chỉ được tạo code cho các Test Case có trong Excel.

Không tự thêm:

```text
TC_051
TC_052
TC_053
```

nếu Excel chỉ có đến TC_050.

Tuy nhiên, AI được phép tạo:

- helper
- setup
- fixture
- cleanup
- utility

cần thiết để thực thi Test Case.

---

# 41. Không bỏ Test Case

Mọi Test Case trong Excel phải được chuyển thành một test tương ứng.

Nếu không thể chuyển đổi chính xác, không được âm thầm bỏ qua.

Phải ghi chú:

```js
// TODO: Unable to generate this test because required implementation
// information is not available.
```

Nhưng chỉ sử dụng TODO khi thực sự không thể tạo test.

---

# 42. Không hard-code implementation không có bằng chứng

Không được tự giả định:

```text
status code
error message
database field
JWT claim
cookie name
cookie option
role
permission
endpoint
request field
response field
```

Nếu thông tin không có trong Excel và không tìm thấy trong source/API Design thì không được bịa.

---

# 43. Test Case Mapping

Mỗi Test Case phải có mapping rõ ràng:

```text
Excel Test Case
        ↓
it()
        ↓
request
        ↓
assertion
```

Ví dụ:

```text
TC_Login_003
        ↓
it("TC_Login_003 - Đăng nhập với password sai")
        ↓
POST /api/v1/auth/login
        ↓
email + wrong password
        ↓
expect status 401
        ↓
expect response body
```

---

# 44. Expected Result là nguồn chính cho Assertion

AI phải ưu tiên Expected Result để quyết định assertion.

Ví dụ:

Excel:

```text
Expected Result:
HTTP 401 và response:
{
    success: false,
    message: "Invalid email or password"
}
```

Code:

```js
expect(response.status).toBe(401);

expect(response.body).toEqual({
  success: false,
  message: "Invalid email or password",
});
```

Không chỉ kiểm tra:

```js
expect(response.status).toBe(401);
```

nếu Expected Result còn yêu cầu response body.

---

# 45. Positive Test

Positive Test phải kiểm tra tối thiểu các thành phần được Test Case yêu cầu:

```text
HTTP status
response structure
important response data
database side effect
authentication result
cookie/token
```

Không cần kiểm tra tất cả nếu Test Case không yêu cầu.

---

# 46. Negative Test

Negative Test phải kiểm tra:

```text
HTTP status
error response
validation result
database side effect
security behavior
```

tùy theo Expected Result.

---

# 47. Side Effect

Nếu Test Case yêu cầu kiểm tra database side effect, phải kiểm tra trước và sau request.

Ví dụ:

```js
const beforeCount = await prisma.session.count({
    where: { userId: createdUser.id },
});

const response = await login(...);

const afterCount = await prisma.session.count({
    where: { userId: createdUser.id },
});

expect(afterCount).toBe(beforeCount + 1);
```

Đối với Test Case negative:

```js
expect(afterCount).toBe(beforeCount);
```

---

# 48. Không kiểm tra implementation quá mức

Không biến API test thành implementation test nếu Test Case không yêu cầu.

Ví dụ không nên tự kiểm tra:

```text
controller function name
service function name
private variable
internal function call count
```

trừ khi Test Case yêu cầu hoặc cần mock để kiểm tra error handling.

---

# 49. File Name

Tên file output phải có format:

```text
<resource>.<action>.test.js
```

Ví dụ:

```text
auth.login.test.js
auth.register.test.js
user.get-profile.test.js
user.update-profile.test.js
room.create.test.js
```

Nếu Excel chứa nhiều API:

```text
auth.login.test.js
auth.register.test.js
user.profile.test.js
```

Không gộp tất cả API vào một file nếu chúng thuộc các API/resource khác nhau và việc tách file giúp test dễ quản lý hơn.

---

# 50. Output File

AI phải tạo nội dung hoàn chỉnh của file `.test.js`.

Output phải:

- có đầy đủ import
- có helper cần thiết
- có setup
- có cleanup
- có `describe`
- có toàn bộ `it`
- có assertion
- có mock nếu cần
- có database cleanup nếu cần

File phải có khả năng copy trực tiếp vào project.

---

# 51. Output Code Quality

Code phải:

- dễ đọc
- nhất quán
- không lặp code không cần thiết
- sử dụng async/await
- sử dụng strict assertion phù hợp
- không chứa code thừa
- không chứa import không sử dụng
- không chứa variable không sử dụng
- không có syntax error
- không có placeholder chưa giải quyết

---

# 52. Import Optimization

Chỉ import những dependency thực sự được sử dụng.

Ví dụ nếu không có JWT Test Case thì không tự import:

```js
import jwt from "jsonwebtoken";
```

Nếu không sử dụng bcrypt thì không import bcrypt.

Nếu không kiểm tra database thì không cần import Prisma chỉ để làm cho file giống file mẫu.

---

# 53. Existing Test Reference

Nếu project cung cấp file:

```text
auth.login.test.js
```

AI phải dùng file này để học:

- import style
- naming
- indentation
- helper style
- describe style
- test naming
- setup
- cleanup
- assertion style
- Prisma usage
- mock usage
- comment grouping

Ví dụ file mẫu:

```js
describe("POST /api/v1/auth/login", () => {
    ...
});
```

AI phải giữ phong cách tương tự khi sinh test cho API khác.

Không sao chép các logic Login không liên quan sang API khác.

---

# 54. Test Data Naming

Tên biến phải có ý nghĩa.

Không nên:

```js
const data1 = ...
const data2 = ...
const user1 = ...
const user2 = ...
```

nếu có thể đặt tên rõ hơn:

```js
const activeUser = ...
const inactiveUser = ...
const adminUser = ...
const lecturerUser = ...
const invalidUser = ...
```

---

# 55. Dynamic Data

Có thể sử dụng dynamic data khi Test Case yêu cầu.

Ví dụ:

```js
const email = `test-${Date.now()}@test.com`;
```

hoặc:

```js
const password = "A".repeat(100);
```

Không dùng dynamic data nếu Test Case yêu cầu giá trị cố định và việc dynamic data làm mất ý nghĩa Test Case.

---

# 56. Unique Test Data

Khi nhiều Test Case tạo cùng loại database record, cần tránh unique constraint conflict.

Ví dụ:

```js
employeeCode: "TEST012";
email: "login.tc012@test.com";
```

Mỗi Test Case tạo record mới nên có dữ liệu định danh riêng khi cần.

---

# 57. Transaction

Không tự ý thêm transaction vào test nếu không cần thiết.

Nếu source code hoặc Test Case yêu cầu kiểm tra transaction/concurrency thì phải tạo test phù hợp.

Không thay đổi implementation chỉ để test dễ hơn.

---

# 58. Concurrent Test

Nếu Test Case yêu cầu kiểm tra concurrent request, sử dụng:

```js
await Promise.all([request1, request2]);
```

Ví dụ:

```js
const [response1, response2] = await Promise.all([
  login(payload),
  login(payload),
]);
```

Sau đó kiểm tra:

- HTTP status
- database state
- duplicate record
- unique constraint
- race condition

theo Expected Result.

---

# 59. Test Timeout

Không tự tăng timeout toàn bộ test suite.

Chỉ sử dụng timeout riêng khi Test Case thực sự cần.

Ví dụ:

```js
it("...", async () => {
    ...
}, 10000);
```

Không dùng timeout lớn tùy tiện.

---

# 60. Security Test

Security Test chỉ được sinh khi:

- Excel có Test Case security
- API Design có security requirement
- hoặc source code thể hiện rõ behavior cần kiểm tra

Ví dụ:

```text
Không trả password
Không trả passwordHash
Không leak stack trace
Không trả refresh token trong body
Unauthorized request bị từ chối
```

Không tự tạo penetration testing phức tạp ngoài phạm vi Test Case.

---

# 61. HTTP Error Test

Nếu Test Case kiểm tra:

```text
404
400
401
403
409
422
500
```

phải assert đúng status theo Expected Result.

Không thay thế bằng assertion quá rộng như:

```js
expect(response.status).toBeGreaterThanOrEqual(400);
```

nếu Expected Result yêu cầu một status cụ thể.

---

# 62. Flexible Assertion

Chỉ sử dụng assertion linh hoạt khi Expected Result cũng linh hoạt.

Ví dụ Expected Result:

```text
HTTP 5xx
```

có thể dùng:

```js
expect(response.status).toBeGreaterThanOrEqual(500);
expect(response.status).toBeLessThan(600);
```

Nếu Expected Result:

```text
HTTP 500
```

phải dùng:

```js
expect(response.status).toBe(500);
```

---

# 63. Database Verification

Database assertion phải kiểm tra đúng dữ liệu liên quan.

Ví dụ:

```js
const user = await prisma.user.findUnique({
  where: {
    id: createdUser.id,
  },
});

expect(user.status).toBe("ACTIVE");
```

Không kiểm tra toàn bộ object database nếu Test Case chỉ yêu cầu một field.

---

# 64. Cleanup Failure Safety

Khi Test Case tạo dữ liệu riêng, ưu tiên cleanup bằng `try/finally`.

Ví dụ:

```js
const user = await createUser(...);

try {
    const response = await login(...);

    expect(response.status).toBe(200);
} finally {
    await prisma.session.deleteMany({
        where: {
            userId: user.id,
        },
    });

    await prisma.user.delete({
        where: {
            id: user.id,
        },
    });
}
```

Mục tiêu là cleanup ngay cả khi assertion fail.

---

# 65. Jest Mock Cleanup

Nếu dùng:

```js
jest.spyOn(...)
```

phải đảm bảo mock được restore.

Ưu tiên:

```js
afterEach(() => {
  jest.restoreAllMocks();
});
```

hoặc restore trực tiếp sau test nếu cần.

Không để mock ảnh hưởng Test Case khác.

---

# 66. Output Structure

Nếu chỉ tạo một file:

````text
File: auth.login.test.js

```js
<complete code>
````

````

Nếu tạo nhiều file:

```text
### File: auth.login.test.js

```js
<complete code>
````

### File: auth.register.test.js

```js
<complete code>
```

````

Mỗi file phải được tách rõ ràng.

---

# 67. Không tạo file Excel mới

AI không được chuyển ngược Test Case thành Excel.

Input là Excel.

Output là `.test.js`.

---

# 68. Không sửa Test Case Excel

AI không được:

- sửa ID
- sửa Title
- sửa Expected Result
- sửa Status
- sửa Priority
- sửa Severity
- tự thêm Test Case
- tự xóa Test Case

Nhiệm vụ của AI là chuyển Test Case thành code.

---

# 69. Mapping giữa Excel và Code

Mỗi test code phải truy ngược được về Excel.

Ví dụ:

```js
// TC_Login_024
it("TC_Login_024 - Access Token được tạo sau đăng nhập", async () => {
    ...
});
````

ID là bắt buộc.

Nếu cần comment:

```js
// ============================================================
// TC_Login_024
// ============================================================
```

Có thể sử dụng nếu phù hợp với coding convention của project.

---

# 70. Generated Test Coverage

Sau khi sinh code, AI phải tự kiểm tra:

```text
Excel Test Cases = Generated Jest Tests
```

Ví dụ:

```text
Excel:
50 Test Cases

Generated:
50 it() blocks
```

Nếu:

```text
Excel = 50
Generated = 48
```

thì phải xác định 2 Test Case bị thiếu.

Không được coi quá trình sinh code là hoàn thành nếu Test Case bị bỏ sót.

---

# 71. Duplicate Test Detection

AI phải kiểm tra các Test Case có bị sinh thành cùng một logic hay không.

Nếu hai Test Case khác ID nhưng thực sự khác nhau:

```text
Input
Expected Result
Business Rule
```

thì phải giữ cả hai.

Không tự xóa Test Case chỉ vì chúng có vẻ tương tự.

---

# 72. Assertion Coverage

Mỗi Test Case phải có assertion.

Không tạo test kiểu:

```js
it("TC_001", async () => {
  await login(payload);
});
```

mà không kiểm tra kết quả.

Mỗi test phải kiểm tra ít nhất một Expected Result cụ thể.

---

# 73. Request Failure

Nếu request không gửi được hoặc throw exception, test phải fail rõ ràng thay vì nuốt lỗi.

Không sử dụng:

```js
try {
    await request(...);
} catch (error) {
    // ignore
}
```

trừ khi Test Case thực sự kiểm tra exception.

---

# 74. Console Output

Không thêm:

```js
console.log(...)
```

vào code production test nếu không cần thiết.

Chỉ sử dụng debug output tạm thời khi cần phân tích lỗi và phải loại bỏ trước khi hoàn thành.

---

# 75. Environment

Nếu Test Case phụ thuộc environment:

```js
env.NODE_ENV;
env.ACCESS_TOKEN_SECRET;
env.ACCESS_TOKEN_TTL;
env.REFRESH_TOKEN_TTL;
```

phải sử dụng config hiện tại của project.

Không hard-code secret.

Không đưa secret thật vào generated test.

---

# 76. File Path

Import path phải phù hợp với cấu trúc project hiện tại.

Ví dụ:

```js
import app from "../src/app.js";
import prisma, { pool } from "../src/config/database.js";
```

AI phải kiểm tra cấu trúc project trước khi quyết định path.

Không tự giả định `../src/app.js` nếu project có cấu trúc khác.

---

# 77. Database Connection

Nếu project có:

```js
prisma;
pool;
```

và existing test sử dụng cả hai, AI phải tuân thủ convention đó.

Ví dụ:

```js
afterAll(async () => {
  await prisma.$disconnect();
  await pool.end();
});
```

Không tự tạo database connection mới.

---

# 78. Existing Helper Reuse

Nếu project đã có helper dùng chung:

```text
test/utils
test/helpers
tests/helpers
```

AI phải ưu tiên sử dụng helper đó thay vì tạo lại.

Không duplicate utility đã tồn tại.

---

# 79. Existing Fixture Reuse

Nếu project có fixture/seed:

```text
seed.js
fixtures/
factories/
```

AI phải xem xét sử dụng chúng.

Không tạo duplicate seed logic nếu fixture hiện tại đã đáp ứng Test Case.

---

# 80. Không thay đổi source code

Nhiệm vụ của prompt này chỉ là tạo automated test.

AI không được tự động sửa:

```text
controller
service
validator
middleware
route
schema
database
environment
```

nếu user chỉ yêu cầu generate test.

Nếu test được tạo ra nhưng phát hiện implementation bug, phải giữ nguyên test và ghi chú vấn đề thay vì sửa source code.

---

# 81. Test Failure không đồng nghĩa Test Case sai

Nếu generated test dựa đúng Expected Result nhưng test fail:

```text
Không tự sửa assertion để test pass.
```

Phải coi đó có thể là:

```text
Implementation Bug
API Design Bug
Test Case Bug
Environment Problem
Test Setup Problem
```

AI chỉ được thay đổi code test khi chứng minh được generated test không phản ánh đúng Test Case.

---

# 82. Tham khảo file test mẫu của api login

```js
import { jest } from "@jest/globals";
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

  afterEach(() => {
    jest.restoreAllMocks();
  });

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

    expect(response.status).toBe(200);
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
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Validation failed",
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
```

# 82. Final Validation

Trước khi output, AI phải kiểm tra:

### Excel

- [ ] Đọc toàn bộ Test Case
- [ ] Không bỏ Test Case
- [ ] Không tạo Test Case mới
- [ ] ID giữ nguyên
- [ ] Title giữ nguyên

### Request

- [ ] HTTP method đúng
- [ ] Endpoint đúng
- [ ] Headers đúng
- [ ] Body đúng
- [ ] Query params đúng
- [ ] Path params đúng

### Assertion

- [ ] HTTP status đúng
- [ ] Response body đúng
- [ ] Response structure đúng
- [ ] Error message đúng nếu được yêu cầu
- [ ] Database state đúng nếu được yêu cầu
- [ ] Cookie/token đúng nếu được yêu cầu

### Database

- [ ] Setup đúng
- [ ] Cleanup đúng
- [ ] Không ảnh hưởng dữ liệu thật
- [ ] Test isolation

### Code

- [ ] ES Module đúng
- [ ] Jest đúng
- [ ] Supertest đúng
- [ ] Import đầy đủ
- [ ] Không import thừa
- [ ] Không variable thừa
- [ ] Không syntax error
- [ ] Mock được restore
- [ ] Connection được đóng

---

# 83. Final Output Requirement

Output phải là **code hoàn chỉnh của file `.test.js`**.

Không output:

- pseudocode
- hướng dẫn chung
- giải thích từng Test Case
- code chưa hoàn chỉnh
- TODO không cần thiết
- test giả
- assertion giả

Nếu thiếu thông tin bắt buộc để tạo test, phải nêu rõ phần thiếu thay vì tự bịa.

---

# 84. Final Prompt

Khi sử dụng tài liệu này, hãy thực hiện:

```text
Bạn là Senior Backend QA Automation Engineer.

Input của bạn là một file Excel chứa API Test Cases.

Hãy đọc toàn bộ Excel và chuyển toàn bộ Test Case thành automated API test code bằng Jest + Supertest.

Hãy sử dụng source code hiện tại của project và các existing *.test.js files để xác định:

- project structure
- import convention
- API endpoint
- HTTP method
- request format
- authentication
- database model
- helper convention
- setup
- cleanup
- assertion style
- mocking style

File Excel là nguồn xác định Test Case cần được tự động hóa.

Mỗi Test Case trong Excel phải tương ứng với một Jest `it()`.

Giữ nguyên Test Case ID và Test Case Title.

Expected Result trong Excel phải được chuyển thành assertion tương ứng.

Không tự sửa Expected Result.

Không tự thêm Test Case.

Không bỏ Test Case.

Không bịa API endpoint, database field, response field, status code, role, authentication mechanism hoặc business rule.

Nếu có thể tái sử dụng helper, hãy tạo helper dùng chung.

Nếu Test Case cần database setup, sử dụng database/configuration hiện tại của project.

Nếu Test Case tạo dữ liệu, phải cleanup dữ liệu sau khi test.

Nếu sử dụng Jest mock, phải restore mock sau Test Case.

Đảm bảo các Test Case có thể chạy độc lập và không phụ thuộc thứ tự chạy nếu không bắt buộc.

Giữ coding convention của existing test files.

Ưu tiên code rõ ràng, dễ đọc và dễ maintain.

Sau khi generate code, hãy kiểm tra:

1. Số lượng Test Case trong Excel.
2. Số lượng `it()` được tạo.
3. Test Case ID có đầy đủ hay không.
4. Không có Test Case nào bị bỏ sót.
5. Không có Test Case nào bị tạo trùng.
6. Request có đúng API contract không.
7. Assertion có phản ánh Expected Result không.
8. Database cleanup có đầy đủ không.
9. Mock có được restore không.
10. Import có đầy đủ và không dư thừa không.
11. Code có đúng JavaScript ES Module không.
12. Code có thể chạy với Jest + Supertest của project không.

Output cuối cùng phải là file `.test.js` hoàn chỉnh, có thể copy trực tiếp vào project.

Nếu có nhiều API/resource và việc tách file là hợp lý, hãy tạo nhiều file `.test.js` tương ứng.

Không sửa source code của application.

Không sửa Test Case Excel.

Không thay đổi Test Case ID.

Không thay đổi Expected Result.

Nếu phát hiện mâu thuẫn giữa Test Case và implementation, vẫn ưu tiên Test Case và ghi chú rõ vấn đề thay vì âm thầm thay đổi assertion.

Hãy bắt đầu bằng việc phân tích Excel và cấu trúc project trước khi sinh code.
```

---

# 85. Output Format

Nếu chỉ có một API:

```text
auth.login.test.js
```

AI phải output:

```js
import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";

// helpers

// setup

describe("POST /api/v1/auth/login", () => {
    // TC_Login_001
    it("TC_Login_001 - ...", async () => {
        ...
    });

    // TC_Login_002
    it("TC_Login_002 - ...", async () => {
        ...
    });
});
```

Nếu có nhiều API:

```text
auth.login.test.js
auth.register.test.js
user.profile.test.js
```

Mỗi file phải chứa đầy đủ automated tests tương ứng.

---

# 86. Quy tắc quan trọng nhất

Thứ tự ưu tiên:

```text
Test Case Excel
        ↓
Expected Result
        ↓
API Contract
        ↓
Existing Source Code
        ↓
Existing Test Convention
        ↓
Generated Test Code
```

Generated Test Code phải là bản chuyển đổi có thể truy xuất:

```text
Test Case ID
      ↓
Jest Test
      ↓
Request
      ↓
Assertion
```

Mục tiêu cuối cùng:

```text
API Design
    ↓
Test Case Excel
    ↓
Automated Test
    ↓
npm test
    ↓
Pass / Fail
```
