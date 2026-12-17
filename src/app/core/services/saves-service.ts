import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { TokenService } from './token-service';
import { SavedHotelsResponse, SavedRoomsResponse, SaveHotelResponse } from '../models/save-models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SavesService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/saves`;
  private tokenService = inject(TokenService);

  private getHeaders() {
    return {
      accept: '*/*',
      Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
    };
  }

  getSavedHotels(take: number, page: number): Observable<SavedHotelsResponse> {
    return this.http.get<SavedHotelsResponse>(`${this.apiUrl}/hotels`, {
      headers: { ...this.getHeaders(), accept: 'text/plain' },
      params: { Take: take, Page: page },
    });
  }

  getSavedRooms(take: number, page: number): Observable<SavedRoomsResponse> {
    return this.http.get<SavedRoomsResponse>(`${this.apiUrl}/rooms`, {
      headers: { ...this.getHeaders(), accept: 'text/plain' },
      params: { Take: take, Page: page },
    });
  }

  saveHotel(hotelId: number): Observable<SaveHotelResponse> {
    return this.http.post<SaveHotelResponse>(`${this.apiUrl}/hotel/${hotelId}`, null, {
      headers: this.getHeaders(),
    });
  }

  saveRoom(roomId: number): Observable<SaveHotelResponse> {
    return this.http.post<SaveHotelResponse>(`${this.apiUrl}/room/${roomId}`, null, {
      headers: this.getHeaders(),
    });
  }

  deleteSave(saveId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${saveId}`, {
      headers: this.getHeaders(),
    });
  }
}
