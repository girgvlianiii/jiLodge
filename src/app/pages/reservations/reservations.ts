import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Reservation, UpdateReservationRequest } from '../../core/models/reservation-models';
import { ReservationsService } from '../../core/services/reservations-service';
import { RoomsService } from '../../core/services/room-service';

type ReservationTab = 'upcoming' | 'completed' | 'cancelled';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reservations.html',
  styleUrl: './reservations.scss',
})
export class Reservations implements OnInit {
  private reservationsService = inject(ReservationsService);
  private roomsService = inject(RoomsService);

  reservations = signal<Reservation[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  activeTab = signal<ReservationTab>('upcoming');

  currentPage = signal(1);
  totalPages = signal(1);
  totalCount = signal(0);
  readonly pageSize = 8;

  editingReservation = signal<Reservation | null>(null);
  deletingReservation = signal<Reservation | null>(null);

  saving = signal(false);
  deleting = signal(false);
  actionError = signal<string | null>(null);

  roomCapacity = signal<number | null>(null);
  loadingRoomCapacity = signal(false);

  editCheckIn = '';
  editCheckOut = '';
  editGuests = 1;
  editRequests = '';

  readonly today = this.getToday();

  filteredReservations = computed(() => {
    const today = this.today;

    return this.reservations().filter((reservation) => {
      const status = reservation.status.toLowerCase();

      if (status === 'cancelled') {
        return this.activeTab() === 'cancelled';
      }

      if (this.activeTab() === 'cancelled') {
        return false;
      }

      if (this.activeTab() === 'completed') {
        return reservation.checkOutDate.slice(0, 10) <= today;
      }

      return reservation.checkOutDate.slice(0, 10) > today;
    });
  });

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.loading.set(true);
    this.error.set(null);

    this.reservationsService.getReservations(this.pageSize, this.currentPage()).subscribe({
      next: (response) => {
        this.reservations.set(response.data.items);
        this.totalPages.set(response.data.totalPages);
        this.totalCount.set(response.data.totalCount);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load reservations:', err);
        this.error.set(err.error?.message || 'Could not load your reservations. Please try again.');
        this.loading.set(false);
      },
    });
  }

  setTab(tab: ReservationTab): void {
    this.activeTab.set(tab);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;

    this.currentPage.set(page);
    this.loadReservations();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, index) => index + 1);
  }

  getToday(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'confirmed';
      case 'pending':
        return 'pending';
      case 'cancelled':
        return 'cancelled';
      case 'completed':
        return 'completed';
      default:
        return 'pending';
    }
  }

  getTabCount(tab: ReservationTab): number {
    const today = this.today;

    return this.reservations().filter((reservation) => {
      const status = reservation.status.toLowerCase();

      if (tab === 'cancelled') {
        return status === 'cancelled';
      }

      if (status === 'cancelled') return false;

      if (tab === 'completed') {
        return reservation.checkOutDate.slice(0, 10) <= today;
      }

      return reservation.checkOutDate.slice(0, 10) > today;
    }).length;
  }

  openEditModal(reservation: Reservation): void {
    this.editingReservation.set(reservation);

    this.editCheckIn = reservation.checkInDate.slice(0, 10);
    this.editCheckOut = reservation.checkOutDate.slice(0, 10);
    this.editGuests = reservation.numberOfGuests;
    this.editRequests = reservation.specialRequests || '';

    this.roomCapacity.set(null);
    this.loadingRoomCapacity.set(true);
    this.actionError.set(null);

    this.roomsService.getRoomDetails(reservation.roomId).subscribe({
      next: (response) => {
        if (this.editingReservation()?.id !== reservation.id) return;

        this.roomCapacity.set(response.data.capacity);
        this.loadingRoomCapacity.set(false);
      },
      error: (err) => {
        console.error('Failed to load room capacity:', err);

        if (this.editingReservation()?.id !== reservation.id) return;

        this.loadingRoomCapacity.set(false);
        this.actionError.set('Could not load room capacity. Please close and try again.');
      },
    });
  }

  closeEditModal(): void {
    if (this.saving()) return;

    this.editingReservation.set(null);
    this.roomCapacity.set(null);
    this.loadingRoomCapacity.set(false);
    this.actionError.set(null);
  }

  saveReservation(): void {
    const reservation = this.editingReservation();

    if (!reservation || this.saving()) return;

    if (!this.editCheckIn || !this.editCheckOut) {
      this.actionError.set('Please select both dates.');
      return;
    }

    if (this.editCheckIn < this.today) {
      this.actionError.set('Check-in date cannot be in the past.');
      return;
    }

    if (this.editCheckOut <= this.editCheckIn) {
      this.actionError.set('Check-out must be after check-in.');
      return;
    }

    if (this.loadingRoomCapacity() || this.roomCapacity() === null) {
      this.actionError.set('Room capacity is still loading. Please try again.');
      return;
    }

    if (!Number.isInteger(this.editGuests) || this.editGuests < 1) {
      this.actionError.set('Please enter a valid number of guests.');
      return;
    }

    if (this.editGuests > this.roomCapacity()!) {
      this.actionError.set(`This room accommodates a maximum of ${this.roomCapacity()} guests.`);
      return;
    }

    const request: UpdateReservationRequest = {
      checkInDate: this.editCheckIn,
      checkOutDate: this.editCheckOut,
      numberOfGuests: this.editGuests,
      specialRequests: this.editRequests.trim(),
    };

    this.saving.set(true);
    this.actionError.set(null);

    this.reservationsService.updateReservation(reservation.id, request).subscribe({
      next: () => {
        this.saving.set(false);
        this.editingReservation.set(null);
        this.roomCapacity.set(null);
        this.loadReservations();
      },
      error: (err) => {
        console.error('Failed to update reservation:', err);

        this.actionError.set(
          err.error?.message || 'Could not update your reservation. Please try again.',
        );

        this.saving.set(false);
      },
    });
  }

  openDeleteModal(reservation: Reservation): void {
    this.deletingReservation.set(reservation);
    this.actionError.set(null);
  }

  closeDeleteModal(): void {
    if (this.deleting()) return;

    this.deletingReservation.set(null);
    this.actionError.set(null);
  }

  confirmDelete(): void {
    const reservation = this.deletingReservation();

    if (!reservation || this.deleting()) return;

    this.deleting.set(true);
    this.actionError.set(null);

    this.reservationsService.deleteReservation(reservation.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deletingReservation.set(null);

        if (this.reservations().length === 1 && this.currentPage() > 1) {
          this.currentPage.update((page) => page - 1);
        }

        this.loadReservations();
      },
      error: (err) => {
        console.error('Failed to delete reservation:', err);
        this.actionError.set(
          err.error?.message || 'Could not delete this reservation. Please try again.',
        );
        this.deleting.set(false);
      },
    });
  }

  getNightsLabel(nights: number): string {
    return nights === 1 ? '1 night' : `${nights} nights`;
  }

  getGuestsLabel(guests: number): string {
    return guests === 1 ? '1 guest' : `${guests} guests`;
  }
}
