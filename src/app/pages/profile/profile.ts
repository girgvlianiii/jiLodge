import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { UsersService } from '../../core/services/profile-service';

import { User, EditUserRequest } from '../../core/models/user-models';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TokenService } from '../../core/services/token-service';
import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RouterLinkActive],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private usersService = inject(UsersService);
  private fb = inject(NonNullableFormBuilder);
  private router = inject(Router);
  private tokenService = inject(TokenService);
  private authService = inject(AuthService);

  // USER DATA
  user = signal<User | null>(null);

  // LOADING STATES
  isLoading = signal<boolean>(true);
  isSaving = signal<boolean>(false);
  isChangingPassword = signal<boolean>(false);
  isDeleting = signal<boolean>(false);

  // UI STATES
  isEditing = signal<boolean>(false);
  isPasswordFormOpen = signal<boolean>(false);
  isDeleted = signal<boolean>(false);
  showDeleteModal = signal<boolean>(false);

  // MESSAGES
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  // EDIT PROFILE FORM
  editForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
    address: [''],
    pictureUrl: [''],
    dateOfBirth: [''],
  });

  // CHANGE PASSWORD FORM
  passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit(): void {
    this.getUser();
  }

  // GET USER

  getUser(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.usersService.getUser().subscribe({
      next: (response) => {
        this.user.set(response.data);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to fetch user:', error);

        this.errorMessage.set('Something went wrong while loading your profile.');

        this.isLoading.set(false);
      },
    });
  }

  // EDIT PROFILE

  startEditing(): void {
    const user = this.user();

    if (!user) return;

    this.editForm.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.details.phoneNumber,
      address: user.details.address,
      pictureUrl: user.details.pictureUrl,
      dateOfBirth: user.details.dob?.slice(0, 10) ?? '',
    });

    this.isEditing.set(true);
    this.clearMessages();
  }

  cancelEditing(): void {
    this.isEditing.set(false);
    this.editForm.reset();
    this.clearMessages();
  }

  saveProfile(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.clearMessages();

    const formValue = this.editForm.getRawValue();

    const request: EditUserRequest = {
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      ...(formValue.phoneNumber && {
        phoneNumber: formValue.phoneNumber,
      }),
      ...(formValue.address && {
        address: formValue.address,
      }),
      ...(formValue.pictureUrl && {
        pictureUrl: formValue.pictureUrl,
      }),
      ...(formValue.dateOfBirth && {
        dateOfBirth: formValue.dateOfBirth,
      }),
    };

    this.usersService.editUser(request).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isEditing.set(false);

        this.successMessage.set('Profile updated successfully.');

        this.getUser();
      },
      error: (error) => {
        console.error('Failed to update profile:', error);

        this.errorMessage.set('Something went wrong while updating your profile.');

        this.isSaving.set(false);
      },
    });
  }

  // CHANGE PASSWORD

  togglePasswordForm(): void {
    this.isPasswordFormOpen.update((value) => !value);
    this.passwordForm.reset();
    this.clearMessages();
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isChangingPassword.set(true);
    this.clearMessages();

    this.usersService.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: () => {
        this.isChangingPassword.set(false);
        this.passwordForm.reset();
        this.isPasswordFormOpen.set(false);

        this.successMessage.set('Password changed successfully.');
      },
      error: (error) => {
        console.error('Failed to change password:', error);

        this.errorMessage.set('Something went wrong while changing your password.');

        this.isChangingPassword.set(false);
      },
    });
  }

  // DELETE PROFILE

  openDeleteModal(): void {
    this.showDeleteModal.set(true);
    this.clearMessages();
  }

  closeDeleteModal(): void {
    if (this.isDeleting()) return;

    this.showDeleteModal.set(false);
  }

  deleteProfile(): void {
    if (this.isDeleting()) return;

    this.isDeleting.set(true);
    this.clearMessages();

    this.usersService.deleteUser().subscribe({
      next: () => {
        // Clear authentication tokens
        this.tokenService.removeTokens();

        this.isDeleting.set(false);
        this.showDeleteModal.set(false);
        this.isDeleted.set(true);
        this.user.set(null);

        // Redirect to login
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Failed to delete profile:', error);

        this.errorMessage.set('Something went wrong while deleting your account.');

        this.isDeleting.set(false);
      },
    });
  }

  // MESSAGE HELPERS

  clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  logout(): void {
    this.authService.logout();
  }
}
