export interface RequestAccountRequest {
  employeeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  department?: string;
}

export interface RequestAccountResponse {
  success: boolean;
  message: string;
}
