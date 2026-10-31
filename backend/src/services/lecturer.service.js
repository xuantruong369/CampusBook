import { UserRole, UserStatus } from "@prisma/client";
import * as lecturerRepo from "../repositories/lecturer.repository.js";
import prisma from "../config/database.js";

export const getLecturers = async (query) => {
  const { page, limit, search, status, department, sortBy, sortOrder } = query;

  const where = {
    role: UserRole.LECTURER,
  };

  if (status !== undefined) {
    where.status = status;
  }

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

export const updateLecturerStatus = async (id, status) => {
  const lecturer = await lecturerRepo.findLecturerById(id);

  if (!lecturer) {
    throw new ApiError(404, "Lecturer not found");
  }

  if (lecturer.status === status) {
    return {
      id: lecturer.id,
      status: lecturer.status,
    };
  }

  return prisma.$transaction(async (tx) => {
    const result = await lecturerRepo.updateLecturerStatus(
      id,
      lecturer.status,
      status,
      tx,
    );

    if (result.count === 0) {
      const currentLecturer = await lecturerRepo.findLecturerById(id, tx);

      if (!currentLecturer) {
        throw new ApiError(404, "Lecturer not found");
      }

      if (currentLecturer.status === status) {
        return {
          id: currentLecturer.id,
          status: currentLecturer.status,
        };
      }

      throw new ApiError(409, "Unable to update lecturer account status");
    }

    if (status === UserStatus.INACTIVE) {
      await lecturerRepo.revokeActiveSessions(id, tx);
    }

    return {
      id,
      status,
    };
  });
};

export const getLecturerCounts = async () => {
  const groupedCounts = await lecturerRepo.countLecturersByStatus();

  const counts = {
    ACTIVE: 0,
    INACTIVE: 0,
    total: 0,
  };

  for (const item of groupedCounts) {
    if (item.status === UserStatus.ACTIVE) {
      counts.ACTIVE = item._count._all;
    }

    if (item.status === UserStatus.INACTIVE) {
      counts.INACTIVE = item._count._all;
    }
  }

  counts.total = counts.ACTIVE + counts.INACTIVE;

  return counts;
};
