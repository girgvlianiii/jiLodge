
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HotelsService } from '../../core/services/hotels-service';
import { Hotel, HotelFilter } from '../../core/models/hotel-models';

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
  private route = inject(ActivatedRoute);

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
    this.route.queryParamMap.subscribe((params) => {
      // Restore values from URL
      this.searchQuery.set(params.get('Search') ?? '');

      this.city.set(params.get('City') ?? '');
      this.country.set(params.get('Country') ?? '');

      this.minStarRating.set(this.toNumber(params.get('MinStarRating')));
      this.maxStarRating.set(this.toNumber(params.get('MaxStarRating')));

      this.minRating.set(this.toNumber(params.get('MinRating')));
      this.maxRating.set(this.toNumber(params.get('MaxRating')));

      this.sortBy.set(params.get('SortBy') ?? '');
      this.sortDescending.set(params.get('SortDescending') === 'true');

      this.currentPage.set(Math.max(1, this.toNumber(params.get('Page')) ?? 1));
      this.take.set(Math.max(1, this.toNumber(params.get('Take')) ?? 10));

      // Determine which API endpoint to use
      const hasFilters =
        !!this.city() ||
        !!this.country() ||
        this.minStarRating() !== undefined ||
        this.maxStarRating() !== undefined ||
        this.minRating() !== undefined ||
        this.maxRating() !== undefined ||
        !!this.sortBy() ||
        this.sortDescending();

      if (hasFilters) {
        this.activeMode = 'filter';
      } else if (this.searchQuery().trim()) {
        this.activeMode = 'search';
      } else {
        this.activeMode = 'all';
      }

      this.loadHotels();
    });
  }

  private toNumber(value: string | null): number | undefined {
    if (value === null || value === '') {
      return undefined;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : undefined;
  }

  getHotels(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.getEmptyQueryParams(),
      queryParamsHandling: 'merge',
    });
  }

  searchHotels(): void {
    const query = this.searchQuery().trim();

    this.updateQueryParams({
      Search: query || null,
      City: null,
      Country: null,
      MinStarRating: null,
      MaxStarRating: null,
      MinRating: null,
      MaxRating: null,
      SortBy: null,
      SortDescending: null,
      Page: 1,
    });
  }

  filterHotels(): void {
    this.updateQueryParams({
      Search: this.searchQuery().trim() || null,
      City: this.city().trim() || null,
      Country: this.country().trim() || null,
      MinStarRating: this.minStarRating() ?? null,
      MaxStarRating: this.maxStarRating() ?? null,
      MinRating: this.minRating() ?? null,
      MaxRating: this.maxRating() ?? null,
      SortBy: this.sortBy() || null,
      SortDescending: this.sortDescending() ? true : null,
      Page: 1,
      Take: this.take(),
    });
  }

  private updateQueryParams(params: Record<string, string | number | boolean | null>): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
    });
  }

  private getEmptyQueryParams(): Record<string, null> {
    return {
      Search: null,
      City: null,
      Country: null,
      MinStarRating: null,
      MaxStarRating: null,
      MinRating: null,
      MaxRating: null,
      SortBy: null,
      SortDescending: null,
      Page: null,
      Take: null,
    };
  }

  loadHotels(): void {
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
        City: this.city().trim() || undefined,
        Country: this.country().trim() || undefined,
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
      this.updateQueryParams({
        Page: this.currentPage() + 1,
      });
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.updateQueryParams({
        Page: this.currentPage() - 1,
      });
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

    this.getHotels();
  }

  goToDetails(hotelId: number): void {
    this.router.navigate(['/hotels', hotelId]);
  }
}
