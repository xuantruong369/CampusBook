import { SidebarInset } from "@/components/ui/sidebar";
import { columns, type Payment } from "./columns";
import { DataTable } from "./data-table";
import { SiteHeader } from "@/components/site-header";

function getData(): Payment[] {
  // Fetch data from your API here.
  return [
    {
      id: "PAY-001",
      amount: 1250000,
      status: "success",
      email: "nguyenvana@example.com",
    },
    {
      id: "PAY-002",
      amount: 450000,
      status: "pending",
      email: "tranventhic@example.com",
    },
    {
      id: "PAY-003",
      amount: 3200000,
      status: "processing",
      email: "lehoangb@example.com",
    },
    {
      id: "PAY-004",
      amount: 890000,
      status: "failed",
      email: "phamminhd@example.com",
    },
    {
      id: "PAY-005",
      amount: 150000,
      status: "success",
      email: "vuongthie@example.com",
    },
    {
      id: "PAY-006",
      amount: 2100000,
      status: "success",
      email: "hoanglanf@example.com",
    },
    {
      id: "PAY-007",
      amount: 670000,
      status: "pending",
      email: "doantrungg@example.com",
    },
    {
      id: "PAY-008",
      amount: 1350000,
      status: "failed",
      email: "buithih@example.com",
    },
    {
      id: "PAY-009",
      amount: 950000,
      status: "success",
      email: "nguyenvanf@example.com",
    },
    {
      id: "PAY-010",
      amount: 5400000,
      status: "processing",
      email: "tranthij@example.com",
    },
    {
      id: "PAY-011",
      amount: 180000,
      status: "success",
      email: "lequangk@example.com",
    },
    {
      id: "PAY-012",
      amount: 720000,
      status: "pending",
      email: "phamvanl@example.com",
    },
    {
      id: "PAY-013",
      amount: 4300000,
      status: "success",
      email: "vuthim@example.com",
    },
    {
      id: "PAY-014",
      amount: 260000,
      status: "failed",
      email: "hoangvann@example.com",
    },
    {
      id: "PAY-015",
      amount: 1150000,
      status: "processing",
      email: "dangthio@example.com",
    },
    {
      id: "PAY-016",
      amount: 880000,
      status: "success",
      email: "buiquangp@example.com",
    },
    {
      id: "PAY-017",
      amount: 350000,
      status: "pending",
      email: "nguyenthis@example.com",
    },
    {
      id: "PAY-018",
      amount: 1950000,
      status: "success",
      email: "tranquangt@example.com",
    },
    {
      id: "PAY-019",
      amount: 620000,
      status: "failed",
      email: "lethiu@example.com",
    },
    {
      id: "PAY-020",
      amount: 2750000,
      status: "success",
      email: "phamminhv@example.com",
    },
  ];
}

export function Page() {
  const data = getData();

  return (
    <SidebarInset>
      <SiteHeader title="Đặt phòng" />
      <div className="p-4">
        <DataTable columns={columns} data={data} />
      </div>
    </SidebarInset>
  );
}
