import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { TokenService } from './token-service';
import { ReservationRequest, ReservationResponse } from '../models/reservation-models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ReservationsService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private tokenService = inject(TokenService);

  postReservation(reservation: ReservationRequest): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.apiUrl}/api/reservations`, reservation, {
      headers: {
        accept: 'text/plain',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        'Content-Type': 'application/json',
      },
    });
  }
}
