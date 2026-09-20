import { cancelBooking } from "../services/booking-cancel.service.js";

export const cancelBookingController = async (req, res, next) => {
  try {
    const { id } = req.validatedBookingCancel;

    const data = await cancelBooking(id);

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};