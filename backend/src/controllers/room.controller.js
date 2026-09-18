import { 
  getRooms,
  getRoomDetail as getRoomDetailService, } from "../services/room.service.js";

export const getRoomList = async (req, res, next) => {
  try {
    const result = await getRooms(req.query);

    return res.status(200).json({
      success: true,
      message: "Rooms retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const getRoomDetail = async (req, res, next) => {
  try {
    const result = await getRoomDetailService(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Room retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};