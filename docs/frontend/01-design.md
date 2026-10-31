# Frontend Design

## 1. Tổng quan

Frontend CampusBook là ứng dụng web cho phép giảng viên đăng ký sử dụng phòng học và cho phép quản trị viên quản lý, phê duyệt các yêu cầu đặt phòng.

Frontend giao tiếp với Backend thông qua REST API.

## 2. Công nghệ sử dụng

| Công nghệ       | Mục đích                    |
| --------------- | --------------------------- |
| React           | Xây dựng giao diện          |
| TypeScript      | Kiểm soát kiểu dữ liệu      |
| Vite            | Build và development server |
| React Router    | Điều hướng                  |
| Axios           | Gọi REST API                |
| React Hook Form | Quản lý form                |
| Zod             | Validation                  |
| Zustand         | Quản lý state dùng chung    |
| Tailwind CSS    | Styling                     |
| shadcn/ui       | UI components               |
| Lucide React    | Icons                       |

## 3. Kiến trúc Frontend

```text
src/
├── assets/
│   ├── images/
│   └── icons/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── features/
│   └── ui/
│
├── pages/
│   ├── auth/
│   ├── lecturer/
│   └── admin/
│
├── services/
├── config/
├── stores/
├── lib/
├── hooks/
├── schemas/
├── types/
├── utils/
├── constants/
├── routes/
├── layouts/
├── App.tsx
├── main.tsx
└── index.css
```

| Folder/File            | Chức năng                                                             |
| ---------------------- | --------------------------------------------------------------------- |
| `assets/images/`       | Chứa hình ảnh của dự án                                               |
| `assets/icons/`        | Chứa các icon tự tạo hoặc file SVG                                    |
| `components/common/`   | Chứa các component dùng chung trong nhiều chức năng                   |
| `components/layout/`   | Chứa các component cấu tạo nên giao diện chung của hệ thống           |
| `components/ui/`       | Chứa các component UI cơ bản có thể tái sử dụng                       |
| `components/features/` | Chứa component thuộc riêng một nghiệp vụ                              |
| `config/`              |                                                                       |
| `pages/auth/`          | Chứa các trang liên quan đến xác thực tài khoản                       |
| `pages/lecturer/`      | Chứa các trang dành cho Giảng viên                                    |
| `pages/admin/`         | Chứa các trang dành cho Cán bộ quản lý                                |
| `services/`            | Chứa logic gọi API đến Backend                                        |
| `stores/`              | Chứa Global State của ứng dụng                                        |
| `hooks/`               | Chỉ tạo Custom Hook khi có logic cần tái sử dụng                      |
| `schemas/`             | Chứa các schema validation                                            |
| `types/`               | Chứa các TypeScript Type và Interface dùng chung                      |
| `utils/`               | Chứa các hàm tiện ích thuần túy                                       |
| `constants/`           | Chứa các giá trị cố định dùng chung                                   |
| `routes/`              | Chứa cấu hình các route của ứng dụng                                  |
| `layouts/`             | Chứa các khung giao diện lớn, quyết định cách các Page được bao quanh |
| `lib/`                 |                                                                       |
| `App.tsx`              | Đây là component gốc của ứng dụng                                     |
| `index.css`            |                                                                       |
| `main.tsx`             | Đây là điểm khởi đầu đầu tiên của ứng dụng React                      |

## 4. Cấu trúc thư mục

## 5. Người dùng và quyền truy cập

## 6. Danh sách màn hình

## 7. Route

## 8. Chức năng từng màn hình

## 9. Luồng người dùng

## 10. Quảng lý trạng thái

## 11. Sơ đồ kiến trúc
