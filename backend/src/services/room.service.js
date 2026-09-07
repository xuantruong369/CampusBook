import { findRooms } from "../repositories/room.repository.js";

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