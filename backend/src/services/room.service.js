import {
  findRooms,
  countRooms,
  findRoomDetailById,
} from "../repositories/room.repository.js";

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