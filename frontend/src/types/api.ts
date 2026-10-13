export interface ApiError {
  message: string;
  code?: string;
}

export interface ApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
}
