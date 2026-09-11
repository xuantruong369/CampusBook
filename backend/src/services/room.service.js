import {findRooms,
        findRoomById,
        findLocationById,
        findFloorById,
        createFacility, } from "../repositories/room.repository.js";
import ApiError from "../errors/ApiError.js";

export const getRoomList = async ({
  page,
  limit,
  keyword,
  status,
}) => {
  const skip = (page - 1) * limit;

  const { rooms, total } = await findRooms({
    skip,
    take: limit,
    keyword,
    status,
  });

  return {
    rooms,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getRoomById = async (id) => {
  const room = await findRoomById(id);

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  return room;
};
export const createRoom = async ({
  locationId,
  floorId,
  code,
  name,
  type,
  capacity,
  bookingType,
  description,
}) => {
  const location = await findLocationById(locationId);

  if (!location) {
    throw new ApiError(404, "Location not found");
  }

  if (floorId) {
    const floor = await findFloorById(floorId);

    if (!floor) {
      throw new ApiError(404, "Floor not found");
    }

    if (floor.locationId !== locationId) {
      throw new ApiError(
        400,
        "Floor does not belong to the specified location",
      );
    }
  }

  try {
    const room = await createFacility({
      locationId,
      floorId: floorId ?? null,
      code,
      name,
      type,
      capacity: capacity ?? null,
      bookingType: bookingType ?? "AUTO",
      status: "ACTIVE",
      description: description ?? null,
    });

    return room;
  } catch (error) {
    if (error?.code === "P2002") {
      throw new ApiError(409, "Room code already exists");
    }

    throw error;
  }
};