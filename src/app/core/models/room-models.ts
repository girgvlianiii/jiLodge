export interface Room {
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

export interface RoomSpecifications {
  [key: string]: string | boolean;
}

export interface RoomDetails extends Room {
  gallery: string[];
  specifications: RoomSpecifications;
  hotelId: number;
  hotel: RoomHotel;
}

export interface RoomHotel {
  id: number;
  name: string;
  starRating: number;
  thumbnail: string;
  averageRating: number;
  reviewCount: number;
  roomCount: number;
  address: {
    id: number;
    hotelId: number;
    street: string;
    city: string;
    country: string;
    zipCode: string;
    state: string | null;
  };
}

export interface RoomsResponse {
  data: {
    items: Room[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
  };
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface RoomDetailsResponse {
  data: RoomDetails;
  meta: RoomsResponse['meta'];
}

export interface RoomReservation {
  checkInDate: string;
  checkOutDate: string;
}

export interface RoomReservationsResponse {
  data: RoomReservation[];
  meta: RoomsResponse['meta'];
}

export interface RoomFilter {
  Search?: string;
  HotelId?: number;
  RoomType?: number;
  MinPrice?: number;
  MaxPrice?: number;
  MinCapacity?: number;
  MaxCapacity?: number;
  MinBedCount?: number;
  MaxBedCount?: number;
  IsAvailable?: boolean;
  MinRating?: number;
  MaxRating?: number;
  SortBy?: string;
  SortDescending?: boolean;
  Take?: number;
  Page?: number;
}
