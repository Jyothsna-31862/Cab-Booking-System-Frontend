export interface Payment {
  id?: string;
  paymentId: string;
  rideId: string;
  userId: string;
  amount: number;
  method: string;
  status: string;
}
