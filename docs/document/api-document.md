# API Parameter Design Guide

## Tổng quan

Trong REST API, dữ liệu từ Client có thể được truyền vào Server theo nhiều cách khác nhau. Ba cách phổ biến nhấn là:

- Path Parameter (`req.params`)
- Query Parameter (`req.query`)
- Request Body (`req.body`)

Việc lựa chọn cách truyền không chỉ ảnh hưởng đến cách viết code mà còn phản ánh ý nghĩa của API.

---

# 1. Path Parameter (req.params)

## Khái niệm

Path Parameter là dữ liệu nằm trong URL và thường dùng để xác định một tài nguyên (Resource) cụ thể.

Ví dụ:

```http
GET /users/123
```

Trong đó

```text
123
```

chính là Path Parameter.

Express

```javascript
app.get("/users/:userId", (req, res) => {
  console.log(req.params.userId);
});
```

Kết quả

```text
123
```

---

## Khi nào nên dùng

Sử dụng khi dữ liệu truyền vào dùng để xác định:

- Một User
- Một Message
- Một Contact
- Một Group
- Một Conversation

Nói cách khác:

> "Tôi muốn thao tác với đối tượng này."

---

## Ví dụ

Lấy thông tin User

```http
GET /users/{userId}
```

Xóa Contact

```http
DELETE /contacts/{friendId}
```

Lấy Message

```http
GET /messages/{messageId}
```

Xóa Group

```http
DELETE /groups/{groupId}
```

Tham gia Group

```http
POST /groups/{groupId}/join
```

## Ưu điểm

- URL rõ ràng.
- Đúng chuẩn REST.
- Dễ dọc.
- Dễ cache.
- Dễ phân quyền.

---

Không nên truyền dữ liệu nghiệp vụ.

Ví dụ

```http
POST /users/123/password/abc123
```

Sai.

Password không phải Resource.

---

# 2. Query Parameter (req.querys)

## Khái niệm

Query Parameter nằm sau đấu

```text
?
```

Ví dụ

```http
GET /users?page=2&limit=20
```

Express

```javascript
req.query.page;
req.query.limit;
```

---

## Khi nào nên dùng

Query Parameter dùng để

- Filter
- Search
- Sort
- Pagination
- Điều kiện truy vấn

Nói cách khác

> "Tôi muốn lấy tập dữ liệu theo điều kiện."

---

## Ví dụ

Phân trang

```http
GET /messages?page=1&limit=20
```

Tìm User

```http
GET /users?ghostId=ghost123
```

Tìm Contact

```http
GET /contacts?keyword=alice
```

Sắp xếp

```http
GET /groups?sort=createdAt
```

Lọc

```http
GET /notifications?isRead=false
```

---

## Ưu điểm

- Phù hợp cho GET.
- URL dễ chia sẻ.
- Có thể kết hợp nhiều điều kiện.

---

## Không nên dùng

Không nên dùng Query để:

- Login
- Register
- Create Resource
- Update Resource
- Delete Resource

Ví dụ

```http
POST /login?username=abc&password=123
```

Không nên.

---

# 3. Request Body (req.body)

## Khái niệm

Body chứa dữ liệu gửi lên Server.

Ví dụ

```http
POST /login
```

```json
{
  "username": "abc",
  "password": "123"
}
```

---

## Khi nào nên dùng

Body dùng khi

- Tạo Resource
- Cập nhật Resource
- Dữ liệu lớn
- Dữ liệu nhạy cảm
- Có nhiều trường

---

## Ví dụ

Đăng nhập

```http
POST /login
```

```json
{
  "username": "admin",
  "password": "123456"
}
```

---

Đăng ký

```http
POST /register
```

```json
{
  "username": "abc",
  "password": "123",
  "nickname": "Ghost"
}
```

---

Tạo Conversation

```http
POST /conversations/private
```

```json
{
  "friendId": "..."
}
```

---

Gửi Message

```http
POST /messages
```

```json
{
  "conversationId": "...",
  "content": "Hello"
}
```

---

Cập nhật Profile

```http
PATCH /users/me
```

```json
{
  "nickname": "Ghost"
}
```

---

## Ưu điểm

- Không giới hạn nhiều dữ liệu.
- Hỗ trợ JSON.
- Dễ mở rộng.
- Dễ validate bằng Zod.

---

# So sánh

| Tiêu chí             | Path Parameter     | Query Parameter    | Body              |
| -------------------- | ------------------ | ------------------ | ----------------- |
| Vị trí               | URL                | URL sau ?          | Body              |
| Express              | req.params         | req.query          | req.body          |
| Ý nghĩa              | Định danh Resource | Điều kiện truy vấn | Dữ liệu nghiệp vụ |
| Thường dùng          | GET, DELETE, PATCH | GET                | POST, PUT, PATCH  |
| Có thể truyền Object | Không              | Không              | Có                |
| Có thể truyền Array  | Hạn chế            | Hạn chế            | Có                |
| Hỗ trợ JSON          | Không              | Không              | Có                |

---

# Quy tắc lựa chọn

## Dùng Path Parameter khi

Bạn muốn thao tác với **một Resource cụ thể**.

Ví dụ

```http
GET /users/{id}
DELETE /contacts/{friendId}
PATCH /messages/{messageId}
```

---

## Dùng Query Parameter khi

Bạn muốn

- Search
- Filter
- Sort
- Pagination

Ví dụ

```http
GET /messages?page=1
GET /users?ghostId=ghost001
GET /contacts?keyword=Alice
```

---

## Dùng Body khi

Bạn muốn

- Create
- Update
- Truyền nhiều dữ liệu
- Truyền Object
- Truyền JSON

Ví dụ

```http
POST /register
POST /login
POST /messages
PATCH /users/me
```

---

# StatusCode

| StatusCode | Tên                   | Thành công | Khi nào sử dụng                                |
| ---------- | --------------------- | ---------- | ---------------------------------------------- |
| 200        | OK                    | Yes        | Request thành công, có dữ liệu trả về          |
| 201        | Created               | Yes        | Tạo tài nguyên thành công                      |
| 204        | No Content            | Yes        | Thành công nhưng không cần trả body            |
| 400        | Bad Request           | No         | Request sai format / dữ liệu không hợp lệ      |
| 401        | Unauthorized          | No         | Chưa đăng nhập hoặc token không hợp lệ         |
| 403        | Forbidden             | No         | Đã đăng nhập nhưng không có quyền              |
| 404        | Not Found             | No         | Không tìm thấy tài nguyên                      |
| 409        | Conflict              | No         | Dữ liệu bị xung đột                            |
| 422        | Unprocessable Content | No         | Dữ liệu đúng format nhưng không thỏa nghiệp vụ |
| 500        | Service Unavailable   | No         | Service tạm thời không khả dụng                |

# Kết luận

- **Path Parameter**: Dùng để xác định tài nguyên cụ thể cần thao tác.
- **Query Parameter**: Dùng để lọc, tìm kiếm, sắp xếp hoặc phân trang dữ liệu.
- **Request Body**: Dùng để truyền dữ liệu nghiệp vụ khi tạo mới hoặc cập nhật tài nguyên.

Một nguyên tắc đơn giản có thể ghi nhớ:

- **Path = "Đối tượng nào?"**
- **Query = "Lấy theo điều kiện gì?"**
- **Body = "Dữ liệu cần xử lý là gì?"**

Tuân thủ các nguyên tắc này sẽ giúp API nhất quán, dễ hiểu và gần với chuẩn RESTful được sử dụng trong hầu hết các hệ thống backend hiện đại.
