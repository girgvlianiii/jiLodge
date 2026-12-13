import { ApiMeta } from './meta-model';

export interface HotelAddress {
  id: number;
  hotelId: number;
  street: string;
  city: string;
  country: string;
  zipCode: string;
  state: string | null;
}

export interface Hotel {
  id: number;
  name: string;
  starRating: number;
  thumbnail: string;
  averageRating: number;
  reviewCount: number;
  roomCount: number;
  address: HotelAddress;
}

export interface HotelsResponse {
  data: {
    items: Hotel[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
  };
  meta: ApiMeta;
}

export interface HotelFilter {
  Search?: string;
  City?: string;
  Country?: string;
  MinStarRating?: number;
  MaxStarRating?: number;
  MinRating?: number;
  MaxRating?: number;
  SortBy?: string;
  SortDescending?: boolean;
  Take?: number;
  Page?: number;
}

export interface HotelSpecifications {
  WiFi: boolean;
  Parking: boolean;
  Pool: boolean;
  Spa: boolean;
  Restaurant: boolean;
  Bar: boolean;
  RoomService: boolean;
  AirConditioning: boolean;
  PetsAllowed: boolean;
  FitnessCenter: boolean;
  Concierge: boolean;
  BusinessCenter: boolean;
}

export interface HotelDetails extends Hotel {
  description: string;
  phoneNumber: string;
  email: string;
  gallery: string[];
  specifications: HotelSpecifications;
}

export interface HotelDetailsResponse {
  data: HotelDetails;
  meta: ApiMeta;
}