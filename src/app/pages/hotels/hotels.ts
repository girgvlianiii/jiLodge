import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HotelsService } from '../../core/services/hotels-service';
import { Hotel, HotelFilter } from '../../core/models/hotel-models';
import { Router } from '@angular/router';
import { Rooms } from './hotel-details/rooms/rooms';

type HotelsMode = 'all' | 'search' | 'filter';

@Component({
  selector: 'app-hotels',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hotels.html',
  styleUrl: './hotels.scss',
})
export class Hotels implements OnInit {
  private hotelsService = inject(HotelsService);
  private router = inject(Router);

  hotels = signal<Hotel[]>([]);

  currentPage = signal(1);
  totalPages = signal(0);
  totalCount = signal(0);

  take = signal(10);

  searchQuery = signal('');

  city = signal('');
  country = signal('');

  minStarRating = signal<number | undefined>(undefined);
  maxStarRating = signal<number | undefined>(undefined);

  minRating = signal<number | undefined>(undefined);
  maxRating = signal<number | undefined>(undefined);

  sortBy = signal('');
  sortDescending = signal(false);

  isLoading = signal(false);
  errorMessage = signal('');

  private activeMode: HotelsMode = 'all';

  ngOnInit(): void {
    this.getHotels();
  }

  getHotels(): void {
    this.activeMode = 'all';
    this.loadHotels();
  }

  searchHotels(): void {
    const query = this.searchQuery().trim();

    if (!query) {
      this.currentPage.set(1);
      this.getHotels();
      return;
    }

    this.activeMode = 'search';
    this.currentPage.set(1);
    this.loadHotels();
  }

  filterHotels(): void {
    this.activeMode = 'filter';
    this.currentPage.set(1);
    this.loadHotels();
  }

  private loadHotels(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    let request;

    if (this.activeMode === 'search') {
      request = this.hotelsService.searchHotels(
        this.searchQuery().trim(),
        this.take(),
        this.currentPage(),
      );
    } else if (this.activeMode === 'filter') {
      const filters: HotelFilter = {
        Search: this.searchQuery().trim() || undefined,
        City: this.city() || undefined,
        Country: this.country() || undefined,
        MinStarRating: this.minStarRating(),
        MaxStarRating: this.maxStarRating(),
        MinRating: this.minRating(),
        MaxRating: this.maxRating(),
        SortBy: this.sortBy() || undefined,
        SortDescending: this.sortDescending(),
        Take: this.take(),
        Page: this.currentPage(),
      };

      request = this.hotelsService.filterHotels(filters);
    } else {
      request = this.hotelsService.getHotels(this.take(), this.currentPage());
    }

    request.subscribe({
      next: (response) => {
        this.hotels.set(response.data.items);
        this.currentPage.set(response.data.currentPage);
        this.totalPages.set(response.data.totalPages);
        this.totalCount.set(response.data.totalCount);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load hotels. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((page) => page + 1);
      this.loadHotels();
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((page) => page - 1);
      this.loadHotels();
    }
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.city.set('');
    this.country.set('');
    this.minStarRating.set(undefined);
    this.maxStarRating.set(undefined);
    this.minRating.set(undefined);
    this.maxRating.set(undefined);
    this.sortBy.set('');
    this.sortDescending.set(false);
    this.currentPage.set(1);

    this.getHotels();
  }

  goToDetails(hotelId: number): void {
    this.router.navigate(['/hotels', hotelId]);
  }
}
