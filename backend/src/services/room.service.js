import {
  findRooms,
  countRooms,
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