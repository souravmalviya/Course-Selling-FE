export interface Course {
  _id: string;
  title: string;
  description: string;
  price: number;
  imageURL: string;
  creatorId?: string;
}

export interface Purchase {
  courseId: string;
  userId: string;
}

export interface AuthResponse {
  token: string;
  message?: string;
}

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  GUEST = 'guest'
}

export interface ApiError {
  message: string;
  error?: any;
}