import { roomListSchema } from "../validators/room.validator.js";
import { getRoomList } from "../services/room.service.js";

export const getRooms = async (req, res, next) => {
  try {
    const result = roomListSchema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
      });
    }

    const data = await getRoomList(result.data);

    return res.status(200).json({
      success: true,
      message: "Rooms retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};