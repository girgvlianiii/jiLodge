import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HotelsService } from '../../../core/services/hotels-service';
import {
  HotelDetails as HotelDetailsModel,
  HotelSpecifications,
} from '../../../core/models/hotel-models';
import { CommonModule } from '@angular/common';
import { Rooms } from './rooms/rooms';
import { Reviews } from '../../../components/reviews/reviews';
import { TokenService } from '../../../core/services/token-service';
import { SavesService } from '../../../core/services/saves-service';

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

  private router = inject(Router);
  private savesService = inject(SavesService);
  private tokenService = inject(TokenService);

  // SAVE HOTEL
  isSaved = signal(false);
  isSaving = signal(false);
  isCheckingSave = signal(false);

  saveSuccess = signal('');
  saveError = signal('');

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

        this.checkIfSaved(response.data.id);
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

  // CHECK IF HOTEL IS ALREADY SAVED
  private checkIfSaved(hotelId: number): void {
    if (!this.tokenService.isAuthenticated()) return;

    this.isCheckingSave.set(true);

    this.savesService.getSavedHotels(1, 1).subscribe({
      next: (response) => {
        const totalCount = response.data.totalCount;

        if (totalCount === 0) {
          this.isSaved.set(false);
          this.isCheckingSave.set(false);
          return;
        }

        this.savesService.getSavedHotels(totalCount, 1).subscribe({
          next: (savedResponse) => {
            this.isSaved.set(savedResponse.data.items.some((item) => item.id === hotelId));
            this.isCheckingSave.set(false);
          },
          error: () => {
            this.isCheckingSave.set(false);
          },
        });
      },
      error: () => {
        this.isCheckingSave.set(false);
      },
    });
  }
  // SAVE HOTEL
  saveHotel(): void {
    const hotel = this.hotel();

    if (!hotel || this.isSaving() || this.isSaved()) return;

    // Redirect guests to login
    if (!this.tokenService.isAuthenticated()) {
      this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }

    this.isSaving.set(true);
    this.saveSuccess.set('');
    this.saveError.set('');

    this.savesService.saveHotel(hotel.id).subscribe({
      next: () => {
        this.isSaved.set(true);
        this.isSaving.set(false);
        this.saveSuccess.set('Hotel added to your saved hotels.');
      },
      error: (error) => {
        console.error('Failed to save hotel:', error);

        this.isSaving.set(false);
        this.saveError.set('Could not save this hotel. Please try again.');
      },
    });
  }
}
