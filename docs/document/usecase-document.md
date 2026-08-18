# Tài liệu Use Case UML

## 1. Use Case là gì?

`Use Case` là mục tiêu mà một `Actor` muốn đạt được khi sử dụng hệ thống.

**_Quy tắc nhớ:_** Hãy hỏi _Người dùng muốn làm gì?_ chứ không phải _Họ bấm nút gì?_.

## 2. Actor là gì?

`Actor` là người hoặc hệ thống bên ngoài tương tác với phần mềm.

## 3. Cách xác định Use Case

Bước 1: Liệt kê Actor

Bước 2: Liệt kê mục tiêu của từng Actor

## 4. Quan hệ `Include` và `Extend`

### 4.1. Include (Bắt buộc)

**_A include B:_** Muốn thực hiện A thì luôn phải thực hiện B.

### 4.2. Extend (Tùy chọn)

**_A extend B:_** A chỉ xảy ra khi người dùng muốn mở rộng hành vi của B.

## 5. So sánh Include và Extend

| Tiêu chí       | Include              | Extend                 |
| -------------- | -------------------- | ---------------------- |
| Bắt buộc?      | ✅ Có                | ❌ Không               |
| Ai quyết định? | Hệ thống             | Người dùng / điều kiện |
| Mũi tên        | Chính --> Bao gồm    | Mở rộng --> Gốc        |
| Ví dụ          | Đăng ký --> Kiểm tra | Tìm kiếm --> Danh sách |
