# Layout - Bố cục giao diện

| Thuộc tính / Class     | Mô tả                                 | Thường dùng vào đâu?             | Dùng như thế nào?                       | Thường kết hợp với         |
| ---------------------- | ------------------------------------- | -------------------------------- | --------------------------------------- | -------------------------- |
| `block`                | Hiển thị dạng khối                    | Phần tử chiếm một hàng           | `className="block"`                     | `w-full`, `mb-4`           |
| `inline`               | Hiển thị nội tuyến                    | Chữ hoặc phần tử nhỏ             | `className="inline"`                    | `text-sm`, `text-gray-500` |
| `inline-block`         | Nội tuyến nhưng có thể đặt kích thước | Nhãn, badge đơn giản             | `className="inline-block"`              | `px-2`, `py-1`, `rounded`  |
| `flex`                 | Bố cục Flexbox                        | Header, thanh công cụ, form      | `className="flex"`                      | `items-center`, `gap-4`    |
| `inline-flex`          | Flexbox dạng nội tuyến                | Button có icon                   | `className="inline-flex"`               | `items-center`, `gap-2`    |
| `grid`                 | Bố cục dạng lưới                      | Danh sách Card, Dashboard        | `className="grid"`                      | `grid-cols-3`, `gap-4`     |
| `hidden`               | Ẩn phần tử                            | Ẩn menu trên điện thoại          | `className="hidden"`                    | `md:flex`, `lg:block`      |
| `flex-col`             | Sắp xếp theo chiều dọc                | Form, Sidebar                    | `className="flex flex-col"`             | `gap-4`, `p-4`             |
| `flex-row`             | Sắp xếp theo chiều ngang              | Header, thanh công cụ            | `className="flex flex-row"`             | `items-center`, `gap-2`    |
| `flex-wrap`            | Cho phép xuống dòng                   | Nhóm bộ lọc, badge               | `className="flex flex-wrap"`            | `gap-2`                    |
| `flex-1`               | Chiếm phần không gian còn lại         | Khu vực nội dung chính           | `className="flex-1"`                    | `min-w-0`                  |
| `shrink-0`             | Không cho phần tử co lại              | Sidebar, icon                    | `className="shrink-0"`                  | `w-64`                     |
| `grow`                 | Cho phép phần tử phát triển           | Input hoặc vùng nội dung         | `className="grow"`                      | `min-w-0`                  |
| `items-start`          | Căn đầu theo trục phụ                 | Nội dung có nhiều dòng           | `className="flex items-start"`          | `gap-3`                    |
| `items-center`         | Căn giữa theo trục phụ                | Header, icon và chữ              | `className="flex items-center"`         | `gap-2`                    |
| `items-end`            | Căn cuối theo trục phụ                | Nhóm nút hoặc nội dung           | `className="flex items-end"`            | `gap-2`                    |
| `justify-start`        | Căn đầu theo trục chính               | Danh sách nút                    | `className="flex justify-start"`        | `gap-2`                    |
| `justify-center`       | Căn giữa theo trục chính              | Nội dung giữa trang              | `className="flex justify-center"`       | `items-center`             |
| `justify-between`      | Đẩy hai phía ra xa nhau               | Header, tiêu đề và nút           | `className="flex justify-between"`      | `items-center`             |
| `justify-end`          | Căn cuối theo trục chính              | Nút lưu, hủy                     | `className="flex justify-end"`          | `gap-2`                    |
| `place-items-center`   | Căn giữa hai trục trong Grid          | Nội dung giữa ô hoặc vùng        | `className="grid place-items-center"`   | `min-h-screen`             |
| `place-content-center` | Căn giữa toàn bộ nội dung Grid        | Trang trống hoặc trạng thái rỗng | `className="grid place-content-center"` | `min-h-64`                 |
| `overflow-hidden`      | Ẩn phần tràn                          | Card có ảnh, khung bo góc        | `className="overflow-hidden"`           | `rounded-xl`               |
| `overflow-auto`        | Chỉ cuộn khi cần                      | Bảng rộng, vùng nội dung         | `className="overflow-auto"`             | `max-h-96`                 |
| `overflow-x-auto`      | Cuộn ngang khi nội dung rộng          | Bảng dữ liệu                     | `className="overflow-x-auto"`           | `w-full`                   |
| `relative`             | Thiết lập phần tử làm mốc định vị     | Card, Input có icon              | `className="relative"`                  | `absolute`                 |
| `absolute`             | Định vị tuyệt đối                     | Icon trong Input, badge góc      | `className="absolute"`                  | `top-2`, `right-2`         |
| `fixed`                | Cố định theo cửa sổ trình duyệt       | Nút nổi, thanh điều hướng        | `className="fixed"`                     | `bottom-4`, `right-4`      |
| `sticky`               | Dính vào vị trí khi cuộn              | Header, tiêu đề bảng             | `className="sticky top-0"`              | `z-10`, `bg-white`         |
| `z-10`                 | Thiết lập thứ tự lớp                  | Header, dropdown                 | `className="z-10"`                      | `relative`, `sticky`       |

# Spacing - khoảng cách, Padding và Margin

| Thuộc tính / Class | Mô tả                                             | Thường dùng vào đâu?           | Dùng như thế nào?       | Thường kết hợp với       |
| ------------------ | ------------------------------------------------- | ------------------------------ | ----------------------- | ------------------------ |
| `p-4`              | Padding bốn phía                                  | Card, khu vực nội dung         | `className="p-4"`       | `bg-white`, `rounded-lg` |
| `p-6`              | Padding lớn hơn                                   | Card lớn, trang Dashboard      | `className="p-6"`       | `border`, `shadow-sm`    |
| `px-4`             | Padding trái, phải                                | Button, Input                  | `className="px-4"`      | `py-2`, `rounded-md`     |
| `py-2`             | Padding trên, dưới                                | Button, hàng nội dung          | `className="py-2"`      | `px-4`                   |
| `pt-4`             | Padding trên                                      | Tiêu đề Card                   | `className="pt-4"`      | `px-4`                   |
| `pb-4`             | Padding dưới                                      | Phần cuối Card                 | `className="pb-4"`      | `px-4`                   |
| `pl-4`             | Padding trái                                      | Nội dung thụt vào              | `className="pl-4"`      | `border-l`               |
| `pr-4`             | Padding phải                                      | Tạo khoảng trống bên phải      | `className="pr-4"`      | `w-full`                 |
| `ps-4`             | Padding đầu dòng                                  | Giao diện hỗ trợ hướng văn bản | `className="ps-4"`      | `pe-4`                   |
| `pe-4`             | Padding cuối dòng                                 | Giao diện hỗ trợ hướng văn bản | `className="pe-4"`      | `ps-4`                   |
| `m-4`              | Margin bốn phía                                   | Phần tử độc lập                | `className="m-4"`       | `p-4`                    |
| `mx-auto`          | Margin ngang tự động                              | Căn giữa container             | `className="mx-auto"`   | `max-w-7xl`              |
| `mt-4`             | Margin trên                                       | Tạo khoảng cách phía trên      | `className="mt-4"`      | `text-sm`                |
| `mb-4`             | Margin dưới                                       | Tách tiêu đề và nội dung       | `className="mb-4"`      | `font-semibold`          |
| `ml-4`             | Margin trái                                       | Dịch phần tử sang phải         | `className="ml-4"`      | `w-fit`                  |
| `mr-4`             | Margin phải                                       | Tạo khoảng cách bên phải       | `className="mr-4"`      | `inline-flex`            |
| `ms-4`             | Margin đầu dòng                                   | Khoảng cách theo hướng văn bản | `className="ms-4"`      | `me-4`                   |
| `me-4`             | Margin cuối dòng                                  | Khoảng cách theo hướng văn bản | `className="me-4"`      | `ms-4`                   |
| `my-4`             | Margin trên, dưới                                 | Tách các khối nội dung         | `className="my-4"`      | `border-y`               |
| `mx-4`             | Margin trái, phải                                 | Tạo khoảng cách ngang          | `className="mx-4"`      | `w-full`                 |
| `space-y-4`        | Khoảng cách giữa các phần tử con theo chiều dọc   | Form, danh sách trường         | `className="space-y-4"` | `flex flex-col`          |
| `space-x-4`        | Khoảng cách giữa các phần tử con theo chiều ngang | Nhóm phần tử đơn giản          | `className="space-x-4"` | `inline-flex`            |
| `gap-2`            | Khoảng cách hai chiều                             | Icon và chữ, nhóm nút          | `className="gap-2"`     | `flex`, `grid`           |
| `gap-4`            | Khoảng cách vừa                                   | Card, Form, Grid               | `className="gap-4"`     | `grid-cols-2`            |
| `gap-6`            | Khoảng cách lớn                                   | Dashboard, bố cục trang        | `className="gap-6"`     | `grid-cols-3`            |
| `gap-x-4`          | Khoảng cách giữa cột                              | Grid                           | `className="gap-x-4"`   | `grid`                   |
| `gap-y-4`          | Khoảng cách giữa hàng                             | Danh sách Card                 | `className="gap-y-4"`   | `grid`                   |

# Sizing - Chiều rộng và chiều cao

| Thuộc tính / Class | Mô tả                                             | Thường dùng vào đâu?           | Dùng như thế nào?       | Thường kết hợp với       |
| ------------------ | ------------------------------------------------- | ------------------------------ | ----------------------- | ------------------------ |
| `p-4`              | Padding bốn phía                                  | Card, khu vực nội dung         | `className="p-4"`       | `bg-white`, `rounded-lg` |
| `p-6`              | Padding lớn hơn                                   | Card lớn, trang Dashboard      | `className="p-6"`       | `border`, `shadow-sm`    |
| `px-4`             | Padding trái, phải                                | Button, Input                  | `className="px-4"`      | `py-2`, `rounded-md`     |
| `py-2`             | Padding trên, dưới                                | Button, hàng nội dung          | `className="py-2"`      | `px-4`                   |
| `pt-4`             | Padding trên                                      | Tiêu đề Card                   | `className="pt-4"`      | `px-4`                   |
| `pb-4`             | Padding dưới                                      | Phần cuối Card                 | `className="pb-4"`      | `px-4`                   |
| `pl-4`             | Padding trái                                      | Nội dung thụt vào              | `className="pl-4"`      | `border-l`               |
| `pr-4`             | Padding phải                                      | Tạo khoảng trống bên phải      | `className="pr-4"`      | `w-full`                 |
| `ps-4`             | Padding đầu dòng                                  | Giao diện hỗ trợ hướng văn bản | `className="ps-4"`      | `pe-4`                   |
| `pe-4`             | Padding cuối dòng                                 | Giao diện hỗ trợ hướng văn bản | `className="pe-4"`      | `ps-4`                   |
| `m-4`              | Margin bốn phía                                   | Phần tử độc lập                | `className="m-4"`       | `p-4`                    |
| `mx-auto`          | Margin ngang tự động                              | Căn giữa container             | `className="mx-auto"`   | `max-w-7xl`              |
| `mt-4`             | Margin trên                                       | Tạo khoảng cách phía trên      | `className="mt-4"`      | `text-sm`                |
| `mb-4`             | Margin dưới                                       | Tách tiêu đề và nội dung       | `className="mb-4"`      | `font-semibold`          |
| `ml-4`             | Margin trái                                       | Dịch phần tử sang phải         | `className="ml-4"`      | `w-fit`                  |
| `mr-4`             | Margin phải                                       | Tạo khoảng cách bên phải       | `className="mr-4"`      | `inline-flex`            |
| `ms-4`             | Margin đầu dòng                                   | Khoảng cách theo hướng văn bản | `className="ms-4"`      | `me-4`                   |
| `me-4`             | Margin cuối dòng                                  | Khoảng cách theo hướng văn bản | `className="me-4"`      | `ms-4`                   |
| `my-4`             | Margin trên, dưới                                 | Tách các khối nội dung         | `className="my-4"`      | `border-y`               |
| `mx-4`             | Margin trái, phải                                 | Tạo khoảng cách ngang          | `className="mx-4"`      | `w-full`                 |
| `space-y-4`        | Khoảng cách giữa các phần tử con theo chiều dọc   | Form, danh sách trường         | `className="space-y-4"` | `flex flex-col`          |
| `space-x-4`        | Khoảng cách giữa các phần tử con theo chiều ngang | Nhóm phần tử đơn giản          | `className="space-x-4"` | `inline-flex`            |
| `gap-2`            | Khoảng cách hai chiều                             | Icon và chữ, nhóm nút          | `className="gap-2"`     | `flex`, `grid`           |
| `gap-4`            | Khoảng cách vừa                                   | Card, Form, Grid               | `className="gap-4"`     | `grid-cols-2`            |
| `gap-6`            | Khoảng cách lớn                                   | Dashboard, bố cục trang        | `className="gap-6"`     | `grid-cols-3`            |
| `gap-x-4`          | Khoảng cách giữa cột                              | Grid                           | `className="gap-x-4"`   | `grid`                   |
| `gap-y-4`          | Khoảng cách giữa hàng                             | Danh sách Card                 | `className="gap-y-4"`   | `grid`                   |

# Typography - Văn bản

| Thuộc tính / Class  | Mô tả                                     | Thường dùng vào đâu?           | Dùng như thế nào?               | Thường kết hợp với      |
| ------------------- | ----------------------------------------- | ------------------------------ | ------------------------------- | ----------------------- |
| `text-xs`           | Chữ rất nhỏ                               | Chú thích phụ                  | `className="text-xs"`           | `text-muted-foreground` |
| `text-sm`           | Chữ nhỏ                                   | Mô tả, nhãn, metadata          | `className="text-sm"`           | `text-gray-500`         |
| `text-base`         | Chữ mặc định                              | Nội dung chính                 | `className="text-base"`         | `leading-6`             |
| `text-lg`           | Chữ lớn                                   | Tiêu đề nhỏ                    | `className="text-lg"`           | `font-semibold`         |
| `text-xl`           | Chữ lớn hơn                               | Tiêu đề Card                   | `className="text-xl"`           | `font-semibold`         |
| `text-2xl`          | Chữ lớn                                   | Tiêu đề trang                  | `className="text-2xl"`          | `font-bold`             |
| `text-3xl`          | Chữ rất lớn                               | Tiêu đề nổi bật                | `className="text-3xl"`          | `font-bold`             |
| `font-normal`       | Chữ bình thường                           | Nội dung thông thường          | `className="font-normal"`       | `text-base`             |
| `font-medium`       | Chữ trung bình                            | Label, điều hướng              | `className="font-medium"`       | `text-sm`               |
| `font-semibold`     | Chữ bán đậm                               | Tiêu đề Card, Button           | `className="font-semibold"`     | `text-lg`               |
| `font-bold`         | Chữ đậm                                   | Tiêu đề trang                  | `className="font-bold"`         | `text-2xl`              |
| `text-left`         | Căn trái                                  | Nội dung, bảng                 | `className="text-left"`         | `w-full`                |
| `text-center`       | Căn giữa                                  | Tiêu đề, thông báo             | `className="text-center"`       | `mx-auto`               |
| `text-right`        | Căn phải                                  | Số liệu, giá trị trong bảng    | `className="text-right"`        | `tabular-nums`          |
| `leading-none`      | Dòng sát nhau                             | Tiêu đề ngắn                   | `className="leading-none"`      | `text-2xl`              |
| `leading-6`         | Chiều cao dòng cố định theo thang spacing | Nội dung văn bản               | `className="leading-6"`         | `text-base`             |
| `leading-relaxed`   | Dòng thoáng hơn                           | Đoạn mô tả dài                 | `className="leading-relaxed"`   | `text-gray-600`         |
| `tracking-tight`    | Giảm khoảng cách ký tự                    | Tiêu đề lớn                    | `className="tracking-tight"`    | `font-bold`             |
| `tracking-wide`     | Tăng khoảng cách ký tự                    | Nhãn viết hoa                  | `className="tracking-wide"`     | `text-xs`               |
| `truncate`          | Cắt chữ dài trên một dòng                 | Tên phòng, email dài           | `className="truncate"`          | `min-w-0`               |
| `break-words`       | Cho phép ngắt từ dài                      | Đường dẫn, nội dung dài        | `className="break-words"`       | `max-w-full`            |
| `whitespace-nowrap` | Không xuống dòng                          | Badge, ô bảng                  | `className="whitespace-nowrap"` | `text-sm`               |
| `uppercase`         | Chuyển thành chữ hoa                      | Nhãn nhỏ                       | `className="uppercase"`         | `tracking-wide`         |
| `lowercase`         | Chuyển thành chữ thường                   | Văn bản cần chuẩn hóa hiển thị | `className="lowercase"`         | `text-sm`               |
| `capitalize`        | Viết hoa đầu từ theo CSS                  | Một số nhãn                    | `className="capitalize"`        | `text-sm`               |
| `italic`            | Chữ nghiêng                               | Chú thích                      | `className="italic"`            | `text-sm`               |
| `underline`         | Gạch chân                                 | Liên kết                       | `className="underline"`         | `underline-offset-4`    |
| `line-clamp-2`      | Giới hạn hiển thị hai dòng                | Mô tả Card                     | `className="line-clamp-2"`      | `text-sm`               |

# Colors - Màu sắc

| Thuộc tính / Class      | Mô tả                            | Thường dùng vào đâu?          | Dùng như thế nào?                       | Thường kết hợp với                |
| ----------------------- | -------------------------------- | ----------------------------- | --------------------------------------- | --------------------------------- |
| `bg-white`              | Nền trắng                        | Card, Form                    | `className="bg-white"`                  | `border`, `rounded-lg`            |
| `bg-black`              | Nền đen                          | Thành phần tương phản cao     | `className="bg-black"`                  | `text-white`                      |
| `bg-gray-50`            | Nền xám rất nhạt                 | Nền trang                     | `className="bg-gray-50"`                | `min-h-screen`                    |
| `bg-gray-100`           | Nền xám nhạt                     | Khu vực phụ                   | `className="bg-gray-100"`               | `rounded-lg`                      |
| `bg-blue-600`           | Nền xanh                         | Nút chính                     | `className="bg-blue-600"`               | `text-white`, `hover:bg-blue-700` |
| `bg-green-100`          | Nền xanh nhạt                    | Badge thành công              | `className="bg-green-100"`              | `text-green-700`                  |
| `bg-red-100`            | Nền đỏ nhạt                      | Badge lỗi                     | `className="bg-red-100"`                | `text-red-700`                    |
| `bg-yellow-100`         | Nền vàng nhạt                    | Cảnh báo                      | `className="bg-yellow-100"`             | `text-yellow-800`                 |
| `text-white`            | Chữ trắng                        | Nút nền tối                   | `className="text-white"`                | `bg-primary`                      |
| `text-black`            | Chữ đen                          | Nội dung tương phản cao       | `className="text-black"`                | `bg-white`                        |
| `text-gray-500`         | Chữ xám                          | Mô tả phụ                     | `className="text-gray-500"`             | `text-sm`                         |
| `text-gray-700`         | Chữ xám đậm                      | Nội dung chính                | `className="text-gray-700"`             | `text-sm`                         |
| `text-blue-600`         | Chữ xanh                         | Liên kết                      | `className="text-blue-600"`             | `hover:underline`                 |
| `text-green-700`        | Chữ xanh đậm                     | Trạng thái thành công         | `className="text-green-700"`            | `bg-green-100`                    |
| `text-red-600`          | Chữ đỏ                           | Lỗi Form                      | `className="text-red-600"`              | `text-sm`                         |
| `border-gray-200`       | Viền xám nhạt                    | Card, bảng                    | `className="border border-gray-200"`    | `rounded-lg`                      |
| `border-gray-300`       | Viền xám                         | Input                         | `className="border border-gray-300"`    | `focus:ring-2`                    |
| `border-transparent`    | Viền trong suốt                  | Nút hoặc thành phần tương tác | `className="border border-transparent"` | `hover:bg-gray-100`               |
| `bg-transparent`        | Nền trong suốt                   | Nút phụ                       | `className="bg-transparent"`            | `hover:bg-gray-100`               |
| `bg-primary`            | Nền màu chính theo theme         | Nút chính trong shadcn/ui     | `className="bg-primary"`                | `text-primary-foreground`         |
| `text-primary`          | Màu chữ chính theo theme         | Liên kết, icon                | `className="text-primary"`              | `hover:underline`                 |
| `bg-muted`              | Nền màu phụ theo theme           | Khu vực phụ                   | `className="bg-muted"`                  | `text-muted-foreground`           |
| `text-muted-foreground` | Chữ phụ theo theme               | Mô tả, placeholder nội dung   | `className="text-muted-foreground"`     | `text-sm`                         |
| `bg-destructive`        | Nền biểu thị hành động nguy hiểm | Nút xóa                       | `className="bg-destructive"`            | `text-destructive-foreground`     |
| `text-destructive`      | Màu chữ cảnh báo hoặc lỗi        | Lỗi, hành động nguy hiểm      | `className="text-destructive"`          | `text-sm`                         |

# Background và Gradient - Nền và chuyền màu

| Thuộc tính / Class      | Mô tả                            | Thường dùng vào đâu?          | Dùng như thế nào?                       | Thường kết hợp với                |
| ----------------------- | -------------------------------- | ----------------------------- | --------------------------------------- | --------------------------------- |
| `bg-white`              | Nền trắng                        | Card, Form                    | `className="bg-white"`                  | `border`, `rounded-lg`            |
| `bg-black`              | Nền đen                          | Thành phần tương phản cao     | `className="bg-black"`                  | `text-white`                      |
| `bg-gray-50`            | Nền xám rất nhạt                 | Nền trang                     | `className="bg-gray-50"`                | `min-h-screen`                    |
| `bg-gray-100`           | Nền xám nhạt                     | Khu vực phụ                   | `className="bg-gray-100"`               | `rounded-lg`                      |
| `bg-blue-600`           | Nền xanh                         | Nút chính                     | `className="bg-blue-600"`               | `text-white`, `hover:bg-blue-700` |
| `bg-green-100`          | Nền xanh nhạt                    | Badge thành công              | `className="bg-green-100"`              | `text-green-700`                  |
| `bg-red-100`            | Nền đỏ nhạt                      | Badge lỗi                     | `className="bg-red-100"`                | `text-red-700`                    |
| `bg-yellow-100`         | Nền vàng nhạt                    | Cảnh báo                      | `className="bg-yellow-100"`             | `text-yellow-800`                 |
| `text-white`            | Chữ trắng                        | Nút nền tối                   | `className="text-white"`                | `bg-primary`                      |
| `text-black`            | Chữ đen                          | Nội dung tương phản cao       | `className="text-black"`                | `bg-white`                        |
| `text-gray-500`         | Chữ xám                          | Mô tả phụ                     | `className="text-gray-500"`             | `text-sm`                         |
| `text-gray-700`         | Chữ xám đậm                      | Nội dung chính                | `className="text-gray-700"`             | `text-sm`                         |
| `text-blue-600`         | Chữ xanh                         | Liên kết                      | `className="text-blue-600"`             | `hover:underline`                 |
| `text-green-700`        | Chữ xanh đậm                     | Trạng thái thành công         | `className="text-green-700"`            | `bg-green-100`                    |
| `text-red-600`          | Chữ đỏ                           | Lỗi Form                      | `className="text-red-600"`              | `text-sm`                         |
| `border-gray-200`       | Viền xám nhạt                    | Card, bảng                    | `className="border border-gray-200"`    | `rounded-lg`                      |
| `border-gray-300`       | Viền xám                         | Input                         | `className="border border-gray-300"`    | `focus:ring-2`                    |
| `border-transparent`    | Viền trong suốt                  | Nút hoặc thành phần tương tác | `className="border border-transparent"` | `hover:bg-gray-100`               |
| `bg-transparent`        | Nền trong suốt                   | Nút phụ                       | `className="bg-transparent"`            | `hover:bg-gray-100`               |
| `bg-primary`            | Nền màu chính theo theme         | Nút chính trong shadcn/ui     | `className="bg-primary"`                | `text-primary-foreground`         |
| `text-primary`          | Màu chữ chính theo theme         | Liên kết, icon                | `className="text-primary"`              | `hover:underline`                 |
| `bg-muted`              | Nền màu phụ theo theme           | Khu vực phụ                   | `className="bg-muted"`                  | `text-muted-foreground`           |
| `text-muted-foreground` | Chữ phụ theo theme               | Mô tả, placeholder nội dung   | `className="text-muted-foreground"`     | `text-sm`                         |
| `bg-destructive`        | Nền biểu thị hành động nguy hiểm | Nút xóa                       | `className="bg-destructive"`            | `text-destructive-foreground`     |
| `text-destructive`      | Màu chữ cảnh báo hoặc lỗi        | Lỗi, hành động nguy hiểm      | `className="text-destructive"`          | `text-sm`                         |

# Border and Radius - Đường viền và bo góc

| Thuộc tính / Class | Mô tả             | Thường dùng vào đâu?     | Dùng như thế nào?                    | Thường kết hợp với    |
| ------------------ | ----------------- | ------------------------ | ------------------------------------ | --------------------- |
| `border`           | Thêm viền         | Card, Input              | `className="border"`                 | `border-gray-200`     |
| `border-0`         | Không có viền     | Nút không viền           | `className="border-0"`               | `bg-transparent`      |
| `border-2`         | Viền dày hơn      | Thành phần cần nhấn mạnh | `className="border-2"`               | `border-primary`      |
| `border-t`         | Viền trên         | Phân tách Header         | `className="border-t"`               | `border-gray-200`     |
| `border-b`         | Viền dưới         | Header, hàng bảng        | `className="border-b"`               | `border-gray-200`     |
| `border-l`         | Viền trái         | Thanh đánh dấu           | `className="border-l"`               | `border-primary`      |
| `border-r`         | Viền phải         | Sidebar                  | `className="border-r"`               | `border-gray-200`     |
| `border-dashed`    | Viền nét đứt      | Khu vực tải tệp          | `className="border-2 border-dashed"` | `rounded-lg`          |
| `rounded-none`     | Không bo góc      | Thành phần góc vuông     | `className="rounded-none"`           | `border`              |
| `rounded-sm`       | Bo góc nhẹ        | Thành phần nhỏ           | `className="rounded-sm"`             | `border`              |
| `rounded`          | Bo góc mặc định   | Badge, Input             | `className="rounded"`                | `border`              |
| `rounded-md`       | Bo góc vừa        | Input, Button            | `className="rounded-md"`             | `border`              |
| `rounded-lg`       | Bo góc lớn        | Card, Button             | `className="rounded-lg"`             | `border`, `shadow-sm` |
| `rounded-xl`       | Bo góc lớn hơn    | Card nổi bật             | `className="rounded-xl"`             | `p-6`, `shadow-sm`    |
| `rounded-2xl`      | Bo góc rất lớn    | Card Hero                | `className="rounded-2xl"`            | `p-8`                 |
| `rounded-full`     | Bo tròn hoàn toàn | Avatar, Badge, nút tròn  | `className="rounded-full"`           | `size-10`, `bg-muted` |

# Shadow and Opacity - Đổ bóng và độ trong suốt

| Thuộc tính / Class | Mô tả                 | Thường dùng vào đâu?   | Dùng như thế nào?         | Thường kết hợp với   |
| ------------------ | --------------------- | ---------------------- | ------------------------- | -------------------- |
| `shadow-none`      | Không đổ bóng         | Thành phần phẳng       | `className="shadow-none"` | `border`             |
| `shadow-sm`        | Bóng nhẹ              | Card, Button           | `className="shadow-sm"`   | `rounded-lg`         |
| `shadow`           | Bóng mức thông thường | Card                   | `className="shadow"`      | `bg-card`            |
| `shadow-md`        | Bóng trung bình       | Dropdown, Card nổi     | `className="shadow-md"`   | `rounded-lg`         |
| `shadow-lg`        | Bóng lớn              | Dialog, Popup          | `className="shadow-lg"`   | `bg-background`      |
| `opacity-0`        | Hoàn toàn trong suốt  | Hiệu ứng ẩn            | `className="opacity-0"`   | `transition-opacity` |
| `opacity-50`       | Trong suốt 50%        | Thành phần mờ          | `className="opacity-50"`  | `cursor-not-allowed` |
| `opacity-75`       | Trong suốt 75%        | Hình ảnh, nội dung phụ | `className="opacity-75"`  | `hover:opacity-100`  |
| `opacity-100`      | Hoàn toàn rõ          | Trạng thái hiển thị    | `className="opacity-100"` | `transition-opacity` |

# Hover, Focus, Active and Disabled

| Thuộc tính / Class                | Mô tả                                                           | Thường dùng vào đâu?       | Dùng như thế nào?                             | Thường kết hợp với                             |
| --------------------------------- | --------------------------------------------------------------- | -------------------------- | --------------------------------------------- | ---------------------------------------------- |
| `hover:bg-gray-100`               | Đổi nền khi rê chuột                                            | Nút phụ, menu              | `className="hover:bg-gray-100"`               | `rounded-md`                                   |
| `hover:bg-primary/90`             | Giảm độ đậm nền khi hover                                       | Nút chính                  | `className="hover:bg-primary/90"`             | `bg-primary`                                   |
| `hover:text-primary`              | Đổi màu chữ khi hover                                           | Liên kết                   | `className="hover:text-primary"`              | `text-muted-foreground`                        |
| `hover:underline`                 | Gạch chân khi hover                                             | Liên kết                   | `className="hover:underline"`                 | `text-primary`                                 |
| `hover:shadow-md`                 | Tăng bóng khi hover                                             | Card có thể nhấp           | `className="hover:shadow-md"`                 | `transition-shadow`                            |
| `hover:opacity-80`                | Giảm độ rõ khi hover                                            | Ảnh, icon                  | `className="hover:opacity-80"`                | `transition-opacity`                           |
| `focus:outline-none`              | Bỏ outline mặc định                                             | Thành phần tương tác       | `className="focus:outline-none"`              | Chỉ dùng khi có chỉ báo focus thay thế phù hợp |
| `focus:ring-2`                    | Tạo vòng nhấn mạnh khi focus                                    | Input, Button              | `className="focus:ring-2"`                    | `focus:ring-ring`                              |
| `focus:ring-primary`              | Dùng màu chính cho vòng focus                                   | Input                      | `className="focus:ring-2 focus:ring-primary"` | `focus:outline-none`                           |
| `focus-visible:ring-2`            | Hiện vòng focus trong các trường hợp focus-visible              | Button, liên kết           | `className="focus-visible:ring-2"`            | `focus-visible:ring-ring`                      |
| `focus-visible:outline-none`      | Bỏ outline mặc định khi focus-visible                           | Button có ring thay thế    | `className="focus-visible:outline-none"`      | `focus-visible:ring-2`                         |
| `active:scale-95`                 | Thu nhỏ nhẹ khi nhấn                                            | Button                     | `className="active:scale-95"`                 | `transition-transform`                         |
| `disabled:opacity-50`             | Làm mờ khi bị vô hiệu hóa                                       | Button, Input              | `className="disabled:opacity-50"`             | `disabled:cursor-not-allowed`                  |
| `disabled:cursor-not-allowed`     | Hiển thị con trỏ không cho phép                                 | Button bị khóa             | `className="disabled:cursor-not-allowed"`     | `disabled:opacity-50`                          |
| `group`                           | Cho phép con áp dụng trạng thái của phần tử cha                 | Card, Sidebar item         | Cha: `className="group"`                      | `group-hover:*`                                |
| `group-hover:text-primary`        | Đổi màu khi phần tử cha được hover                              | Icon trong menu            | `className="group-hover:text-primary"`        | `group`                                        |
| `peer`                            | Đánh dấu phần tử để các phần tử anh em phản ứng theo trạng thái | Form, checkbox             | `className="peer"`                            | `peer-checked:*`                               |
| `peer-checked:bg-primary`         | Đổi nền khi phần tử peer được chọn                              | Custom checkbox hoặc radio | `className="peer-checked:bg-primary"`         | `peer`                                         |
| `aria-invalid:border-destructive` | Đổi viền khi phần tử có `aria-invalid="true"`                   | Input có lỗi               | `className="aria-invalid:border-destructive"` | `aria-invalid:ring-destructive/20`             |

# Transition and Animation

| Thuộc tính / Class     | Mô tả                                 | Thường dùng vào đâu?             | Dùng như thế nào?                  | Thường kết hợp với    |
| ---------------------- | ------------------------------------- | -------------------------------- | ---------------------------------- | --------------------- |
| `transition`           | Chuyển đổi các thuộc tính được hỗ trợ | Component có thay đổi trạng thái | `className="transition"`           | `hover:*`             |
| `transition-colors`    | Chuyển màu mượt mà                    | Button, liên kết                 | `className="transition-colors"`    | `hover:bg-primary/90` |
| `transition-opacity`   | Chuyển độ trong suốt                  | Icon, hình ảnh                   | `className="transition-opacity"`   | `hover:opacity-80`    |
| `transition-shadow`    | Chuyển hiệu ứng bóng                  | Card                             | `className="transition-shadow"`    | `hover:shadow-md`     |
| `transition-transform` | Chuyển đổi biến đổi hình học          | Button, icon                     | `className="transition-transform"` | `active:scale-95`     |
| `transition-all`       | Chuyển đổi nhiều thuộc tính           | Hiệu ứng đơn giản                | `className="transition-all"`       | `duration-200`        |
| `duration-150`         | Thời gian 150ms                       | Hover nhanh                      | `className="duration-150"`         | `transition-colors`   |
| `duration-200`         | Thời gian 200ms                       | Button, Card                     | `className="duration-200"`         | `transition`          |
| `duration-300`         | Thời gian 300ms                       | Panel, thành phần mở rộng        | `className="duration-300"`         | `transition-all`      |
| `ease-in-out`          | Đường cong chuyển động vào/ra         | Hiệu ứng UI                      | `className="ease-in-out"`          | `duration-200`        |
| `animate-spin`         | Xoay liên tục                         | Icon loading                     | `className="animate-spin"`         | `size-4`              |
| `animate-pulse`        | Nhấp nháy nhẹ                         | Skeleton loading                 | `className="animate-pulse"`        | `bg-muted`            |
| `animate-bounce`       | Chuyển động nảy                       | Một số chỉ báo                   | `className="animate-bounce"`       | `size-5`              |

# Các breakpoint cần nhớ

| Tiền tố          | Breakpoint mặc định phổ biến | Ý nghĩa                          | Ví dụ             | Thường kết hợp với |
| ---------------- | ---------------------------: | -------------------------------- | ----------------- | ------------------ |
| Không có tiền tố |            Tất cả kích thước | Kiểu cơ sở, ưu tiên màn hình nhỏ | `grid-cols-1`     | `sm:*`, `md:*`     |
| `sm:`            |                        640px | Màn hình nhỏ trở lên             | `sm:grid-cols-2`  | `grid`             |
| `md:`            |                        768px | Máy tính bảng trở lên            | `md:flex`         | `hidden`           |
| `lg:`            |                       1024px | Màn hình lớn hơn                 | `lg:grid-cols-3`  | `grid`             |
| `xl:`            |                       1280px | Màn hình rất rộng                | `xl:max-w-7xl`    | `mx-auto`          |
| `2xl:`           |                       1536px | Màn hình cực rộng                | `2xl:grid-cols-4` | `grid`             |

# GRID — Bố cục dạng lưới

| Thuộc tính / Class   | Mô tả                                | Thường dùng vào đâu?            | Dùng như thế nào?                     | Thường kết hợp với |
| -------------------- | ------------------------------------ | ------------------------------- | ------------------------------------- | ------------------ |
| `grid-cols-1`        | Một cột                              | Điện thoại, Form                | `className="grid grid-cols-1"`        | `gap-4`            |
| `grid-cols-2`        | Hai cột                              | Dashboard, Form                 | `className="grid grid-cols-2"`        | `gap-4`            |
| `grid-cols-3`        | Ba cột                               | Thẻ thống kê                    | `className="grid grid-cols-3"`        | `gap-4`            |
| `grid-cols-4`        | Bốn cột                              | Dashboard trên màn hình rộng    | `className="grid grid-cols-4"`        | `gap-4`            |
| `grid-cols-12`       | Mười hai cột                         | Bố cục cần chia tỷ lệ linh hoạt | `className="grid grid-cols-12"`       | `col-span-*`       |
| `col-span-2`         | Chiếm hai cột                        | Form hoặc Card lớn              | `className="col-span-2"`              | `grid-cols-3`      |
| `col-span-full`      | Chiếm toàn bộ cột                    | Thành phần toàn hàng            | `className="col-span-full"`           | `grid`             |
| `grid-rows-2`        | Hai hàng                             | Layout đặc biệt                 | `className="grid grid-rows-2"`        | `gap-4`            |
| `place-items-center` | Căn giữa trong các ô                 | Trạng thái rỗng                 | `className="grid place-items-center"` | `min-h-64`         |
| `auto-cols-fr`       | Các cột tự động có độ rộng linh hoạt | Grid cuộn ngang                 | `className="grid auto-cols-fr"`       | `grid-flow-col`    |
| `grid-flow-col`      | Tạo luồng Grid theo cột              | Một số danh sách ngang          | `className="grid grid-flow-col"`      | `auto-cols-fr`     |

# Quy trình xây dựng một giao diện từ đầu

| Bước | Làm gì?                    | Viết gì?                                                   | Kết quả cần đạt                      |
| ---- | -------------------------- | ---------------------------------------------------------- | ------------------------------------ |
| 1    | Xác định yêu cầu giao diện | Liệt kê người dùng, chức năng, thông tin cần hiển thị      | Biết chính xác màn hình cần có gì    |
| 2    | Phác thảo bố cục           | Chia màn hình thành Header, Sidebar, Main Content, Form... | Hình dung được vị trí các thành phần |
| 3    | Xác định component         | Chia giao diện thành các component React                   | Biết cần tạo những file nào          |
| 4    | Xây dựng layout            | Viết Flexbox, Grid, chiều rộng, chiều cao                  | Bố cục tổng thể hoạt động            |
| 5    | Xây dựng giao diện tĩnh    | Viết JSX, sử dụng shadcn/ui và Tailwind                    | Giao diện xuất hiện trên trình duyệt |
| 6    | Hoàn thiện kiểu dáng       | Màu sắc, font chữ, khoảng cách, đường viền                 | Giao diện đồng bộ và dễ nhìn         |
| 7    | Responsive                 | Thêm `sm:`, `md:`, `lg:`                                   | Giao diện thích ứng với màn hình     |
| 8    | Xử lý tương tác            | Mở Dialog, tìm kiếm, phân trang, xác thực Form             | Các nút và biểu mẫu hoạt động        |
| 9    | Kết nối API                | Gọi API, hiển thị dữ liệu thật                             | Giao diện hoạt động với Backend      |
| 10   | Kiểm thử                   | Kiểm tra loading, lỗi, dữ liệu rỗng, quyền truy cập        | Màn hình hoạt động đúng yêu cầu      |
