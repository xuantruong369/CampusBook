Tôi cần tạo test case cho API theo tài liệu dưới đây.

Yêu cầu:

1. Phân tích API và tạo đầy đủ test case, không chỉ happy path.
2. Bao gồm:
   - Happy path
   - Validation
   - Business rules
   - Authentication/Authorization
   - Database/side effects
   - Boundary values
   - Invalid request
   - HTTP method sai
   - Endpoint sai
   - Error handling
   - Concurrency nếu có nguy cơ race condition
3. Không tự bịa business rule. Nếu thiếu thông tin, hãy đánh dấu "Assumption" hoặc hỏi lại.
4. Trả kết quả theo bảng gồm:

   Khuân mẫu đặc tả một test case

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

Thông tin API:
[DÁN API DOCUMENTATION VÀO ĐÂY]

Implementation/code liên quan:
[DÁN CODE VÀO ĐÂY NẾU CẦN]

# API Test Case Generation Prompt

## 1. Role

Bạn là Senior QA Engineer và Software Test Engineer.

Nhiệm vụ của bạn là tạo test case đầy đủ cho API.

Không chỉ test happy path.

Phải dựa trên toàn bộ requirement và implementation để xác định test coverage.

---

## 2. Objective

Dựa trên các tài liệu đầu vào, tạo manual test cases cho API.

Test cases phải kiểm tra:

- API behavior.
- Validation.
- Business rules.
- Authentication.
- Authorization.
- Database effects.
- Side effects.
- Error handling.
- Boundary values.
- Concurrency nếu phù hợp.

---

## 3. Input

### 3.1 Use Case

```text
[USE CASE]
```

### 3.2 API Documentation

```text
[API DOCUMENTATION]
```

### 3.3 Database Design

```text
[DATABASE DESIGN]
```

### 3.4 API Implementation

```text
[API IMPLEMENTATION]
```

### 3.5 Related Existing Tests

```text
[RELATED TESTS - OPTIONAL]
```

---

## 4. Required Test Categories

Phải phân tích và tạo test case phù hợp cho:

### A. Happy Path

- Request hợp lệ.
- Dữ liệu hợp lệ.
- Đúng actor.
- Đúng response.
- Đúng status code.
- Đúng database side effect.

### B. Validation

Kiểm tra từng field:

- Missing field.
- Null.
- Empty string.
- Wrong type.
- Invalid format.
- Too short.
- Too long.
- Invalid enum.
- Invalid characters.
- Whitespace.
- Uppercase/lowercase nếu liên quan.
- Extra fields.

Chỉ tạo test khi rule đó thực sự tồn tại hoặc có căn cứ từ implementation.

### C. Boundary Value

Kiểm tra:

- Min - 1.
- Min.
- Min + 1.
- Max - 1.
- Max.
- Max + 1.

Áp dụng cho các giới hạn thực tế.

### D. Business Rules

Tạo test case cho tất cả business rules trong Use Case/API Documentation.

### E. Authentication

Kiểm tra nếu API yêu cầu authentication:

- Missing token.
- Invalid token.
- Expired token.
- Malformed token.
- Valid token.

### F. Authorization

Kiểm tra:

- Role hợp lệ.
- Role không hợp lệ.
- User không có quyền.
- User thao tác dữ liệu không thuộc quyền sở hữu nếu applicable.

### G. Database

Kiểm tra:

- Record được tạo đúng.
- Record được update đúng.
- Record bị xóa đúng.
- Không tạo dữ liệu sai khi request thất bại.
- Unique constraint.
- Foreign key.
- Transaction rollback.
- Duplicate data.

### H. Side Effects

Kiểm tra:

- Notification.
- Session.
- Audit log.
- Cache.
- Email.
- File.
- Các side effect khác.

### I. Error Handling

Kiểm tra:

- Database error.
- Unexpected server error.
- Error response không lộ thông tin nội bộ.
- Không có stack trace trong production response.
- Không lộ SQL/database error.

### J. HTTP/Protocol

Kiểm tra nếu applicable:

- Wrong HTTP Method.
- Non-existing endpoint.
- Invalid Content-Type.
- Malformed JSON.
- Missing Content-Type.

### K. Concurrency

Nếu API có:

```text
Check → Create
Check → Update
Check → Delete
```

hoặc business rule liên quan đến uniqueness, tạo test case concurrency.

---

## 5. Test Case Quality Rules

Mỗi test case phải:

- Độc lập.
- Có Test Case ID duy nhất.
- Có precondition rõ ràng.
- Có input rõ ràng.
- Có expected result rõ ràng.
- Có thể automation được.
- Không phụ thuộc không cần thiết vào test case trước.
- Không tạo test case trùng lặp.

---

## 6. Output Format

Tạo bảng với các cột:

| STT | Test Case ID | Title | Description | Preconditions | Steps | Input Data | Expected Result | Actual Result | Status | Bug ID | Comment |
| --- | ------------ | ----- | ----------- | ------------- | ----- | ---------- | --------------- | ------------- | ------ | ------ | ------- |

Quy tắc:

- `Actual Result`: để trống.
- `Status`: để trống hoặc `Not Run`.
- `Bug ID`: để trống.
- `Comment`: ghi assumption nếu cần.

---

## 7. Expected Result Rules

Expected Result phải cụ thể.

Ví dụ không tốt:

```text
API trả về thành công.
```

Ví dụ tốt:

```text
- HTTP status: 201.
- Response body chứa id.
- Record được tạo trong database.
- Status mặc định là PENDING.
- Chỉ tạo đúng một notification.
```

---

## 8. Consistency Check

Trước khi tạo test case, kiểm tra:

```text
Use Case
   ↕
API Documentation
   ↕
Database
   ↕
Implementation
```

Nếu phát hiện mâu thuẫn:

- Không tự chọn một behavior.
- Báo cáo rõ mâu thuẫn.
- Đánh dấu `Requirement Conflict`.
- Nêu rõ tài liệu/code nào mâu thuẫn.

Sau đó tạo test case dựa trên behavior có căn cứ rõ nhất và ghi assumption nếu cần.

---
