export interface PaymentResponse {
  status?: 'success' | 'failure';
  transactionId: string | null;
  message: string;
  savedTransaction?: any;
}
