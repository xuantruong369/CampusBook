# CampusBook - API Documentation

## 1. Purpose (Mục đích)

Tài liệu này liệt kê toàn bộ REST API của hệ thống CampusBook.

## 2. Base URL

```http
/api/v1
```

## 3. Authentication

Hầu hết các API yêu cầu JWT Bearer Token.

Header:

Authorization: Bearer <access_token>

## 4. API List

### 4.1. Authentication

| Method | Endpoint              | Mô tả                                |
| ------ | --------------------- | ------------------------------------ |
| POST   | /auth/login           | Đăng nhập hệ thống                   |
| POST   | /auth/request-account | Giảng viên gửi yêu cầu cấp tài khoản |
| PATCH  | /auth/change-password | Đổi mật khẩu                         |
| POST   | /auth/refresh         | Cấp access token mới                 |
| POST   | /auth/logout          | Đăng xuất                            |

---

### 4.2. Room

| Method | Endpoint    | Mô tả                    |
| ------ | ----------- | ------------------------ |
| GET    | /rooms      | Lấy danh sách phòng      |
| GET    | /rooms/{id} | Xem chi tiết phòng       |
| POST   | /rooms      | Thêm phòng mới (Admin)   |
| PUT    | /rooms/{id} | Cập nhật thông tin phòng |
| DELETE | /rooms/{id} | Ngừng sử dụng phòng      |

---

### 4.2.1. Location options (Admin)

| Method | Endpoint                         | Mô tả                                  |
| ------ | -------------------------------- | -------------------------------------- |
| GET    | /locations                       | Danh sách địa điểm để chọn cho phòng  |
| GET    | /locations/{locationId}/floors   | Danh sách tầng thuộc địa điểm          |

---

### 4.3. Booking

| Method | Endpoint               | Mô tả                     |
| ------ | ---------------------- | ------------------------- |
| POST   | /bookings              | Tạo yêu cầu đặt phòng     |
| GET    | /bookings/my           | Lịch sử đặt phòng của tôi |
| GET    | /bookings              | Danh sách đăng ký (Admin) |
| GET    | /bookings/{id}         | Chi tiết yêu cầu đăng ký  |
| PATCH  | /bookings/{id}/approve | Duyệt yêu cầu             |
| PATCH  | /bookings/{id}/reject  | Từ chối yêu cầu           |
| PATCH  | /bookings/{id}/cancel  | Hủy đăng ký               |

---

### 4.4. Schedule

| Method | Endpoint            | Mô tả                          |
| ------ | ------------------- | ------------------------------ |
| GET    | /schedule           | Xem lịch toàn bộ phòng         |
| GET    | /schedule/available | Tìm phòng trống theo thời gian |
| GET    | /schedule/in-use    | Danh sách phòng đang sử dụng   |

---

### 4.5. Lecturer Management

| Method | Endpoint               | Mô tả                  |
| ------ | ---------------------- | ---------------------- |
| GET    | /lecturers             | Danh sách giảng viên   |
| PATCH  | /lecturers/{id}/status | Khóa hoặc mở tài khoản |

---

### 4.6. Notification

| Method | Endpoint                 | Mô tả               |
| ------ | ------------------------ | ------------------- |
| GET    | /notifications           | Danh sách thông báo |
| PATCH  | /notifications/{id}/read | Đánh dấu đã đọc     |

---

### 4.7. Statistics

| Method | Endpoint             | Mô tả                           |
| ------ | -------------------- | ------------------------------- |
| GET    | /statistics/bookings | Thống kê số lượt đăng ký        |
| GET    | /statistics/rooms    | Thống kê tần suất sử dụng phòng |
| GET    | /statistics/usage    | Thống kê theo ngày, tuần, tháng |

---

### 4.8. Account Request Management

| Method | Endpoint                       | Mô tả                               |
| ------ | ------------------------------ | ----------------------------------- |
| GET    | /account-requests/{id}         | Xem chi tiết yêu cầu cấp tài khoản  |
| PATCH  | /account-requests/{id}/approve | Admin duyệt yêu cầu cấp tài khoản   |
| PATCH  | /account-requests/{id}/reject  | Admin từ chối yêu cầu cấp tài khoản |

---

## 5. File Mapping

| API                                  | File                       |
| ------------------------------------ | -------------------------- |
| POST /auth/login                     | auth-login.md              |
| POST /auth/request-account           | auth-request-account.md    |
| POST /auth/change-password           | auth-change-password.md    |
| GET /rooms                           | room-list.md               |
| GET /rooms/{id}                      | room-detail.md             |
| POST /rooms                          | room-create.md             |
| PUT /rooms/{id}                      | room-update.md             |
| DELETE /rooms/{id}                   | room-delete.md             |
| POST /bookings                       | booking-create.md          |
| GET /bookings/my                     | booking-history.md         |
| GET /bookings                        | booking-list.md            |
| GET /bookings/{id}                   | booking-detail.md          |
| PATCH /bookings/{id}/approve         | booking-approve.md         |
| PATCH /bookings/{id}/reject          | booking-reject.md          |
| PATCH /bookings/{id}/cancel          | booking-cancel.md          |
| GET /schedule                        | schedule-list.md           |
| GET /schedule/available              | schedule-available.md      |
| GET /schedule/in-use                 | schedule-inuse.md          |
| GET /lecturers                       | lecturer-list.md           |
| PATCH /lecturers/{id}/status         | lecturer-status.md         |
| GET /notifications                   | notification-list.md       |
| PATCH /notifications/{id}/read       | notification-read.md       |
| GET /statistics/bookings             | statistics-bookings.md     |
| GET /statistics/rooms                | statistics-rooms.md        |
| GET /statistics/usage                | statistics-usage.md        |
| GET /account-requests/{id}           | account-request-detail.md  |
| PATCH /account-requests/{id}/approve | account-request-approve.md |
| PATCH /account-requests/{id}/reject  | account-request-reject.md  |

**Cấu trúc file**

```text
docs/
└── api/
    ├── api.md
    ├── auth-login.md
    ├── auth-request-account.md
    ├── auth-change-password.md
    ├── room-list.md
    ├── room-detail.md
    ├── room-create.md
    ├── booking-create.md
    ├── booking-approve.md
    ├── schedule-list.md
    └── ...
```

## 6. Ánh xạ từ Use Case --> API

| Use Case                                 | API chính                            |
| ---------------------------------------- | ------------------------------------ |
| UC-01 Đăng nhập                          | POST /auth/login                     |
| UC-02 Xem danh sách phòng                | GET /rooms                           |
| UC-03 Đăng ký phòng                      | POST /bookings                       |
| UC-04 Duyệt yêu cầu                      | PATCH /bookings/{id}/approve         |
| UC-05 Đổi mật khẩu                       | POST /auth/change-password           |
| UC-06 Xin cấp tài khoản                  | POST /auth/request-account           |
| UC-07 Xem chi tiết phòng                 | GET /rooms/{id}                      |
| UC-08 Đặt phòng                          | POST /bookings                       |
| UC-09 Xem lịch sử đặt phòng              | GET /bookins/my                      |
| UC-10 Nhận thông báo                     | GET /notifications                   |
| UC-11 Quản lý phòng                      | POST/PUT/DELETE /rooms               |
| UC-12 Quản lý đăng ký                    | GET/PATCH /bookings                  |
| UC-13 Quản lý lịch phòng                 | GET /schedule/\*                     |
| UC-14 Quản lý giảng viên                 | GET/PATCH /lecturers                 |
| UC-15 Thống kê                           | GET /statistics/\*                   |
| UC-16 Xin cấp tài khoản                  | POST /auth/request-account           |
| UC-17 Xem chi tiết yêu cầu cấp tài khoản | GET /account-requests/{id}           |
| UC-18 Duyệt yêu cầu cấp tài khoản        | PATCH /account-requests/{id}/approve |
| UC-19 Từ chối yêu cầu cấp tài khoản      | PATCH /account-requests/{id}/reject  |
