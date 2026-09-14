import { getLecturers } from "../services/lecturer.service.js";

export const getLecturersController = async (req, res, next) => {
  try {
    const result = await getLecturers(req.query);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
