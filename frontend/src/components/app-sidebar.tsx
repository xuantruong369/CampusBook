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
import { GraduationCap } from "lucide-react";
import { Separator } from "./ui/separator";
import { useAuthStore } from "@/stores/auth.store";

export interface NavItem {
  title: string;
  url: string;
  icon: React.ReactNode;
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  navigationItems: NavItem[];
}

export function AppSidebar({ navigationItems, ...props }: AppSidebarProps) {
  const currentUser = useAuthStore((state) => state.user);
  const mockUser = {
    name: currentUser?.fullName ?? "shadcn",
    email: currentUser?.email ?? "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  };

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
        <NavMain items={navigationItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={mockUser} />
      </SidebarFooter>
    </Sidebar>
  );
}
