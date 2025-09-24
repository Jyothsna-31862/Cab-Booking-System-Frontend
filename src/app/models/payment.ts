export interface Payment {
  paymentId: string;
  rideId: string;
  userId: string;
  amount: number;
  method: string;
  status: string;
}
