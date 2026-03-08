import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { TweetService } from '../../services/tweet.service';

interface UserProfile {
  id: number;
  userId?: number;
  displayName: string;
  firstName?: string;
  lastName?: string;
  username: string;
  avatar: string | null;
  profilePicture?: string;
  bio: string;
  location: string;
  website: string;
  dob?: string;  // Add date of birth field
  joinDate: string;
  followerCount: number;
  followingCount: number;
  tweetCount: number;
  coverImage: string | null;
}

interface Tweet {
  id: number;
  author: string;
  username: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number;
  retweets: number;
  replies: number;
  isLiked: boolean;
}

interface EditProfileForm {
  firstName: string;
  lastName: string;
  bio: string;
  location: string;
  website: string;
  dateOfBirth: string;
  profilePhoto: string | File;
  coverPhoto: string | File;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  // Start with null - will load actual user data from API
  currentUser: UserProfile | null = null;

  userTweets: Tweet[] = [];
  isFollowing = false;
  selectedTab: 'tweets' | 'media' | 'likes' = 'tweets';
  showEditModal = false;
  isOwnProfile = true;
  currentLoggedInUser: any;
  isLoading = true;
  errorMessage: string = '';
  
  editFormData: EditProfileForm = {
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    website: '',
    dateOfBirth: '',
    profilePhoto: '',
    coverPhoto: ''
  };

  blueColors = [
    '#1da1f2', '#0099ff', '#0088cc', '#1f7ed8', '#1a73e8',
    '#2196f3', '#1e88e5', '#1976d2', '#1565c0', '#0d47a1'
  ];
  randomBgColor = '#1da1f2';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private userService: UserService,
    private tweetService: TweetService
  ) {
    this.randomBgColor = this.getRandomBlueColor();
  }

  ngOnInit(): void {
    // Get current logged-in user from localStorage
    const userIdStr = localStorage.getItem('userId');
    const userEmail = localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName');
    
    this.currentLoggedInUser = {
      userId: userIdStr ? parseInt(userIdStr) : null,
      userEmail: userEmail,
      userName: userName
    };

    console.log('Current logged-in user:', this.currentLoggedInUser);

    if (!this.currentLoggedInUser.userId) {
      console.error('User not logged in - no userId in localStorage');
      this.isLoading = false;
      return;
    }

    this.loadUserProfile();
  }

  loadUserProfile(): void {
    const userId = localStorage.getItem('userId');
    
    if (userId) {
      console.log('=== Loading profile for userId:', userId);
      
      // Fetch user details from the database
      this.userService.getUserById(parseInt(userId)).subscribe(
        (userData: any) => {
          console.log('✅ Profile data received from backend:', userData);
          
          if (userData) {
            // Build displayName from firstName and lastName
            const firstName = userData.firstName || '';
            const lastName = userData.lastName || '';
            const displayName = (firstName + ' ' + lastName).trim() || userData.userName || 'User';
            
            this.currentUser = {
              id: userData.userId || userData.id,
              userId: userData.userId || userData.id,
              displayName: displayName,
              firstName: firstName,
              lastName: lastName,
              username: userData.userName || userData.username || 'unknown',
              avatar: null, // Start as null - will be replaced with image URL or stay null for emoji fallback
              profilePicture: userData.profilePicture,
              bio: userData.bio || '',
              location: userData.location || '',
              website: userData.website || '',
              dob: userData.dob || '',  // Add date of birth from backend
              joinDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' }),
              followerCount: userData.followerCount || 0,
              followingCount: userData.followingCount || 0,
              tweetCount: userData.tweetCount || 0,
              coverImage: null // Start as null - will be replaced with image URL or stay null for gradient fallback
            };
            
            console.log('✅ Profile object created:', this.currentUser);
            
            this.isOwnProfile = true;
            this.errorMessage = '';
            
            // ===== ISSUE #2 FIX: Fetch existing media (profile & cover photos) by mediaType =====
            // This single API call returns ALL media for the user with mediaType indicating whether it's PROFILE_PICTURE or COVER_PHOTO
            const userIdNum = parseInt(userId);
            this.userService.getMediaByUserId(userIdNum).subscribe(
              (mediaList: any[]) => {
                console.log('✅ All media fetched for userId:', userIdNum, mediaList);
                
                if (mediaList && mediaList.length > 0) {
                  // Parse by mediaType to get profile photo and cover photo separately
                  // Backend MediaType enum has values: PROFILE_PICTURE and COVER_PHOTO
                  const profilePhoto = mediaList.find(m => m.mediaType === 'PROFILE_PICTURE');
                  const coverPhoto = mediaList.find(m => m.mediaType === 'COVER_PHOTO');
                  
                  // Display existing profile photo if available
                  if (this.currentUser && profilePhoto?.fileUrl) {
                    this.currentUser.avatar = profilePhoto.fileUrl;
                    console.log('✅ Updated avatar with existing profile photo URL:', profilePhoto.fileUrl);
                  }
                  
                  // Display existing cover photo if available
                  if (this.currentUser && coverPhoto?.fileUrl) {
                    this.currentUser.coverImage = coverPhoto.fileUrl;
                    console.log('✅ Updated cover image with existing cover photo URL:', coverPhoto.fileUrl);
                  }
                } else {
                  console.log('ℹ️ No existing media found - will display default fallbacks (first letter for avatar, gradient for cover)');
                }
              },
              (error) => {
                console.log('ℹ️ Error fetching media (may not exist yet):', error.status);
                // Images stay null - template will show fallback (first letter avatar, gradient cover)
              }
            );
            
            this.isLoading = false;
            
            // Load user's tweets
            this.loadUserTweets(userId);
          } else {
            console.error('❌ No user data received from backend');
            this.errorMessage = 'Could not load profile data';
            this.isLoading = false;
          }
        },
        error => {
          console.error('❌ Error loading user profile:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          
          if (error.status === 404) {
            this.errorMessage = 'User profile not found. Please login again.';
          } else if (error.status === 0) {
            this.errorMessage = 'Cannot connect to server. Please check your connection.';
          } else {
            this.errorMessage = `Error loading profile: ${error.message || 'Unknown error'}`;
          }
          
          this.isLoading = false;
        }
      );
    } else {
      console.error('❌ No userId found in localStorage');
      this.errorMessage = 'User not logged in. Please login again.';
      this.isLoading = false;
      this.router.navigate(['/login']);
    }
  }

  loadUserTweets(userId: string): void {
    // Load user's tweets from the service
    this.tweetService.getTweetsByUserId(userId).subscribe(
      (tweets: any[]) => {
        this.userTweets = tweets.map(tweet => ({
          id: tweet.id,
          author: `${tweet.firstName || ''} ${tweet.lastName || ''}`.trim() || tweet.displayName,
          username: tweet.username,
          avatar: tweet.profilePicture || '👨‍💼',
          content: tweet.content,
          timestamp: this.getTimeAgo(tweet.createdAt),
          likes: tweet.likes?.length || 0,
          retweets: tweet.retweets?.length || 0,
          replies: tweet.replies?.length || 0,
          isLiked: false
        }));
      },
      (error: any) => {
        console.error('Error loading user tweets:', error);
        this.userTweets = [];
      }
    );
  }

  private getTimeAgo(date: Date | string): string {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return new Date(date).toLocaleDateString();
  }

  toggleFollow(): void {
    this.isFollowing = !this.isFollowing;
  }

  openEditProfile(): void {
    if (!this.currentUser) {
      alert('Profile data not loaded. Please refresh the page.');
      return;
    }
    
    // Initialize editFormData with current user data from database
    // This pre-fills the form so user can see and edit existing values
    this.editFormData = {
      firstName: this.currentUser.firstName || '',
      lastName: this.currentUser.lastName || '',
      bio: this.currentUser.bio || '',
      location: this.currentUser.location || '',
      website: this.currentUser.website || '',
      dateOfBirth: this.currentUser.dob || '',  // Load current DOB from database
      profilePhoto: '', // Start empty - user can select new one, or existing shows via currentUser.avatar
      coverPhoto: ''    // Start empty - user can select new one, or existing shows via currentUser.coverImage
    };
    
    console.log('Edit form data loaded:', this.editFormData);
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  onProfilePhotoSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file && this.currentUser) {
      this.editFormData.profilePhoto = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        const previewUrl = e.target?.result as string;
        if (this.currentUser) {
          this.currentUser.avatar = previewUrl;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  onCoverPhotoSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file && this.currentUser) {
      // Store the file object directly for later upload
      this.editFormData.coverPhoto = file;
      
      // Show preview
      const reader = new FileReader();
      reader.onload = (e) => {
        // This is just for preview, we don't store the data URL
        const previewUrl = e.target?.result as string;
        if (this.currentUser) {
          this.currentUser.coverImage = previewUrl;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfile(): void {
    if (!this.currentLoggedInUser || !this.currentLoggedInUser.userId) {
      alert('User ID not found. Please login again.');
      console.error('currentLoggedInUser:', this.currentLoggedInUser);
      return;
    }

    // Prepare profile update data - SEND ALL FIELDS including empty ones
    // This allows backend to clear fields when user removes data
    const updateData: any = {
      firstName: this.editFormData.firstName ? this.editFormData.firstName.trim() : '',
      lastName: this.editFormData.lastName ? this.editFormData.lastName.trim() : '',
      bio: this.editFormData.bio ? this.editFormData.bio.trim() : '',
      location: this.editFormData.location ? this.editFormData.location.trim() : '',
      website: this.editFormData.website ? this.editFormData.website.trim() : '',
      dob: this.editFormData.dateOfBirth ? this.editFormData.dateOfBirth.trim() : ''
    };

    const userId = this.currentLoggedInUser.userId;
    console.log('Saving profile for userId:', userId, 'with data:', updateData);

    // First: Update user profile data with API call
    this.userService.updateUserProfile(userId, updateData).subscribe(
      (response: any) => {
        console.log('Profile updated successfully:', response);
        
        // Update local user object
        if (this.currentUser) {
          this.currentUser.displayName = `${this.editFormData.firstName} ${this.editFormData.lastName}`.trim();
          this.currentUser.firstName = this.editFormData.firstName;
          this.currentUser.lastName = this.editFormData.lastName;
          this.currentUser.bio = this.editFormData.bio;
          this.currentUser.location = this.editFormData.location;
          this.currentUser.website = this.editFormData.website;
        }

        // Handle profile photo upload if selected (separate API call to Media Service)
        if (this.editFormData.profilePhoto && this.isFileObject(this.editFormData.profilePhoto)) {
          console.log('Uploading profile photo...');
          this.uploadProfilePhoto(userId, this.editFormData.profilePhoto as File);
        }

        // Handle cover photo upload if selected (separate API call to Media Service)
        if (this.editFormData.coverPhoto && this.isFileObject(this.editFormData.coverPhoto)) {
          console.log('Uploading cover photo...');
          this.uploadCoverPhoto(userId, this.editFormData.coverPhoto as File);
        }

        this.closeEditModal();
        alert('Profile updated successfully!');
      },
      (error) => {
        console.error('Error updating profile:', error);
        
        // Handle specific error responses
        if (error.status === 404) {
          alert('User not found. Please login again.');
        } else if (error.status === 400) {
          alert(`Error: ${error.error?.message || 'Invalid data. Please check your inputs.'}`);
        } else if (error.status === 500) {
          alert('Server error. Please try again later.');
        } else {
          alert(`Error updating profile: ${error.message || 'Please try again.'}`);
        }
      }
    );
  }

  /**
   * Helper method to check if value is a File object (not just a string)
   */
  private isFileObject(value: any): boolean {
    return value instanceof File;
  }

  /**
   * ===== ISSUE #1 FIX: Upload or Update Profile Photo (One Per User) =====
   * Media Service handles the logic:
   * 1. Checks if PROFILE_PHOTO exists for this userId
   * 2. If EXISTS: Deletes old file and REPLACES with new one (returns new URL)
   * 3. If NOT EXISTS: Creates new media entry
   * Result: Always only ONE profile photo per user (no duplicates)
   * 
   * Backend uses UNIQUE(userId, mediaType) constraint to enforce this
   */
  private uploadProfilePhoto(userId: number, file: File): void {
    console.log(`Uploading profile photo for userId: ${userId}, file: ${file.name}`);
    console.log('⚠️ Media Service will REPLACE existing profile photo or CREATE new one (not duplicate)');
    
    this.userService.uploadProfilePhoto(userId, file).subscribe(
      (response: any) => {
        console.log('✅ Profile photo updated successfully:', response);
        console.log('Response includes new fileUrl after replace/create:', response.fileUrl);
        
        // Update with new URL from Media Service
        if (this.currentUser) {
          if (response && response.fileUrl) {
            this.currentUser.avatar = response.fileUrl;
            console.log('✅ Avatar updated with new URL:', response.fileUrl);
          } else {
            this.currentUser.avatar = URL.createObjectURL(file);
          }
        }
      },
      (error) => {
        console.error('Error uploading profile photo:', error);
        
        if (error.status === 404) {
          alert('Error: User not found on media service');
        } else if (error.status === 400) {
          alert(`Error: ${error.error?.message || 'Invalid file format'}`);
        } else if (error.status === 500) {
          alert('Server error: Media service is not available');
        } else {
          alert('Error uploading profile photo. Please try again.');
        }
      }
    );
  }

  /**
   * ===== ISSUE #1 FIX: Upload or Update Cover Photo (One Per User) =====
   * Media Service handles the logic:
   * 1. Checks if COVER_PHOTO exists for this userId
   * 2. If EXISTS: Deletes old file and REPLACES with new one (returns new URL)
   * 3. If NOT EXISTS: Creates new media entry
   * Result: Always only ONE cover photo per user (no duplicates)
   * 
   * Backend uses UNIQUE(userId, mediaType) constraint to enforce this
   */
  private uploadCoverPhoto(userId: number, file: File): void {
    console.log(`Uploading cover photo for userId: ${userId}, file: ${file.name}`);
    console.log('⚠️ Media Service will REPLACE existing cover photo or CREATE new one (not duplicate)');
    
    this.userService.uploadCoverPhoto(userId, file).subscribe(
      (response: any) => {
        console.log('✅ Cover photo updated successfully:', response);
        console.log('Response includes new fileUrl after replace/create:', response.fileUrl);
        
        // Update with new URL from Media Service
        if (this.currentUser) {
          if (response && response.fileUrl) {
            this.currentUser.coverImage = response.fileUrl;
            console.log('✅ Cover image updated with new URL:', response.fileUrl);
          } else {
            this.currentUser.coverImage = URL.createObjectURL(file);
          }
        }
      },
      (error) => {
        console.error('Error uploading cover photo:', error);
        
        if (error.status === 404) {
          alert('Error: User not found on media service');
        } else if (error.status === 400) {
          alert(`Error: ${error.error?.message || 'Invalid file format'}`);
        } else if (error.status === 500) {
          alert('Server error: Media service is not available');
        } else {
          alert('Error uploading cover photo. Please try again.');
        }
      }
    );
  }

  editProfile(): void {
    this.openEditProfile();
  }

  likeTweet(tweet: Tweet): void {
    tweet.isLiked = !tweet.isLiked;
    tweet.likes += tweet.isLiked ? 1 : -1;
  }

  replyTweet(tweet: Tweet): void {
    alert(`Reply to: ${tweet.content}`);
  }

  retweetTweet(tweet: Tweet): void {
    tweet.retweets += 1;
    alert('Retweeted!');
  }

  setTab(tab: 'tweets' | 'media' | 'likes'): void {
    this.selectedTab = tab;
  }

  getRandomBlueColor(): string {
    return this.blueColors[Math.floor(Math.random() * this.blueColors.length)];
  }

  getFirstLetter(): string {
    if (!this.currentUser || !this.currentUser.displayName) {
      return 'U';
    }
    return this.currentUser.displayName.charAt(0).toUpperCase() || 'U';
  }

  /**
   * Get the cover image style based on whether cover photo exists
   * If cover image is present and is a valid HTTP URL, display the image
   * Otherwise, let CSS show the gradient fallback
   */
  getCoverImageStyle(): any {
    if (this.currentUser && this.currentUser.coverImage && (this.currentUser.coverImage as string).startsWith('http')) {
      // Cover image exists and is valid - display it
      return {
        'background-image': `url(${this.currentUser.coverImage})`,
        'background-size': 'cover',
        'background-position': 'center',
        'background-repeat': 'no-repeat'
      };
    }
    // No cover image - let CSS gradient handle it (fallback)
    return {};
  }
}