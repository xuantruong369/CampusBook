import { findRooms,findRoomById, } from "../repositories/room.repository.js";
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