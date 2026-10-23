import { Card, CardContent } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

interface RequestStatCardProps {
  title: string;
  count: number;
  icon: LucideIcon;
  iconClassName: string;
  iconBackgroundClassName: string;
}

export function RequestStatCard({
  title,
  count,
  icon: Icon,
  iconClassName,
  iconBackgroundClassName,
}: RequestStatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-semibold">{count}</p>
        </div>

        <div
          className={`rounded-lg p-3 ${iconBackgroundClassName} ${iconClassName}`}
        >
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  );
}
