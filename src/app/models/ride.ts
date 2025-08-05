export interface Ride {
  id?: string;
  rideId?: string;
  userId: string;
  driverId?: string;
  pickupLocation: string;
  dropLocation: string;
  bookingDate: string;
  bookingTime: string;
  immediateBooking: boolean;
  carSeater: string;
  status?: string;
  fare?: number;
  distance?: number;
}
