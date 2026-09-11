import { roomSchema, roomIdSchema,createRoomSchema,} from "../validators/room.validator.js";
import { getRoomList, getRoomById,createRoom as createRoomService, } from "../services/room.service.js";

export const getRooms = async (req, res, next) => {
  try {
    const result = roomSchema.safeParse(req.query);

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

export const getRoomDetail = async (req, res, next) => {
  try {
    const result = roomIdSchema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
        data: null,
      });
    }

    const room = await getRoomById(result.data.id);

    return res.status(200).json({
      success: true,
      message: "Room retrieved successfully",
      data: room,
    });
  } catch (error) {
    next(error);
  }
};
export const createRoom = async (req, res, next) => {
  try {
    const result = createRoomSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
      });
    }

    const room = await createRoomService(result.data);

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: room,
    });
  } catch (error) {
    next(error);
  }
};