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

export const getMyBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const bookings = await bookingService.getMyBookings(userId);

    return res.status(200).json({
      success: true,
      message: "Booking history retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings();

    return res.status(200).json({
      success: true,
      message: "Booking list retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await bookingService.getBookingById(id);

    return res.status(200).json({
      success: true,
      message: "Booking detail retrieved successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const approveBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await bookingService.approveBooking(
      id,
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      message: "Booking approved successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};