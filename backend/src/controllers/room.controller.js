import { 
  getRooms,
  getRoomDetail as getRoomDetailService,
  createRoom as createRoomService,
  updateRoom as updateRoomService,
  deleteRoom as deleteRoomService } from "../services/room.service.js";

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
export const createRoom = async (req, res, next) => {
  try {
    const room = await createRoomService(req.body);

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: room,
    });
  } catch (error) {
    next(error);
  }
};
export const updateRoom = async (req, res, next) => {
  try {
    const room = await updateRoomService(
      req.params.id,
      req.body,
    );

    return res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: room,
    });
  } catch (error) {
    next(error);
  }
};
export const deleteRoom = async (req, res, next) => {
  try {
    const room = await deleteRoomService(
      req.params.id,
    );

    return res.status(200).json({
      success: true,
      message: "Room deleted successfully",
      data: {
        id: room.id,
      },
    });
  } catch (error) {
    next(error);
  }
};
