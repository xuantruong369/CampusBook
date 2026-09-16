import prisma from "../config/database.js";
import { NotificationType, UserRole } from "@prisma/client";

export const findFacilityById = (facilityId) => {
  return prisma.facility.findUnique({
    where: {
      id: facilityId,
    },
  });
};

export const findOverlappingBooking = ({
  facilityId,
  startAt,
  endAt,
}) => {
  return prisma.booking.findFirst({
    where: {
      facilityId,
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
      startAt: {
        lt: endAt,
      },
      endAt: {
        gt: startAt,
      },
    },
  });
};

export const createBookingWithNotification = async (data) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Tạo booking
    const booking = await tx.booking.create({
      data,
    });

    // 2. Lấy danh sách Admin
    const admins = await tx.user.findMany({
      where: {
        role: UserRole.ADMIN,
      },
      select: {
        id: true,
      },
    });

    // 3. Tạo notification cho từng Admin
    if (admins.length > 0) {
      await tx.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.id,
          type: NotificationType.ACCOUNT_REQUESTED,
          title: "New booking request",
          message: "A new booking request is waiting for approval.",
          referenceId: booking.id,
        })),
      });
    }

    return booking;
  });
};

export const findBookingsByUserId = (userId) => {
  return prisma.booking.findMany({
    where: {
      userId,
    },
    include: {
      facility: {
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          location: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const findAllBookings = () => {
  return prisma.booking.findMany({
    include: {
      user: {
        select: {
          id: true,
          employeeCode: true,
          fullName: true,
          email: true,
        },
      },
      facility: {
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          location: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const findBookingById = (bookingId) => {
  return prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
    include: {
      user: {
        select: {
          id: true,
          employeeCode: true,
          fullName: true,
          email: true,
          department: true,
        },
      },
      facility: {
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          capacity: true,
          location: {
            select: {
              name: true,
            },
          },
          floor: {
            select: {
              floorNumber: true,
            },
          },
        },
      },
      approver: {
        select: {
          id: true,
          fullName: true,
          employeeCode: true,
        },
      },
    },
  });
};

export const updateBookingApproval = (
  bookingId,
  approvedBy,
  db = prisma,
) => {
  return db.booking.update({
    where: { id: bookingId },
    data: {
      status: "CONFIRMED",
      approvedBy,
      approvedAt: new Date(),
    },
  });
};

export const createNotification = (data, db = prisma) => {
  return db.notification.create({
    data,
  });
};