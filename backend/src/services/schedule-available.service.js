import { findAvailableFacilities } from "../repositories/schedule-available.repository.js";

export const getAvailableFacilities = (interval) => findAvailableFacilities(interval);
