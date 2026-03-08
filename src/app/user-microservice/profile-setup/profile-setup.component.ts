import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

interface ProfileSetupForm {
  firstName: string;
  lastName: string;
  bio: string;
  location: string;
  website: string;
  dateOfBirth: string;
  profilePhoto: File | null;
  coverPhoto: File | null;
}

@Component({
  selector: 'app-profile-setup',
  templateUrl: './profile-setup.component.html',
  styleUrls: ['./profile-setup.component.css']
})
export class ProfileSetupComponent implements OnInit {
  formData: ProfileSetupForm = {
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    website: '',
    dateOfBirth: '',
    profilePhoto: null,
    coverPhoto: null
  };

  currentUser: any;
  isSaving: boolean = false;
  profilePhotoPreview: string | null = null;
  coverPhotoPreview: string | null = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get current user from local storage (set during registration)
    const userId = localStorage.getItem('userId');
    const firstName = localStorage.getItem('firstName');
    const userName = localStorage.getItem('userName');
    const emailId = localStorage.getItem('emailId');

    if (!userId) {
      // No user data found - redirect to registration
      this.router.navigate(['/']);
      return;
    }

    this.currentUser = {
      userId: parseInt(userId),
      firstName: firstName || '',
      userName: userName || '',
      emailId: emailId || ''
    };

    // Pre-populate firstName from registration
    this.formData.firstName = this.currentUser.firstName;
  }

  onProfilePhotoChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.formData.profilePhoto = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.profilePhotoPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onCoverPhotoChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.formData.coverPhoto = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.coverPhotoPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  selectProfilePhoto(): void {
    const fileInput = document.getElementById('profilePhoto') as HTMLInputElement;
    fileInput?.click();
  }

  selectCoverPhoto(): void {
    const fileInput = document.getElementById('coverPhoto') as HTMLInputElement;
    fileInput?.click();
  }

  saveProfile(): void {
    if (!this.currentUser || !this.currentUser.userId) {
      this.message = 'User information not found. Please login again.';
      this.messageType = 'error';
      console.error('User ID not found in localStorage', this.currentUser);
      return;
    }

    this.isSaving = true;
    const userId = this.currentUser.userId;
    
    console.log('Saving profile for userId:', userId);

    // Prepare profile update data
    const updateData: any = {};

    if (this.formData.firstName && this.formData.firstName.trim()) {
      updateData.firstName = this.formData.firstName.trim();
    }
    if (this.formData.lastName && this.formData.lastName.trim()) {
      updateData.lastName = this.formData.lastName.trim();
    }
    if (this.formData.bio && this.formData.bio.trim()) {
      updateData.bio = this.formData.bio.trim();
    }
    if (this.formData.location && this.formData.location.trim()) {
      updateData.location = this.formData.location.trim();
    }
    if (this.formData.website && this.formData.website.trim()) {
      updateData.website = this.formData.website.trim();
    }
    if (this.formData.dateOfBirth && this.formData.dateOfBirth.trim()) {
      updateData.dob = this.formData.dateOfBirth.trim();
    }

    // Update profile data
    this.userService.updateUserProfile(userId, updateData).subscribe(
      (response: any) => {
        console.log('Profile updated successfully:', response);
        
        // Handle photo uploads if selected
        let photoUploadPromise: Promise<any> = Promise.resolve();

        if (this.formData.profilePhoto) {
          photoUploadPromise = photoUploadPromise.then(() => {
            console.log('Uploading profile photo for userId:', userId);
            return this.userService.uploadProfilePhoto(userId, this.formData.profilePhoto!).toPromise();
          });
        }

        if (this.formData.coverPhoto) {
          photoUploadPromise = photoUploadPromise.then(() => {
            console.log('Uploading cover photo for userId:', userId);
            return this.userService.uploadCoverPhoto(userId, this.formData.coverPhoto!).toPromise();
          });
        }

        photoUploadPromise.then(
          () => {
            this.message = 'Profile setup completed successfully!';
            this.messageType = 'success';

            // Navigate to user's profile page after 1.5 seconds
            setTimeout(() => {
              this.router.navigate(['/app/profile']);
            }, 1500);
          },
          (error) => {
            console.error('Error uploading photos:', error);
            // Photos upload failed but profile was updated, still navigate
            this.router.navigate(['/app/profile']);
          }
        );
      },
      (error) => {
        console.error('Error updating profile:', error);
        this.isSaving = false;
        
        // Handle specific error responses
        if (error.status === 404) {
          this.message = 'User not found. Please login again.';
        } else if (error.status === 400) {
          this.message = `Error: ${error.error?.message || 'Invalid data. Please check your inputs.'}`;
        } else if (error.status === 500) {
          this.message = 'Server error. Please try again later.';
        } else {
          this.message = `Error updating profile: ${error.message || 'Please try again.'}`;
        }
        this.messageType = 'error';
      }
    );
  }

  skipProfileSetup(): void {
    // Direct navigate to user's profile without saving optional fields
    this.router.navigate(['/app/profile']);
  }

  isFormEmpty(): boolean {
    return (
      !this.formData.firstName?.trim() &&
      !this.formData.lastName?.trim() &&
      !this.formData.bio?.trim() &&
      !this.formData.location?.trim() &&
      !this.formData.website?.trim() &&
      !this.formData.dateOfBirth?.trim() &&
      !this.formData.profilePhoto &&
      !this.formData.coverPhoto
    );
  }
}
