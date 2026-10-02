import { Calendar } from "@/components/ui/calendar";

export function Rooms() {
  return (
    <div className="grid grid-cols-2">
      <div className="flex flex-col gap-2">
        <Calendar mode="single" className="rounded-lg border" />
        <div className="flex flex-col gap-2">
          <span className="border">Ca 1</span>
          <span>Ca 2</span>
          <span>Ca 3</span>
          <span>Ca 4</span>
          <span>Ca 5</span>
          <span>Ca 6</span>
          <span>Tùy chọn</span>
        </div>
      </div>
      <div className="bg-green-500 p-4 text-white rounded">Cột 2</div>
    </div>
  );
}
