import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";

export function AdminDashboardPage() {
  return (
    <SidebarInset>
      <SiteHeader title="Tổng quan" />
    </SidebarInset>
  );
}
