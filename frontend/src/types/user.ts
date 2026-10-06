import type { UserRole } from "@/constants";

export interface User {
  id: string;
  email: string;
  role: UserRole;
}
