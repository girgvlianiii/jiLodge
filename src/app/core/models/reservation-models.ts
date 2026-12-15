import { ApiMeta } from './meta-model';

export interface ReservationRequest {
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  roomId: number;
  specialRequests: string;
}

export interface ReservationResponse {
  data: number;
  meta: ApiMeta;
}
