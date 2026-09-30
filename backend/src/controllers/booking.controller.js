import { rejectBooking, cancelBooking } from "../services/booking.service.js";
import * as bookingService from "../services/booking.service.js";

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

export const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(
      {
        facilityId: req.body.facilityId,
        startAt: req.body.startAt,
        endAt: req.body.endAt,
        purpose: req.body.purpose,
      },
      req.user.id,
    );

    return res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Booking history retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingList = async (req, res, next) => {
  try {
    const result = await bookingService.getBookingList(req.query);

    return res.status(200).json({
      success: true,
      message: "Booking list retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingDetail = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingDetail(req.params.id);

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
    const booking = await bookingService.approveBooking(
      req.params.id,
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
