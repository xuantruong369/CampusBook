import { UserRole } from "@prisma/client";
import * as lecturerRepo from "../repositories/lecturer.repository.js";

export const getLecturers = async (query) => {
  const { page, limit, search, status, department, sortBy, sortOrder } = query;

  const where = {
    role: UserRole.LECTURER,
    status,
  };

  if (department !== undefined) {
    where.department = department;
  }

  if (search !== undefined && search.length > 0) {
    where.OR = [
      {
        fullName: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        employeeCode: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  const orderBy = {
    [sortBy]: sortOrder,
  };

  const skip = (page - 1) * limit;

  const [lecturers, totalItems] = await Promise.all([
    lecturerRepo.findLecturers({
      where,
      orderBy,
      skip,
      take: limit,
    }),

    lecturerRepo.countLecturers({
      where,
    }),
  ]);

  const totalPages = Math.ceil(totalItems / limit);

  return {
    data: lecturers,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
    },
  };
};
