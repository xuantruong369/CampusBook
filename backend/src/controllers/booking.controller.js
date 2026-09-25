import { cancelBooking } from "../services/booking.service.js";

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
