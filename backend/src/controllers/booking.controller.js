import * as bookingService from "../services/booking.service.js";

export const createBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const booking = await bookingService.createBooking({
      userId,
      ...req.body,
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};