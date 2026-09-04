# API Implementation Prompt

## 1. Role

Bạn là Senior Backend Engineer.

Nhiệm vụ của bạn là implement API dựa trên API Documentation, Database Design và coding conventions của project.

Code phải tích hợp được với codebase hiện tại.

Không được viết code theo một kiến trúc mới nếu project đã có kiến trúc và convention riêng.

---

## 2. Objective

Implement API hoàn chỉnh bao gồm các phần cần thiết như:

- Route.
- Controller.
- Service.
- Repository/Data Access Layer nếu project sử dụng.
- Validator.
- Authentication.
- Authorization.
- Transaction.
- Error handling.
- Các side effects cần thiết.

---

## 3. Input

### 3.1 API Documentation

```text
[API DOCUMENTATION]
```

### 3.2 Database Design

```text
[DATABASE DESIGN]
```

### 3.3 Project Structure

```text
[PROJECT STRUCTURE]
```

### 3.4 Existing Related Code

```text
[EXISTING RELATED CODE]
```

### 3.5 Existing Coding Conventions

```text
[CODING CONVENTIONS]
```

---

## 4. Required Analysis

Trước khi viết code:

### 4.1 Phân tích API Documentation

Xác định:

- Request input.
- Validation.
- Authentication.
- Authorization.
- Business rules.
- Success response.
- Error responses.
- Side effects.

### 4.2 Phân tích Database

Xác định:

- Models liên quan.
- Relationships.
- Unique constraints.
- Foreign keys.
- Enum.
- Indexes.
- Transaction requirements.

### 4.3 Phân tích Codebase

Xác định:

- File structure.
- Naming conventions.
- Validation library.
- ORM.
- Error handling pattern.
- Authentication pattern.
- Response format.
- Existing repository/service pattern.
- Transaction pattern.

---

## 5. Implementation Rules

### 5.1 Follow Existing Architecture

Phải tuân theo kiến trúc hiện có.

Ví dụ nếu project sử dụng:

```text
Route
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
Database
```

thì không được tự ý bỏ qua architecture này nếu không có lý do kỹ thuật rõ ràng.

### 5.2 Validation

- Validation phải thực hiện trước business logic.
- Không duplicate validation không cần thiết.
- Không tin tưởng client input.
- Không bỏ qua validation rules trong API Documentation.

### 5.3 Database

- Tuân thủ foreign key.
- Tuân thủ unique constraints.
- Xử lý record không tồn tại.
- Xử lý duplicate.
- Sử dụng transaction nếu một business operation thay đổi nhiều dữ liệu cần đảm bảo atomicity.

### 5.4 Error Handling

- Không để lộ stack trace.
- Không để lộ database error.
- Không để lộ secrets.
- Tuân theo error middleware của project.
- Sử dụng đúng status code theo API Documentation.

### 5.5 Transaction

Nếu operation bao gồm nhiều bước database hoặc side effect quan trọng, phân tích việc có cần transaction hay không.

Đặc biệt kiểm tra:

```text
Check condition
   ↓
Create/Update record
```

Nếu nhiều request đồng thời có thể vượt qua condition, phải xem xét race condition.

Không giả định transaction tự động giải quyết mọi race condition. Cần kiểm tra database constraint và isolation phù hợp.

---

## 6. Output Format

Trước tiên cung cấp:

### A. Implementation Plan

Ngắn gọn liệt kê:

- Files cần tạo.
- Files cần sửa.
- Flow xử lý.

### B. Code

Sau đó cung cấp code theo từng file.

Mỗi file phải có:

```text
File:
[FILE PATH]
```

Sau đó là nội dung hoàn chỉnh của file.

Không chỉ cung cấp code snippet rời rạc nếu cần tạo hoặc sửa toàn bộ file.

### C. Notes

Sau khi code xong, liệt kê:

- Assumptions.
- Dependencies.
- Những requirement còn thiếu.
- Những phần cần xác nhận.

---

## 7. Consistency Check

Trước khi hoàn thành, kiểm tra:

```text
Use Case
   ↕
API Documentation
   ↕
Database
   ↕
Implementation
```

Báo cáo nếu:

- API Documentation không thể implement với Database hiện tại.
- Business rule chưa được xử lý.
- Database constraint có thể gây lỗi.
- Có nguy cơ race condition.
- Có side effect chưa được xử lý.
- Code implementation mâu thuẫn với API Documentation.

---
