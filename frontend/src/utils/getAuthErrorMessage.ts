import { AUTH_ERROR_MESSAGES } from "@/constants/authMessages";

export const getAuthErrorMessage = (message?: string) => {
  if (!message) {
    return "Đã xảy ra lỗi";
  }

  return AUTH_ERROR_MESSAGES[message] ?? message;
};
