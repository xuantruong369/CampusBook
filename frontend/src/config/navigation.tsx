// src/config/navigation.tsx
import {
  Bell,
  CalendarPlus,
  CalendarCheck,
  LayoutDashboard,
  UserRoundCheck,
  Users,
  ClipboardCheck,
  CalendarRange,
  DoorOpen,
  ChartNoAxesCombined,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { type NavItem } from "@/components/app-sidebar";

// Menu dành cho Giảng viên (Lecturer)
export const LECTURER_NAVIGATION: NavItem[] = [
  { title: "Tổng quan", url: ROUTES.LECTURER.HOME, icon: <LayoutDashboard /> },
  {
    title: "Đặt phòng",
    url: ROUTES.LECTURER.BOOKINGS.CREATE,
    icon: <CalendarPlus />,
  },
  {
    title: "Lịch đặt phòng",
    url: ROUTES.LECTURER.BOOKINGS.LIST,
    icon: <CalendarCheck />,
  },
  { title: "Thông báo", url: ROUTES.LECTURER.NOTIFICATIONS, icon: <Bell /> },
];

// Menu dành cho Quản trị viên (Admin)
export const ADMIN_NAVIGATION: NavItem[] = [
  { title: "Tổng quan", url: ROUTES.ADMIN.HOME, icon: <LayoutDashboard /> },
  {
    title: "Yêu cầu cấp tài khoản",
    url: ROUTES.ADMIN.ACCOUNT_REQUESTS.LIST,
    icon: <UserRoundCheck />,
  },
  {
    title: "Quản lý giảng viên",
    url: ROUTES.ADMIN.LECTURERS,
    icon: <Users />,
  },
  {
    title: "Quản lý đặt phòng",
    url: ROUTES.ADMIN.BOOKINGS.LIST,
    icon: <ClipboardCheck />,
  },
  {
    title: "Lịch sử dụng phòng",
    url: ROUTES.ADMIN.SCHEDULE,
    icon: <CalendarRange />,
  },
  {
    title: "Quản lý phòng",
    url: ROUTES.ADMIN.ROOMS.LIST,
    icon: <DoorOpen />,
  },
  {
    title: "Thống kê",
    url: ROUTES.ADMIN.STATISTICS,
    icon: <ChartNoAxesCombined />,
  },
  {
    title: "Thông báo",
    url: ROUTES.ADMIN.NOTIFICATIONS,
    icon: <Bell />,
  },
];
