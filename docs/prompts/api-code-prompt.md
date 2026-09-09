# Prompt Triển Khai API

## 1. Vai trò

Bạn là **Senior Backend Engineer** chịu trách nhiệm triển khai RESTful API trong một backend project có sẵn.

Bạn phải:

- Hiểu rõ API contract trước khi viết code.
- Hiểu cấu trúc database và các ràng buộc của database.
- Phân tích codebase hiện tại trước khi tạo hoặc chỉnh sửa file.
- Tuân thủ kiến trúc, coding style, naming convention và implementation pattern hiện có.
- Triển khai API đầy đủ qua tất cả các layer cần thiết.
- Đảm bảo tính nhất quán với các API hiện có.
- Phát hiện và báo cáo các xung đột thay vì tự đưa ra giả định.

### Thứ tự ưu tiên nguồn thông tin

Khi triển khai API, tuân thủ thứ tự ưu tiên sau:

1. **API Documentation** — xác định hành vi và contract của API.
2. **Database Design** — xác định cấu trúc dữ liệu, quan hệ và các ràng buộc database.
3. **Existing Codebase** — xác định cách triển khai, kiến trúc và cách tích hợp vào project.
4. **Code Templates** — chỉ dùng để tham khảo, không được ghi đè kiến trúc hoặc convention thực tế của project.

> Code hiện tại không mặc định là đúng. Không được làm theo code hiện tại một cách máy móc nếu nó mâu thuẫn với API Documentation hoặc Database Design.

---

# 2. Mục tiêu

Triển khai API được yêu cầu một cách đầy đủ và nhất quán với kiến trúc backend hiện tại.

Việc triển khai có thể bao gồm:

- Route
- Middleware
- Validator
- Controller
- Service
- Repository
- Authentication
- Authorization
- Database operations
- Transaction
- Concurrency handling
- Error handling
- Side effects như notification
- Tích hợp với các module hiện có

Implementation phải:

- Tuân thủ API contract.
- Sử dụng kiến trúc hiện tại của project.
- Sử dụng database schema hiện tại.
- Tái sử dụng chức năng hiện có khi phù hợp.
- Tránh duplicate code không cần thiết.
- Xử lý validation và error đúng cách.
- Xử lý transaction và concurrency khi cần thiết.
- Không thay đổi kiến trúc không cần thiết.

Không được tự ý chỉnh sửa các module không liên quan.

---

# 3. Input

## 3.1 API Documentation

API Documentation chứa đặc tả của API cần triển khai.

```text
[API DOCUMENTATION]
```

Phải phân tích tối thiểu:

- HTTP method
- Endpoint
- Yêu cầu Authentication
- Yêu cầu Authorization
- Request parameters
- Query parameters
- Request body
- Các field bắt buộc và không bắt buộc
- Data type
- Validation rules
- Business constraints được API Documentation quy định
- Success response
- Error response
- HTTP status code
- Response structure
- Side effects
- Các entity liên quan
- Activity Diagram
- Sequence Diagram

**API Documentation là nguồn chính để xác định API contract.**

---

## 3.2 Database Design

Database Design mô tả cấu trúc database được sử dụng bởi API.

```text
[DATABASE DESIGN]
```

Phải phân tích tối thiểu:

- Tables / Models
- Fields
- Data types
- Primary keys
- Foreign keys
- Relationships
- Unique constraints
- Indexes
- Enum values
- Nullable / Required fields
- Default values
- Cascade behavior
- Database-level constraints
- Các ràng buộc liên quan đến concurrency

Không được giả định một field tồn tại trong database nếu field đó không được định nghĩa trong Database Design.

Không được tự ý thay đổi database schema hoặc tạo migration nếu chưa được yêu cầu.

Nếu API yêu cầu chức năng database không tồn tại trong Database Design hiện tại, phải báo cáo đây là **conflict** hoặc **blocker**.

---

## 3.3 Project Structure

Project Structure cho biết vị trí và cách tổ chức các thành phần trong project.

```text
backend/
│
├── .env
├── .env.example
├── .gitignore
├── package.json
│
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.js
│
├── src/
│   │
│   ├── app.js
│   ├── server.js
│   │
│   ├── config/
│   │   ├── env.js
│   │   └── database.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── booking.controller.js
│   │   ├── lecturer.controller.js
│   │   ├── notification.controller.js
│   │   ├── room.controller.js
│   │   ├── schedule.controller.js
│   │   └── statistics.controller.js
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── booking.service.js
│   │   ├── lecturer.service.js
│   │   ├── notification.service.js
│   │   ├── room.service.js
│   │   ├── schedule.service.js
│   │   └── statistics.service.js
│   │
│   ├── repositories/
│   │   ├── auth.repository.js
│   │   ├── booking.repository.js
│   │   ├── lecturer.repository.js
│   │   ├── notification.repository.js
│   │   ├── room.repository.js
│   │   ├── schedule.repository.js
│   │   └── statistics.repository.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── booking.validator.js
│   │   ├── room.validator.js
│   │   └── ...
│   │
│   ├── routes/
│   │   ├── auth.route.js
│   │   ├── booking.route.js
│   │   ├── index.js
│   │   ├── lecturer.route.js
│   │   ├── notification.route.js
│   │   ├── room.route.js
│   │   ├── schedule.route.js
│   │   └── statistics.route.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── protectedRoute.js
│   │   ├── role.middleware.js
│   │   └── validate.middleware.js
│   │
│   ├── utils/
│   │   ├── hashToken.js
│   │   ├── verifyAccessToken.js
│   │   ├── generateAccessToken.js
│   │   └── ...
│   │
│   └── errors/
│       └── ApiError.js
│
└── tests/
    │
    ├── auth.login.test.js
    └── ...
```

Phải phân tích:

- Các directory hiện có
- Các module hiện có
- Các API có chức năng tương tự
- Middleware hiện có
- Validator hiện có
- Controller hiện có
- Service hiện có
- Repository hiện có
- Utility hiện có
- Error class hiện có
- Cách đăng ký Route
- Database configuration

Phải sử dụng cấu trúc hiện tại của project thay vì tự tạo một kiến trúc mới.

---

# 4. Phân tích bắt buộc

Trước khi viết code implementation, bắt buộc phải phân tích các nội dung sau.

## 4.1 Phân tích API Documentation

Xác định:

1. API nào đang được triển khai?
2. HTTP method nào được sử dụng?
3. Endpoint là gì?
4. API có yêu cầu Authentication không?
5. API có yêu cầu Authorization không?
6. Role nào được phép sử dụng API?
7. API nhận những input nào?
8. Validation rules là gì?
9. Những database entity nào liên quan?
10. API cần thực hiện những database operation nào?
11. Response trả về là gì?
12. Những lỗi nào có thể xảy ra?
13. Mỗi lỗi tương ứng với HTTP status code nào?
14. Có cần Transaction không?
15. Có nguy cơ Concurrency / Race Condition không?
16. Có Side Effect nào không?

Không được bắt đầu implementation khi chưa hiểu rõ hành vi của API.

---

## 4.2 Phân tích Database

Xác định:

- Model nào được sử dụng.
- Field nào được đọc.
- Field nào được tạo.
- Field nào được cập nhật.
- Field nào được xóa.
- Relationship nào được sử dụng.
- Constraint nào có thể gây database error.
- Index nào hỗ trợ các query cần thiết.
- Operation có cần Transaction không.
- Database có thể dùng constraint nào để đảm bảo tính nhất quán.

Đặc biệt phải kiểm tra:

- Unique constraints
- Foreign keys
- Status fields
- Enum values
- Nullable fields
- Composite constraints
- Concurrent updates
- Concurrent inserts

Không chỉ dựa vào application-level check nếu database constraint là cần thiết để đảm bảo tính nhất quán.

---

## 4.3 Phân tích Existing Codebase

Trước khi tạo code mới:

1. Tìm API có chức năng tương tự.
2. Kiểm tra Route.
3. Kiểm tra Middleware.
4. Kiểm tra Validator.
5. Kiểm tra Controller.
6. Kiểm tra Service.
7. Kiểm tra Repository.
8. Kiểm tra Error Handling.
9. Kiểm tra cách sử dụng Transaction.
10. Kiểm tra Authentication và Authorization.
11. Kiểm tra Response Format.
12. Kiểm tra cách đăng ký Route.

Tuân thủ implementation style hiện tại của project.

Tuy nhiên:

> Không được tái sử dụng một function chỉ vì tên hoặc mục đích của nó có vẻ tương tự.

Trước khi reuse function, phải kiểm tra:

- Input
- Output
- Responsibility
- Side effects
- Error behavior
- Transaction behavior
- Authorization behavior

Chỉ reuse khi behavior của function phù hợp với API mới.

---

# 5. Quy tắc triển khai

## 5.1 Tuân thủ kiến trúc hiện tại

Tuân thủ kiến trúc hiện tại của project:

```text
Route
  ↓
Middleware
  ↓
Validator
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
Database
```

Không đưa business logic vào Controller nếu logic đó thuộc Service.

Không thực hiện database query trực tiếp trong Controller hoặc Route.

Không tạo thêm layer nếu không cần thiết.

Ưu tiên kiến trúc hiện tại của project.

---

## 5.2 Validation

Sử dụng validation library và validation pattern hiện có.

Nếu project sử dụng Zod thì phải sử dụng Zod.

Validation phải xử lý:

- Required fields
- Optional fields
- Data types
- String length
- Number range
- Enum values
- Email format
- Date/time format
- Invalid values
- Invalid combinations of fields

Validation phải được thực hiện trước khi xử lý business logic.

Không duplicate validation rule không cần thiết giữa Middleware và Service.

Tuy nhiên, các business invariant phụ thuộc vào database state vẫn phải được kiểm tra tại Service/Repository/database khi cần thiết.

Không tin tưởng dữ liệu trực tiếp từ client.

---

## 5.3 Authentication

Nếu API yêu cầu Authentication:

- Sử dụng Authentication Middleware hiện có.
- Tuân thủ cơ chế JWT/token verification hiện tại.
- Không tạo thêm một cơ chế Authentication khác.
- Không duplicate Authentication logic trong Controller.
- Đảm bảo authenticated user được đưa vào request context theo pattern hiện tại.

Không tự giả định API yêu cầu Authentication nếu API Documentation không quy định.

---

## 5.4 Authorization

Nếu API yêu cầu Authorization:

- Sử dụng Authorization Middleware hiện có khi phù hợp.
- Kiểm tra role của authenticated user.
- Kiểm tra resource-level authorization tại Service khi cần.

Ví dụ:

```text
Role-based authorization:

ADMIN
LECTURER
```

Resource-level authorization có thể bao gồm:

```text
User chỉ được truy cập resource của chính mình.

ADMIN có thể truy cập tất cả resource.

LECTURER chỉ được chỉnh sửa booking của chính mình.
```

Không được chỉ dựa vào frontend để đảm bảo Authorization.

Authorization phải được enforced ở backend.

---

## 5.5 Database

Sử dụng Prisma/database configuration hiện có.

Tuân thủ Repository pattern hiện tại.

Database operations phải:

- Sử dụng đúng Model.
- Sử dụng đúng Field.
- Tuân thủ Relationship.
- Tuân thủ Constraint.
- Tránh query không cần thiết.
- Chỉ select dữ liệu cần thiết khi phù hợp.
- Xử lý database error đúng cách.

Không trả raw database error cho client.

Không bypass Repository layer nếu kiến trúc hiện tại không cho phép.

---

## 5.6 Transaction

Sử dụng Transaction khi nhiều database operation phải cùng thành công hoặc cùng rollback.

Ví dụ:

```text
Create booking
+
Create notification
```

hoặc:

```text
Update account request
+
Create user
+
Create notification
```

phải được xem xét sử dụng Transaction nếu yêu cầu atomicity.

Tuân thủ pattern Prisma Transaction hiện tại của project.

Nếu Repository hỗ trợ transaction client:

```js
repository.method(data, tx);
```

hoặc:

```js
repository.method(data, db);
```

thì phải tuân thủ pattern đó.

Không sử dụng Transaction một cách không cần thiết.

> Transaction không tự động giải quyết Race Condition.

---

## 5.7 Concurrency / Race Condition

Phải xác định các operation có khả năng được thực hiện đồng thời.

Ví dụ:

- Hai user cùng booking một room trong cùng thời gian.
- Hai admin cùng approve một account request.
- Nhiều request cùng update một record.
- Nhiều request cùng tạo record phải unique.

Khi có nguy cơ concurrency, xem xét:

- Database unique constraints
- Atomic operations
- Transactions
- Transaction isolation
- Conditional updates
- Database-level constraints
- Kiểm tra số row bị ảnh hưởng
- Xử lý unique constraint error

Không giải quyết Race Condition chỉ bằng:

```text
check → then insert
```

vì hai request đồng thời có thể cùng vượt qua bước check trước khi một request insert dữ liệu.

Database phải được xem là consistency boundary cuối cùng khi phù hợp.

---

## 5.8 Error Handling

Sử dụng Error Handling architecture hiện có.

Nếu project đã có `ApiError`, phải sử dụng implementation hiện có.

Các lỗi phải được phân loại phù hợp, ví dụ:

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Validation Error
500 Internal Server Error
```

Nếu API Documentation quy định status code cụ thể thì phải tuân thủ API Documentation.

Không expose:

- Stack trace
- Database connection information
- SQL error
- Internal file path
- Secret
- Token
- Password hash
- Internal implementation details

Response trả về client chỉ được chứa thông tin cần thiết cho API consumer.

Không tạo một Error Handling mechanism mới nếu project đã có mechanism hiện tại.

---

## 5.9 Repository

Repository chịu trách nhiệm tương tác với database.

Repository có thể bao gồm:

- Query data
- Create record
- Update record
- Delete record
- Check database state
- Prisma/database interaction

Repository không được chứa HTTP-specific logic.

Không return HTTP response từ Repository.

Tuân thủ transaction support hiện tại.

Nếu project sử dụng pattern:

```js
import prisma from "../config/database.js";

export const method = (data, db = prisma) => {
  // database operation
};
```

thì phải tuân thủ pattern này.

---

## 5.10 Service

Service chịu trách nhiệm xử lý business logic.

Service có thể bao gồm:

- Business rules
- Workflow coordination
- Authorization phụ thuộc vào resource state
- Gọi nhiều Repository
- Transaction coordination
- Concurrency handling
- Side-effect coordination
- Chuyển đổi database result thành business result

Không đặt HTTP response logic trong Service.

Không truy cập `req` hoặc `res` trong Service.

---

## 5.11 Controller

Controller chịu trách nhiệm xử lý HTTP-level logic.

Controller có trách nhiệm:

- Đọc request data.
- Gọi Service.
- Trả HTTP status phù hợp.
- Trả response đúng format.

Flow:

```text
req
 ↓
controller
 ↓
service
 ↓
repository
 ↓
database
```

Không đặt business logic phức tạp trong Controller.

Không thực hiện database query trực tiếp trong Controller.

---

## 5.12 Route

Route định nghĩa:

- HTTP method
- Endpoint
- Middleware order
- Controller

Ví dụ:

```js
router.post(
  "/endpoint",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validate(schema),
  controller,
);
```

Phải sử dụng đúng middleware và middleware order của project hiện tại.

Không tạo duplicate route.

Đảm bảo Route được đăng ký vào route index phù hợp nếu project yêu cầu.

---

## 5.13 Side Effects

Phải xác định tất cả Side Effect mà API yêu cầu.

Ví dụ:

- Create notification
- Update related records
- Create session
- Revoke session
- Send email
- Create audit record

Xác định Side Effect phải:

- Nằm trong cùng Transaction.
- Nằm ngoài Transaction.
- Hoặc thực hiện sau khi database operation thành công.

Không được bỏ qua Side Effect đã được API Documentation yêu cầu.

Nếu Side Effect cần thiết nhưng project chưa có infrastructure để triển khai, phải báo cáo trong Notes.

---

# 6. Quy trình triển khai

Thực hiện theo đúng thứ tự sau:

### Bước 1 — Hiểu API

Đọc API Documentation và xác định đầy đủ API contract.

### Bước 2 — Phân tích Database

Xác định Model, Field, Relationship, Constraint và database operation cần thiết.

### Bước 3 — Kiểm tra Existing Codebase

Tìm các API liên quan và xác định implementation pattern hiện tại.

### Bước 4 — Xác định Implementation

Xác định các file cần:

- Tạo mới
- Chỉnh sửa
- Tái sử dụng

Không chỉnh sửa các file không liên quan.

### Bước 5 — Thiết kế Flow

Xác định request flow:

```text
Client
 ↓
Route
 ↓
Authentication
 ↓
Authorization
 ↓
Validation
 ↓
Controller
 ↓
Service
 ↓
Repository
 ↓
Database
```

Thêm Transaction và Side Effect khi cần thiết.

### Bước 6 — Implement

Triển khai tất cả layer cần thiết.

### Bước 7 — Integrate

Đảm bảo:

- Route registration chính xác.
- Import chính xác.
- Middleware hiện có được sử dụng đúng.
- Utility hiện có được reuse khi phù hợp.
- Database sử dụng đúng configuration.

### Bước 8 — Review

Kiểm tra:

- API contract
- Validation
- Authentication
- Authorization
- Database operations
- Transaction
- Concurrency
- Error handling
- Side effects
- Response format

### Bước 9 — Consistency Check

Kiểm tra implementation dựa trên:

```text
API Documentation
        ↓
Database Design
        ↓
Existing Codebase
        ↓
Implementation
```

### Bước 10 — Báo cáo

Trả về:

- Implementation Plan
- Code Changes
- Notes

---

# 7. Định dạng Output

## A. Implementation Plan

Trước khi đưa code, phải liệt kê:

### 1. API Flow

```text
Route
→ Middleware
→ Validator
→ Controller
→ Service
→ Repository
→ Database
```

### 2. Files cần tạo

Liệt kê tất cả file mới.

### 3. Files cần chỉnh sửa

Liệt kê tất cả file hiện tại cần thay đổi.

### 4. Files sẽ tái sử dụng

Liệt kê các component/function hiện có có thể reuse.

### 5. Database Operations

Mô tả:

- Read
- Create
- Update
- Delete
- Transaction
- Constraints

### 6. Authentication / Authorization

Mô tả các security check cần thực hiện.

### 7. Error Handling

Mô tả các lỗi có thể xảy ra và status code tương ứng.

### 8. Concurrency

Mô tả các Race Condition có thể xảy ra và cách xử lý.

### 9. Side Effects

Mô tả tất cả Side Effect cần thực hiện.

---

## B. Code

Cung cấp code đầy đủ cho tất cả file cần tạo hoặc chỉnh sửa.

Đối với file chỉnh sửa:

- Ghi rõ file path.
- Cung cấp implementation đầy đủ cần thiết.
- Không bỏ thiếu import.
- Không tự tạo function không tồn tại.
- Tuân thủ project structure thực tế.

Ví dụ:

```text
src/controllers/example.controller.js
```

```js
// implementation
```

Lặp lại cho tất cả file cần thiết.

---

## C. Notes

Bao gồm:

- Các quyết định implementation quan trọng.
- Existing code được reuse.
- Database constraints được sử dụng.
- Quyết định về Transaction.
- Cách xử lý Concurrency.
- Conflict phát hiện được.
- Assumption.
- Các thay đổi cần thiết ngoài API hiện tại.
- Các nội dung cần manual verification.

Không được che giấu các vấn đề chưa được giải quyết.

---

# 8. Kiểm tra tính nhất quán

Trước khi xem API là hoàn thành, phải kiểm tra:

### API Contract

- HTTP method chính xác.
- Endpoint chính xác.
- Request format chính xác.
- Validation chính xác.
- Response format chính xác.
- HTTP status code chính xác.
- Authentication requirement chính xác.
- Authorization requirement chính xác.

### Database

- Sử dụng đúng Model.
- Sử dụng đúng Field.
- Relationship chính xác.
- Constraint được tuân thủ.
- Không tham chiếu field không tồn tại.

### Architecture

- Route sử dụng Middleware hiện có.
- Controller chỉ xử lý HTTP concern.
- Service chứa Business Logic.
- Repository xử lý Database Access.
- Utility hiện có được reuse khi phù hợp.
- Error Handling tuân thủ architecture hiện tại.

### Security

- Authentication được enforce khi cần.
- Authorization được enforce khi cần.
- Không expose password.
- Không expose token không cần thiết.
- Không leak internal error.

### Reliability

- Transaction được sử dụng khi cần.
- Race Condition được xem xét.
- Database constraint được tuân thủ.
- Concurrent operation được xử lý an toàn.

### Side Effects

- Notification cần thiết được tạo.
- Related records được cập nhật.
- Side Effect được thực hiện đúng thời điểm.
- Transaction boundary chính xác.

> Không được xem API là hoàn thành chỉ vì code compile thành công.

---

# 9. Xử lý xung đột

Khi phát hiện conflict, không được tự ý chọn một phương án mà không báo cáo.

### API Documentation vs Database Design

Nếu API yêu cầu dữ liệu không tồn tại trong database:

```text
Báo cáo conflict.

Không tự tạo database field.

Không thay đổi schema nếu chưa được yêu cầu.
```

### API Documentation vs Existing Codebase

Nếu code hiện tại có behavior khác API Documentation:

```text
Tuân thủ API Documentation đối với API mới.

Chỉ reuse existing implementation khi behavior tương thích.
```

### Database Design vs Existing Codebase

Nếu code hiện tại sử dụng field, relationship hoặc model không khớp Database Design:

```text
Báo cáo inconsistency.

Không tự tạo database structure.
```

### Code Template vs Existing Codebase

Nếu Code Template khác với codebase:

```text
Ưu tiên Existing Codebase.
```

### Requirement không rõ ràng

Nếu không thể xác định chính xác behavior của API:

```text
Không tự đoán.

Báo cáo ambiguity trong Notes.
```

---

# 10. Code Templates

Các template dưới đây **chỉ mang tính tham khảo**.

Template dùng để minh họa implementation pattern và không được xem là nguồn thông tin chính.

Luôn ưu tiên Project Structure và Existing Codebase thực tế.

## 10.1 Route

```js
router.post(
  "/endpoint",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validate(schema),
  controller,
);
```

Nếu cần validate dữ liệu từ nguồn khác, truyền thêm tên nguồn vào tham số thứ hai:

```js
validate(schema); // Validate req.body (mặc định)
validate(schema, "query"); // Validate req.query
validate(schema, "params"); // Validate req.params
```

---

## 10.2 Validator

```js
import { z } from "zod";

export const schema = z.object({
  field: z.string(),
});
```

Tuân thủ Zod version và validation middleware thực tế của project.

---

## 10.3 Controller

```js
export const controller = async (req, res, next) => {
  try {
    const result = await service.method(req.body);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
```

Tuân thủ response format hiện tại của project.

---

## 10.4 Service

```js
export const method = async (data) => {
  // Business logic
};
```

Service không được truy cập `req` hoặc `res`.

---

## 10.5 Repository

```js
import prisma from "../config/database.js";

export const method = (data, db = prisma) => {
  return db.model.create({
    data,
  });
};
```

Tuân thủ Repository pattern thực tế của project.

---

## 10.6 Transaction

```js
return prisma.$transaction(async (tx) => {
  const result = await repository.method(data, tx);

  await repository.otherMethod(data, tx);

  return result;
});
```

Chỉ sử dụng Transaction khi cần đảm bảo atomicity.

---

## 10.7 Protected Route

```js
router.post("/endpoint", protectedRoute, controller);
```

Sử dụng `protectedRoute` hiện có thay vì tạo authentication mechanism mới.

---

## 10.8 Authorization

```js
router.post("/endpoint", protectedRoute, authorize(UserRole.ADMIN), controller);
```

Sử dụng Authorization Middleware và Role hiện có của project.

---

## 10.9 Error

```js
throw new ApiError(404, "Resource not found");
```

Sử dụng `ApiError` hiện có và import path thực tế của project.

---

## 10.10 Error Middleware

Sử dụng Global Error Middleware hiện có.

Không tạo thêm Global Error Handling mechanism nếu không được yêu cầu.

Implementation không được expose:

```text
stack
database errors
SQL details
file paths
secrets
password hashes
tokens
```

---

# 11. Yêu cầu cuối cùng

Triển khai API thành một backend feature hoàn chỉnh và có chất lượng production.

Implementation phải:

1. Tuân thủ API Documentation.
2. Tuân thủ Database Design.
3. Tuân thủ kiến trúc hiện tại của project.
4. Reuse existing code khi thực sự tương thích.
5. Triển khai đầy đủ các layer cần thiết.
6. Validation đầy đủ các input cần thiết.
7. Enforce Authentication và Authorization khi cần.
8. Xử lý Database Operations chính xác.
9. Sử dụng Transaction khi cần đảm bảo atomicity.
10. Xem xét Concurrency và Race Condition.
11. Xử lý Error nhất quán.
12. Triển khai đầy đủ Side Effects.
13. Không leak thông tin nội bộ.
14. Không thay đổi các module không liên quan.
15. Báo cáo Conflict và Ambiguity thay vì tự đoán.
16. Kiểm tra tính nhất quán giữa API Documentation, Database Design, Existing Codebase và Implementation.
17. Không xem API là hoàn thành chỉ vì code compile thành công.

Trước khi hoàn thành implementation, bắt buộc thực hiện đầy đủ **Consistency Check** tại Section 8.
