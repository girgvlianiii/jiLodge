import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReviewsService } from '../../core/services/reviews-service';
import { TokenService } from '../../core/services/token-service';

import { Review } from '../../core/models/review-models';
import { UsersService } from '../../core/services/profile-service';
import { User } from '../../core/models/user-models';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.scss',
})
export class Reviews implements OnInit {
  private reviewsService = inject(ReviewsService);
  private tokenService = inject(TokenService);

  @Input() hotelId?: number;
  @Input() roomId?: number;

  // State

  reviews = signal<Review[]>([]);

  currentPage = signal(1);
  totalPages = signal(1);
  totalCount = signal(0);

  loading = signal(false);
  error = signal<string | null>(null);

  // Rating

  selectedRating = signal(0);
  submitting = signal(false);

  submitError = signal<string | null>(null);
  submitSuccess = signal(false);

  isAuthenticated = this.tokenService.isAuthenticated;

  private usersService = inject(UsersService);

  currentUser = signal<User | null>(null);

  editingReviewId = signal<number | null>(null);
  editingRating = signal(0);

  updatingReview = signal(false);
  deletingReviewId = signal<number | null>(null);
  deleteConfirmationId = signal<number | null>(null);

  private readonly pageSize = 8;

  // Initialization

  ngOnInit(): void {
    this.loadReviews();
    this.loadCurrentUser();
  }

  // Load Reviews

  loadReviews(): void {
    if (!this.hotelId && !this.roomId) {
      this.error.set('No hotel or room ID provided.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const request = this.hotelId
      ? this.reviewsService.getHotelReviews(this.hotelId, this.pageSize, this.currentPage())
      : this.reviewsService.getRoomReviews(this.roomId!, this.pageSize, this.currentPage());

    request.subscribe({
      next: (response) => {
        this.reviews.set(response.data.items);
        this.currentPage.set(response.data.currentPage);
        this.totalPages.set(response.data.totalPages);
        this.totalCount.set(response.data.totalCount);

        this.loading.set(false);
      },

      error: () => {
        this.error.set('Failed to load reviews. Please try again.');
        this.loading.set(false);
      },
    });
  }

  // Rating Selection

  selectRating(rating: number): void {
    this.selectedRating.set(rating);
    this.submitError.set(null);
    this.submitSuccess.set(false);
  }

  // Submit Rating

  submitRating(): void {
    if (!this.isAuthenticated()) return;
    if (this.selectedRating() === 0) return;
    if (this.submitting()) return;

    this.submitting.set(true);
    this.submitError.set(null);
    this.submitSuccess.set(false);

    const request = this.hotelId
      ? this.reviewsService.createHotelReview({
          hotelId: this.hotelId,
          rate: this.selectedRating(),
        })
      : this.roomId
        ? this.reviewsService.createRoomReview({
            roomId: this.roomId,
            rate: this.selectedRating(),
          })
        : null;

    if (!request) {
      this.submitting.set(false);
      return;
    }

    request.subscribe({
      next: () => {
        this.submitting.set(false);
        this.submitSuccess.set(true);

        this.selectedRating.set(0);
        this.currentPage.set(1);

        this.loadReviews();
      },

      error: () => {
        this.submitting.set(false);
        this.submitError.set('Unable to submit your rating. Please try again.');
      },
    });
  }

  // Pagination

  nextPage(): void {
    if (this.currentPage() >= this.totalPages() || this.loading()) return;

    this.currentPage.update((page) => page + 1);
    this.loadReviews();
  }

  previousPage(): void {
    if (this.currentPage() <= 1 || this.loading()) return;

    this.currentPage.update((page) => page - 1);
    this.loadReviews();
  }

  // Helpers

  getFullName(review: Review): string {
    return `${review.user.firstName} ${review.user.lastName}`;
  }

  getInitials(review: Review): string {
    return `${review.user.firstName.charAt(0)}${review.user.lastName.charAt(0)}`.toUpperCase();
  }

  getAverageRating(): number {
    const items = this.reviews();

    if (!items.length) return 0;

    const total = items.reduce((sum, review) => sum + review.rating, 0);

    return total / items.length;
  }

  loadCurrentUser(): void {
    if (!this.isAuthenticated()) return;

    this.usersService.getUser().subscribe({
      next: (response) => {
        this.currentUser.set(response.data);
      },
      error: (error) => {
        console.error('Failed to load current user:', error);
      },
    });
  }

  isReviewOwner(review: Review): boolean {
    return this.currentUser()?.id === review.user.id;
  }

  startEditing(review: Review): void {
    this.editingReviewId.set(review.id);
    this.editingRating.set(review.rating);
  }

  cancelEditing(): void {
    this.editingReviewId.set(null);
    this.editingRating.set(0);
  }

  updateRating(reviewId: number): void {
    if (this.editingRating() === 0 || this.updatingReview()) return;

    this.updatingReview.set(true);

    this.reviewsService
      .updateReview({
        reviewId,
        rate: this.editingRating(),
      })
      .subscribe({
        next: () => {
          this.updatingReview.set(false);
          this.cancelEditing();
          this.loadReviews();
        },
        error: (error) => {
          console.error('Failed to update review:', error);
          this.updatingReview.set(false);
        },
      });
  }

  confirmDelete(reviewId: number): void {
    this.deleteConfirmationId.set(reviewId);
  }

  cancelDelete(): void {
    this.deleteConfirmationId.set(null);
  }

  deleteRating(): void {
    const reviewId = this.deleteConfirmationId();

    if (!reviewId || this.deletingReviewId() !== null) return;

    this.deletingReviewId.set(reviewId);

    this.reviewsService.deleteReview(reviewId).subscribe({
      next: () => {
        this.deletingReviewId.set(null);
        this.deleteConfirmationId.set(null);

        if (this.reviews().length === 1 && this.currentPage() > 1) {
          this.currentPage.update((page) => page - 1);
        }

        this.loadReviews();
      },
      error: (error) => {
        console.error('Failed to delete review:', error);
        this.deletingReviewId.set(null);
      },
    });
  }
}
