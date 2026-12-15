import { ApiMeta } from './meta-model';

export interface Review {
  id: number;
  rating: number;
  createdAt: string;
  user: ReviewUser;
}

export interface ReviewUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  details: ReviewUserDetails;
}

export interface ReviewUserDetails {
  phoneNumber: string | null;
  address: string | null;
  dob: string | null;
  pictureUrl: string | null;
}

export interface ReviewsResponse {
  data: {
    items: Review[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
  };
  meta: ApiMeta;
}

export interface CreateHotelReviewRequest {
  hotelId: number;
  rate: number;
}

export interface CreateReviewResponse {
  data: number;
  meta: ApiMeta;
}

export interface UpdateReviewRequest {
  reviewId: number;
  rate: number;
}

export interface CreateRoomReviewRequest {
  roomId: number;
  rate: number;
}
