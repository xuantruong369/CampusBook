import {
  getLocationFloors,
  getLocations,
} from "../services/location.service.js";

export const getLocationList = async (_req, res, next) => {
  try {
    const locations = await getLocations();

    return res.status(200).json({
      success: true,
      message: "Locations retrieved successfully",
      data: locations,
    });
  } catch (error) {
    next(error);
  }
};

export const getLocationFloorList = async (req, res, next) => {
  try {
    const floors = await getLocationFloors(req.params.locationId);

    return res.status(200).json({
      success: true,
      message: "Location floors retrieved successfully",
      data: floors,
    });
  } catch (error) {
    next(error);
  }
};
