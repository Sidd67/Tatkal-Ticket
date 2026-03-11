export interface Booking {
  pnr: string;
  passengerName: string;
  age: number;
  gender: string;
  trainNumber: string;
  trainName: string;
  seatNumber: string;
  seatClass: string;
  bookingStatus: string;
}

export const bookings: Booking[] = [];
