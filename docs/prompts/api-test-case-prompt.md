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
