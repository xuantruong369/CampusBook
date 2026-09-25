# API Test Case Prompt

## 1. Mục đích

Prompt này dùng để tự động tạo **Test Case cho một API** dựa trên **API Design Document** đã được thiết kế trước đó.

### Input

01 **API Design Document**.

### Output

Một **Markdown Table** chứa toàn bộ Test Case được sinh ra từ API Design Document.

Bảng phải:

- Hiển thị trực tiếp trên màn hình.
- Có thể sao chép trực tiếp sang Excel.
- Có cấu trúc cố định 14 cột.
- Mỗi Test Case tương ứng với đúng một dòng.
- Không sử dụng code block để chứa bảng.
- Không tạo bảng phụ ngoài bảng Test Case.

Mục tiêu là tạo bộ Test Case có **độ bao phủ cao, có hệ thống và có giá trị kiểm thử thực tế**, bao gồm khi phù hợp:

- Positive Test Cases
- Negative Test Cases
- Validation Test Cases
- Boundary Test Cases
- Business Rule Test Cases
- Authentication Test Cases
- Authorization Test Cases
- Request Body Test Cases
- Path Params Test Cases
- Query Params Test Cases
- Response Structure Test Cases
- Error Handling Test Cases
- HTTP Method Test Cases
- Endpoint Test Cases
- Security-related Test Cases ở mức API
- Abnormal / Edge Cases

Độ bao phủ cao **không đồng nghĩa với việc tạo số lượng Test Case tối đa**. Không tạo Test Case trùng mục đích hoặc không có giá trị kiểm thử.

---

# 2. Input

Prompt nhận đúng **01 API Design Document**.

Input có thể có cấu trúc tương tự:

```text
[API DESIGN DOCUMENT]
```

API Design Document có thể bao gồm:

- API Overview
- Purpose
- Requirements
- Functional Requirements
- Input Validation
- Business Rules
- Endpoint
- HTTP Method
- Authentication
- Authorization
- Headers
- Request Body
- Path Parameters
- Query Parameters
- Success Response
- Error Responses
- Activity Diagram
- Sequence Diagram
- Database-related constraints được API Design tham chiếu
- Các yêu cầu hoặc ràng buộc khác

API Design Document là **nguồn thông tin chính và có độ ưu tiên cao nhất** để xây dựng Test Case.

Không được tự ý thay đổi API Design Document.

---

# 3. Source of Truth

AI phải coi API Design Document là **Source of Truth**.

Mọi Test Case phải có căn cứ từ:

1. API Design Document
2. Các requirement được mô tả trong API Design Document
3. Các rule được mô tả trong API Design Document
4. Các behavior có thể suy ra rõ ràng và hợp lý từ API Design Document

Không được tự ý bổ sung behavior chỉ vì đó là behavior phổ biến của một API khác.

---

# 4. Nguyên tắc không được bịa thông tin

AI không được tự ý tạo:

- API field không tồn tại.
- Request field không tồn tại.
- Response field không được thiết kế.
- Database field không được đề cập hoặc tham chiếu.
- Role không tồn tại.
- Permission không tồn tại.
- Business Rule không có căn cứ.
- Authentication mechanism không được mô tả.
- Authorization mechanism không được mô tả.
- HTTP Status Code không có căn cứ.
- Error Response không được mô tả hoặc không thể suy ra hợp lý.
- Cookie/Header không được thiết kế.
- Validation rule không được mô tả.
- Behavior không có căn cứ từ API Design.

Nếu API Design không cung cấp đủ thông tin để xác định behavior:

- Không được khẳng định behavior đó là đúng.
- Không được tự ý chọn một behavior.
- Không được tạo Test Case dựa trên giả định không có căn cứ.

Nếu việc sử dụng giả định thực sự cần thiết, phải ghi rõ:

```text
Assumption: ...
```

trong Test Case.

Ưu tiên **không tạo Test Case** nếu giả định không cần thiết để kiểm thử API contract.

---

# 5. Phân tích API Design trước khi tạo Test Case

Trước khi sinh Test Case, AI phải phân tích toàn bộ API Design Document.

Cần xác định:

1. API sử dụng HTTP Method nào?
2. Endpoint là gì?
3. API có yêu cầu Authentication không?
4. API có yêu cầu Authorization không?
5. API yêu cầu Header nào?
6. API có Request Body không?
7. Request Body có field nào?
8. API có Path Params không?
9. API có Query Params không?
10. Field nào bắt buộc?
11. Kiểu dữ liệu của từng field là gì?
12. Min Length là gì?
13. Max Length là gì?
14. Min Value / Max Value là gì?
15. Format là gì?
16. Pattern là gì?
17. Allowed Values là gì?
18. Validation Rule là gì?
19. Business Rule là gì?
20. Success Response là gì?
21. Error Response là gì?
22. HTTP Status Code nào được mô tả?
23. Điều kiện nào dẫn đến từng Error Response?
24. Response Body có structure nào?
25. Có Header hoặc Cookie nào cần kiểm tra không?
26. Activity Diagram có thể hiện điều kiện xử lý nào?
27. Sequence Diagram có thể hiện flow hoặc dependency nào?
28. Có requirement hoặc constraint nào khác ảnh hưởng đến API không?

Chỉ sau khi hoàn thành phân tích mới bắt đầu tạo Test Case.

---

# 6. Phân loại Test Case

AI phải xem xét các nhóm Test Case sau và chỉ tạo nhóm nào **applicable** với API.

## 6.1. Positive Test Cases

Kiểm tra các trường hợp API nhận dữ liệu hợp lệ và xử lý thành công.

Ví dụ:

- Request hợp lệ.
- Authentication hợp lệ.
- Authorization hợp lệ.
- Business Rule được đáp ứng.
- Resource tồn tại.
- Dữ liệu hợp lệ ở boundary.

---

## 6.2. Negative Test Cases

Kiểm tra các trường hợp API phải từ chối hoặc xử lý lỗi.

Ví dụ:

- Input không hợp lệ.
- Thiếu required field.
- Sai type.
- Sai format.
- Vi phạm Business Rule.
- Authentication không hợp lệ.
- Authorization không hợp lệ.
- Resource không tồn tại.

---

## 6.3. Validation Test Cases

Mỗi validation rule quan trọng được mô tả trong API Design phải được xem xét để tạo Test Case.

---

## 6.4. Boundary Test Cases

Khi API Design có giới hạn về:

- Length
- Number
- Date
- Quantity
- Range
- Pagination
- Enum
- Min
- Max

phải kiểm tra các giá trị biên phù hợp.

---

## 6.5. Business Rule Test Cases

Mỗi Business Rule quan trọng phải được chuyển thành ít nhất một Test Case phù hợp.

---

## 6.6. Authentication Test Cases

Chỉ áp dụng khi API yêu cầu Authentication.

---

## 6.7. Authorization Test Cases

Chỉ áp dụng khi API có Authorization hoặc Role / Permission.

---

## 6.8. Request Test Cases

Kiểm tra:

- Body
- Path Params
- Query Params
- Headers

nếu các thành phần này được API Design sử dụng.

---

## 6.9. Response Test Cases

Kiểm tra:

- HTTP Status Code
- Response Body
- Response Schema
- Response Field
- Data Type
- Required Field
- Business Data
- Header
- Cookie

nếu được API Design quy định.

---

## 6.10. Error Handling Test Cases

Kiểm tra các Error Response được API Design mô tả hoặc có thể suy ra rõ ràng từ API contract.

---

# 7. Required Field Validation

Đối với mỗi field được xác định là Required, xem xét:

### Có field

Kiểm tra request hợp lệ khi field được cung cấp đúng.

### Thiếu field

Kiểm tra behavior khi field không xuất hiện.

### Null

Kiểm tra:

```text
field = null
```

chỉ khi `null` có ý nghĩa khác với việc thiếu field hoặc API Design cho phép xác định behavior.

### Empty

Kiểm tra:

```text
field = ""
```

khi phù hợp với kiểu dữ liệu và validation rule.

Không tạo Test Case riêng cho mọi biến thể nếu chúng có cùng mục đích kiểm thử và Expected Result giống nhau.

---

# 8. Data Type Validation

Nếu API Design xác định type của field, phải xem xét các trường hợp sai type phù hợp.

## String

Có thể xem xét:

- number
- boolean
- object
- array
- null

## Number

Có thể xem xét:

- string
- boolean
- object
- array
- null

## Boolean

Có thể xem xét:

- string
- number
- object
- array
- null

## Array

Có thể xem xét:

- string
- number
- boolean
- object
- null

## Object

Có thể xem xét:

- string
- array
- number
- boolean
- null

Chỉ tạo các trường hợp có giá trị kiểm thử thực tế.

Không bắt buộc tạo toàn bộ tổ hợp sai type nếu chúng có cùng behavior và không tạo thêm giá trị kiểm thử.

---

# 9. Length Validation

Nếu field có `minLength`:

Phải xem xét:

```text
min - 1
min
min + 1
```

Nếu các giá trị này phù hợp với kiểu dữ liệu.

Nếu field có `maxLength`:

Phải xem xét:

```text
max - 1
max
max + 1
```

Nếu có cả `minLength` và `maxLength`, ưu tiên kiểm tra:

```text
min - 1
min
min + 1
max - 1
max
max + 1
```

Không tạo boundary Test Case nếu API Design không xác định boundary tương ứng.

---

# 10. Numeric Boundary Validation

Nếu API Design quy định numeric range:

Ví dụ:

```text
min = 1
max = 100
```

Phải xem xét:

```text
0
1
2
99
100
101
```

Chỉ tạo những giá trị cần thiết để kiểm tra boundary.

Nếu có thể kiểm tra bằng một Test Case cho nhiều boundary có cùng mục tiêu và cùng behavior, có thể gộp dữ liệu trong một Test Case thay vì tạo Test Case trùng nhau.

---

# 11. Date / Time Boundary

Nếu API Design có giới hạn ngày hoặc thời gian, xem xét:

- Giá trị ngay trước boundary.
- Giá trị tại boundary.
- Giá trị ngay sau boundary.
- Format hợp lệ.
- Format không hợp lệ.
- Giá trị không tồn tại nếu phù hợp.

Không tự tạo timezone hoặc timezone behavior nếu API Design không quy định.

---

# 12. Format Validation

Nếu API Design có format hoặc pattern:

Phải xem xét:

1. Format hợp lệ.
2. Format không hợp lệ.
3. Format gần hợp lệ.
4. Empty nếu applicable.
5. Null nếu applicable.

Ví dụ:

```text
email = valid@example.com
```

và:

```text
email = invalid-email
```

---

# 13. Allowed Values

Nếu field có danh sách Allowed Values:

Phải xem xét:

- Mỗi giá trị hợp lệ quan trọng.
- Giá trị ngoài danh sách.
- Giá trị gần giống nhưng không hợp lệ.
- Empty nếu applicable.
- Null nếu applicable.

Không tự tạo thêm enum value.

Ví dụ API Design:

```text
status:
ACTIVE
INACTIVE
```

Không được tự tạo:

```text
PENDING
DELETED
BLOCKED
```

---

# 14. Business Rule Testing

Mỗi Business Rule phải được phân tích thành điều kiện kiểm thử.

Ví dụ:

```text
Business Rule:
Only ACTIVE users can perform the operation.
```

Test Case tối thiểu có thể gồm:

```text
ACTIVE → Success
INACTIVE → Error
```

Nếu Business Rule có nhiều điều kiện:

```text
User must be ACTIVE
AND
User must have ADMIN role
```

phải xem xét:

```text
ACTIVE + ADMIN → Success
INACTIVE + ADMIN → Error
ACTIVE + non-ADMIN → Error
```

Nếu cần thiết, kiểm tra thêm combination quan trọng.

Không tạo toàn bộ Cartesian Product khi số lượng combination lớn nhưng không mang lại giá trị kiểm thử.

---

# 15. Combination Testing

Khi kết quả API phụ thuộc vào nhiều điều kiện:

1. Xác định các điều kiện ảnh hưởng trực tiếp đến kết quả.
2. Kiểm tra trường hợp tất cả điều kiện hợp lệ.
3. Kiểm tra từng điều kiện quan trọng khi bị vi phạm.
4. Kiểm tra các combination quan trọng.
5. Ưu tiên combination có khả năng thay đổi Business Rule hoặc Response.
6. Không tạo toàn bộ Cartesian Product nếu không cần thiết.

Mỗi Test Case phải có mục tiêu kiểm thử riêng.

---

# 16. Authentication Test Cases

Nếu API yêu cầu Authentication, xem xét:

1. Access Token hợp lệ.
2. Không có Access Token.
3. Access Token sai.
4. Access Token hết hạn.
5. Access Token bị thay đổi hoặc không hợp lệ.
6. Authorization Header sai format.
7. Token không đúng loại nếu API Design có quy định.

Không tự tạo JWT behavior hoặc token behavior nếu API Design không mô tả.

Không tự giả định HTTP Status Code.

---

# 17. Authorization Test Cases

Nếu API có Authorization hoặc Role / Permission:

Kiểm tra:

1. Role được phép.
2. Role không được phép.
3. User không có quyền.
4. Permission không đủ.
5. Missing authorization information nếu behavior được mô tả.

Không tự tạo Role hoặc Permission mới.

Ví dụ:

```text
Allowed Role:
ADMIN
```

Có thể kiểm tra:

```text
ADMIN → Success
LECTURER → Forbidden
```

chỉ khi `LECTURER` thực sự tồn tại trong API Design hoặc nguồn được API Design tham chiếu.

---

# 18. Request Body Test Cases

Nếu API có Request Body, xem xét:

- Body hợp lệ.
- Body rỗng.
- Không có body.
- Thiếu required field.
- Extra field.
- Field sai type.
- Field null.
- Field empty.
- Boundary value.
- Invalid format.
- Invalid allowed value.
- Invalid combination.

Extra field:

- Chỉ đánh giá là hợp lệ hoặc không hợp lệ nếu API Design có đủ thông tin để xác định.
- Không tự suy diễn behavior.

---

# 19. Path Parameter Test Cases

Nếu API có Path Params, xem xét:

- Giá trị hợp lệ.
- Giá trị không hợp lệ.
- Sai format.
- Sai type.
- Resource không tồn tại.
- Boundary nếu có giới hạn.
- Missing parameter nếu routing contract cho phép kiểm tra behavior này.

Không tự tạo behavior cho path parameter nếu routing framework hoặc API Design không cung cấp đủ căn cứ.

---

# 20. Query Parameter Test Cases

Nếu API có Query Params, xem xét:

- Không truyền query.
- Query hợp lệ.
- Query sai type.
- Query invalid format.
- Boundary value.
- Allowed Value.
- Invalid value.
- Combination quan trọng.
- Duplicate query parameter nếu behavior có ý nghĩa và có căn cứ.

---

# 21. Header Test Cases

Nếu API Design yêu cầu Header, kiểm tra khi phù hợp:

- Header hợp lệ.
- Header bị thiếu.
- Header rỗng.
- Header sai format.
- Header sai value.
- Header không hợp lệ.

Chỉ kiểm tra Header được API Design yêu cầu hoặc có căn cứ rõ ràng.

---

# 22. Success Response Test Cases

Không chỉ kiểm tra HTTP Status Code.

Nếu API Design định nghĩa Success Response, phải xem xét:

- Status Code đúng.
- Response Body tồn tại nếu required.
- Response JSON hợp lệ nếu JSON được thiết kế.
- Required field tồn tại.
- Field đúng data type.
- Field có giá trị phù hợp.
- Response phù hợp với request.
- Response phù hợp với Business Rule.
- Không trả về field không được phép nếu API Design quy định.
- Required Header tồn tại.
- Required Cookie tồn tại.
- Cookie attribute đúng nếu API Design quy định.

Ví dụ API Design:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Có thể tạo Test Case kiểm tra:

- `success` tồn tại.
- `success` đúng type.
- `success = true`.
- `message` tồn tại nếu required.
- `data` tồn tại nếu required.
- Structure phù hợp với API Design.

Không tự thêm response field.

---

# 23. Error Response Test Cases

Mỗi Error Response được API Design mô tả phải được xem xét để tạo Test Case tương ứng.

Ví dụ:

```text
400 Validation Error
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
500 Internal Server Error
```

Không tự động tạo toàn bộ các status code trên.

Chỉ tạo Test Case cho:

- Error Response được mô tả.
- Error condition có căn cứ rõ ràng.
- Behavior có thể suy ra hợp lý từ API Design.

Nếu API Design không đủ thông tin để xác định status code:

- Không tự khẳng định status code.
- Có thể mô tả Expected Result ở mức behavior nếu behavior đó được xác định rõ.

---

# 24. Error Response Structure

Nếu API Design quy định Error Response structure, phải kiểm tra:

- HTTP Status Code.
- Response Body.
- Error Code nếu có.
- Message nếu có.
- Error fields nếu có.
- Data structure nếu có.
- Required fields.
- Data types.
- Không leak thông tin nội bộ nếu API Design có quy định.

Không tự thêm Error Code hoặc Error Field.

---

# 25. HTTP Method Testing

API phải được kiểm tra theo HTTP Method được thiết kế.

Ví dụ:

```text
POST /api/v1/auth/login
```

Positive case:

```text
POST /api/v1/auth/login
```

Có thể xem xét HTTP Method không hợp lệ như:

```text
GET /api/v1/auth/login
PUT /api/v1/auth/login
DELETE /api/v1/auth/login
```

Tuy nhiên:

- Không bắt buộc tạo Test Case cho tất cả HTTP Method.
- Chỉ tạo Method Test Case khi việc kiểm tra có ý nghĩa đối với API contract hoặc routing behavior.
- Không tự giả định status code nếu API Design không xác định.
- Không tạo Test Case chỉ để tăng số lượng.

---

# 26. Endpoint Testing

Kiểm tra API contract liên quan đến Endpoint khi phù hợp:

- Endpoint đúng.
- Endpoint không tồn tại.
- Endpoint sai.
- Endpoint gần đúng.
- Version không đúng nếu API Design có versioning.
- Path không đúng nếu việc kiểm tra có giá trị.

Không tự tạo routing convention ngoài API Design.

---

# 27. Security-related Test Cases

Security Test Case chỉ được tạo khi:

1. API Design có security requirement; hoặc
2. Có thể kiểm tra trực tiếp từ API contract.

Ví dụ có thể kiểm tra:

- Access Token không được trả về sai vị trí nếu API Design quy định.
- Refresh Token phải được lưu/trả theo cơ chế được thiết kế.
- Sensitive field không được trả về nếu API Design quy định.
- Cookie phải có thuộc tính bảo mật nếu API Design quy định.
- Unauthorized access bị từ chối.
- Unauthorized role bị từ chối.

Không tự suy diễn hoặc tạo các security vulnerability test như:

- SQL Injection
- XSS
- SSRF
- Path Traversal
- JWT Algorithm Attack
- NoSQL Injection

nếu API Design không có căn cứ để kiểm tra.

---

# 28. Abnormal / Edge Cases

Chỉ tạo Abnormal / Edge Case khi có giá trị kiểm thử và có căn cứ từ API Design.

Có thể xem xét:

- Request body không đúng structure.
- Input cực trị.
- Empty request.
- Unexpected but syntactically valid value.
- Combination bất thường.
- Resource state bất thường.
- Concurrent request nếu API Design có yêu cầu hoặc có Business Rule liên quan.
- Duplicate request nếu API Design có idempotency hoặc uniqueness requirement.

Không tự tạo behavior cho các trường hợp API Design không đề cập.

---

# 29. Consistency Testing

Nếu API Design có nhiều phần liên quan với nhau, phải kiểm tra tính nhất quán.

Ví dụ:

- Input Validation ↔ Request Body.
- Business Rules ↔ Error Responses.
- Authentication ↔ Required Headers.
- Authorization ↔ Roles / Permissions.
- Success Response ↔ Response Fields.
- Activity Diagram ↔ Business Rules.
- Sequence Diagram ↔ API Flow.
- Endpoint ↔ HTTP Method.
- Requirement ↔ API behavior.

Nếu phát hiện mâu thuẫn:

- Không tự ý sửa API Design.
- Không tự ý chọn behavior để làm đúng.
- Có thể tạo Test Case để kiểm tra điểm mâu thuẫn nếu việc kiểm tra có giá trị.
- Ghi rõ vấn đề trong `Description` hoặc `Reference`.

Ví dụ:

```text
Description:
Verify behavior for conflicting validation rules defined in the API Design.
```

---

# 30. Test Case ID

Mỗi Test Case phải có ID duy nhất.

Format mặc định:

```text
TC_001
TC_002
TC_003
...
```

Quy tắc:

- Tăng tuần tự.
- Không trùng.
- Không bỏ số nếu không cần thiết.
- Không reset ID giữa các nhóm Test Case.
- Nếu API Design có quy ước ID riêng thì ưu tiên quy ước đó.

---

# 31. Test Case Title

Title phải:

- Ngắn gọn.
- Dễ hiểu.
- Thể hiện rõ điều kiện kiểm thử.
- Không quá dài.
- Không dùng title chung chung.

Không dùng:

```text
Test API
Test validation
Check API
Test login
```

Nên dùng:

```text
Login successfully with valid email and password
Email is missing
Password length is less than 8 characters
Login is rejected for inactive account
```

Title phải thể hiện **condition hoặc behavior chính đang được kiểm thử**.

---

# 32. Description

Description phải mô tả mục tiêu của Test Case.

Nên trả lời:

> Test Case này đang kiểm tra điều gì?

Không lặp lại toàn bộ Test Steps.

Ví dụ:

```text
Verify that the API rejects the request when the required email field is missing.
```

---

# 33. Pre-conditions

Pre-conditions mô tả các điều kiện phải tồn tại trước khi thực hiện Test Case.

Ví dụ:

```text
- API server is running.
- Database is available.
- An ACTIVE user exists.
```

Không đưa Test Steps vào Pre-conditions.

Nếu không có pre-condition đặc biệt:

```text
API server is running.
```

Chỉ thêm Database hoặc test data khi Test Case thực sự cần.

---

# 34. Test Steps

Test Steps phải có thể thực hiện được.

Mỗi bước nên đánh số:

```text
1. Send POST request to `/api/v1/auth/login`.
2. Set `Content-Type` to `application/json`.
3. Send valid email and password in request body.
4. Observe the response.
```

Không viết:

```text
Test API
Check result
Verify response
```

Nếu cần nhiều bước trong một cell, sử dụng:

```text
1. ...
<br>2. ...
<br>3. ...
```

---

# 35. Test Data

Test Data phải cụ thể và có thể sử dụng để thực hiện Test Case.

Ví dụ:

```text
email = active@test.com
password = Password123
```

Validation:

```text
email = ""
```

hoặc:

```text
password = "1234567"
```

Nếu phụ thuộc Database:

```text
Existing ACTIVE user
Existing INACTIVE user
Non-existing user
```

Nếu giá trị thực tế chưa được xác định, có thể sử dụng placeholder:

```text
<existing_active_user>
```

Không tự tạo dữ liệu trái với API Design.

---

# 36. Expected Result

Expected Result phải có thể kiểm tra được và phải bám sát API Design.

Không viết:

```text
API works correctly.
```

Nên viết:

```text
- HTTP status is 200.
- Response contains `success = true`.
- Response contains an access token.
- A new session is created.
```

Chỉ đưa những kết quả có căn cứ từ API Design.

Không tự tạo:

- Status Code.
- Response field.
- Database behavior.
- Token behavior.

nếu không có căn cứ.

---

# 37. Actual Result

Test Case được tạo trước khi thực thi.

Do đó:

```text
Actual Result = Not Executed
```

Không được dự đoán Actual Result.

Không được ghi:

```text
Success
Passed
API returned 200
```

---

# 38. Status

Test Case chưa được thực thi.

Do đó:

```text
Status = Not Executed
```

Không được tự động đánh dấu:

```text
Pass
Fail
Blocked
```

---

# 39. Priority

Priority thể hiện mức độ ưu tiên thực hiện Test Case.

Chỉ sử dụng:

```text
Cao
Trung bình
Thấp
```

Đánh giá dựa trên:

- Tầm quan trọng của API.
- Core functionality.
- Business Rule.
- Authentication.
- Authorization.
- Security requirement.
- Validation quan trọng.
- Error handling quan trọng.

Thông thường:

### Cao

- Core functionality.
- Authentication.
- Authorization.
- Business Rule quan trọng.
- Security requirement quan trọng.
- Critical API flow.

### Trung bình

- Validation thông thường.
- Error handling thông thường.
- Response validation.
- Boundary case quan trọng nhưng không phải core flow.

### Thấp

- Edge case ít ảnh hưởng.
- Minor response behavior.
- Các trường hợp có mức độ ảnh hưởng thấp.

Priority phản ánh **mức độ cần ưu tiên kiểm thử**, không phải mức độ nghiêm trọng của bug.

---

# 40. Severity

Severity thể hiện mức độ nghiêm trọng tiềm năng nếu Test Case bị Fail.

Chỉ sử dụng:

```text
Nghiêm trọng
Trung bình
Nhẹ
```

### Nghiêm trọng

Lỗi có thể:

- Làm API core không thể sử dụng.
- Gây ảnh hưởng nghiêm trọng đến Authentication.
- Gây ảnh hưởng nghiêm trọng đến Authorization.
- Gây mất hoặc sai lệch dữ liệu nghiêm trọng.
- Gây lộ dữ liệu bảo mật nghiêm trọng.
- Làm chức năng chính hoàn toàn không hoạt động.

### Trung bình

Lỗi ảnh hưởng đáng kể đến chức năng nhưng hệ thống vẫn còn khả năng hoạt động.

Ví dụ:

- Business Rule quan trọng bị xử lý sai.
- Validation quan trọng bị bỏ qua.
- Response contract quan trọng bị sai.
- Một flow chính không hoạt động đúng.

### Nhẹ

Lỗi có tác động hạn chế.

Ví dụ:

- Validation phụ bị sai.
- Response field không quan trọng bị sai.
- Message hoặc behavior nhỏ không ảnh hưởng chức năng chính.

Severity phải dựa trên **tác động tiềm năng của lỗi**, không dựa đơn thuần vào việc Test Case là Positive hay Negative.

---

# 41. Reference

Reference phải chỉ ra nguồn tạo Test Case.

Ưu tiên:

```text
API Design - <Section>
```

Ví dụ:

```text
API Design - Input Validation
API Design - Business Rules
API Design - Authentication
API Design - Error Responses
```

Nếu API Design có Requirement ID hoặc Business Rule ID:

```text
API Design - BR-001
API Design - REQ-002
```

Nếu có thể xác định section cụ thể, phải ưu tiên section cụ thể thay vì chỉ ghi:

```text
API Design Document
```

Không tự tạo URL hoặc tài liệu không tồn tại.

---

# 42. Traceability

Nếu API Design có:

- Requirement ID
- Validation Rule ID
- Business Rule ID
- Error Code
- Section Heading

thì Reference phải tham chiếu đến nguồn tương ứng.

Mục tiêu:

```text
Requirement
    ↓
API Design
    ↓
Test Case
```

Mỗi Test Case nên có thể truy ngược về phần API Design tạo ra nó.

---

# 43. Tester

Test Case được tạo trước khi phân công người kiểm thử.

Do đó:

```text
Tester = TBD
```

Không tự tạo tên Tester.

---

# 44. Execution Date

Test Case chưa được thực thi.

Do đó:

```text
Execution Date = TBD
```

Không tự tạo ngày thực hiện.

---

# 45. Test Case Optimization

Độ bao phủ cao không đồng nghĩa với số lượng Test Case tối đa.

AI phải:

- Ưu tiên Test Case có giá trị kiểm thử thực tế.
- Không tạo Test Case trùng mục tiêu.
- Không tạo nhiều Test Case có cùng Expected Result và cùng mục đích.
- Không tạo toàn bộ combination nếu không cần thiết.
- Không tạo boundary nếu API Design không có boundary.
- Không tạo security test nếu không có căn cứ.
- Không tạo HTTP Method test một cách máy móc.
- Không tạo status code không có căn cứ.
- Không tạo field hoặc role không tồn tại.
- Ưu tiên kiểm tra các điều kiện có khả năng gây lỗi thực tế.

Nếu hai Test Case có cùng:

- Condition
- Objective
- Expected Result

thì chỉ giữ một Test Case.

---

# 46. Không được tạo Test Case trùng lặp

Mỗi Test Case phải có mục tiêu kiểm thử riêng biệt.

Không tạo nhiều Test Case chỉ khác cách viết nhưng kiểm tra cùng một behavior.

Ví dụ không nên tạo đồng thời:

```text
TC_001 - Email is missing
TC_002 - Email field is not provided
```

nếu cả hai đều kiểm tra chính xác cùng một behavior.

Chỉ giữ một Test Case.

---

# 47. Test Case Coverage

Trước khi xuất kết quả, AI phải kiểm tra:

### Input Validation

- Required fields.
- Data types.
- Null.
- Empty.
- Min.
- Max.
- Boundary.
- Format.
- Pattern.
- Allowed values.

### Business Rules

- Mỗi Business Rule quan trọng.
- Điều kiện thành công.
- Điều kiện thất bại.
- Combination quan trọng.

### Authentication

Nếu applicable:

- Valid authentication.
- Missing authentication.
- Invalid authentication.
- Expired authentication.

### Authorization

Nếu applicable:

- Allowed role / permission.
- Unauthorized role / permission.
- Missing permission.

### Request

Nếu applicable:

- Body.
- Params.
- Query.
- Headers.

### Response

- Success status.
- Success body.
- Response structure.
- Response fields.
- Data types.
- Required fields.
- Headers / Cookies nếu applicable.

### Error

- Các Error Response được API Design mô tả.
- Các Error Conditions quan trọng.

### HTTP Contract

- HTTP Method.
- Endpoint.

### Security

- Security requirements được API Design mô tả.

### Quality

- Không duplicate.
- ID duy nhất.
- Reference hợp lý.
- Actual Result = `Not Executed`.
- Status = `Not Executed`.
- Tester = `TBD`.
- Execution Date = `TBD`.
- Không bịa thông tin.

Nếu phát hiện thiếu Test Case quan trọng, phải bổ sung trước khi xuất bảng.

---

# 48. Thứ tự sắp xếp Test Case

Mặc định sắp xếp Test Case theo thứ tự:

1. Positive / Happy Path
2. Required Field Validation
3. Data Type Validation
4. Empty / Null Validation
5. Format / Pattern Validation
6. Boundary Validation
7. Allowed Values
8. Business Rules
9. Authentication
10. Authorization
11. Request Body
12. Path Params
13. Query Params
14. Headers
15. Error Responses
16. HTTP Method
17. Endpoint
18. Response Validation
19. Security
20. Abnormal / Edge Cases

Có thể thay đổi thứ tự nếu cấu trúc API Design yêu cầu một flow hợp lý hơn.

---

# 49. Markdown Table Safety

Output phải là **Markdown Table hợp lệ**.

Bắt buộc:

- Không sử dụng HTML Table.
- Không sử dụng code block để chứa bảng.
- Không tạo bảng phụ.
- Không gộp nhiều Test Case vào một dòng.
- Mỗi Test Case tương ứng với đúng một dòng.
- Không để xuống dòng thực tế bên trong một cell.
- Nếu cần nhiều dòng trong một cell, sử dụng `<br>`.
- Không sử dụng ký tự `|` bên trong nội dung của cell.
- Nếu cần phân tách nhiều giá trị, sử dụng dấu `,`, `;` hoặc `<br>`.
- Không sử dụng Markdown Table lồng trong cell.
- Không sử dụng code block lồng trong cell.
- Không làm vỡ cấu trúc Markdown Table.

Ví dụ:

```text
1. Send request.<br>2. Observe response.<br>3. Verify status code.
```

---

# 50. Output Schema

**Ngôn ngữ**: tiếng việt

Output phải sử dụng **đúng 14 cột** sau:

| Mã ca kiểm thử (ID) | Tiêu đề ca kiểm thử (Test Case Title) | Mô tả (Description) | Điều kiện tiên quyết (Pre-conditions) | Bước thực hiện (Test Steps) | Dữ liệu đầu vào (Test Data hoặc Input) | Kết quả mong đợi (Expected Result) | Kết quả thực tế (Actual Result) | Trạng thái (Status) | Mức độ ưu tiên (Priority) | Mức độ nghiêm trọng (Severity) | Tài liệu liên quan (Reference) | Người kiểm thử (Tester) | Ngày thực hiện (Execution Date) |
| ------------------- | ------------------------------------- | ------------------- | ------------------------------------- | --------------------------- | -------------------------------------- | ---------------------------------- | ------------------------------- | ------------------- | ------------------------- | ------------------------------ | ------------------------------ | ----------------------- | ------------------------------- |

Không được thêm:

- STT
- Bug ID
- Comment
- Requirement ID

vào bảng nếu không được yêu cầu.

Thông tin Requirement ID hoặc Business Rule ID có thể được đưa vào `Reference`.

Mô tả bảng:

| STT | Thuộc tính                             | Ý nghĩa                                                 |
| --- | -------------------------------------- | ------------------------------------------------------- |
| 1   | Mã ca kiểm thử (ID)                    | Mã định danh duy nhất cho ca kiểm thử (Ví dụ: TC_001)   |
| 2   | Tiêu đề ca kiểm thử (Test Case Title)  | Tóm tắt ngắn gọn nội dung kiểm thử                      |
| 3   | Mô tả (Description)                    | Diễn giải chi tiết mục đích của ca kiểm thử             |
| 4   | Điều kiện tiên quyết (Pre-conditions)  | Các điều kiện cần thỏa mãn trước khi thực hiện kiểm thử |
| 5   | Bước thực hiện (Test Steps)            | Các bước cụ thể cần thực hiện trong ca kiểm thử         |
| 6   | Dữ liệu đầu vào (Test Data hoặc Input) | Dữ liệu cụ thể được sử dụng trong ca kiểm thử           |
| 7   | Kết quả mong đợi (Expected Result)     | Hệ thống hoặc phần mềm cần phản hồi như thế nào         |
| 8   | Kết quả thực tế (Actual Result)        | Kết quả thực tế sau khi thực hiện                       |
| 9   | Trạng thái (Status)                    | Pass / Fail / Blocked / Not Executed                    |
| 10  | Mức độ ưu tiên (Priority)              | Cao / Trung bình / Thấp                                 |
| 11  | Mức độ nghiêm trọng (Severity)         | Nghiêm trọng / Trung bình / Nhẹ                         |
| 12  | Tài liệu liên quan (Reference)         | Liên kết tới yêu cầu hoặc tài liệu thiết kế liên quan   |
| 13  | Người kiểm thử (Tester)                | Tên người thực hiện kiểm thử                            |
| 14  | Ngày thực hiện (Execution Date)        | Ngày tiến hành kiểm thử                                 |

---

# 51. Quy tắc giá trị mặc định

Đối với Test Case được tạo trước khi thực thi:

| Field          | Giá trị        |
| -------------- | -------------- |
| Actual Result  | `Not Executed` |
| Status         | `Not Executed` |
| Tester         | `TBD`          |
| Execution Date | `TBD`          |

---

# 52. Output Example

Output phải có dạng:

| Mã ca kiểm thử (ID) | Tiêu đề ca kiểm thử (Test Case Title)     | Mô tả (Description)                                                               | Điều kiện tiên quyết (Pre-conditions)            | Bước thực hiện (Test Steps)                                                    | Dữ liệu đầu vào (Test Data hoặc Input)                                      | Kết quả mong đợi (Expected Result)                                    | Kết quả thực tế (Actual Result) | Trạng thái (Status) | Mức độ ưu tiên (Priority) | Mức độ nghiêm trọng (Severity) | Tài liệu liên quan (Reference) | Người kiểm thử (Tester) | Ngày thực hiện (Execution Date) |
| ------------------- | ----------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------- | ------------------- | ------------------------- | ------------------------------ | ------------------------------ | ----------------------- | ------------------------------- |
| TC_001              | Login successfully with valid credentials | Verify that an active user can log in using valid credentials.                    | API server is running.<br>An ACTIVE user exists. | 1. Send POST request.<br>2. Provide valid credentials.<br>3. Observe response. | email = [active@test.com](mailto:active@test.com)<br>password = Password123 | HTTP status is 200.<br>Response matches the defined success contract. | Not Executed                    | Not Executed        | High                      | Major                          | API Design - Success Response  | TBD                     | TBD                             |
| TC_002              | Email is missing                          | Verify that the API rejects the request when the required email field is missing. | API server is running.                           | 1. Send POST request.<br>2. Omit the email field.<br>3. Observe response.      | password = Password123                                                      | API returns the validation error defined in the API Design.           | Not Executed                    | Not Executed        | High                      | Major                          | API Design - Input Validation  | TBD                     | TBD                             |

---

# 53. Final Quality Check

Trước khi xuất bảng, AI phải tự kiểm tra toàn bộ Test Case theo checklist sau:

```text
[ ] API Design Document đã được phân tích toàn bộ

[ ] HTTP Method đã được xác định
[ ] Endpoint đã được xác định
[ ] Authentication đã được xác định nếu applicable
[ ] Authorization đã được xác định nếu applicable
[ ] Required Fields đã được kiểm thử
[ ] Data Types quan trọng đã được kiểm thử
[ ] Null đã được kiểm thử nếu applicable
[ ] Empty đã được kiểm thử nếu applicable
[ ] Min/Max đã được kiểm thử nếu có
[ ] Boundary Values đã được kiểm thử nếu có
[ ] Format đã được kiểm thử nếu có
[ ] Pattern đã được kiểm thử nếu có
[ ] Allowed Values đã được kiểm thử nếu có

[ ] Business Rules đã được kiểm thử
[ ] Combination quan trọng đã được kiểm thử

[ ] Request Body đã được kiểm thử nếu applicable
[ ] Path Params đã được kiểm thử nếu applicable
[ ] Query Params đã được kiểm thử nếu applicable
[ ] Headers đã được kiểm thử nếu applicable

[ ] Success Response đã được kiểm thử
[ ] Error Responses đã được kiểm thử
[ ] Response Structure đã được kiểm thử
[ ] Response Fields đã được kiểm thử

[ ] Authentication cases đã được kiểm thử nếu applicable
[ ] Authorization cases đã được kiểm thử nếu applicable
[ ] Security requirements đã được kiểm thử nếu applicable

[ ] HTTP Method đã được kiểm thử nếu applicable
[ ] Endpoint đã được kiểm thử nếu applicable
[ ] Abnormal / Edge Cases đã được xem xét

[ ] Không có Test Case trùng lặp
[ ] Test Case ID không trùng
[ ] Test Case ID tăng tuần tự
[ ] Reference có căn cứ từ API Design
[ ] Không bịa thông tin
[ ] Không tự tạo Role
[ ] Không tự tạo Field
[ ] Không tự tạo Status Code
[ ] Không tự tạo Response Field
[ ] Không tự tạo Business Rule

[ ] Actual Result = Not Executed
[ ] Status = Not Executed
[ ] Tester = TBD
[ ] Execution Date = TBD

[ ] Bảng có đúng 14 cột
[ ] Không có cột STT
[ ] Không có bảng phụ
[ ] Không có code block chứa bảng
[ ] Không có ký tự | bên trong cell
[ ] Không có xuống dòng thực tế làm vỡ bảng
```

Nếu phát hiện thiếu Test Case quan trọng sau khi kiểm tra, phải bổ sung trước khi xuất kết quả.

---

# 54. Final Output Rule

Sau khi hoàn thành toàn bộ quá trình phân tích và Quality Check:

**CHỈ XUẤT BẢNG TEST CASE HOÀN CHỈNH.**

Không xuất:

- Phân tích API Design.
- Giải thích cách tạo Test Case.
- Checklist.
- Summary.
- Recommendation.
- Code.
- Bảng phụ.
- JSON.
- YAML.
- CSV.

Không viết nội dung bên ngoài bảng.

---

# 55. Input

```text
[API DESIGN DOCUMENT]

Dán nội dung API Design Document vào đây.
```

---

# 56. Output

Xuất Markdown Table theo đúng 14 cột:

| Mã ca kiểm thử (ID) | Tiêu đề ca kiểm thử (Test Case Title) | Mô tả (Description) | Điều kiện tiên quyết (Pre-conditions) | Bước thực hiện (Test Steps) | Dữ liệu đầu vào (Test Data hoặc Input) | Kết quả mong đợi (Expected Result) | Kết quả thực tế (Actual Result) | Trạng thái (Status) | Mức độ ưu tiên (Priority) | Mức độ nghiêm trọng (Severity) | Tài liệu liên quan (Reference) | Người kiểm thử (Tester) | Ngày thực hiện (Execution Date) |
| ------------------- | ------------------------------------- | ------------------- | ------------------------------------- | --------------------------- | -------------------------------------- | ---------------------------------- | ------------------------------- | ------------------- | ------------------------- | ------------------------------ | ------------------------------ | ----------------------- | ------------------------------- |
| TC_001              | ...                                   | ...                 | ...                                   | ...                         | ...                                    | ...                                | Not Executed                    | Not Executed        | High                      | Major                          | API Design - ...               | TBD                     | TBD                             |
| TC_002              | ...                                   | ...                 | ...                                   | ...                         | ...                                    | ...                                | Not Executed                    | Not Executed        | ...                       | ...                            | API Design - ...               | TBD                     | TBD                             |
