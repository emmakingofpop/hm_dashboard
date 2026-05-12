export interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface RegisterUserPayload {
  fullName: string;
  email: string;
  password?: string; // Optional for the form state
}

export interface GetUsersResponse {
  success: boolean;
  count: number;
  data: User[];
}