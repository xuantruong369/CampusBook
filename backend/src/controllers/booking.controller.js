import { rejectBooking, cancelBooking } from "../services/booking.service.js";

export const rejectBookingController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const data = await rejectBooking(id, reason);
    return res.status(200).json({
      success: true,
      message: "Booking rejected successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

export const cancelBookingController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const data = await cancelBooking(id, userId);

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};
