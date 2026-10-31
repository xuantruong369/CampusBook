import { CalendarWithTime } from "@/components/common/CalendarWithTime";
import { Button } from "@/components/ui/button";

export function BookingTimeStep() {
  return (
    <div className="flex flex-col gap-2">
      <CalendarWithTime />
      <div className="grid grid-cols-2 gap-2">
        <Button>Ca 1</Button>
        <Button>Ca 2</Button>
        <Button>Ca 3</Button>
        <Button>Ca 4</Button>
        <Button>Ca 5</Button>
        <Button>Ca 6</Button>
      </div>
    </div>
  );
}
