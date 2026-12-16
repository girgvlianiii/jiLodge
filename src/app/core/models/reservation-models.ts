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

export interface ReservationsResponse {
  data: ReservationsPagination;
  meta: ApiMeta;
}

export interface ReservationsPagination {
  items: Reservation[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasMore: boolean;
}

export interface Reservation {
  id: number;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  status: string;
  specialRequests: string;
  userId: number;
  roomId: number;
  roomNumber: string;
  roomType: string;
  hotelId: number;
  hotelName: string;
  numberOfNights: number;
}

export interface ReservationDetailsResponse {
  data: Reservation;
  meta: ApiMeta;
}

export interface UpdateReservationRequest {
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  specialRequests: string;
}

export interface UpdateReservationResponse {
  data: number;
  meta: ApiMeta;
}

export interface DeleteReservationResponse {
  data: number;
  meta: ApiMeta;
}

export interface ReservationFilterParams {
  roomId?: number;
  hotelId?: number;
  status?: number;
  fromDate?: string;
  toDate?: string;
  sortBy?: string;
  sortDescending?: boolean;
  take?: number;
  page?: number;
}
