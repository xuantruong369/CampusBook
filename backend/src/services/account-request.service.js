import { findAccountRequestById } from "../repositories/account-request.repository.js";
import ApiError from "../errors/ApiError.js";

export const getAccountRequestById = async (id) => {
  const accountRequest = await findAccountRequestById(id);

  if (!accountRequest) {
    throw new ApiError(404, "Account request not found");
  }

  return accountRequest;
};
