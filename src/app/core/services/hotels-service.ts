import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { HotelDetailsResponse, HotelFilter, HotelsResponse } from '../models/hotel-models';

@Injectable({
  providedIn: 'root',
})
export class HotelsService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getHotels(take: number = 4, page: number = 1): Observable<HotelsResponse> {
    return this.http.get<HotelsResponse>(`${this.apiUrl}/api/hotels?Take=${take}&Page=${page}`, {
      headers: {
        accept: 'text/plain',
      },
    });
  }

  searchHotels(query: string, take: number = 10, page: number = 1): Observable<HotelsResponse> {
    return this.http.get<HotelsResponse>(`${this.apiUrl}/api/hotels/search`, {
      params: {
        query,
        Take: take,
        Page: page,
      },
      headers: {
        accept: 'text/plain',
      },
    });
  }

  filterHotels(filters: HotelFilter): Observable<HotelsResponse> {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== undefined && value !== ''),
    );

    return this.http.get<HotelsResponse>(`${this.apiUrl}/api/hotels/filter`, {
      params,
      headers: {
        accept: 'text/plain',
      },
    });
  }

  getHotelById(hotelId: number): Observable<HotelDetailsResponse> {
    return this.http.get<HotelDetailsResponse>(`${this.apiUrl}/api/hotels/${hotelId}`, {
      headers: {
        accept: 'text/plain',
      },
    });
  }
}
