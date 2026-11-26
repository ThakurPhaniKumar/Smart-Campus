import { Request } from 'express';

export type Role = 'student' | 'faculty' | 'admin';

export interface UserProfile {
  id: string;
  role: Role;
  full_name: string;
  email: string;
  institution_id: string;
  department: string | null;
  phone: string | null;
  avatar_url: string | null;
  student_data: Record<string, any> | null;
  faculty_data: Record<string, any> | null;
  created_at: string;
}

export interface AuthenticatedRequest extends Request {
  user?: UserProfile;
  token?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: Record<string, any>;
}
