import * as lecturerService from "../services/lecturer.service.js";

export const getLecturersController = async (req, res, next) => {
  try {
    const result = await lecturerService.getLecturers(req.query);

    return res.status(200).json({
      success: true,
      message: "Admin retrieved the lecturer list successfully",
      data: {
        items: result.data,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateLecturerStatus = async (req, res, next) => {
  try {
    const result = await lecturerService.updateLecturerStatus(
      req.params.id,
      req.body.status,
    );

    return res.status(200).json({
      success: true,
      message: "Lecturer account status updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getLecturerCountsController = async (req, res, next) => {
  try {
    const data = await lecturerService.getLecturerCounts();

    return res.status(200).json({
      success: true,
      message: "Lecturer counts retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
