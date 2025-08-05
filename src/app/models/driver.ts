export interface Driver {
  driverId?: string;
  fullName: string;
  email: string;
  phone: string;
  vehicleNumber: string;
  vehicleName: string;
  licenceNumber: string;
  carSeater: string;
  password?: string;
  gender: string;
  rating: number;
  isAvailable: boolean;
  role: string;
}
