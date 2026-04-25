export interface UserResponseDTO {
  userId: string;
  username: string;
  email: string;
}

export interface UserWithAvailabilityDTO {
  userId: string;
  username: string;
  email: string;
  isAvailable: boolean;
}
