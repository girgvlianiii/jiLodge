import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { environment } from '../../../environments/environment.development';
import { TokenService } from './token-service';

import {
  ReviewsResponse,
  CreateHotelReviewRequest,
  CreateRoomReviewRequest,
  UpdateReviewRequest,
  CreateReviewResponse,
} from '../models/review-models';

@Injectable({
  providedIn: 'root',
})
export class ReviewsService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/reviews`;
  private tokenService = inject(TokenService);

  // Authorization

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
    });
  }

  // GET: Hotel Reviews

  getHotelReviews(hotelId: number, take: number = 8, page: number = 1) {
    return this.http.get<ReviewsResponse>(`${this.apiUrl}/hotel/${hotelId}`, {
      params: { Take: take, Page: page },
    });
  }

  // GET: Room Reviews

  getRoomReviews(roomId: number, take: number = 8, page: number = 1) {
    return this.http.get<ReviewsResponse>(`${this.apiUrl}/room/${roomId}`, {
      params: { Take: take, Page: page },
    });
  }

  // POST: Create Hotel Review

  createHotelReview(request: CreateHotelReviewRequest) {
    return this.http.post<CreateReviewResponse>(`${this.apiUrl}/hotel`, request, {
      headers: this.getHeaders(),
    });
  }

  // POST: Create Room Review

  createRoomReview(request: CreateRoomReviewRequest) {
    return this.http.post<CreateReviewResponse>(`${this.apiUrl}/room`, request, {
      headers: this.getHeaders(),
    });
  }

  // PUT: Update Review

  updateReview(request: UpdateReviewRequest) {
    return this.http.put<CreateReviewResponse>(this.apiUrl, request, {
      headers: this.getHeaders(),
    });
  }

  // DELETE: Delete Review

  deleteReview(reviewId: number) {
    return this.http.delete<CreateReviewResponse>(`${this.apiUrl}/${reviewId}`, {
      headers: this.getHeaders(),
    });
  }
}
