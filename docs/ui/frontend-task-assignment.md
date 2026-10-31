# TÀI LIỆU PHÂN CÔNG CÔNG VIỆC FRONTEND CAMPUSBOOK

## 1. Mục đích

Tài liệu này phân công các công việc cần thực hiện cho Frontend của hệ thống CampusBook dựa trên danh mục 30 API đã được triển khai ở Backend.

### Công nghệ Frontend

- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Router
- HTTP Client
- Form validation
- Các component dùng chung

### Base API

```text
/api/v1
```

### Nguyên tắc

- Frontend chỉ sử dụng các API đã được Backend triển khai.
- Không tự tạo thêm API, field, role hoặc nghiệp vụ không có trong tài liệu Backend.
- Ưu tiên sử dụng component có sẵn của shadcn/ui.
- Nếu shadcn/ui không có component phù hợp thì tạo component riêng.
- Các component có khả năng tái sử dụng phải được xây dựng thành component dùng chung.
- Mỗi Page phải xử lý tối thiểu:
  - Loading
  - Error
  - Empty state
  - Success feedback
  - Validation
  - Authorization ở giao diện

---

# 2. Bảng phân công công việc Frontend

| Công việc                  | Mô tả                                                                                                                                             | Sử dụng API                                                                  | Component                                                                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thiết kế App Layout        | Tạo layout chính sau khi người dùng đăng nhập. Layout gồm Sidebar, Header và vùng nội dung chính. Menu hiển thị phù hợp với quyền Lecturer/Admin. | Không                                                                        | shadcn `Sidebar`, `Separator`, `Sheet`; tạo `AppLayout`, `PageContainer`                                                                                  |
| Thiết kế Auth Layout       | Tạo layout riêng cho Login, Request Account và các page không yêu cầu đăng nhập.                                                                  | Không                                                                        | shadcn `Card`; tạo `AuthLayout`                                                                                                                           |
| Thiết kế Routing           | Khai báo routing cho Auth, Booking, Room, Lecturer, Notification, Schedule và Statistics. Phân biệt route public và protected.                    | Không                                                                        | React Router; tạo `ProtectedRoute`, `RoleGuard`                                                                                                           |
| API Client                 | Tạo HTTP client dùng chung với Base URL `/api/v1`, xử lý Authorization, request và response.                                                      | Tất cả API                                                                   | Tạo `apiClient`                                                                                                                                           |
| API Service Layer          | Tách việc gọi API theo từng module Backend.                                                                                                       | Tất cả API                                                                   | `authService`, `accountRequestService`, `bookingService`, `roomService`, `lecturerService`, `notificationService`, `scheduleService`, `statisticsService` |
| TypeScript API Types       | Tạo type/interface cho request và response dựa trên API Backend. Không tự thêm field.                                                             | Tất cả API                                                                   | `types/auth.ts`, `types/booking.ts`, `types/room.ts`, ...                                                                                                 |
| Authentication State       | Quản lý trạng thái đăng nhập, thông tin người dùng và trạng thái authentication.                                                                  | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`                | Tạo `AuthProvider`, `useAuth`                                                                                                                             |
| Protected Route            | Chặn người chưa đăng nhập truy cập các Page yêu cầu Access Token.                                                                                 | `POST /auth/refresh`                                                         | Tạo `ProtectedRoute`                                                                                                                                      |
| Role Guard                 | Chặn hoặc ẩn chức năng chỉ dành cho Admin hoặc Lecturer.                                                                                          | Dựa trên thông tin user                                                      | Tạo `RoleGuard`                                                                                                                                           |
| Refresh Access Token       | Xử lý Access Token hết hạn và gọi refresh token để lấy Access Token mới.                                                                          | `POST /auth/refresh`                                                         | HTTP interceptor / `AuthInterceptor`                                                                                                                      |
| Login Page                 | Tạo Page đăng nhập bằng email và password. Hiển thị validation, loading, lỗi và kết quả đăng nhập.                                                | `POST /auth/login`                                                           | `Card`, `Input`, `Label`, `Button`, `Form`, `Alert`                                                                                                       |
| Login Form                 | Form gồm email, password và Login Button. Kiểm tra dữ liệu trước khi gửi API.                                                                     | `POST /auth/login`                                                           | `Form`, `Input`, `Label`, `Button`, `FormMessage`                                                                                                         |
| Logout                     | Tạo chức năng đăng xuất trong User Menu. Sau khi thành công chuyển về Login.                                                                      | `POST /auth/logout`                                                          | `DropdownMenu`, `Button`, `AlertDialog`                                                                                                                   |
| User Menu                  | Hiển thị thông tin người dùng và các chức năng Change Password, Logout.                                                                           | `PATCH /auth/change-password`, `POST /auth/logout`                           | `Avatar`, `DropdownMenu`, `Separator`                                                                                                                     |
| Request Account Page       | Page cho giảng viên chưa có tài khoản gửi yêu cầu cấp tài khoản.                                                                                  | `POST /auth/request-account`                                                 | `Card`, `Form`, `Input`, `Textarea`, `Select`, `Button`, `Alert`                                                                                          |
| Request Account Form       | Xây dựng form nhập thông tin cá nhân/công tác theo request body của API.                                                                          | `POST /auth/request-account`                                                 | `Form`, `Input`, `Textarea`, `Button`, `FormMessage`                                                                                                      |
| Change Password Page       | Page cho người dùng đã đăng nhập đổi mật khẩu.                                                                                                    | `PATCH /auth/change-password`                                                | `Card`, `Form`, `Input`, `Button`, `Alert`                                                                                                                |
| Change Password Form       | Nhập mật khẩu hiện tại, mật khẩu mới và xác nhận mật khẩu mới.                                                                                    | `PATCH /auth/change-password`                                                | `Input`, `Label`, `Form`, `Button`, `FormMessage`                                                                                                         |
| Account Request Detail     | Hiển thị chi tiết yêu cầu cấp tài khoản theo UUID.                                                                                                | `GET /account-requests/{id}`                                                 | `Card`, `Badge`, `Separator`, `Dialog`                                                                                                                    |
| Approve Account Request    | Tạo nút duyệt yêu cầu PENDING. Có hộp thoại xác nhận trước khi gọi API.                                                                           | `PATCH /account-requests/{id}/approve`                                       | `Button`, `AlertDialog`, `Badge`, `Sonner`                                                                                                                |
| Reject Account Request     | Tạo nút từ chối yêu cầu PENDING và form nhập lý do.                                                                                               | `PATCH /account-requests/{id}/reject`                                        | `Button`, `Dialog`, `Textarea`, `AlertDialog`, `Sonner`                                                                                                   |
| Account Request List       | Thiết kế Page danh sách yêu cầu cấp tài khoản cho Admin. Tuy nhiên Backend hiện chưa có API danh sách trong 30 API.                               | Chưa có API danh sách                                                        | `Table`, `Badge`, `Pagination`, `Input`, `Select`                                                                                                         |
| Booking Layout             | Tạo khu vực layout dùng chung cho các Page Booking.                                                                                               | Không                                                                        | `Tabs`, `Separator`; tạo `BookingLayout`                                                                                                                  |
| Create Booking Page        | Page cho giảng viên tạo yêu cầu đặt phòng bằng phòng, thời gian và mục đích.                                                                      | `POST /bookings`                                                             | `Card`, `Form`, `Input`, `Textarea`, `Calendar`, `Popover`, `Button`                                                                                      |
| Booking Form               | Form nhập phòng, thời gian bắt đầu, thời gian kết thúc và mục đích.                                                                               | `POST /bookings`                                                             | `Form`, `Input`, `Textarea`, `Button`, `Calendar`, `Popover`                                                                                              |
| Room Selector              | Component chọn phòng khi tạo booking, có thể tìm kiếm phòng.                                                                                      | `GET /rooms`, `GET /rooms/{id}`                                              | `Command`, `Popover`, `Input`; tạo `RoomSelector`                                                                                                         |
| Date Time Picker           | Component chọn ngày và thời gian bắt đầu/kết thúc.                                                                                                | Dữ liệu dùng cho `POST /bookings`, `GET /schedule/available`                 | `Calendar`, `Popover`, `Input`; tạo `DateTimePicker`                                                                                                      |
| Available Room Search      | Cho phép chọn khoảng thời gian và tìm phòng ACTIVE còn trống.                                                                                     | `GET /schedule/available`                                                    | `Calendar`, `Popover`, `Button`, `Card`, `Badge`, `Skeleton`                                                                                              |
| Available Room List        | Hiển thị danh sách phòng còn trống sau khi kiểm tra.                                                                                              | `GET /schedule/available`                                                    | `Card`, `Badge`, `Button`, `EmptyState`                                                                                                                   |
| My Booking Page            | Giảng viên xem các booking do chính mình tạo.                                                                                                     | `GET /bookings/my`                                                           | `Table`, `Badge`, `Pagination`, `Card`, `Skeleton`                                                                                                        |
| Booking Detail             | Hiển thị chi tiết booking gồm phòng, người đặt, thời gian, mục đích, trạng thái và thông tin xử lý.                                               | `GET /bookings/{id}`                                                         | `Card`, `Badge`, `Separator`, `Dialog`                                                                                                                    |
| Cancel Booking             | Nút hủy booking của chính giảng viên khi booking còn đủ điều kiện.                                                                                | `PATCH /bookings/{id}/cancel`                                                | `Button`, `AlertDialog`, `Sonner`                                                                                                                         |
| Admin Booking Page         | Admin xem danh sách booking toàn hệ thống.                                                                                                        | `GET /bookings`                                                              | `Table`, `Badge`, `Select`, `Pagination`, `Skeleton`                                                                                                      |
| Booking Status Filter      | Lọc booking theo PENDING, CONFIRMED, REJECTED, CANCELLED.                                                                                         | `GET /bookings`                                                              | `Select`, `Badge`                                                                                                                                         |
| Booking Pagination         | Phân trang danh sách booking theo page/limit.                                                                                                     | `GET /bookings`                                                              | `Pagination`                                                                                                                                              |
| Booking Detail Admin       | Admin xem chi tiết booking trước khi xử lý.                                                                                                       | `GET /bookings/{id}`                                                         | `Card`, `Badge`, `Separator`, `Dialog`                                                                                                                    |
| Approve Booking            | Nút duyệt booking PENDING và cập nhật lại danh sách.                                                                                              | `PATCH /bookings/{id}/approve`                                               | `Button`, `AlertDialog`, `Sonner`, `Badge`                                                                                                                |
| Reject Booking             | Nút từ chối booking PENDING và nhập lý do.                                                                                                        | `PATCH /bookings/{id}/reject`                                                | `Button`, `Dialog`, `Textarea`, `AlertDialog`, `Sonner`                                                                                                   |
| Room Management Page       | Admin quản lý danh sách phòng/cơ sở vật chất.                                                                                                     | `GET /rooms`                                                                 | `Table`, `Input`, `Select`, `Pagination`, `Button`                                                                                                        |
| Room Search                | Tìm kiếm phòng theo keyword.                                                                                                                      | `GET /rooms`                                                                 | `Input`, `Button`                                                                                                                                         |
| Room Status Filter         | Lọc phòng theo trạng thái.                                                                                                                        | `GET /rooms`                                                                 | `Select`, `Badge`                                                                                                                                         |
| Room Pagination            | Phân trang danh sách phòng.                                                                                                                       | `GET /rooms`                                                                 | `Pagination`                                                                                                                                              |
| Room Detail Page           | Hiển thị mã, tên, loại, sức chứa, trạng thái, hình thức đặt, địa điểm, tầng và thiết bị.                                                          | `GET /rooms/{id}`                                                            | `Card`, `Badge`, `Separator`, `Table`                                                                                                                     |
| Create Room Page           | Admin tạo phòng/cơ sở vật chất mới.                                                                                                               | `POST /rooms`                                                                | `Card`, `Form`, `Input`, `Textarea`, `Select`, `Button`                                                                                                   |
| Create Room Form           | Form nhập dữ liệu tạo phòng.                                                                                                                      | `POST /rooms`                                                                | `Form`, `Input`, `Textarea`, `Select`, `Button`, `FormMessage`                                                                                            |
| Edit Room Page             | Admin chỉnh sửa thông tin phòng.                                                                                                                  | `PUT /rooms/{id}`                                                            | `Card`, `Form`, `Input`, `Textarea`, `Select`, `Button`                                                                                                   |
| Room Form Component        | Form dùng chung cho Create Room và Edit Room.                                                                                                     | `POST /rooms`, `PUT /rooms/{id}`                                             | Tạo `RoomForm`; `Form`, `Input`, `Textarea`, `Select`, `Button`                                                                                           |
| Change Room Status         | Admin thay đổi trạng thái phòng theo API.                                                                                                         | `PUT /rooms/{id}`                                                            | `Select`, `Badge`, `Button`, `AlertDialog`                                                                                                                |
| Delete Room                | Xóa mềm phòng. Hiển thị cảnh báo vì booking tương lai có thể bị hủy.                                                                              | `DELETE /rooms/{id}`                                                         | `Button`, `AlertDialog`, `Sonner`                                                                                                                         |
| Lecturer Management Page   | Admin quản lý danh sách tài khoản giảng viên.                                                                                                     | `GET /lecturers`                                                             | `Table`, `Badge`, `Input`, `Select`, `Pagination`                                                                                                         |
| Lecturer Search            | Tìm kiếm theo họ tên hoặc mã cán bộ.                                                                                                              | `GET /lecturers`                                                             | `Input`, `Button`                                                                                                                                         |
| Lecturer Status Filter     | Lọc giảng viên theo trạng thái.                                                                                                                   | `GET /lecturers`                                                             | `Select`, `Badge`                                                                                                                                         |
| Lecturer Department Filter | Lọc theo khoa-bộ môn nếu API hỗ trợ tham số tương ứng.                                                                                            | `GET /lecturers`                                                             | `Select`, `Combobox`                                                                                                                                      |
| Lecturer Pagination        | Phân trang danh sách giảng viên.                                                                                                                  | `GET /lecturers`                                                             | `Pagination`                                                                                                                                              |
| Lecturer Status            | Admin khóa hoặc mở lại tài khoản giảng viên.                                                                                                      | `PATCH /lecturers/{id}/status`                                               | `Switch`, `AlertDialog`, `Badge`, `Sonner`                                                                                                                |
| Notification Center        | Hiển thị thông báo nhanh trên Header của người dùng hiện tại.                                                                                     | `GET /notifications`, `PATCH /notifications/{id}/read`                       | `Popover`, `ScrollArea`, `Badge`; tạo `NotificationCenter`, `NotificationItem`                                                                            |
| Notification List Page     | Page xem danh sách thông báo.                                                                                                                     | `GET /notifications`                                                         | `Card`, `Table`, `Badge`, `Pagination`, `Skeleton`                                                                                                        |
| Notification Filter        | Lọc thông báo theo trạng thái đọc và loại thông báo.                                                                                              | `GET /notifications`                                                         | `Select`, `Button`                                                                                                                                        |
| Notification Pagination    | Phân trang danh sách thông báo.                                                                                                                   | `GET /notifications`                                                         | `Pagination`                                                                                                                                              |
| Mark Notification Read     | Đánh dấu thông báo của chính người dùng là đã đọc.                                                                                                | `PATCH /notifications/{id}/read`                                             | `Button`, `DropdownMenu`, `Sonner`                                                                                                                        |
| Schedule Page              | Admin xem lịch booking của toàn bộ phòng trong khoảng thời gian.                                                                                  | `GET /schedule`                                                              | `Calendar`, `Card`, `Tabs`, `Select`; tạo `SchedulePage`                                                                                                  |
| Schedule Filter            | Lọc theo from, to, facilityId và trạng thái booking.                                                                                              | `GET /schedule`                                                              | `Calendar`, `DatePicker`, `Select`, `Button`                                                                                                              |
| Schedule Calendar          | Hiển thị booking theo dạng lịch.                                                                                                                  | `GET /schedule`                                                              | `Calendar`; tạo `ScheduleCalendar`                                                                                                                        |
| Schedule Booking Detail    | Khi chọn booking trên lịch thì hiển thị thông tin chi tiết.                                                                                       | `GET /bookings/{id}`                                                         | `Dialog`, `Card`, `Badge`, `Separator`                                                                                                                    |
| Available Schedule Page    | Tìm phòng ACTIVE còn trống trong khoảng thời gian.                                                                                                | `GET /schedule/available`                                                    | `Calendar`, `DateTimePicker`, `Card`, `Badge`, `Button`, `Skeleton`                                                                                       |
| In-Use Schedule Page       | Admin tìm phòng có booking CONFIRMED giao với khoảng thời gian.                                                                                   | `GET /schedule/in-use`                                                       | `Calendar`, `DateTimePicker`, `Table`, `Badge`, `Card`                                                                                                    |
| Booking Statistics Page    | Hiển thị tổng số booking và số lượng theo từng trạng thái.                                                                                        | `GET /statistics/bookings`                                                   | `Card`, `Badge`, `Skeleton`; tạo `StatCard`                                                                                                               |
| Room Statistics Page       | Hiển thị số lượt sử dụng của từng phòng trong khoảng thời gian.                                                                                   | `GET /statistics/rooms`                                                      | `Card`, `Table`, `DatePicker`, `Badge`, `Skeleton`                                                                                                        |
| Usage Statistics Page      | Hiển thị xu hướng sử dụng phòng theo day/week/month.                                                                                              | `GET /statistics/usage`                                                      | `Card`, `Select`, `DatePicker`, `Skeleton`                                                                                                                |
| Usage Chart                | Tạo biểu đồ xu hướng sử dụng phòng theo dữ liệu API.                                                                                              | `GET /statistics/usage`                                                      | shadcn Chart hoặc thư viện chart; tạo `UsageChart`                                                                                                        |
| Statistics Dashboard       | Dashboard tổng hợp thống kê booking, room usage và usage trend.                                                                                   | `GET /statistics/bookings`, `GET /statistics/rooms`, `GET /statistics/usage` | `Card`, `Tabs`, `Chart`, `Skeleton`                                                                                                                       |
| Status Badge               | Component dùng chung hiển thị trạng thái của Booking, Room, Lecturer và Account Request.                                                          | Nhiều API                                                                    | shadcn `Badge`; tạo `StatusBadge`                                                                                                                         |
| Confirm Dialog             | Component dùng chung để xác nhận thao tác quan trọng.                                                                                             | Approve, Reject, Cancel, Delete, Status                                      | shadcn `AlertDialog`; tạo `ConfirmDialog`                                                                                                                 |
| Empty State                | Hiển thị khi API trả danh sách rỗng.                                                                                                              | Các API danh sách                                                            | Tạo `EmptyState`; `Card`, icon, `Button`                                                                                                                  |
| Error State                | Hiển thị lỗi khi API không tải được dữ liệu.                                                                                                      | Tất cả API                                                                   | `Alert`, `Button`; tạo `ErrorState`                                                                                                                       |
| Loading State              | Hiển thị loading khi chờ API.                                                                                                                     | Tất cả API                                                                   | `Skeleton`; tạo `PageLoading`, `TableSkeleton`                                                                                                            |
| Toast Feedback             | Hiển thị kết quả thành công/thất bại sau thao tác API.                                                                                            | POST/PATCH/PUT/DELETE                                                        | shadcn `Sonner`                                                                                                                                           |
| Pagination Component       | Component phân trang dùng chung.                                                                                                                  | Rooms, Lecturers, Bookings, Notifications                                    | shadcn `Pagination`; tạo `DataPagination`                                                                                                                 |
| Responsive Sidebar         | Sidebar responsive cho desktop/tablet/mobile.                                                                                                     | Không                                                                        | `Sidebar`, `Sheet`, `Button`                                                                                                                              |
| Responsive Header          | Header responsive chứa User Menu và Notification Center.                                                                                          | `/auth/logout`, `/notifications`                                             | `DropdownMenu`, `Avatar`, `Popover`, `Sheet`                                                                                                              |
| 404 Page                   | Hiển thị khi route không tồn tại.                                                                                                                 | Không                                                                        | `Card`, `Button`                                                                                                                                          |
| 403 Page                   | Hiển thị khi user không có quyền truy cập.                                                                                                        | Không                                                                        | `Card`, `Alert`, `Button`                                                                                                                                 |

---

# 3. Phân nhóm công việc theo Module

## 3.1. Core / Authentication

```text
1. AppLayout
2. AuthLayout
3. Routing
4. API Client
5. API Service Layer
6. TypeScript API Types
7. AuthProvider
8. ProtectedRoute
9. RoleGuard
10. AuthInterceptor
11. LoginPage
12. LoginForm
13. Logout
14. UserMenu
15. RequestAccountPage
16. RequestAccountForm
17. ChangePasswordPage
18. ChangePasswordForm
```

### API

```text
POST /auth/login
POST /auth/request-account
PATCH /auth/change-password
POST /auth/refresh
POST /auth/logout
```

---

# 4. Account Request

## Công việc

```text
1. AccountRequestDetail
2. ApproveAccountRequest
3. RejectAccountRequest
4. AccountRequestList
```

## API

```text
GET /account-requests/{id}
PATCH /account-requests/{id}/approve
PATCH /account-requests/{id}/reject
```

## Lưu ý

Backend hiện tại chưa có API:

```text
GET /account-requests
```

Vì vậy không được tự viết Frontend gọi endpoint này.

Nếu cần Admin xem danh sách Account Request thì Backend cần bổ sung API danh sách.

---

# 5. Booking

## Công việc

```text
1. BookingLayout
2. CreateBookingPage
3. BookingForm
4. RoomSelector
5. DateTimePicker
6. AvailableRoomSearch
7. AvailableRoomList
8. MyBookingPage
9. BookingDetail
10. CancelBooking
11. AdminBookingPage
12. BookingStatusFilter
13. BookingPagination
14. BookingDetailAdmin
15. ApproveBooking
16. RejectBooking
```

## API

```text
POST /bookings
GET /bookings/my
GET /bookings
GET /bookings/{id}
PATCH /bookings/{id}/approve
PATCH /bookings/{id}/reject
PATCH /bookings/{id}/cancel
```

## Nghiệp vụ cần thể hiện trên UI

### Tạo booking

Người dùng nhập:

```text
Room
Start Time
End Time
Purpose
```

Sau đó gọi:

```text
POST /bookings
```

### Kiểm tra phòng trống

Có thể gọi:

```text
GET /schedule/available
```

trước khi tạo booking.

Tuy nhiên API này chỉ dùng để kiểm tra.

Frontend không được coi việc gọi `/schedule/available` là thao tác giữ phòng.

Khi người dùng tạo booking, Backend vẫn phải kiểm tra xung đột thông qua:

```text
POST /bookings
```

---

# 6. Room

## Công việc

```text
1. RoomManagementPage
2. RoomSearch
3. RoomStatusFilter
4. RoomPagination
5. RoomDetailPage
6. CreateRoomPage
7. CreateRoomForm
8. EditRoomPage
9. RoomForm
10. ChangeRoomStatus
11. DeleteRoom
```

## API

```text
GET /rooms
GET /rooms/{id}
POST /rooms
PUT /rooms/{id}
DELETE /rooms/{id}
```

## Room Form

Create và Edit nên sử dụng cùng một component:

```text
RoomForm
```

Không nên tạo:

```text
CreateRoomForm
EditRoomForm
```

nếu hai form có cấu trúc giống nhau.

Có thể truyền mode:

```text
mode="create"
mode="edit"
```

---

# 7. Lecturer

## Công việc

```text
1. LecturerManagementPage
2. LecturerSearch
3. LecturerStatusFilter
4. LecturerDepartmentFilter
5. LecturerPagination
6. LecturerStatus
```

## API

```text
GET /lecturers
PATCH /lecturers/{id}/status
```

## Component

```text
Table
Input
Select
Combobox
Pagination
Badge
Switch
AlertDialog
Sonner
```

---

# 8. Notification

## Công việc

```text
1. NotificationCenter
2. NotificationItem
3. NotificationListPage
4. NotificationFilter
5. NotificationPagination
6. MarkNotificationRead
```

## API

```text
GET /notifications
PATCH /notifications/{id}/read
```

## Notification Center

Notification Center nên đặt trong Header.

Giao diện có thể gồm:

```text
Notification Bell
Unread Count
Notification List
Mark as Read
View All
```

Không được cho client truyền `userId` để lấy thông báo của người khác.

---

# 9. Schedule

## Công việc

```text
1. SchedulePage
2. ScheduleFilter
3. ScheduleCalendar
4. ScheduleBookingDetail
5. AvailableSchedulePage
6. AvailableRoomList
7. InUseSchedulePage
```

## API

```text
GET /schedule
GET /schedule/available
GET /schedule/in-use
```

## Schedule

Admin có thể xem:

```text
from
to
facilityId
booking status
```

Thông qua:

```text
GET /schedule
```

## Available

Dùng:

```text
GET /schedule/available
```

để tìm phòng ACTIVE còn trống.

Booking:

```text
PENDING
CONFIRMED
```

được tính là chiếm lịch.

## In Use

Dùng:

```text
GET /schedule/in-use
```

Chỉ:

```text
CONFIRMED
```

được tính là đang sử dụng.

---

# 10. Statistics

## Công việc

```text
1. StatisticsDashboard
2. BookingStatisticsPage
3. RoomStatisticsPage
4. UsageStatisticsPage
5. UsageChart
6. StatCard
```

## API

```text
GET /statistics/bookings
GET /statistics/rooms
GET /statistics/usage
```

---

# 11. Booking Statistics

API:

```text
GET /statistics/bookings
```

Hiển thị:

```text
Total Booking
Pending
Confirmed
Rejected
Cancelled
```

Component:

```text
StatCard
Card
Badge
Skeleton
```

---

# 12. Room Statistics

API:

```text
GET /statistics/rooms
```

Cho phép Admin chọn:

```text
startAt
endAt
```

Hiển thị:

```text
Room
Usage Count
```

Component:

```text
DatePicker
Table
Card
Badge
Skeleton
```

---

# 13. Usage Statistics

API:

```text
GET /statistics/usage
```

Input:

```text
startAt
endAt
groupBy
```

`groupBy`:

```text
day
week
month
```

Output dùng để tạo biểu đồ.

Component:

```text
DatePicker
Select
Card
Chart
Skeleton
```

Tạo:

```text
UsageChart
```

---

# 14. Component dùng chung

## 14.1. StatusBadge

Tạo:

```text
components/common/StatusBadge.tsx
```

Dùng cho:

```text
PENDING
CONFIRMED
REJECTED
CANCELLED
ACTIVE
INACTIVE
MAINTENANCE
```

Không tạo Badge riêng cho từng Page nếu chỉ khác trạng thái.

---

## 14.2. EmptyState

Tạo:

```text
components/common/EmptyState.tsx
```

Dùng khi:

```text
rooms = []
bookings = []
notifications = []
lecturers = []
```

---

## 14.3. ErrorState

Tạo:

```text
components/common/ErrorState.tsx
```

Dùng khi API lỗi.

Có thể có:

```text
Error message
Retry button
```

---

## 14.4. Loading

Tạo:

```text
components/common/PageLoading.tsx
components/common/TableSkeleton.tsx
```

Ưu tiên:

```text
Skeleton
```

thay vì chỉ:

```text
Loading...
```

---

## 14.5. ConfirmDialog

Tạo:

```text
components/common/ConfirmDialog.tsx
```

Sử dụng cho:

```text
Approve Account
Reject Account
Approve Booking
Reject Booking
Cancel Booking
Delete Room
Change Room Status
Change Lecturer Status
```

---

## 14.6. DataPagination

Tạo:

```text
components/common/DataPagination.tsx
```

Dùng cho:

```text
Rooms
Lecturers
Bookings
Notifications
```

---

# 15. Cấu trúc thư mục Frontend đề xuất

```text
src/
│
├── components/
│   │
│   ├── ui/
│   │   ├── accordion.tsx
│   │   ├── alert.tsx
│   │   ├── alert-dialog.tsx
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── calendar.tsx
│   │   ├── card.tsx
│   │   ├── command.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── pagination.tsx
│   │   ├── popover.tsx
│   │   ├── scroll-area.tsx
│   │   ├── select.tsx
│   │   ├── separator.tsx
│   │   ├── sheet.tsx
│   │   ├── sidebar.tsx
│   │   ├── skeleton.tsx
│   │   ├── sonner.tsx
│   │   ├── switch.tsx
│   │   ├── table.tsx
│   │   ├── tabs.tsx
│   │   ├── textarea.tsx
│   │   └── ...
│   │
│   ├── common/
│   │   ├── StatusBadge.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorState.tsx
│   │   ├── PageLoading.tsx
│   │   ├── TableSkeleton.tsx
│   │   ├── ConfirmDialog.tsx
│   │   └── DataPagination.tsx
│   │
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RequestAccountForm.tsx
│   │   └── ChangePasswordForm.tsx
│   │
│   ├── booking/
│   │   ├── BookingForm.tsx
│   │   ├── BookingTable.tsx
│   │   ├── BookingDetail.tsx
│   │   ├── BookingStatusBadge.tsx
│   │   ├── RoomSelector.tsx
│   │   └── DateTimePicker.tsx
│   │
│   ├── room/
│   │   ├── RoomForm.tsx
│   │   ├── RoomTable.tsx
│   │   ├── RoomDetail.tsx
│   │   └── RoomSelector.tsx
│   │
│   ├── lecturer/
│   │   └── LecturerTable.tsx
│   │
│   ├── notification/
│   │   ├── NotificationCenter.tsx
│   │   └── NotificationItem.tsx
│   │
│   ├── schedule/
│   │   ├── ScheduleCalendar.tsx
│   │   └── AvailableRoomList.tsx
│   │
│   └── statistics/
│       ├── StatCard.tsx
│       └── UsageChart.tsx
│
├── layouts/
│   ├── AppLayout.tsx
│   └── AuthLayout.tsx
│
├── pages/
│   │
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   ├── RequestAccountPage.tsx
│   │   └── ChangePasswordPage.tsx
│   │
│   ├── account-requests/
│   │   └── AccountRequestDetailPage.tsx
│   │
│   ├── bookings/
│   │   ├── CreateBookingPage.tsx
│   │   ├── MyBookingsPage.tsx
│   │   ├── BookingDetailPage.tsx
│   │   └── AdminBookingsPage.tsx
│   │
│   ├── rooms/
│   │   ├── RoomsPage.tsx
│   │   ├── RoomDetailPage.tsx
│   │   ├── CreateRoomPage.tsx
│   │   └── EditRoomPage.tsx
│   │
│   ├── lecturers/
│   │   └── LecturersPage.tsx
│   │
│   ├── notifications/
│   │   └── NotificationsPage.tsx
│   │
│   ├── schedule/
│   │   ├── SchedulePage.tsx
│   │   ├── AvailableSchedulePage.tsx
│   │   └── InUseSchedulePage.tsx
│   │
│   ├── statistics/
│   │   └── StatisticsPage.tsx
│   │
│   ├── NotFoundPage.tsx
│   └── ForbiddenPage.tsx
│
├── services/
│   ├── authService.ts
│   ├── accountRequestService.ts
│   ├── bookingService.ts
│   ├── roomService.ts
│   ├── lecturerService.ts
│   ├── notificationService.ts
│   ├── scheduleService.ts
│   └── statisticsService.ts
│
├── types/
│   ├── auth.ts
│   ├── accountRequest.ts
│   ├── booking.ts
│   ├── room.ts
│   ├── lecturer.ts
│   ├── notification.ts
│   ├── schedule.ts
│   └── statistics.ts
│
├── hooks/
│   ├── useAuth.ts
│   ├── useBookings.ts
│   ├── useRooms.ts
│   ├── useLecturers.ts
│   ├── useNotifications.ts
│   ├── useSchedule.ts
│   └── useStatistics.ts
│
├── routes/
│   └── AppRoutes.tsx
│
└── lib/
    ├── apiClient.ts
    ├── utils.ts
    └── validators.ts
```

---

# 16. Danh sách shadcn/ui đề xuất sử dụng

| Chức năng         | Component shadcn/ui                                         |
| ----------------- | ----------------------------------------------------------- |
| Button            | `Button`                                                    |
| Text input        | `Input`                                                     |
| Label             | `Label`                                                     |
| Form              | `Form`, `FormField`, `FormItem`, `FormLabel`, `FormMessage` |
| Text area         | `Textarea`                                                  |
| Select            | `Select`                                                    |
| Tìm kiếm lựa chọn | `Command`, `Popover`                                        |
| Checkbox          | `Checkbox`                                                  |
| Switch            | `Switch`                                                    |
| Radio             | `RadioGroup`                                                |
| Date              | `Calendar`                                                  |
| Date popup        | `Popover`                                                   |
| Card              | `Card`                                                      |
| Table             | `Table`                                                     |
| Status            | `Badge`                                                     |
| Dialog            | `Dialog`                                                    |
| Confirm           | `AlertDialog`                                               |
| Dropdown          | `DropdownMenu`                                              |
| User Avatar       | `Avatar`                                                    |
| Notification      | `Popover`, `ScrollArea`, `Badge`                            |
| Pagination        | `Pagination`                                                |
| Loading           | `Skeleton`                                                  |
| Toast             | `Sonner`                                                    |
| Tabs              | `Tabs`                                                      |
| Sidebar           | `Sidebar`                                                   |
| Mobile Sidebar    | `Sheet`                                                     |
| Divider           | `Separator`                                                 |
| Tooltip           | `Tooltip`                                                   |
| Breadcrumb        | `Breadcrumb`                                                |
| Navigation        | `NavigationMenu`                                            |
| Accordion         | `Accordion`                                                 |
| Chart             | `Chart`                                                     |
| Progress          | `Progress`                                                  |

---

# 17. Mapping API → Frontend

| API                                    | Frontend chính                               |
| -------------------------------------- | -------------------------------------------- |
| `POST /auth/login`                     | `LoginPage`, `LoginForm`                     |
| `POST /auth/request-account`           | `RequestAccountPage`, `RequestAccountForm`   |
| `PATCH /auth/change-password`          | `ChangePasswordPage`, `ChangePasswordForm`   |
| `POST /auth/refresh`                   | `AuthInterceptor`, `AuthProvider`            |
| `POST /auth/logout`                    | `UserMenu`, `AuthProvider`                   |
| `GET /account-requests/{id}`           | `AccountRequestDetailPage`                   |
| `PATCH /account-requests/{id}/approve` | `ApproveAccountRequest`                      |
| `PATCH /account-requests/{id}/reject`  | `RejectAccountRequest`                       |
| `POST /bookings`                       | `CreateBookingPage`, `BookingForm`           |
| `GET /bookings/my`                     | `MyBookingsPage`                             |
| `GET /bookings`                        | `AdminBookingsPage`                          |
| `GET /bookings/{id}`                   | `BookingDetailPage`                          |
| `PATCH /bookings/{id}/approve`         | `ApproveBooking`                             |
| `PATCH /bookings/{id}/reject`          | `RejectBooking`                              |
| `PATCH /bookings/{id}/cancel`          | `CancelBooking`                              |
| `GET /rooms`                           | `RoomsPage`, `RoomSelector`                  |
| `GET /rooms/{id}`                      | `RoomDetailPage`                             |
| `POST /rooms`                          | `CreateRoomPage`                             |
| `PUT /rooms/{id}`                      | `EditRoomPage`                               |
| `DELETE /rooms/{id}`                   | `DeleteRoom`                                 |
| `GET /lecturers`                       | `LecturersPage`                              |
| `PATCH /lecturers/{id}/status`         | `LecturerStatus`                             |
| `GET /notifications`                   | `NotificationCenter`, `NotificationsPage`    |
| `PATCH /notifications/{id}/read`       | `MarkNotificationRead`                       |
| `GET /schedule`                        | `SchedulePage`, `ScheduleCalendar`           |
| `GET /schedule/available`              | `AvailableSchedulePage`, `AvailableRoomList` |
| `GET /schedule/in-use`                 | `InUseSchedulePage`                          |
| `GET /statistics/bookings`             | `BookingStatisticsPage`                      |
| `GET /statistics/rooms`                | `RoomStatisticsPage`                         |
| `GET /statistics/usage`                | `UsageStatisticsPage`, `UsageChart`          |

---

# 18. Phân quyền giao diện

## Lecturer

Các chức năng chính:

```text
Login
Change Password
View Rooms
View Room Detail
Create Booking
View My Bookings
View Booking Detail theo phạm vi API được phép
Cancel Own Booking
View Notifications
Mark Own Notification Read
View Available Rooms
```

## Admin

Các chức năng chính:

```text
Login
Change Password
Manage Account Requests
Manage Bookings
Approve Booking
Reject Booking
Manage Rooms
Create Room
Edit Room
Delete Room
Manage Lecturers
Change Lecturer Status
View Notifications
View Schedule
View Available Rooms
View In-Use Rooms
View Statistics
```

Frontend không được dựa hoàn toàn vào việc ẩn Button để bảo mật.

Backend vẫn là nơi quyết định quyền truy cập thực tế.

---

# 19. Quy tắc hiển thị Button

## Booking

### Lecturer

Hiển thị:

```text
Create Booking
Cancel Booking
```

Chỉ hiển thị Cancel khi booking còn đáp ứng điều kiện mà Backend quy định.

### Admin

Hiển thị:

```text
Approve
Reject
```

chỉ phù hợp với booking PENDING.

---

## Room

### Admin

Hiển thị:

```text
Create
Edit
Delete
Change Status
```

### Lecturer

Không hiển thị:

```text
Create
Edit
Delete
Change Status
```

Lecturer chỉ sử dụng chức năng xem.

---

## Lecturer

### Admin

Hiển thị:

```text
Activate
Deactivate
```

Không cho phép Frontend chỉnh sửa:

```text
Role
Password
Thông tin khác
```

thông qua API status.

---

# 20. Trạng thái UI cần thống nhất

## Booking

```text
PENDING
CONFIRMED
REJECTED
CANCELLED
```

## Room

```text
ACTIVE
MAINTENANCE
INACTIVE
```

## Account Request

```text
PENDING
APPROVED
REJECTED
```

Nếu Backend thực tế sử dụng giá trị khác thì Frontend phải bám theo response/type Backend, không tự đổi enum.

---

# 21. Quy tắc xử lý API

Mỗi thao tác API nên có quy trình:

```text
User Action
    ↓
Validate Form
    ↓
Call Service
    ↓
Loading
    ↓
Success / Error
    ↓
Update UI
    ↓
Toast
```

Ví dụ:

```text
Click Delete Room
        ↓
ConfirmDialog
        ↓
DELETE /rooms/{id}
        ↓
Loading
        ↓
Success
        ↓
Sonner
        ↓
Refresh Room List
```

---

# 22. Quy tắc xử lý Loading

Không để Page trắng trong khi chờ API.

Ví dụ:

```text
GET /rooms
```

Trong lúc loading:

```text
TableSkeleton
```

Nếu load Page:

```text
PageLoading
```

Nếu load Card:

```text
CardSkeleton
```

---

# 23. Quy tắc xử lý Empty

Nếu API trả:

```text
[]
```

Không hiển thị Table trống.

Hiển thị:

```text
EmptyState
```

Ví dụ:

```text
Không có phòng nào.
```

hoặc:

```text
Bạn chưa có booking nào.
```

---

# 24. Quy tắc xử lý Error

Nếu API thất bại:

```text
ErrorState
```

hoặc:

```text
Alert
Sonner
```

Tùy trường hợp.

Không hiển thị trực tiếp:

```text
500 Internal Server Error
```

cho người dùng nếu Backend đã trả message có thể trình bày được.

---

# 25. Quy tắc Form

Form phải có:

```text
Label
Input
Validation
Error Message
Loading State
Submit Button
```

Ví dụ:

```text
Email
Password
Confirm Password
```

Không cho submit nếu dữ liệu không hợp lệ.

---

# 26. Quy tắc Dialog

Dùng `Dialog` khi:

```text
Xem thông tin
Nhập dữ liệu
Form nhỏ
```

Dùng `AlertDialog` khi:

```text
Delete
Cancel
Reject
Approve
Change Status
```

Không dùng `AlertDialog` cho mọi popup thông thường.

---

# 27. Quy tắc Table

Các Page danh sách nên sử dụng:

```text
Table
```

Cấu trúc:

```text
Table
├── Header
├── Body
├── Loading
└── Empty
```

Bên ngoài Table có thể có:

```text
Search
Filter
Action
Pagination
```

---

# 28. Quy tắc Page

Một Page danh sách nên có cấu trúc:

```text
Page
├── Page Header
│   ├── Title
│   ├── Description
│   └── Primary Action
│
├── Filter
│   ├── Search
│   ├── Select
│   └── Date
│
├── Content
│   ├── Loading
│   ├── Error
│   ├── Empty
│   └── Table
│
└── Pagination
```

---

# 29. Dashboard Layout

Dashboard Admin đề xuất:

```text
Statistics Dashboard
│
├── Booking Statistics
│   ├── Total
│   ├── Pending
│   ├── Confirmed
│   ├── Rejected
│   └── Cancelled
│
├── Room Statistics
│
└── Usage Statistics
    └── Usage Chart
```

---

# 30. Những API không được tự suy diễn

Frontend phải đặc biệt chú ý các API sau.

## Account Request List

Hiện chưa có:

```text
GET /account-requests
```

Không được tự tạo service gọi endpoint này.

---

## Booking Detail

Backend mô tả:

```text
GET /bookings/{id}
```

Dành cho Admin.

Không tự suy luận rằng Lecturer chắc chắn được phép gọi API này chỉ vì Lecturer có `GET /bookings/my`.

---

## Schedule Available

API:

```text
GET /schedule/available
```

chỉ kiểm tra phòng trống.

Không phải:

```text
Reserve Room
Hold Room
Lock Room
```

Frontend không được tự tạo trạng thái "đã giữ phòng" nếu Backend không hỗ trợ.

---

# 31. Thứ tự triển khai đề xuất

## Giai đoạn 1 - Core

```text
1. Cài đặt shadcn/ui
2. AppLayout
3. AuthLayout
4. Routing
5. API Client
6. Types
7. AuthProvider
8. ProtectedRoute
9. RoleGuard
```

## Giai đoạn 2 - Authentication

```text
1. Login
2. Logout
3. Refresh Token
4. Change Password
5. Request Account
6. User Menu
```

## Giai đoạn 3 - Shared Components

```text
1. StatusBadge
2. EmptyState
3. ErrorState
4. PageLoading
5. TableSkeleton
6. ConfirmDialog
7. DataPagination
```

## Giai đoạn 4 - Room

```text
1. Room List
2. Room Search
3. Room Filter
4. Room Detail
5. Create Room
6. Edit Room
7. Delete Room
8. Change Room Status
```

## Giai đoạn 5 - Booking

```text
1. Available Room
2. Create Booking
3. My Booking
4. Booking Detail
5. Cancel Booking
6. Admin Booking
7. Approve Booking
8. Reject Booking
```

## Giai đoạn 6 - Lecturer

```text
1. Lecturer List
2. Search
3. Filter
4. Status
```

## Giai đoạn 7 - Notification

```text
1. Notification Center
2. Notification List
3. Notification Filter
4. Mark Read
```

## Giai đoạn 8 - Schedule

```text
1. Schedule
2. Schedule Filter
3. Schedule Calendar
4. Available Schedule
5. In-Use Schedule
```

## Giai đoạn 9 - Statistics

```text
1. Booking Statistics
2. Room Statistics
3. Usage Statistics
4. Usage Chart
5. Statistics Dashboard
```

## Giai đoạn 10 - Hoàn thiện

```text
1. Responsive
2. Loading
3. Empty State
4. Error State
5. Toast
6. Permission
7. 403
8. 404
9. Kiểm thử API
10. Kiểm thử UI
```

---

# 32. Checklist hoàn thành Frontend

## Core

- [ ] App Layout
- [ ] Auth Layout
- [ ] Routing
- [ ] API Client
- [ ] API Services
- [ ] Types
- [ ] Auth Provider
- [ ] Protected Route
- [ ] Role Guard

## Authentication

- [ ] Login
- [ ] Logout
- [ ] Refresh Token
- [ ] Request Account
- [ ] Change Password
- [ ] User Menu

## Account Request

- [ ] Detail
- [ ] Approve
- [ ] Reject
- [ ] Kiểm tra Backend đã có API List hay chưa

## Booking

- [ ] Create Booking
- [ ] Room Selector
- [ ] Date Time Picker
- [ ] Available Room
- [ ] My Booking
- [ ] Booking Detail
- [ ] Cancel
- [ ] Admin Booking
- [ ] Approve
- [ ] Reject
- [ ] Filter
- [ ] Pagination

## Room

- [ ] Room List
- [ ] Search
- [ ] Filter
- [ ] Pagination
- [ ] Detail
- [ ] Create
- [ ] Edit
- [ ] Delete
- [ ] Change Status

## Lecturer

- [ ] List
- [ ] Search
- [ ] Filter
- [ ] Pagination
- [ ] Change Status

## Notification

- [ ] Notification Center
- [ ] Notification List
- [ ] Filter
- [ ] Pagination
- [ ] Mark Read

## Schedule

- [ ] Schedule
- [ ] Filter
- [ ] Calendar
- [ ] Available
- [ ] In Use

## Statistics

- [ ] Booking Statistics
- [ ] Room Statistics
- [ ] Usage Statistics
- [ ] Usage Chart
- [ ] Dashboard

## Shared UI

- [ ] StatusBadge
- [ ] EmptyState
- [ ] ErrorState
- [ ] PageLoading
- [ ] TableSkeleton
- [ ] ConfirmDialog
- [ ] DataPagination
- [ ] Toast
- [ ] Responsive Sidebar
- [ ] Responsive Header
- [ ] 403 Page
- [ ] 404 Page

---

# 33. Tổng kết

Frontend CampusBook được xây dựng xoay quanh 30 API Backend hiện có.

Các module chính:

```text
Authentication
Account Request
Booking
Room
Lecturer
Notification
Schedule
Statistics
```

Các component dùng chung cần ưu tiên xây dựng trước:

```text
AppLayout
AuthLayout
StatusBadge
EmptyState
ErrorState
PageLoading
TableSkeleton
ConfirmDialog
DataPagination
DateTimePicker
RoomSelector
NotificationCenter
StatCard
UsageChart
```

Nguyên tắc quan trọng:

```text
API Backend
    ↓
Service
    ↓
Type
    ↓
Hook / State
    ↓
Component
    ↓
Page
    ↓
Layout
```

Frontend chỉ triển khai dựa trên API và nghiệp vụ đã được Backend cung cấp.

Không tự thêm API.

Không tự thêm field.

Không tự thêm role.

Không tự thêm nghiệp vụ.

Đặc biệt, API `GET /account-requests` hiện chưa nằm trong danh sách Backend nên không được tự tạo Frontend service gọi API này.
