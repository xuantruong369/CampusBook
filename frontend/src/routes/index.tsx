import { ForbiddenPage } from "@/components/common/ForbiddenPage";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { RoleGuard } from "@/components/common/RoleGuard";
import { ROUTES, USER_ROLE } from "@/constants";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { LecturerLayout } from "@/layouts/LecturerLayout";
import { RootLayout } from "@/layouts/RootLayout";
import { AdminAccountRequestListPage } from "@/pages/admin/AdminAccountRequestListPage";
import { AdminBookingListPage } from "@/pages/admin/AdminBookingListPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminLecturerListPage } from "@/pages/admin/AdminLecturerListPage";
import { AdminNotificationListPage } from "@/pages/admin/AdminNotificationListPage";
import { AdminRoomListPage } from "@/pages/admin/AdminRoomListPage";
import { AdminSchedulePage } from "@/pages/admin/AdminSchedulePage";
import { AdminStatisticsPage } from "@/pages/admin/AdminStatisticsPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RequestAccountPage } from "@/pages/auth/RequestAccountPage";
import BookingsPage from "@/pages/lecturer/BookingsPage";
import { LecturerBookingCreatePage } from "@/pages/lecturer/LecturerBookingCreatePage";
import { LecturerDashboardPage } from "@/pages/lecturer/LecturerDashboardPage";
import { MyBookingListPage } from "@/pages/lecturer/LecturerMyBookingListPage";
import { LecturerNotificationsPage } from "@/pages/lecturer/LecturerNotificationsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { Page } from "@/test/Page";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: <LoginPage />,
          },
          {
            path: ROUTES.REQUEST_ACCOUNT,
            element: <RequestAccountPage />,
          },
        ],
      },

      {
        path: ROUTES.FORBIDDEN,
        element: <ForbiddenPage />,
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <RoleGuard allowedRole={USER_ROLE.LECTURER} />,
            children: [
              {
                element: <LecturerLayout />,
                children: [
                  {
                    path: ROUTES.LECTURER.HOME,
                    element: <LecturerDashboardPage />,
                  },
                  {
                    path: ROUTES.LECTURER.BOOKINGS.CREATE,
                    element: <LecturerBookingCreatePage />,
                  },
                  {
                    path: ROUTES.LECTURER.BOOKINGS.LIST,
                    element: <MyBookingListPage />,
                  },
                  {
                    path: ROUTES.LECTURER.NOTIFICATIONS,
                    element: <LecturerNotificationsPage />,
                  },
                  {
                    path: "/table",
                    element: <Page />,
                  },
                  {
                    path: "/booking",
                    element: <BookingsPage />,
                  },
                ],
              },
            ],
          },

          {
            element: <RoleGuard allowedRole={USER_ROLE.ADMIN} />,
            children: [
              {
                element: <AdminLayout />,
                children: [
                  {
                    path: ROUTES.ADMIN.HOME,
                    element: <AdminDashboardPage />,
                  },
                  {
                    path: ROUTES.ADMIN.ACCOUNT_REQUESTS.LIST,
                    element: <AdminAccountRequestListPage />,
                  },
                  {
                    path: ROUTES.ADMIN.LECTURERS,
                    element: <AdminLecturerListPage />,
                  },
                  {
                    path: ROUTES.ADMIN.BOOKINGS.LIST,
                    element: <AdminBookingListPage />,
                  },
                  {
                    path: ROUTES.ADMIN.SCHEDULE,
                    element: <AdminSchedulePage />,
                  },
                  {
                    path: ROUTES.ADMIN.ROOMS.LIST,
                    element: <AdminRoomListPage />,
                  },
                  {
                    path: ROUTES.ADMIN.STATISTICS,
                    element: <AdminStatisticsPage />,
                  },
                  {
                    path: ROUTES.ADMIN.NOTIFICATIONS,
                    element: <AdminNotificationListPage />,
                  },
                ],
              },
            ],
          },
        ],
      },

      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
