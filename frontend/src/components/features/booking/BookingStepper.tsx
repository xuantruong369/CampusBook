import {
  CalendarDays,
  Check,
  CheckCircle2,
  DoorOpen,
  Info,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
export type BookingStep = 1 | 2 | 3 | 4;
interface Props {
  step: BookingStep;
}
const steps = ["Thời gian", "Chọn phòng", "Thông tin", "Xác nhận"] as const;
function StepIcon({ step }: { step: number }) {
  if (step === 1) return <CalendarDays size={18} />;
  if (step === 2) return <DoorOpen size={18} />;
  if (step === 3) return <Info size={18} />;
  return <CheckCircle2 size={18} />;
}
export function BookingStepper({ step }: Props) {
  return (
    <Card className="mb-6">
      {" "}
      <CardContent className="p-6">
        {" "}
        {/* Container bọc ngoài cùng để gom cụm và căn giữa các bước */}{" "}
        <div className="mx-auto flex w-full max-w-2xl justify-between items-start">
          {" "}
          {steps.map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const completed = step > number;
            return (
              <div
                key={label}
                className="relative flex flex-1 flex-col items-center group"
              >
                {" "}
                {/* Sửa lỗi đường nối: Dùng thuộc tính w-[calc(100%-2.5rem)] và căn dịch chuyển để nối chính xác tâm của 2 hình tròn */}{" "}
                {index > 0 && (
                  <div
                    className={`absolute right-[calc(50%+1.25rem)] top-5 h-0.5 w-[calc(100%-2.5rem)] transition-colors duration-300 ${completed ? "bg-primary" : "bg-slate-100"}`}
                  />
                )}{" "}
                {/* Vòng tròn bọc icon */}{" "}
                <div
                  className={`relative z-10 flex size-10 items-center justify-center rounded-full border font-semibold transition-all duration-300 ${active ? "border-primary bg-primary text-primary-foreground ring-4 ring-primary/10 shadow-sm" : completed ? "border-primary bg-primary text-primary-foreground" : "border-slate-200 bg-white text-slate-400"}`}
                >
                  {" "}
                  {completed ? (
                    <Check size={18} className="stroke-[3]" />
                  ) : (
                    <StepIcon step={number} />
                  )}{" "}
                </div>{" "}
                {/* Nhãn chữ tên bước phía dưới */}{" "}
                <span
                  className={`mt-3 max-w-[120px] text-center text-xs font-medium transition-colors duration-300 sm:text-sm ${active ? "text-slate-900 font-semibold" : completed ? "text-primary" : "text-slate-400"}`}
                >
                  {" "}
                  {label}{" "}
                </span>{" "}
              </div>
            );
          })}{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}
