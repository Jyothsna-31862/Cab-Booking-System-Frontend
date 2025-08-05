export interface Transaction {
  id: string | null;
  request: null;
  savedId?: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: number;
  currency: string;
}
