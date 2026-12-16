import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { RoomsService } from '../../../../../core/services/room-service';
import { RoomDetails as RoomDetailsModel } from '../../../../../core/models/room-models';
import { Reviews } from '../../../../../components/reviews/reviews';
import { ReservationsService } from '../../../../../core/services/reservations-service';
import { ReservationRequest } from '../../../../../core/models/reservation-models';

@Component({
  selector: 'app-room-details',
  standalone: true,
  imports: [CommonModule, RouterLink, Reviews],
  templateUrl: './room-details.html',
  styleUrl: './room-details.scss',
})
export class RoomDetails {
  private roomsService = inject(RoomsService);
  private route = inject(ActivatedRoute);

  room = signal<RoomDetailsModel | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  selectedImage = signal(0);

  hotelId = signal<number>(0);
  roomId = signal<number>(0);

  private reservationsService = inject(ReservationsService);

  // Reservation form
  checkInDate = signal('');
  checkOutDate = signal('');
  numberOfGuests = signal(1);
  specialRequests = signal('');

  reservationLoading = signal(false);
  reservationSuccess = signal<string | null>(null);
  reservationError = signal<string | null>(null);

  // Minimum selectable date (local date)
  today = (() => {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().split('T')[0];
  })();

  // Minimum checkout date
  get minCheckOutDate(): string {
    return this.checkInDate() || this.today;
  }

  // Submit reservation
  reserveRoom(): void {
    const room = this.room();

    if (!room) return;

    this.reservationSuccess.set(null);
    this.reservationError.set(null);

    if (!this.checkInDate() || !this.checkOutDate()) {
      this.reservationError.set('Please select your check-in and check-out dates.');
      return;
    }

    if (this.checkInDate() < this.today) {
      this.reservationError.set('Check-in date cannot be in the past.');
      return;
    }

    if (this.checkOutDate() <= this.checkInDate()) {
      this.reservationError.set('Check-out must be after check-in.');
      return;
    }

    if (this.numberOfGuests() < 1 || this.numberOfGuests() > room.capacity) {
      this.reservationError.set(`This room accommodates 1 to ${room.capacity} guests.`);
      return;
    }

    if (this.reservationLoading()) return;

    const reservation: ReservationRequest = {
      checkInDate: this.checkInDate(),
      checkOutDate: this.checkOutDate(),
      numberOfGuests: this.numberOfGuests(),
      roomId: room.id,
      specialRequests: this.specialRequests().trim(),
    };

    this.reservationLoading.set(true);

    this.reservationsService.postReservation(reservation).subscribe({
      next: (response) => {
        this.reservationLoading.set(false);

        this.reservationSuccess.set(
          `Your reservation was successfully created! Reservation #${response.data}`,
        );

        this.reservationError.set(null);
      },

      error: (err) => {
        console.error('Reservation failed:', err);

        this.reservationLoading.set(false);

        this.reservationError.set(
          err.error?.message || 'Failed to create your reservation. Please try again.',
        );
      },
    });
  }

  gallery = computed(() => {
    const room = this.room();

    if (!room) return [];

    const images = room.gallery?.length ? room.gallery : [room.thumbnail];

    return images.filter((image) => !!image);
  });

  activeImage = computed(() => {
    const images = this.gallery();

    return images[this.selectedImage()] || this.room()?.thumbnail || '';
  });

  specifications = computed(() => {
    const specs = this.room()?.specifications;

    if (!specs) return [];

    return Object.entries(specs).map(([key, value]) => ({
      label: this.formatLabel(key),
      value: typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value,
    }));
  });

  guestPluralMap = {
    '=1': 'Guest',
    other: 'Guests',
  };

  bedPluralMap = {
    '=1': 'Bed',
    other: 'Beds',
  };

  reviewPluralMap = {
    '=1': 'review',
    other: 'reviews',
  };

  roomPluralMap = {
    '=1': 'room',
    other: 'rooms',
  };

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const hotelId = Number(params.get('hotelId'));
      const roomId = Number(params.get('roomId'));

      this.hotelId.set(hotelId);
      this.roomId.set(roomId);

      if (Number.isFinite(roomId) && roomId > 0) {
        this.loadRoomDetails();
      } else {
        this.error.set('Invalid room information.');
        this.loading.set(false);
      }
    });
  }

  loadRoomDetails(): void {
    this.loading.set(true);
    this.error.set(null);
    this.room.set(null);
    this.selectedImage.set(0);

    this.roomsService.getRoomDetails(this.roomId()).subscribe({
      next: (response) => {
        this.room.set(response.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load room details:', err);

        this.error.set('We could not load this room. Please try again.');

        this.loading.set(false);
      },
    });
  }

  selectImage(index: number): void {
    this.selectedImage.set(index);
  }

  previousImage(): void {
    const images = this.gallery();

    if (!images.length) return;

    this.selectedImage.update((index) => (index === 0 ? images.length - 1 : index - 1));
  }

  nextImage(): void {
    const images = this.gallery();

    if (!images.length) return;

    this.selectedImage.update((index) => (index === images.length - 1 ? 0 : index + 1));
  }

  formatLabel(value: string): string {
    return value
      .replace(/([A-Z])/g, ' $1')
      .replace(/[_-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^./, (char) => char.toUpperCase());
  }

  get hotelAddress(): string {
    const address = this.room()?.hotel.address;

    if (!address) return '';

    return [address.street, address.city, address.state, address.country]
      .filter(Boolean)
      .join(', ');
  }

  retry(): void {
    this.loadRoomDetails();
  }
}
