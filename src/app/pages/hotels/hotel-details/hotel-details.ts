import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HotelsService } from '../../../core/services/hotels-service';
import {
  HotelDetails as HotelDetailsModel,
  HotelSpecifications,
} from '../../../core/models/hotel-models';
import { CommonModule } from '@angular/common';
import { Rooms } from './rooms/rooms';
import { Reviews } from '../../../components/reviews/reviews';

@Component({
  selector: 'app-hotel-details',
  standalone: true,
  imports: [CommonModule, RouterLink, Rooms, Reviews],
  templateUrl: './hotel-details.html',
  styleUrl: './hotel-details.scss',
})
export class HotelDetails {
  private route = inject(ActivatedRoute);
  private hotelsService = inject(HotelsService);

  hotel = signal<HotelDetailsModel | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit(): void {
    const hotelId = Number(this.route.snapshot.paramMap.get('id'));

    if (!hotelId || isNaN(hotelId)) {
      this.errorMessage.set('Invalid hotel ID.');
      this.isLoading.set(false);
      return;
    }

    this.hotelsService.getHotelById(hotelId).subscribe({
      next: (response) => {
        this.hotel.set(response.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load hotel details.');
        this.isLoading.set(false);
      },
    });
  }

  amenities: {
    key: keyof HotelSpecifications;
    label: string;
    icon: string;
  }[] = [
    { key: 'WiFi', label: 'Free WiFi', icon: 'fa-wifi' },
    { key: 'Parking', label: 'Parking', icon: 'fa-square-parking' },
    { key: 'Pool', label: 'Swimming pool', icon: 'fa-person-swimming' },
    { key: 'Spa', label: 'Spa', icon: 'fa-spa' },
    { key: 'Restaurant', label: 'Restaurant', icon: 'fa-utensils' },
    { key: 'Bar', label: 'Bar', icon: 'fa-martini-glass' },
    { key: 'RoomService', label: 'Room service', icon: 'fa-bell-concierge' },
    { key: 'AirConditioning', label: 'Air conditioning', icon: 'fa-snowflake' },
    { key: 'PetsAllowed', label: 'Pets allowed', icon: 'fa-paw' },
    { key: 'FitnessCenter', label: 'Fitness center', icon: 'fa-dumbbell' },
    { key: 'Concierge', label: 'Concierge', icon: 'fa-user-tie' },
    { key: 'BusinessCenter', label: 'Business center', icon: 'fa-briefcase' },
  ];
}
