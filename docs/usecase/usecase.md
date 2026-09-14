# CompusBook - Use Case Diagram

## 1. Purpose (Mục đích)

Sơ đồ này mô tả các tương tác giữa các tác nhân và hệ thống CompusBook.

## 2. Actors (Tác nhận)

- User (Giảng viên)
- Admin (Cán bộ quản lý)

## 3. Use Cases (Trường hợp sử dụng)

### 3.1. Danh sách Use Case

| Mã    | Use Case                           | Actor              |
| ----- | ---------------------------------- | ------------------ |
| UC-01 | Đăng nhập                          | Giảng viên, Cán bộ |
| UC-02 | Xem danh sách phòng                | Giảng viên, Cán bộ |
| UC-03 | Đăng ký phòng                      | Giảng viên         |
| UC-04 | Duyệt yêu cầu                      | Cán bộ             |
| UC-05 | Đổi mật khẩu                       | Giảng viên, Cán bộ |
| UC-06 | Xin cấp tài khoản                  | Giảng viên         |
| UC-07 | Xem chi tiết thông tin phòng       | Giảng viên, Cán bộ |
| UC-08 | Đặt phòng                          | Giảng viên         |
| UC-09 | Xem lịch sử đặt phòng              | Giảng viên, Cán bộ |
| UC-10 | Nhận thông báo                     | Giảng viên, Cán bộ |
| UC-11 | Quản lý phòng                      | Cán bộ             |
| UC-12 | Quản lý đăng ký                    | Cán bộ             |
| UC-13 | Quản lý lịch phòng                 | Cán bộ             |
| UC-14 | Quản lý giảng viên                 | Cán bộ             |
| UC-15 | Thống kê                           | Cán bộ             |
| UC-17 | Xem chi tiết yêu cầu cấp tài khoản | Cán bộ, Giảng viên |
| UC-18 | Duyệt yêu cầu cấp tài khoản        | Cán bộ             |
| UC-19 | Từ chối yêu cầu cấp tài khoản      | Cán bộ             |

### 3.2. UC-11: Quản lý phòng

```mermaid
flowchart LR
    UC((Quản lý phòng))

    UC1((Thêm phòng))
    UC2((Sửa thông tin phòng))
    UC3((Xóa / ngừng sử dụng phòng))

    UC --> UC1
    UC --> UC2
    UC --> UC3
```

### 3.3. UC-12: Quản lý đăng ký

```mermaid
flowchart LR
    UC((Quản lý đăng ký))

    UC1((Xem yêu cầu đăng ký))
    UC2((Xem chi tiết yêu cầu))
    UC3((Duyệt đăng ký))
    UC4((Từ chối và ghi lý do))
    UC5((Hủy đăng ký))

    UC --> UC1
    UC --> UC2
    UC --> UC3
    UC --> UC4
    UC --> UC5
```

### 3.4. UC-13: Quản lý lịch phòng

```mermaid
flowchart LR
    UC((Quản lý lịch phòng))

    UC1((Xem lịch sử của toàn bộ phòng))
    UC2((Kiểm tra phòng nào đang được sử dụng))
    UC3((Kiểm tra phòng trống))
    UC4((Phát hiện / xử lý trường hợp đăng ký trùng))

    UC --> UC1
    UC --> UC2
    UC --> UC3
    UC --> UC4
```

### 3.5. UC-14: Quản lý giảng viên

```mermaid
flowchart LR
    UC((Quản lý giảng viên))

    UC1((Xem danh sách))
    UC2((KHóa / mở tài khoản nếu hệ thống yêu cầu))

    UC --> UC1
    UC --> UC2
```

### 3.6. UC-15: Thống kê

```mermaid
flowchart LR
    UC((Thống kê))

    UC1((Số lượt đăng ký))
    UC2((Tần suất / sử dụng từng phòng))
    UC3((Phòng được sử dụng nhiều, ít))
    UC4((Thống kê thao ngày, tuần, tháng))

    UC --> UC1
    UC --> UC2
    UC --> UC3
    UC --> UC4
```

## 4. Đặc tả từng Use Case

### UC-01 Đăng nhập

| Thuộc tính     | Nội dung                                         |
| -------------- | ------------------------------------------------ |
| Mã             | UC-01                                            |
| Tên            | Đăng nhập                                        |
| Actor          | Giảng viên, Cán bộ                               |
| Mục tiêu       | Truy cập vào hệ thống                            |
| Mô tả          | Người dùng nhập thông tin tài khoản để đăng nhập |
| Tiền điều kiện | Chưa đăng nhập                                   |
| Hậu điều kiện  | Truy cập vào các chức năng của hệ thống          |

### UC-03 Đăng ký phòng

| Thuộc tính     | Nội dung                                          |
| -------------- | ------------------------------------------------- |
| Mã             | UC-03                                             |
| Tên            | Đăng ký phòng                                     |
| Actor          | Giảng viên                                        |
| Mục tiêu       | Tạo yêu cầu đặt phòng học                         |
| Mô tả          | Giảng viên chọn phòng và thời gian để gửi yêu cầu |
| Tiền điều kiện | Đã đăng nhập                                      |
| Hậu điều kiện  | Yêu cầu được lưu vào hệ thống                     |

## 5. Diagram (Biểu đồ)

```mermaid
flowchart LR
    User([Giảng viên])
    Admin([Cán bộ])

    subgraph CampusBook
      UC1((Đăng nhập))
      UC2((Xem danh sách phòng))
      UC3((Đăng ký phòng))
      UC4((Duyệt yêu cầu))
      UC5((Đổi mật khẩu))
      UC6((Xin cấp tài khoản))
      UC7((Xem chi tiết thông tin phòng))
      UC8((Đặt phòng))
      UC9((Xem lịch sử đặt phòng))
      UC10((Nhận thông báo))
      UC11((Quản lý phòng))
      UC12((Quản lý đăng ký))
      UC13((Quản lý lịch phòng))
      UC14((Quản lý giảng viên))
      UC15((Thống kê))
    end

    User --> UC1
    Admin --> UC1
    User --> UC2
    Admin --> UC2
    User --> UC3
    Admin --> UC4
    User --> UC5
    Admin --> UC5
    User --> UC6
    User --> UC7
    Admin --> UC7
    User --> UC8
    User --> UC9
    Admin --> UC9
    User --> UC10
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
```

## 6. Description (Mô tả)
