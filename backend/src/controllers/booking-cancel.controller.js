import { cancelBooking } from "../services/booking-cancel.service.js";

export const cancelBookingController = async (req, res, next) => {
  try {
    const { id } = req.validatedBookingCancel;
    // Lấy identity từ protectedRoute, không lấy từ body/query của client.
    const data = await cancelBooking(id, req.user.id);
    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};
