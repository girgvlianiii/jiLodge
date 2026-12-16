
import { Component, inject, input, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { RoomsService } from '../../../../core/services/room-service';
import { Room } from '../../../../core/models/room-models';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './rooms.html',
  styleUrl: './rooms.scss',
})
export class Rooms {
  private roomsService = inject(RoomsService);

  // Inputs
  hotelId = input.required<number>();

  // Signals
  rooms = signal<Room[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  currentPage = signal<number>(1);
  totalPages = signal<number>(1);
  totalCount = signal<number>(0);

  pageSize = 12;

  constructor() {
    effect(() => {
      const id = this.hotelId();
      this.loadRooms(id, 1);
    });
  }

  // Load rooms
  loadRooms(hotelId: number, page: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.roomsService.getRooms(hotelId, this.pageSize, page).subscribe({
      next: (response) => {
        this.rooms.set(response.data.items);
        this.currentPage.set(response.data.currentPage);
        this.totalPages.set(response.data.totalPages);
        this.totalCount.set(response.data.totalCount);

        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load rooms:', err);

        this.error.set('Failed to load rooms. Please try again.');
        this.loading.set(false);
      },
    });
  }

  // Pagination
  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.loadRooms(this.hotelId(), this.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.loadRooms(this.hotelId(), this.currentPage() - 1);
    }
  }

  // Retry
  retry(): void {
    this.loadRooms(this.hotelId(), this.currentPage());
  }
}
