import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token-service';
import {
  ReservationRequest,
  ReservationResponse,
  ReservationsResponse,
  ReservationDetailsResponse,
  UpdateReservationRequest,
  UpdateReservationResponse,
  DeleteReservationResponse,
  ReservationFilterParams,
} from '../models/reservation-models';

@Injectable({
  providedIn: 'root',
})
export class ReservationsService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private tokenService = inject(TokenService);

  private get headers() {
    return {
      accept: 'text/plain',
      Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      'Content-Type': 'application/json',
    };
  }

  // Create reservation
  postReservation(reservation: ReservationRequest): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.apiUrl}/api/reservations`, reservation, {
      headers: this.headers,
    });
  }

  // Get all reservations (paginated)
  getReservations(take: number = 8, page: number = 1): Observable<ReservationsResponse> {
    const params = new HttpParams().set('Take', take).set('Page', page);

    return this.http.get<ReservationsResponse>(`${this.apiUrl}/api/reservations`, {
      headers: this.headers,
      params,
    });
  }

  // Get reservation by ID
  getReservationById(reservationId: number): Observable<ReservationDetailsResponse> {
    return this.http.get<ReservationDetailsResponse>(
      `${this.apiUrl}/api/reservations/${reservationId}`,
      { headers: this.headers },
    );
  }

  // Update reservation
  updateReservation(
    reservationId: number,
    reservation: UpdateReservationRequest,
  ): Observable<UpdateReservationResponse> {
    return this.http.put<UpdateReservationResponse>(
      `${this.apiUrl}/api/reservations/${reservationId}`,
      reservation,
      { headers: this.headers },
    );
  }

  // Delete reservation
  deleteReservation(reservationId: number): Observable<DeleteReservationResponse> {
    return this.http.delete<DeleteReservationResponse>(
      `${this.apiUrl}/api/reservations/${reservationId}`,
      { headers: this.headers },
    );
  }

  // Filter reservations
  filterReservations(filters: ReservationFilterParams): Observable<ReservationsResponse> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        const paramName = key.charAt(0).toUpperCase() + key.slice(1);

        params = params.set(paramName, value.toString());
      }
    });

    return this.http.get<ReservationsResponse>(`${this.apiUrl}/api/reservations/filter`, {
      headers: this.headers,
      params,
    });
  }
}
