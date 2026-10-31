import ApiError from "../errors/ApiError.js";
import {
  findFloorsByLocationId,
  findLocationById,
  findLocations,
} from "../repositories/location.repository.js";

export const getLocations = () => findLocations();

export const getLocationFloors = async (locationId) => {
  const location = await findLocationById(locationId);

  if (!location) {
    throw new ApiError(404, "Location not found");
  }

  return findFloorsByLocationId(locationId);
};
