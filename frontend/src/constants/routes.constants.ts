export const ROUTES = {
  LOGIN: "/login",
  REQUEST_ACCOUNT: "/request-account",
  FORBIDDEN: "/403",

  LECTURER: {
    HOME: "/lecturer",

    BOOKINGS: {
      LIST: "/lecturer/bookings",
      CREATE: "/lecturer/bookings/create",
    },

    ROOMS: {
      LIST: "/lecturer/rooms",
      DETAIL: (roomId: string) => `/lecturer/rooms/${roomId}`,
    },

    NOTIFICATIONS: "/lecturer/notifications",

    SETTINGS: {
      PASSWORD: "/lecturer/settings/password",
    },
  },

  ADMIN: {
    HOME: "/admin",

    ACCOUNT_REQUESTS: {
      LIST: "/admin/account-requests",
      DETAIL: (requestId: string) => `/admin/account-requests/${requestId}`,
    },

    BOOKINGS: {
      LIST: "/admin/bookings",
      DETAIL: (bookingId: string) => `/admin/bookings/${bookingId}`,
    },

    ROOMS: {
      LIST: "/admin/rooms",
      CREATE: "/admin/rooms/create",
      DETAIL: (roomId: string) => `/admin/rooms/${roomId}`,
      EDIT: (roomId: string) => `/admin/rooms/${roomId}`,
    },

    LECTURERS: "/admin/lecturers",

    SCHEDULE: "/admin/schedule",

    STATISTICS: "/admin/statistics",

    NOTIFICATIONS: "/admin/notifications",

    SETTINGS: {
      PASSWORD: "/admin/settings/password",
    },
  },
} as const;
