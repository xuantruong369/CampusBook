import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ADMIN_NAVIGATION } from "@/config/navigation";
import { Outlet } from "react-router-dom";

export function AdminLayout() {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" navigationItems={ADMIN_NAVIGATION} />
      <Outlet />
    </SidebarProvider>
  );
}
