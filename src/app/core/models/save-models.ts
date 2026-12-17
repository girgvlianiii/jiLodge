import { ApiMeta } from './meta-model';

export interface SavedHotelsResponse {
  data: SavedHotelsPagination;
  meta: ApiMeta;
}

export interface SavedHotelsPagination {
  items: SavedHotel[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasMore: boolean;
}

export interface SavedHotel {
  id: number;
  name: string;
  starRating: number;
  thumbnail: string;
  averageRating: number;
  reviewCount: number;
  roomCount: number;
  address: SavedHotelAddress;
}

export interface SavedHotelAddress {
  id: number;
  hotelId: number;
  street: string;
  city: string;
  country: string;
  zipCode: string;
  state: string | null;
}

export interface SavedRoomsResponse {
  data: SavedRoomsPagination;
  meta: ApiMeta;
}

export interface SavedRoomsPagination {
  items: SavedRoom[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasMore: boolean;
}

export interface SavedRoom {
  id: number;
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  capacity: number;
  bedCount: number;
  isAvailable: boolean;
  thumbnail: string;
  averageRating: number;
  reviewCount: number;
}

export interface SaveHotelResponse {
  data: number;
  meta: ApiMeta;
}
