import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { SavedHotel, SavedRoom } from '../../core/models/save-models';
import { SavesService } from '../../core/services/saves-service';
import { Router } from '@angular/router';
import { RoomsService } from '../../core/services/room-service';

@Component({
  selector: 'app-saves',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './saves.html',
  styleUrl: './saves.scss',
})
export class Saves implements OnInit {
  private savesService = inject(SavesService);
  private router = inject(Router);
  private roomsService = inject(RoomsService);

  protected savedHotels = signal<SavedHotel[]>([]);
  protected savedRooms = signal<SavedRoom[]>([]);

  protected hotelPage = signal(1);
  protected roomPage = signal(1);

  protected hotelTotalPages = signal(1);
  protected roomTotalPages = signal(1);

  protected hotelTotalCount = signal(0);
  protected roomTotalCount = signal(0);

  protected readonly pageSize = 8;

  protected hotelsLoading = signal(false);
  protected roomsLoading = signal(false);

  protected hotelError = signal<string | null>(null);
  protected roomError = signal<string | null>(null);

  protected deletingHotelId = signal<number | null>(null);
  protected deletingRoomId = signal<number | null>(null);

  ngOnInit(): void {
    this.loadSavedHotels();
    this.loadSavedRooms();
  }

  loadSavedHotels(): void {
    this.hotelsLoading.set(true);
    this.hotelError.set(null);

    this.savesService.getSavedHotels(this.pageSize, this.hotelPage()).subscribe({
      next: (res) => {
        this.savedHotels.set(res.data.items);
        this.hotelPage.set(res.data.currentPage);
        this.hotelTotalPages.set(res.data.totalPages);
        this.hotelTotalCount.set(res.data.totalCount);
        this.hotelsLoading.set(false);
      },
      error: (err) => {
        this.hotelError.set(
          err.error?.detail || err.error?.title || 'Failed to load saved hotels.',
        );
        this.hotelsLoading.set(false);
      },
    });
  }

  openHotel(id: number): void {
    this.router.navigate(['/hotels', id]);
  }

  openRoom(roomId: number): void {
    this.roomsService.getRoomDetails(roomId).subscribe({
      next: (response) => {
        const room = response.data;

        this.router.navigate(['/hotels', room.hotelId, 'rooms', room.id]);
      },
      error: (err) => {
        console.error('Failed to load room details:', err);
      },
    });
  }

  loadSavedRooms(): void {
    this.roomsLoading.set(true);
    this.roomError.set(null);

    this.savesService.getSavedRooms(this.pageSize, this.roomPage()).subscribe({
      next: (res) => {
        this.savedRooms.set(res.data.items);
        this.roomPage.set(res.data.currentPage);
        this.roomTotalPages.set(res.data.totalPages);
        this.roomTotalCount.set(res.data.totalCount);
        this.roomsLoading.set(false);
      },
      error: (err) => {
        this.roomError.set(err.error?.detail || err.error?.title || 'Failed to load saved rooms.');
        this.roomsLoading.set(false);
      },
    });
  }

  previousHotelPage(): void {
    if (this.hotelPage() > 1) {
      this.hotelPage.update((page) => page - 1);
      this.loadSavedHotels();
    }
  }

  nextHotelPage(): void {
    if (this.hotelPage() < this.hotelTotalPages()) {
      this.hotelPage.update((page) => page + 1);
      this.loadSavedHotels();
    }
  }

  previousRoomPage(): void {
    if (this.roomPage() > 1) {
      this.roomPage.update((page) => page - 1);
      this.loadSavedRooms();
    }
  }

  nextRoomPage(): void {
    if (this.roomPage() < this.roomTotalPages()) {
      this.roomPage.update((page) => page + 1);
      this.loadSavedRooms();
    }
  }

  removeHotel(id: number): void {
    this.deletingHotelId.set(id);

    this.savesService.deleteSave(id).subscribe({
      next: () => {
        if (this.savedHotels().length === 1 && this.hotelPage() > 1) {
          this.hotelPage.update((page) => page - 1);
        }

        this.deletingHotelId.set(null);
        this.loadSavedHotels();
      },
      error: (err) => {
        this.hotelError.set(
          err.error?.detail || err.error?.title || 'Failed to remove saved hotel.',
        );
        this.deletingHotelId.set(null);
      },
    });
  }

  removeRoom(id: number): void {
    this.deletingRoomId.set(id);

    this.savesService.deleteSave(id).subscribe({
      next: () => {
        if (this.savedRooms().length === 1 && this.roomPage() > 1) {
          this.roomPage.update((page) => page - 1);
        }

        this.deletingRoomId.set(null);
        this.loadSavedRooms();
      },
      error: (err) => {
        this.roomError.set(err.error?.detail || err.error?.title || 'Failed to remove saved room.');
        this.deletingRoomId.set(null);
      },
    });
  }
}
