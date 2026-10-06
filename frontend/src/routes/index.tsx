import { ForbiddenPage } from "@/components/common/ForbiddenPage";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { RoleGuard } from "@/components/common/RoleGuard";
import { ROUTES, USER_ROLE } from "@/constants";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { LecturerLayout } from "@/layouts/LecturerLayout";
import { RootLayout } from "@/layouts/RootLayout";
import { AdminAccountRequestDetailPage } from "@/pages/admin/AdminAccountRequestDetailPage";
import { AdminAccountRequestsPage } from "@/pages/admin/AdminAccountRequestsPage";
import { AdminBookingDetailPage } from "@/pages/admin/AdminBookingDetailPage";
import { AdminBookingsPage } from "@/pages/admin/AdminBookingsPage";
import { AdminChangePasswordPage } from "@/pages/admin/AdminChangePasswordPage";
import { AdminHomePage } from "@/pages/admin/AdminHomePage";
import { AdminLecturersPage } from "@/pages/admin/AdminLecturersPage";
import { AdminNotificationsPage } from "@/pages/admin/AdminNotificationsPage";
import { AdminRoomCreatePage } from "@/pages/admin/AdminRoomCreatePage";
import { AdminRoomDetailPage } from "@/pages/admin/AdminRoomDetailPage";
import { AdminRoomEditPage } from "@/pages/admin/AdminRoomEditPage";
import { AdminRoomsPage } from "@/pages/admin/AdminRoomsPage";
import { AdminSchedulePage } from "@/pages/admin/AdminSchedulePage";
import { AdminStatisticsPage } from "@/pages/admin/AdminStatisticsPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RequestAccountPage } from "@/pages/auth/RequestAccountPage";
import { LecturerBookingCreatePage } from "@/pages/lecturer/LecturerBookingCreatePage";
import { LecturerBookingPage } from "@/pages/lecturer/LecturerBookingPage";
import { LecturerChangePasswordPage } from "@/pages/lecturer/LecturerChangePasswordPage";
import { LecturerHomePage } from "@/pages/lecturer/LecturerHomePage";
import { LecturerNotificationsPage } from "@/pages/lecturer/LecturerNotificationsPage";
import { LecturerRoomDetailPage } from "@/pages/lecturer/LecturerRoomDetailPage";
import { LecturerRoomsPage } from "@/pages/lecturer/LecturerRoomsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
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
                    element: <LecturerHomePage />,
                  },
                  {
                    path: ROUTES.LECTURER.BOOKINGS.LIST,
                    element: <LecturerBookingPage />,
                  },
                  {
                    path: ROUTES.LECTURER.BOOKINGS.CREATE,
                    element: <LecturerBookingCreatePage />,
                  },
                  {
                    path: ROUTES.LECTURER.ROOMS.LIST,
                    element: <LecturerRoomsPage />,
                  },
                  {
                    path: ROUTES.LECTURER.ROOMS.DETAIL(":roomId"),
                    element: <LecturerRoomDetailPage />,
                  },
                  {
                    path: ROUTES.LECTURER.NOTIFICATIONS,
                    element: <LecturerNotificationsPage />,
                  },
                  {
                    path: ROUTES.LECTURER.SETTINGS.PASSWORD,
                    element: <LecturerChangePasswordPage />,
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
                    element: <AdminHomePage />,
                  },
                  {
                    path: ROUTES.ADMIN.ACCOUNT_REQUESTS.LIST,
                    element: <AdminAccountRequestsPage />,
                  },
                  {
                    path: ROUTES.ADMIN.ACCOUNT_REQUESTS.DETAIL(":requestId"),
                    element: <AdminAccountRequestDetailPage />,
                  },
                  {
                    path: ROUTES.ADMIN.BOOKINGS.LIST,
                    element: <AdminBookingsPage />,
                  },
                  {
                    path: ROUTES.ADMIN.BOOKINGS.DETAIL(":bookingId"),
                    element: <AdminBookingDetailPage />,
                  },
                  {
                    path: ROUTES.ADMIN.ROOMS.LIST,
                    element: <AdminRoomsPage />,
                  },
                  {
                    path: ROUTES.ADMIN.ROOMS.CREATE,
                    element: <AdminRoomCreatePage />,
                  },
                  {
                    path: ROUTES.ADMIN.ROOMS.DETAIL(":roomId"),
                    element: <AdminRoomDetailPage />,
                  },
                  {
                    path: ROUTES.ADMIN.ROOMS.EDIT(":roomId"),
                    element: <AdminRoomEditPage />,
                  },
                  {
                    path: ROUTES.ADMIN.LECTURERS,
                    element: <AdminLecturersPage />,
                  },
                  {
                    path: ROUTES.ADMIN.SCHEDULE,
                    element: <AdminSchedulePage />,
                  },
                  {
                    path: ROUTES.ADMIN.STATISTICS,
                    element: <AdminStatisticsPage />,
                  },
                  {
                    path: ROUTES.ADMIN.NOTIFICATIONS,
                    element: <AdminNotificationsPage />,
                  },
                  {
                    path: ROUTES.ADMIN.SETTINGS.PASSWORD,
                    element: <AdminChangePasswordPage />,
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
