export type Role = "ADMIN" | "FACULTY" | "STUDENT";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  code?: string;
  data?: T;
}

export interface AttendanceResponse {
  success: boolean;
  message: string;
  code?: string;
  student?: {
    name: string;
    rollNumber: string;
  };
}
