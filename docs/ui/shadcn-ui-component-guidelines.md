# Shadcn/UI Components – Danh mục và hướng dẫn sử dụng

> Tài liệu này tổng hợp các component Base của shadcn/ui, tập trung vào mục đích sử dụng thực tế trong các dự án React/Next.js.
>
> **Nguyên tắc:** Không cần cài toàn bộ component. Chỉ thêm component khi UI/UX của chức năng thực sự cần đến nó.

| Component            | Mô tả                                                            | Phạm vi                       | Cách sử dụng                                                        | Thường dùng cho                             | Ví dụ                                        | Ưu tiên    |
| -------------------- | ---------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------- | ------------------------------------------- | -------------------------------------------- | ---------- |
| **Accordion**        | Nhóm các phần nội dung có thể mở/đóng.                           | Nội dung                      | Chia nội dung dài thành nhiều section có thể thu gọn.               | FAQ, hướng dẫn, thông tin chi tiết.         | FAQ về quy định đăng ký phòng.               | ⭐⭐       |
| **Alert**            | Hiển thị thông báo hoặc cảnh báo trong nội dung trang.           | Feedback                      | Đặt trực tiếp trong layout để người dùng nhìn thấy thông tin.       | Cảnh báo, thông tin, lỗi, thành công.       | "Phòng này đang được bảo trì."               | ⭐⭐⭐     |
| **Alert Dialog**     | Hộp thoại yêu cầu người dùng xác nhận một hành động quan trọng.  | Feedback / Confirmation       | Dùng trước các thao tác có hậu quả hoặc khó hoàn tác.               | Xóa, hủy, từ chối, vô hiệu hóa.             | "Bạn có chắc muốn từ chối yêu cầu này?"      | ⭐⭐⭐⭐⭐ |
| **Aspect Ratio**     | Giữ tỷ lệ cố định cho vùng nội dung.                             | Layout                        | Bao bọc nội dung cần giữ tỷ lệ chiều rộng/chiều cao.                | Ảnh, video, thumbnail.                      | Ảnh đại diện phòng học theo tỷ lệ 16:9.      | ⭐         |
| **Attachment**       | Hiển thị hoặc quản lý file đính kèm.                             | File / Upload                 | Dùng khi giao diện cần biểu diễn file đã chọn hoặc file đính kèm.   | Upload tài liệu, minh chứng, hồ sơ.         | Đính kèm giấy tờ đăng ký phòng.              | ⭐⭐⭐     |
| **Avatar**           | Hiển thị ảnh đại diện hoặc chữ viết tắt của người dùng.          | Identity                      | Dùng trong profile, header, danh sách người dùng.                   | User profile, lecturer, admin.              | Avatar giảng viên trên header.               | ⭐⭐⭐⭐   |
| **Badge**            | Nhãn nhỏ biểu thị trạng thái, loại hoặc thuộc tính.              | Status / Label                | Gắn cạnh text để phân loại nhanh.                                   | Status, role, category.                     | `ACTIVE`, `PENDING`, `ADMIN`.                | ⭐⭐⭐⭐⭐ |
| **Breadcrumb**       | Hiển thị đường dẫn vị trí hiện tại trong hệ thống.               | Navigation                    | Hiển thị hierarchy từ trang cha đến trang hiện tại.                 | Dashboard nhiều cấp, trang chi tiết.        | Dashboard → Bookings → Booking Detail.       | ⭐⭐⭐     |
| **Bubble**           | Hiển thị nội dung dạng bubble/chat.                              | Communication                 | Dùng để biểu diễn message hoặc nội dung hội thoại.                  | Chat, AI response, conversation.            | Tin nhắn giữa người dùng và hệ thống hỗ trợ. | ⭐⭐       |
| **Button**           | Nút thực hiện hành động.                                         | Action                        | Dùng cho các thao tác người dùng có thể kích hoạt.                  | Submit, save, delete, cancel, login.        | "Đăng ký phòng", "Lưu", "Hủy".               | ⭐⭐⭐⭐⭐ |
| **Button Group**     | Nhóm nhiều button có liên quan.                                  | Action                        | Gom các thao tác cùng ngữ cảnh vào một nhóm.                        | Toolbar, filter, actions.                   | `Xác nhận` / `Từ chối` / `Hủy`.              | ⭐⭐⭐     |
| **Calendar**         | Hiển thị và tương tác với lịch.                                  | Date / Scheduling             | Cho phép xem hoặc chọn ngày trong lịch.                             | Booking, schedule, events.                  | Lịch sử dụng phòng theo ngày.                | ⭐⭐⭐⭐   |
| **Card**             | Container dùng để nhóm nội dung liên quan.                       | Layout                        | Chia UI thành các khối nội dung độc lập.                            | Dashboard, profile, detail, summary.        | Card thông tin phòng học.                    | ⭐⭐⭐⭐⭐ |
| **Carousel**         | Hiển thị nhiều nội dung theo dạng trượt ngang/dọc.               | Content / Media               | Dùng khi muốn hiển thị nhiều item nhưng tiết kiệm không gian.       | Gallery, banner, images.                    | Gallery hình ảnh cơ sở vật chất.             | ⭐⭐       |
| **Chart**            | Biểu diễn dữ liệu dưới dạng biểu đồ.                             | Data Visualization            | Kết hợp dữ liệu backend với chart để trực quan hóa.                 | Dashboard, statistics, analytics.           | Số lượt đặt phòng theo tháng.                | ⭐⭐⭐⭐   |
| **Checkbox**         | Cho phép chọn hoặc bỏ chọn nhiều tùy chọn độc lập.               | Form                          | Mỗi checkbox đại diện cho một lựa chọn boolean hoặc nhiều lựa chọn. | Filters, permissions, terms.                | Chọn nhiều loại thiết bị trong phòng.        | ⭐⭐⭐⭐   |
| **Collapsible**      | Vùng nội dung có thể mở/đóng.                                    | Content                       | Ẩn nội dung phụ khi không cần xem.                                  | Advanced settings, detail.                  | Hiển thị "Thông tin nâng cao".               | ⭐⭐⭐     |
| **Combobox**         | Ô nhập kết hợp tìm kiếm và chọn option.                          | Form / Search                 | Dùng khi danh sách option dài và cần tìm kiếm.                      | Searchable select, autocomplete.            | Chọn giảng viên từ hàng trăm người.          | ⭐⭐⭐⭐⭐ |
| **Command**          | Giao diện tìm kiếm/lệnh nhanh bằng keyboard.                     | Navigation / Search           | Cho phép tìm và kích hoạt hành động nhanh.                          | Command palette, global search.             | `Ctrl + K` tìm phòng hoặc điều hướng.        | ⭐⭐⭐     |
| **Context Menu**     | Menu xuất hiện theo ngữ cảnh, thường bằng click phải.            | Action Menu                   | Hiển thị action phụ thuộc vào item đang chọn.                       | Table, file manager, resource list.         | Click phải vào booking → Edit/Delete.        | ⭐⭐       |
| **Data Table**       | Bảng dữ liệu có khả năng tương tác nâng cao.                     | Data Management               | Kết hợp table với sorting, filtering, pagination, selection...      | CRUD, admin, reports.                       | Danh sách giảng viên/phòng/booking.          | ⭐⭐⭐⭐⭐ |
| **Date Picker**      | Cho phép chọn ngày bằng calendar/popover.                        | Form / Date                   | Dùng khi người dùng cần nhập một ngày cụ thể.                       | Booking, deadline, date filters.            | Chọn ngày đăng ký phòng.                     | ⭐⭐⭐⭐⭐ |
| **Dialog**           | Modal hiển thị nội dung hoặc form trên trang hiện tại.           | Overlay                       | Dùng khi cần thao tác nhanh mà không rời trang.                     | Create/Edit/View detail.                    | Dialog chỉnh sửa thông tin phòng.            | ⭐⭐⭐⭐⭐ |
| **Direction**        | Hỗ trợ hướng bố cục và RTL/LTR.                                  | Layout / Internationalization | Điều khiển hướng nội dung của component/UI.                         | RTL languages, international UI.            | Hỗ trợ giao diện tiếng Ả Rập.                | ⭐         |
| **Drawer**           | Panel trượt từ cạnh hoặc đáy màn hình.                           | Overlay / Mobile              | Dùng thay modal hoặc để chứa nội dung phụ.                          | Mobile menu, filters, details.              | Bộ lọc booking trên mobile.                  | ⭐⭐⭐     |
| **Dropdown Menu**    | Menu lựa chọn xuất hiện khi người dùng kích hoạt trigger.        | Navigation / Action           | Dùng cho action hoặc menu phụ.                                      | User menu, actions, settings.               | Avatar → Profile / Settings / Logout.        | ⭐⭐⭐⭐⭐ |
| **Empty**            | Trạng thái khi chưa có dữ liệu hoặc chưa có nội dung.            | Empty State                   | Hiển thị hướng dẫn/thao tác thay vì để trang trống.                 | Empty table, no bookings, no search result. | "Chưa có yêu cầu đăng ký phòng."             | ⭐⭐⭐⭐   |
| **Field**            | Nhóm label, control, description và error cho form field.        | Form                          | Chuẩn hóa cấu trúc của một trường nhập liệu.                        | Form validation, accessibility.             | Email + label + error message.               | ⭐⭐⭐⭐⭐ |
| **Hover Card**       | Hiển thị thêm thông tin khi hover vào element.                   | Information                   | Dùng cho thông tin bổ sung không cần hiển thị thường xuyên.         | Preview, profile, metadata.                 | Hover tên giảng viên để xem email.           | ⭐⭐       |
| **Input**            | Trường nhập dữ liệu dạng text.                                   | Form                          | Nhập dữ liệu một dòng.                                              | Email, name, search, code.                  | Nhập mã giảng viên.                          | ⭐⭐⭐⭐⭐ |
| **Input Group**      | Nhóm input với addon/action/icon liên quan.                      | Form                          | Gom input và các phần tử phụ thành một control.                     | Search, currency, URL, actions.             | Input tìm kiếm + icon search.                | ⭐⭐⭐⭐   |
| **Input OTP**        | Nhập mã OTP theo từng ký tự.                                     | Authentication                | Chia mã xác thực thành nhiều ô nhưng xử lý như một giá trị.         | OTP, 2FA, verification.                     | Nhập mã xác minh email.                      | ⭐⭐⭐     |
| **Item**             | Component dùng để tạo một item/list item có cấu trúc thống nhất. | List / Content                | Dùng cho các dòng thông tin hoặc danh sách có nhiều thành phần.     | List, navigation, settings.                 | Một item chứa avatar + tên + trạng thái.     | ⭐⭐⭐     |
| **Kbd**              | Hiển thị phím keyboard theo kiểu trực quan.                      | Help / Shortcut               | Dùng để mô tả keyboard shortcut.                                    | Command palette, shortcut guide.            | `Ctrl + K` để tìm kiếm.                      | ⭐         |
| **Label**            | Nhãn mô tả một form control.                                     | Form / Accessibility          | Liên kết label với input tương ứng.                                 | Forms.                                      | "Mã giảng viên", "Email", "Mật khẩu".        | ⭐⭐⭐⭐⭐ |
| **Marker**           | Đánh dấu hoặc nhấn mạnh một vùng/nội dung cụ thể.                | Content / Annotation          | Dùng để làm nổi bật thông tin trên giao diện.                       | Annotation, highlight, maps/content.        | Đánh dấu vị trí hoặc nội dung quan trọng.    | ⭐         |
| **Menubar**          | Thanh menu ngang chứa nhóm menu và submenu.                      | Navigation                    | Dùng cho hệ thống có nhiều nhóm chức năng cấp cao.                  | Desktop applications, complex navigation.   | File / Edit / View / Settings.               | ⭐⭐       |
| **Message**          | Hiển thị nội dung message theo dạng hội thoại/thông báo.         | Communication                 | Dùng để biểu diễn một message riêng lẻ.                             | Chat, AI, support.                          | Message từ hệ thống hỗ trợ.                  | ⭐⭐       |
| **Message Scroller** | Vùng hội thoại có khả năng scroll theo message.                  | Communication                 | Kết hợp với Message để xây dựng vùng chat.                          | Chat, AI assistant, messaging.              | Danh sách tin nhắn cuộn dọc.                 | ⭐⭐       |
| **Native Select**    | Select sử dụng native HTML select.                               | Form                          | Dùng khi cần dropdown đơn giản, ít yêu cầu tùy biến.                | Simple forms, mobile forms.                 | Chọn khoa từ danh sách ngắn.                 | ⭐⭐⭐     |
| **Navigation Menu**  | Menu điều hướng có thể có submenu và cấu trúc phức tạp.          | Navigation                    | Dùng cho điều hướng chính của website.                              | Header navigation, mega menu.               | Trang chủ / Phòng / Lịch / Quản lý.          | ⭐⭐⭐⭐   |
| **Pagination**       | Điều hướng giữa các trang dữ liệu.                               | Data Navigation               | Chia dataset lớn thành nhiều trang.                                 | Data table, search results.                 | Trang 1, 2, 3... của danh sách phòng.        | ⭐⭐⭐⭐⭐ |
| **Popover**          | Panel nhỏ xuất hiện gần element trigger.                         | Overlay / Information         | Hiển thị thông tin hoặc control phụ mà không cần modal lớn.         | Filters, mini forms, details.               | Chọn bộ lọc nâng cao.                        | ⭐⭐⭐⭐   |
| **Progress**         | Hiển thị tiến độ của một quá trình.                              | Feedback                      | Biểu diễn phần trăm hoặc trạng thái đang hoàn thành.                | Upload, onboarding, progress.               | Tiến độ hoàn thành hồ sơ.                    | ⭐⭐⭐     |
| **Questionnaire**    | Component cho quy trình câu hỏi/trả lời có cấu trúc.             | Form / Survey                 | Dùng cho nhiều câu hỏi hoặc flow khảo sát.                          | Survey, onboarding, assessment.             | Khảo sát nhu cầu sử dụng phòng.              | ⭐⭐       |
| **Radio Group**      | Cho phép chọn đúng một option trong nhóm.                        | Form                          | Dùng khi các lựa chọn loại trừ lẫn nhau.                            | Status, type, mode.                         | Chọn `Tự động` hoặc `Cần phê duyệt`.         | ⭐⭐⭐⭐⭐ |
| **Resizable**        | Cho phép người dùng thay đổi kích thước các panel.               | Layout                        | Cho phép kéo divider để thay đổi kích thước vùng.                   | IDE, dashboard, split panels.               | Panel danh sách + panel chi tiết.            | ⭐⭐       |
| **Scroll Area**      | Vùng nội dung có scrollbar được kiểm soát.                       | Layout / Overflow             | Dùng khi nội dung dài nhưng container có kích thước giới hạn.       | Sidebar, list, dialog.                      | Danh sách booking dài trong sidebar.         | ⭐⭐⭐     |
| **Select**           | Dropdown chọn một hoặc nhiều option theo UI tùy biến.            | Form                          | Dùng khi người dùng cần chọn từ danh sách có cấu trúc.              | Forms, filters.                             | Chọn trạng thái booking.                     | ⭐⭐⭐⭐⭐ |
| **Separator**        | Đường phân cách giữa các nhóm nội dung.                          | Layout                        | Tạo ranh giới trực quan giữa các khu vực.                           | Menu, cards, settings.                      | Phân cách thông tin tài khoản và bảo mật.    | ⭐⭐⭐     |
| **Sheet**            | Panel trượt từ cạnh màn hình.                                    | Overlay / Navigation          | Dùng cho nội dung phụ hoặc menu mà không cần full page.             | Mobile navigation, filter, detail.          | Mở bộ lọc từ cạnh phải.                      | ⭐⭐⭐⭐   |
| **Sidebar**          | Thanh điều hướng bên cạnh nội dung chính.                        | Navigation / Layout           | Làm navigation chính cho dashboard/admin.                           | Admin dashboard, management system.         | Sidebar quản lý phòng, booking, users.       | ⭐⭐⭐⭐⭐ |
| **Skeleton**         | Placeholder hiển thị trong lúc dữ liệu đang tải.                 | Loading State                 | Hiển thị cấu trúc giả của UI trước khi API trả dữ liệu.             | API loading, table, card.                   | Skeleton cho danh sách phòng.                | ⭐⭐⭐⭐⭐ |
| **Slider**           | Thanh kéo để chọn giá trị trong một khoảng.                      | Form / Filter                 | Dùng cho giá trị liên tục hoặc khoảng số.                           | Price, capacity, range filters.             | Lọc phòng theo sức chứa.                     | ⭐⭐⭐     |
| **Spinner**          | Hiển thị trạng thái đang xử lý/loading.                          | Loading State                 | Dùng khi thao tác đang được xử lý trong thời gian ngắn.             | Submit, API request, button.                | Nút "Đang đăng ký...".                       | ⭐⭐⭐⭐⭐ |
| **Switch**           | Công tắc bật/tắt một trạng thái.                                 | Form / Setting                | Dùng cho giá trị boolean.                                           | Settings, status, preferences.              | Bật/tắt thông báo email.                     | ⭐⭐⭐⭐⭐ |
| **Table**            | Bảng HTML cơ bản để hiển thị dữ liệu dạng hàng/cột.              | Data Display                  | Dùng cho bảng đơn giản không cần chức năng nâng cao.                | Simple lists, reports.                      | Bảng thông tin thiết bị phòng.               | ⭐⭐⭐⭐   |
| **Tabs**             | Chia nội dung thành nhiều tab.                                   | Navigation / Content          | Cho phép chuyển giữa các nhóm nội dung cùng ngữ cảnh.               | Detail pages, settings, dashboard.          | `Thông tin` / `Lịch sử` / `Booking`.         | ⭐⭐⭐⭐⭐ |
| **Textarea**         | Trường nhập văn bản nhiều dòng.                                  | Form                          | Dùng cho nội dung dài hơn Input.                                    | Description, reason, note.                  | Nhập lý do từ chối booking.                  | ⭐⭐⭐⭐⭐ |
| **Toast**            | Thông báo ngắn xuất hiện tạm thời sau một hành động.             | Feedback                      | Hiển thị kết quả của thao tác mà không chặn người dùng.             | Success, error, info.                       | "Đã cập nhật trạng thái thành công."         | ⭐⭐⭐⭐⭐ |
| **Toggle**           | Nút bật/tắt một trạng thái hoặc chế độ.                          | Action / Setting              | Dùng cho trạng thái có thể bật/tắt trực tiếp.                       | View mode, formatting, feature toggle.      | Chuyển `Grid` / `List`.                      | ⭐⭐⭐     |
| **Toggle Group**     | Nhóm nhiều Toggle có quan hệ với nhau.                           | Action / Filter               | Dùng khi người dùng chọn một hoặc nhiều chế độ trong cùng nhóm.     | View mode, filters, formatting.             | `Ngày` / `Tuần` / `Tháng`.                   | ⭐⭐⭐     |
| **Tooltip**          | Hiển thị thông tin ngắn khi hover/focus vào element.             | Help / Information            | Dùng để giải thích icon hoặc hành động khó hiểu.                    | Icon buttons, hints, abbreviated labels.    | Tooltip "Xóa phòng".                         | ⭐⭐⭐⭐   |

## 1. Phân loại component theo mục đích

| Nhóm                   | Component tiêu biểu                                                                                                           | Mục đích                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| **Action**             | Button, Button Group, Toggle, Toggle Group                                                                                    | Thực hiện hành động                   |
| **Form**               | Input, Textarea, Select, Native Select, Combobox, Checkbox, Radio Group, Switch, Slider, Date Picker, Input OTP, Field, Label | Nhập và lựa chọn dữ liệu              |
| **Navigation**         | Sidebar, Navigation Menu, Breadcrumb, Tabs, Pagination, Menubar, Dropdown Menu                                                | Điều hướng hệ thống                   |
| **Data Display**       | Table, Data Table, Card, Badge, Avatar, Item                                                                                  | Hiển thị dữ liệu                      |
| **Feedback**           | Alert, Alert Dialog, Dialog, Toast, Progress, Spinner, Skeleton, Empty                                                        | Phản hồi trạng thái hệ thống          |
| **Overlay**            | Dialog, Alert Dialog, Drawer, Sheet, Popover, Hover Card, Tooltip                                                             | Hiển thị nội dung phụ trên UI         |
| **Layout**             | Card, Separator, Aspect Ratio, Resizable, Scroll Area, Direction                                                              | Tổ chức bố cục                        |
| **Date / Schedule**    | Calendar, Date Picker                                                                                                         | Chọn và quản lý ngày                  |
| **Communication**      | Bubble, Message, Message Scroller                                                                                             | Chat/message                          |
| **Data Visualization** | Chart                                                                                                                         | Biểu đồ và thống kê                   |
| **File**               | Attachment                                                                                                                    | File upload/attachment                |
| **Content**            | Accordion, Collapsible, Carousel, Empty, Marker                                                                               | Tổ chức nội dung                      |
| **Accessibility / UX** | Kbd, Label, Tooltip, Field                                                                                                    | Accessibility và hướng dẫn người dùng |
| **Specialized**        | Command, Questionnaire, Context Menu, Native Select                                                                           | Các interaction đặc thù               |

## 2. Bộ component nên ưu tiên cho một hệ thống quản lý

Không nên cài tất cả component ngay từ đầu. Với một hệ thống quản lý thông thường, có thể ưu tiên:

### Nhóm bắt buộc

```text
Button
Input
Label
Field
Textarea
Select
Combobox
Checkbox
Radio Group
Switch
Card
Badge
Table
Data Table
Dialog
Alert Dialog
Dropdown Menu
Sidebar
Tabs
Pagination
Toast
Alert
Skeleton
Spinner
Empty
```

### Nhóm thường cần sau đó

```text
Calendar
Date Picker
Popover
Sheet
Drawer
Breadcrumb
Tooltip
Separator
Scroll Area
Chart
Avatar
Attachment
```

### Nhóm chỉ cài khi chức năng thực sự cần

```text
Accordion
Aspect Ratio
Carousel
Command
Context Menu
Hover Card
Input Group
Input OTP
Kbd
Marker
Menubar
Message
Message Scroller
Questionnaire
Resizable
Slider
Toggle
Toggle Group
Native Select
Bubble
```

## 3. Quy tắc lựa chọn component

| Nhu cầu                           | Component nên chọn       |
| --------------------------------- | ------------------------ |
| Người dùng cần nhập text ngắn     | **Input**                |
| Người dùng nhập nội dung dài      | **Textarea**             |
| Chọn một giá trị từ danh sách     | **Select**               |
| Danh sách rất dài và cần tìm kiếm | **Combobox**             |
| Chọn một trong nhiều lựa chọn     | **Radio Group**          |
| Chọn nhiều lựa chọn               | **Checkbox**             |
| Bật/tắt một setting               | **Switch**               |
| Chọn ngày                         | **Date Picker**          |
| Xem lịch                          | **Calendar**             |
| Hành động chính                   | **Button**               |
| Hiển thị trạng thái               | **Badge**                |
| Hiển thị dữ liệu đơn giản         | **Table**                |
| Bảng CRUD lớn                     | **Data Table**           |
| Xác nhận hành động nguy hiểm      | **Alert Dialog**         |
| Form chỉnh sửa nhanh              | **Dialog**               |
| Menu tài khoản/thao tác           | **Dropdown Menu**        |
| Điều hướng dashboard              | **Sidebar**              |
| Chia nội dung thành các khu vực   | **Tabs**                 |
| Thông báo thành công/thất bại     | **Toast**                |
| Cảnh báo cần nhìn thấy trên trang | **Alert**                |
| Đang tải dữ liệu                  | **Skeleton**             |
| Đang submit API                   | **Spinner**              |
| Không có dữ liệu                  | **Empty**                |
| Chia dữ liệu nhiều trang          | **Pagination**           |
| Thông tin bổ sung khi hover       | **Tooltip / Hover Card** |
| Bộ lọc nâng cao                   | **Popover / Sheet**      |
| Menu trên mobile                  | **Sheet / Drawer**       |
| Thống kê                          | **Chart**                |
| User profile                      | **Avatar**               |
| Upload file                       | **Attachment**           |

## 4. Nguyên tắc sử dụng trong dự án

### 4.1 Không sử dụng component chỉ vì nó tồn tại

Không phải component nào cũng cần xuất hiện trong project.

Ví dụ:

```text
❌ Có Data Table nên tất cả danh sách đều phải dùng Data Table.

✅ Danh sách đơn giản → Table.
✅ Danh sách có sorting/filter/pagination/selection → Data Table.
```

### 4.2 Ưu tiên semantic component

Ví dụ:

```text
Xác nhận xóa
        ↓
Alert Dialog
```

thay vì:

```text
Tự tạo div + CSS + event handler
```

Tương tự:

```text
Thông báo thành công
        ↓
Toast
```

```text
Đang tải API
        ↓
Skeleton / Spinner
```

```text
Không có dữ liệu
        ↓
Empty
```

### 4.3 Phân biệt Dialog và Alert Dialog

```text
Dialog
└── Người dùng thực hiện một thao tác
    ├── Tạo
    ├── Sửa
    ├── Xem chi tiết
    └── Nhập dữ liệu

Alert Dialog
└── Người dùng phải xác nhận một hành động quan trọng
    ├── Xóa
    ├── Từ chối
    ├── Hủy
    └── Vô hiệu hóa
```

### 4.4 Phân biệt Table và Data Table

```text
Table
└── Hiển thị dữ liệu đơn giản

Data Table
├── Sorting
├── Filtering
├── Pagination
├── Row selection
├── Column visibility
├── Bulk actions
└── CRUD
```

### 4.5 Phân biệt Select và Combobox

```text
Select
└── Danh sách option ít / vừa
    Ví dụ:
    ACTIVE
    INACTIVE
```

```text
Combobox
└── Danh sách lớn + cần tìm kiếm
    Ví dụ:
    1.000 giảng viên
    500 phòng
    10.000 tài nguyên
```

## 5. Ví dụ cấu trúc UI cho trang quản lý

Một trang quản lý điển hình có thể kết hợp:

```text
Sidebar
│
├── Dashboard
├── Users
├── Rooms
├── Bookings
└── Settings

Main Content
│
├── Breadcrumb
│
├── Page Header
│   ├── Title
│   └── Button
│
├── Card
│   ├── Input / Combobox
│   ├── Select
│   ├── Date Picker
│   └── Button
│
├── Data Table
│   ├── Badge
│   ├── Dropdown Menu
│   └── Pagination
│
└── Dialog / Alert Dialog
    ├── Field
    ├── Input
    ├── Select
    ├── Textarea
    └── Button
```

## 6. Quy tắc ưu tiên triển khai

Có thể chia quá trình triển khai thành 4 tầng:

### Tầng 1 – Core UI

```text
Button
Input
Label
Field
Textarea
Card
Badge
```

### Tầng 2 – Form & CRUD

```text
Select
Combobox
Checkbox
Radio Group
Switch
Date Picker
Dialog
Alert Dialog
Dropdown Menu
```

### Tầng 3 – Management UI

```text
Sidebar
Tabs
Table
Data Table
Pagination
Breadcrumb
Popover
Sheet
Empty
Skeleton
Toast
Alert
```

### Tầng 4 – Advanced UI

```text
Calendar
Chart
Carousel
Command
Context Menu
Drawer
Hover Card
Input OTP
Message
Message Scroller
Resizable
Slider
Toggle Group
Questionnaire
Attachment
```

## 7. Kết luận

Shadcn/ui nên được xem như **bộ building blocks cho giao diện**, không phải một thư viện mà dự án phải sử dụng toàn bộ component.

Quy trình lựa chọn nên là:

```text
Yêu cầu chức năng
      ↓
Xác định loại interaction
      ↓
Chọn component phù hợp
      ↓
Kết hợp nhiều component
      ↓
Tạo component nghiệp vụ riêng
```

Ví dụ:

```text
"Quản lý yêu cầu đặt phòng"
        ↓
Data Table
        +
Badge
        +
Dropdown Menu
        +
Dialog
        +
Alert Dialog
        +
Toast
        +
Pagination
        +
Skeleton
        +
Empty
```

Như vậy, thay vì tạo một UI component khổng lồ từ đầu, có thể **composition** nhiều component nhỏ của shadcn/ui để tạo thành giao diện nghiệp vụ hoàn chỉnh.
