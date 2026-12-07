export interface UserType {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponseType {
  accessToken: string;
  expiresIn: number;
  tokenType: string;
  user: UserType;
}
