import {
  findRooms,
  countRooms,
  findRoomDetailById,
  findLocationById,
  findFloorById,
  createFacility,
  findRoomById,
  findRoomByCode,
  updateFacility,
  deactivateFacility,
  findFacilityById,
  findFacilityByCode,
  findFutureBookingsForCancellation,
  cancelBooking,
  createNotifications,
  findFacilityForDelete,
  cancelBookings,
  createBookingCancelledNotifications,
} from "../repositories/room.repository.js";
import ApiError from "../errors/ApiError.js";
import { FacilityStatus } from "@prisma/client";
import prisma from "../config/database.js";

export const getRooms = async ({ page, limit, keyword, status }) => {
  const skip = (page - 1) * limit;

  const [rooms, total] = await Promise.all([
    findRooms({
      keyword,
      status,
      skip,
      take: limit,
    }),

    countRooms({
      keyword,
      status,
    }),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    rooms,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const getRoomDetail = async (id) => {
  const room = await findRoomDetailById(id);

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  return {
    id: room.id,
    code: room.code,
    name: room.name,
    type: room.type,
    capacity: room.capacity,
    bookingType: room.bookingType,
    status: room.status,
    description: room.description,

    location: room.location
      ? {
          id: room.location.id,
          code: room.location.code,
          name: room.location.name,
          type: room.location.type,
          status: room.location.status,
          description: room.location.description,
        }
      : null,

    floor: room.floor
      ? {
          id: room.floor.id,
          floorNumber: room.floor.floorNumber,
        }
      : null,

    equipments: room.equipmentItems.map((item) => ({
      id: item.equipment.id,
      name: item.equipment.name,
      quantity: item.quantity,
      description: item.equipment.description,
    })),
  };
};

export const createRoom = async (data) => {
  const location = await findLocationById(data.locationId);

  if (!location) {
    throw new ApiError(404, "Location not found");
  }

  if (data.floorId) {
    const floor = await findFloorById(data.floorId);

    if (!floor) {
      throw new ApiError(404, "Floor not found");
    }

    if (floor.locationId !== data.locationId) {
      throw new ApiError(
        400,
        "Floor does not belong to the specified location",
      );
    }
  }

  try {
    return await createFacility(data);
  } catch (error) {
    if (error?.code === "P2002") {
      throw new ApiError(409, "Room code already exists");
    }

    throw error;
  }
};

export const updateRoom = async (id, data) => {
  const facility = await findFacilityById(id);

  if (!facility) {
    throw new ApiError(404, "Room not found");
  }

  const nextLocationId = data.locationId ?? facility.locationId;
  const nextFloorId =
    data.floorId !== undefined ? data.floorId : facility.floorId;

  if (data.locationId !== undefined) {
    const location = await findLocationById(data.locationId);

    if (!location) {
      throw new ApiError(404, "Location not found");
    }
  }

  if (nextFloorId !== null) {
    const floor = await findFloorById(nextFloorId);

    if (!floor) {
      throw new ApiError(404, "Floor not found");
    }

    if (floor.locationId !== nextLocationId) {
      throw new ApiError(400, "Floor does not belong to the selected location");
    }
  }

  if (data.code !== undefined) {
    const duplicatedFacility = await findFacilityByCode(data.code, id);

    if (duplicatedFacility) {
      throw new ApiError(409, "Room code already exists");
    }
  }

  const shouldCancelBookings =
    facility.status === FacilityStatus.ACTIVE &&
    [FacilityStatus.MAINTENANCE, FacilityStatus.INACTIVE].includes(data.status);

  try {
    return await prisma.$transaction(async (tx) => {
      const updatedFacility = await updateFacility(id, data, tx);

      if (!shouldCancelBookings) {
        return updatedFacility;
      }

      const now = new Date();

      const bookings = await findFutureBookingsForCancellation(id, now, tx);

      const notifications = [];

      for (const booking of bookings) {
        const result = await cancelBooking(booking.id, now, tx);

        if (result.count === 1) {
          notifications.push({
            userId: booking.userId,
            type: "BOOKING_CANCELLED",
            title: "Booking bị hủy",
            message:
              `Booking phòng ${updatedFacility.code} ` +
              `vào ${booking.startAt.toISOString()} - ` +
              `${booking.endAt.toISOString()} đã bị hủy ` +
              `do phòng chuyển sang trạng thái ` +
              `${updatedFacility.status}. ` +
              `Vui lòng chọn phòng khác để đặt lại.`,
            referenceId: booking.id,
          });
        }
      }

      if (notifications.length > 0) {
        await createNotifications(notifications, tx);
      }

      return updatedFacility;
    });
  } catch (error) {
    if (error?.code === "P2002") {
      throw new ApiError(409, "Room code already exists");
    }

    throw error;
  }
};

export const deleteRoom = async (id) => {
  const facility = await findFacilityForDelete(id);

  if (!facility) {
    throw new ApiError(404, "Room not found");
  }

  if (facility.status !== "ACTIVE") {
    throw new ApiError(409, "Room is not active");
  }

  return prisma.$transaction(async (tx) => {
    const now = new Date();

    const bookings = await findFutureBookingsForCancellation(id, now, tx);

    const updatedFacility = await deactivateFacility(id, tx);

    if (updatedFacility.count !== 1) {
      throw new ApiError(409, "Room status could not be updated");
    }

    const bookingIds = bookings.map((booking) => booking.id);

    if (bookingIds.length > 0) {
      await cancelBookings(bookingIds, tx);

      console.log("Booking cancel =========================================");

      const notifications = bookings.map((booking) => ({
        userId: booking.userId,
        type: "BOOKING_CANCELLED",
        title: "Booking cancelled",
        message:
          "Your booking has been cancelled because the room is no longer available.",
        referenceId: booking.id,
        isRead: false,
      }));

      await createBookingCancelledNotifications(notifications, tx);

      console.log(
        "Tao bao cao ================================================",
      );
    }

    return {
      roomId: id,
      status: "INACTIVE",
      cancelledBookingCount: bookingIds.length,
    };
  });
};
