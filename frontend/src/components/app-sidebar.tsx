import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Home,
  BedDouble,
  CalendarRange,
  Hotel,
  Bell,
  User,
  GraduationCap,
  ClipboardCheck,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { Separator } from "./ui/separator";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Trang chủ",
      url: ROUTES.LECTURER.HOME,
      icon: <Home />,
    },
    {
      title: "Đặt phòng",
      url: ROUTES.LECTURER.BOOKINGS.CREATE,
      icon: <BedDouble />,
    },
    {
      title: "Lịch đặt của tôi",
      url: ROUTES.LECTURER.BOOKINGS.LIST,
      icon: <CalendarRange />,
    },
    {
      title: "Danh sách phòng",
      url: ROUTES.LECTURER.ROOMS.LIST,
      icon: <Hotel />,
    },
    {
      title: "Phê duyệt yêu cầu",
      url: ROUTES.LECTURER.NOTIFICATIONS,
      icon: <ClipboardCheck />,
    },
    {
      title: "Tài khoản",
      url: ROUTES.LECTURER.SETTINGS.PASSWORD,
      icon: <User />,
    },
  ],
};
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={<a href="#" />}
            >
              <GraduationCap className="size-5!" />
              <span className="text-base font-semibold">CampusBook</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <Separator />
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
