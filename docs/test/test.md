# Quy trình test

```mermaid
gitGraph
    commit id: "D1 - develop"
    branch feature/auth-login
    checkout feature/auth-login
    commit id: "F1 - Code Login"
    commit id: "F2 - Hoàn thành Login API"

    branch test/auth-login
    checkout test/auth-login
    commit id: "T1 - Viết Auto Test"
    commit id: "T2 - Test FAIL"

    checkout feature/auth-login
    commit id: "F3 - Dev sửa bug"
    commit id: "F4 - Push fix"

    checkout test/auth-login
    merge feature/auth-login tag: "M1 - Merge code mới"
    commit id: "T3 - Chạy lại Auto Test"
    commit id: "T4 - Test PASS"
```

# Sheet 1 - `Test Cases`

| Cột               | Nội dung                                    |
| ----------------- | ------------------------------------------- |
| Test Case ID      | `TC-AUTH-001`                               |
| Test Scenario     | Kịch bản kiểm thử                           |
| Test Type         | Positive / Negative / Validation / Security |
| Requirement ID    | Rule / API requirement tương ứng            |
| Precondition      | Điều kiện trước khi test                    |
| Method            | `POST`                                      |
| Endpoint          | `/api/auth/login`                           |
| Request Body      | JSON input                                  |
| Expected Status   | HTTP status mong đợi                        |
| Expected Response | Response mong đợi                           |
| Priority          | High / Medium / Low                         |
| Automation        | Yes / No                                    |

# Sheet 2 - `Test Results`

| Cột             | Nội dung             |
| --------------- | -------------------- |
| Test Case ID    | Liên kết với Sheet 1 |
| Test Run ID     | Ví dụ `RUN-001`      |
| Actual Status   | Status thực tế       |
| Actual Response | Response thực tế     |
| Result          | PASS / FAIL          |
| Execution Time  | Thời gian chạy       |
| Bug ID          | Nếu FAIL             |
| Tester          | Người chạy           |
| Test Date       | Ngày chạy            |
| Note            | Ghi chú              |

# Sheet 3 - `Bug Report`

| Cột                | Nội dung                |
| ------------------ | ----------------------- |
| Bug ID             | Mã duy nhất của bug     |
| Test Case ID       | Test case phát hiện bug |
| Title              | Tên ngắn của lỗi        |
| Description        | Mô tả chi tiết lỗi      |
| Steps to Reproduce | Các bước tái hiện lỗi   |
| Expected Result    | Kết quả đúng phải có    |
| Actual Result      | Kết quả thực tế         |
| Severity           | Mức độ nghiêm trọng     |
| Priority           | Mức độ ưu tiên sửa      |
| Status             | Trạng thái bug          |
| Developer          | Người sửa bug           |
| Found Date         | Ngày phát hiện          |
| Fixed Date         | Ngày sửa                |
| Retest Result      | Kết quả test lại        |
| Note               | Ghi chú                 |

# Khuân mẫu đặc tả một test case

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
