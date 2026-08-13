export interface UpdateUserProfileRequest {
  fullName: string;
  phone: string;
  city: string;
  region: string;
}

export interface UserProfileRecord {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  region: string;
}
