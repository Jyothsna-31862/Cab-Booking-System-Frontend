export interface Rating {
  id?: string;
  ratingId: string;
  rideId: string;
  userId: string;
  driverId: string;
  score: number;
  comment: string;
}
