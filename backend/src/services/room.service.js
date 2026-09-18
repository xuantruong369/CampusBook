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
} from "../repositories/room.repository.js";
import ApiError from "../errors/ApiError.js";

export const getRooms = async ({
  page,
  limit,
  keyword,
  status,
}) => {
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
  const currentRoom = await findRoomById(id);

  if (!currentRoom) {
    throw new ApiError(404, "Room not found");
  }

  const finalLocationId =
    data.locationId !== undefined
      ? data.locationId
      : currentRoom.locationId;

  if (data.locationId !== undefined) {
    const location = await findLocationById(data.locationId);

    if (!location) {
      throw new ApiError(404, "Location not found");
    }
  }

  const finalFloorId =
    data.floorId !== undefined
      ? data.floorId
      : currentRoom.floorId;

  if (finalFloorId !== null) {
    const floor = await findFloorById(finalFloorId);

    if (!floor) {
      throw new ApiError(404, "Floor not found");
    }

    if (floor.locationId !== finalLocationId) {
      throw new ApiError(
        400,
        "Floor does not belong to the specified location",
      );
    }
  }

  if (data.code !== undefined) {
    const normalizedCode = data.code.trim();

    const existingRoom = await findRoomByCode(
      normalizedCode,
      id,
    );

    if (existingRoom) {
      throw new ApiError(
        409,
        "Room code already exists",
      );
    }
  }

  const updateData = {};

  if (data.locationId !== undefined) {
    updateData.locationId = data.locationId;
  }

  if (data.floorId !== undefined) {
    updateData.floorId = data.floorId;
  }

  if (data.code !== undefined) {
    updateData.code = data.code.trim();
  }

  if (data.name !== undefined) {
    updateData.name = data.name.trim();
  }

  if (data.type !== undefined) {
    updateData.type = data.type;
  }

  if (data.capacity !== undefined) {
    updateData.capacity = data.capacity;
  }

  if (data.bookingType !== undefined) {
    updateData.bookingType = data.bookingType;
  }

  if (data.status !== undefined) {
    updateData.status = data.status;
  }

  if (data.description !== undefined) {
    updateData.description = data.description;
  }

  try {
    return await updateFacility(id, updateData);
  } catch (error) {
    if (error?.code === "P2002") {
      throw new ApiError(
        409,
        "Room code already exists",
      );
    }

    if (error?.code === "P2025") {
      throw new ApiError(404, "Room not found");
    }

    throw error;
  }
};
export const deleteRoom = async (id) => {

  const existingRoom = await findFacilityById(id);

  if (!existingRoom) {
    throw new ApiError(404, "Room not found");
  }

  if (existingRoom.status === "INACTIVE") {
    throw new ApiError(
      409,
      "Room is already inactive",
    );
  }

  try {
    return await deactivateFacility(id);
  } catch (error) {
    if (error?.code === "P2025") {
      throw new ApiError(404, "Room not found");
    }

    throw error;
  }
};