import * as lecturerService from "../services/lecturer.service.js";

export const getLecturersController = async (req, res, next) => {
  try {
    const result = await lecturerService.getLecturers(req.query);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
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
