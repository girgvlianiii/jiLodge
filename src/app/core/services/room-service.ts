import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  RoomsResponse,
  RoomDetailsResponse,
  RoomReservationsResponse,
  RoomFilter,
} from '../models/room-models';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class RoomsService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/api/rooms`;

  // Get rooms belonging to a hotel
  getRooms(hotelId: number, take: number = 12, page: number = 1): Observable<RoomsResponse> {
    const params = new HttpParams().set('Take', take).set('Page', page);

    return this.http.get<RoomsResponse>(`${this.apiUrl}/${hotelId}`, { params });
  }

  // Get individual room details
  getRoomDetails(roomId: number): Observable<RoomDetailsResponse> {
    return this.http.get<RoomDetailsResponse>(`${this.apiUrl}/details/${roomId}`);
  }

  // Search rooms
  searchRooms(query: string, take: number = 8, page: number = 1): Observable<RoomsResponse> {
    const params = new HttpParams().set('query', query).set('Take', take).set('Page', page);

    return this.http.get<RoomsResponse>(`${this.apiUrl}/search`, { params });
  }

  // Get room reservation periods
  getRoomReservations(roomId: number): Observable<RoomReservationsResponse> {
    return this.http.get<RoomReservationsResponse>(`${this.apiUrl}/reserved/${roomId}`);
  }

  // Filter and sort rooms
  filterRooms(filter: RoomFilter): Observable<RoomsResponse> {
    let params = new HttpParams();

    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<RoomsResponse>(`${this.apiUrl}/filter`, { params });
  }
}
