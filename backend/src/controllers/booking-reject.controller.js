import { rejectBooking } from "../services/booking-reject.service.js";

export const rejectBookingController = async (req, res, next) => {
  try {
    const { params, body } = req.validatedBookingReject;
    const data = await rejectBooking(params.id, body.reason);
    return res.status(200).json({
      success: true,
      message: "Booking rejected successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};
