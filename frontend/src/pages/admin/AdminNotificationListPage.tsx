import { useEffect, useState } from "react";
import {
  Bell,
  BellRing,
  CalendarCheck,
  CalendarX,
  Check,
  ChevronLeft,
  ChevronRight,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { notificationService } from "@/services/notification.service";
import type { NotificationItem } from "@/types/api/notification";

const PAGE_SIZE = 10;

const notificationTypeConfig: Record<
  string,
  { label: string; icon: typeof Bell; color: string }
> = {
  BOOKING_REQUESTED: {
    label: "Yêu cầu đặt phòng",
    icon: BellRing,
    color: "text-sky-600 bg-sky-100 dark:bg-sky-950/50",
  },
  BOOKING_APPROVED: {
    label: "Đặt phòng được duyệt",
    icon: CalendarCheck,
    color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-950/50",
  },
  BOOKING_REJECTED: {
    label: "Đặt phòng bị từ chối",
    icon: CalendarX,
    color: "text-red-600 bg-red-100 dark:bg-red-950/50",
  },
  BOOKING_CANCELLED: {
    label: "Đặt phòng đã hủy",
    icon: CalendarX,
    color: "text-slate-600 bg-slate-100 dark:bg-slate-900",
  },
  ACCOUNT_APPROVED: {
    label: "Tài khoản được duyệt",
    icon: UserRoundCheck,
    color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-950/50",
  },
  ACCOUNT_REJECTED: {
    label: "Tài khoản bị từ chối",
    icon: UserRoundX,
    color: "text-red-600 bg-red-100 dark:bg-red-950/50",
  },
  ACCOUNT_REQUESTED: {
    label: "Yêu cầu tài khoản",
    icon: BellRing,
    color: "text-amber-600 bg-amber-100 dark:bg-amber-950/50",
  },
};

const formatNotificationDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Thời gian không xác định";
  }

  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function AdminNotificationListPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isReadFilter, setIsReadFilter] = useState(false);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotificationId, setLoadingNotificationId] = useState<
    string | null
  >(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedQueryKey, setLoadedQueryKey] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<{
    key: string;
    message: string;
  } | null>(null);

  const queryKey = `${isReadFilter}:${page}:${reloadKey}`;
  const isLoading = loadedQueryKey !== queryKey;
  const errorMessage =
    requestError?.key === queryKey ? requestError.message : null;

  useEffect(() => {
    let isActive = true;

    const fetchNotifications = async () => {
      try {
        const [listResponse, unreadCountResponse] = await Promise.all([
          notificationService.getNotifications({
            page,
            limit: PAGE_SIZE,
            isRead: isReadFilter,
          }),
          isReadFilter
            ? notificationService.getNotifications({
                page: 1,
                limit: 1,
                isRead: false,
              })
            : Promise.resolve(null),
        ]);

        if (!listResponse.success || !listResponse.data) {
          throw new Error("Notification response did not contain data");
        }

        if (
          unreadCountResponse &&
          (!unreadCountResponse.success || !unreadCountResponse.data)
        ) {
          throw new Error("Unread notification response did not contain data");
        }

        if (isActive) {
          setNotifications(listResponse.data.items);
          setTotalItems(listResponse.data.pagination.totalItems);
          setUnreadCount(
            unreadCountResponse?.data?.pagination.totalItems ??
              listResponse.data.pagination.totalItems,
          );
          setRequestError(null);
        }
      } catch (error) {
        console.error("Failed to load admin notifications:", error);

        if (isActive) {
          setRequestError({
            key: queryKey,
            message: "Không thể tải thông báo. Vui lòng thử lại.",
          });
        }
      } finally {
        if (isActive) {
          setLoadedQueryKey(queryKey);
        }
      }
    };

    void fetchNotifications();

    return () => {
      isActive = false;
    };
  }, [isReadFilter, page, queryKey]);

  const handleMarkAsRead = async (notification: NotificationItem) => {
    setLoadingNotificationId(notification.id);

    try {
      const response = await notificationService.notificationRead(
        notification.id,
      );

      if (!response.success || !response.data?.isRead) {
        throw new Error("Notification was not marked as read");
      }

      setUnreadCount((count) => Math.max(0, count - 1));

      if (!isReadFilter && notifications.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setReloadKey((key) => key + 1);
      }
    } catch (error) {
      console.error("Failed to mark admin notification as read:", error);
      setRequestError({
        key: queryKey,
        message: "Không thể đánh dấu đã đọc. Vui lòng thử lại.",
      });
    } finally {
      setLoadingNotificationId(null);
    }
  };

  const handleFilterChange = (nextIsRead: boolean) => {
    setIsReadFilter(nextIsRead);
    setPage(1);
  };

  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  return (
    <SidebarInset>
      <SiteHeader title="Thông báo" />

      <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Thông báo quản trị
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Theo dõi các cập nhật được gửi đến tài khoản quản trị của bạn.
            </p>
          </div>

          <Badge variant="outline" className="w-fit gap-1.5 px-3 py-1">
            <Bell className="size-3.5" />
            {unreadCount} chưa đọc
          </Badge>
        </section>

        <Card>
          <CardHeader className="flex flex-col gap-4 border-b sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <BellRing className="size-5 text-primary" />
              Hộp thư thông báo
            </CardTitle>

            <div className="flex gap-2" aria-label="Lọc thông báo">
              <Button
                size="sm"
                variant={!isReadFilter ? "default" : "outline"}
                onClick={() => handleFilterChange(false)}
              >
                Chưa đọc
                <span className="ml-1 tabular-nums">({unreadCount})</span>
              </Button>
              <Button
                size="sm"
                variant={isReadFilter ? "default" : "outline"}
                onClick={() => handleFilterChange(true)}
              >
                Đã đọc
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {errorMessage && (
              <p
                role="alert"
                className="mx-5 mt-5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {errorMessage}
              </p>
            )}

            {isLoading ? (
              <div className="py-16 text-center text-sm text-muted-foreground">
                Đang tải thông báo...
              </div>
            ) : errorMessage && notifications.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  Không thể hiển thị danh sách thông báo.
                </p>
                <Button
                  className="mt-4"
                  variant="outline"
                  size="sm"
                  onClick={() => setReloadKey((key) => key + 1)}
                >
                  Thử tải lại
                </Button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-16 text-center">
                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
                  <Bell className="size-6 text-muted-foreground" />
                </div>
                <h2 className="font-medium">
                  {isReadFilter
                    ? "Chưa có thông báo đã đọc"
                    : "Bạn đã xem hết thông báo"}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {isReadFilter
                    ? "Các thông báo bạn đã đọc sẽ xuất hiện tại đây."
                    : "Thông báo mới dành cho tài khoản quản trị sẽ được hiển thị tại đây."}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {notifications.map((notification) => {
                  const config =
                    notificationTypeConfig[notification.type] ?? {
                      label: "Thông báo",
                      icon: Bell,
                      color: "text-primary bg-primary/10 dark:bg-primary/20",
                    };
                  const Icon = config.icon;

                  return (
                    <article
                      key={notification.id}
                      className={`flex gap-4 px-5 py-5 transition-colors hover:bg-muted/30 ${
                        notification.isRead ? "" : "bg-primary/[0.03]"
                      }`}
                    >
                      <div
                        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${config.color}`}
                      >
                        <Icon className="size-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-medium">{notification.title}</h2>
                          {!notification.isRead && (
                            <span
                              className="size-2 rounded-full bg-primary"
                              aria-label="Chưa đọc"
                            />
                          )}
                        </div>

                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {notification.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <Badge variant="secondary">{config.label}</Badge>
                          <time
                            dateTime={notification.createdAt}
                            className="text-xs text-muted-foreground"
                          >
                            {formatNotificationDate(notification.createdAt)}
                          </time>
                        </div>
                      </div>

                      {!notification.isRead && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="shrink-0 self-center"
                          disabled={loadingNotificationId === notification.id}
                          onClick={() => void handleMarkAsRead(notification)}
                          aria-label={`Đánh dấu đã đọc: ${notification.title}`}
                        >
                          <Check className="size-4 sm:mr-1.5" />
                          <span className="hidden sm:inline">
                            {loadingNotificationId === notification.id
                              ? "Đang lưu..."
                              : "Đánh dấu đã đọc"}
                          </span>
                        </Button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </CardContent>

          {!isLoading && totalItems > 0 && (
            <div className="flex items-center justify-between border-t px-5 py-3">
              <p className="text-sm text-muted-foreground">
                Trang {page} / {totalPages} · {totalItems} thông báo
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  aria-label="Trang trước"
                >
                  <ChevronLeft />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  aria-label="Trang tiếp theo"
                >
                  <ChevronRight />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>
    </SidebarInset>
  );
}
