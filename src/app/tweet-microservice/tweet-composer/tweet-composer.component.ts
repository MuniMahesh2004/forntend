import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TweetService } from '../../services/tweet.service';
import { UserService } from '../../services/user.service';
import { Tweet, Media } from '../../models/tweet.model';

@Component({
  selector: 'app-tweet-composer',
  templateUrl: './tweet-composer.component.html',
  styleUrls: ['./tweet-composer.component.css']
})
export class TweetComposerComponent implements OnInit {
  @Output() tweetCreated = new EventEmitter<Tweet>();

  composerForm!: FormGroup;
  characterCount = 0;
  maxCharacters = 200;
  media: Media[] = [];
  isScheduled = false;
  scheduledDate: Date | null = null;
  showEmojiPicker = false;
  showMediaOptions = false;
  currentUserId = localStorage.getItem('userId') || 'user123';
  currentUsername = localStorage.getItem('userName') || 'username';
  currentFirstName = localStorage.getItem('firstName') || '';
  currentLastName = localStorage.getItem('lastName') || '';
  currentDisplayName = 'Display Name';
  currentProfilePicture = 'assets/default-profile.png';

  // Random blue colors for avatar
  blueColors = [
    '#1da1f2', '#0099ff', '#0088cc', '#1f7ed8', '#1a73e8',
    '#2196f3', '#1e88e5', '#1976d2', '#1565c0', '#0d47a1'
  ];
  randomBgColor = '#1da1f2';

  emojis = ['😀', '😂', '❤️', '👍', '🔥', '💯', '🎉', '✨', '🚀', '💯'];

  constructor(
    private formBuilder: FormBuilder,
    private tweetService: TweetService,
    private userService: UserService
  ) {
    this.randomBgColor = this.getRandomBlueColor();
  }

  ngOnInit(): void {
    this.initializeForm();
    // ===== FIX: Fetch fresh user data from database instead of stale localStorage =====
    this.loadCurrentUserData();
  }

  /**
   * Load current user data from database
   * This ensures we always have the latest user info (like updated name)
   * even after the user edits their profile
   */
  private loadCurrentUserData(): void {
    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) {
      console.warn('⚠️ No userId in localStorage');
      return;
    }

    const userId = parseInt(userIdStr);
    
    this.userService.getUserById(userId).subscribe(
      (userData: any) => {
        console.log('✅ Fresh user data loaded for tweet composer:', userData);
        
        // Update with fresh data from database
        this.currentUserId = userId.toString();
        this.currentUsername = userData.userName || userData.username || localStorage.getItem('userName') || 'user';
        this.currentFirstName = userData.firstName || '';
        this.currentLastName = userData.lastName || '';
        this.currentDisplayName = `${this.currentFirstName} ${this.currentLastName}`.trim() || userData.displayName || this.currentUsername;
        
        // Update profile picture if available
        if (userData.profilePicture) {
          this.currentProfilePicture = userData.profilePicture;
        }
        
        console.log('✅ User data updated in tweet composer:', {
          displayName: this.currentDisplayName,
          firstName: this.currentFirstName,
          lastName: this.currentLastName,
          username: this.currentUsername
        });
      },
      (error) => {
        console.error('❌ Error loading user data for tweet composer:', error);
        // Fallback to localStorage if API fails
        this.currentUsername = localStorage.getItem('userName') || 'user';
        this.currentFirstName = localStorage.getItem('firstName') || '';
        this.currentLastName = localStorage.getItem('lastName') || '';
      }
    );
  }

  initializeForm(): void {
    this.composerForm = this.formBuilder.group({
      content: ['', [Validators.required, Validators.maxLength(200)]],
      scheduledFor: ['']
    });

    this.composerForm.get('content')?.valueChanges.subscribe(value => {
      this.characterCount = value ? value.length : 0;
    });
  }

  onContentChange(event: any): void {
    const content = event.target.value;
    this.characterCount = content.length;
  }

  // Get remaining characters (count down from max)
  getRemainingCharacters(): number {
    return this.maxCharacters - this.characterCount;
  }

  // Check if tweet can be submitted
  canSubmit(): boolean {
    const content = this.composerForm.get('content')?.value || '';
    return content.trim().length > 0 && this.characterCount <= this.maxCharacters;
  }

  // Get character count color
  getCharacterCountColor(): string {
    const remaining = this.getRemainingCharacters();
    if (remaining < 0) {
      return 'error';
    } else if (remaining < 15) {
      return 'warning';
    }
    return 'primary';
  }

  // Add emoji to tweet
  addEmoji(emoji: string): void {
    const content = this.composerForm.get('content')?.value || '';
    this.composerForm.patchValue({
      content: content + emoji
    });
    this.characterCount = (content + emoji).length;
    this.showEmojiPicker = false;
  }

  // Toggle emoji picker
  toggleEmojiPicker(): void {
    this.showEmojiPicker = !this.showEmojiPicker;
  }

  // Toggle media options
  toggleMediaOptions(): void {
    this.showMediaOptions = !this.showMediaOptions;
  }

  // Get random blue color for avatar
  getRandomBlueColor(): string {
    return this.blueColors[Math.floor(Math.random() * this.blueColors.length)];
  }

  // Get first letter of display name
  getFirstLetter(): string {
    const displayName = this.getDisplayName();
    return displayName.charAt(0).toUpperCase() || 'U';
  }

  // Get display name (firstName + lastName or just firstName)
  getDisplayName(): string {
    const firstName = this.currentFirstName || '';
    const lastName = this.currentLastName || '';
    
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (this.currentDisplayName) {
      return this.currentDisplayName;
    }
    return this.currentUsername || 'User';
  }

  // Handle image upload
  onImageUpload(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.addMedia(file, 'image');
    }
  }

  // Handle video upload
  onVideoUpload(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.addMedia(file, 'video');
    }
  }

  // Handle GIF selection
  onGifSelect(): void {
    // In a real app, this would open a GIF picker
    const gifUrl = prompt('Enter GIF URL:');
    if (gifUrl) {
      this.media.push({
        type: 'gif',
        url: gifUrl,
        altText: 'GIF'
      });
    }
  }

  // Add media to tweet
  private addMedia(file: File, type: 'image' | 'video' | 'gif'): void {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      if (this.media.length < 4) {
        this.media.push({
          type: type,
          url: e.target.result,
          altText: file.name
        });
      } else {
        alert('Maximum 4 media files allowed');
      }
    };
    reader.readAsDataURL(file);
  }

  // Remove media
  removeMedia(index: number): void {
    this.media.splice(index, 1);
  }

  // Toggle schedule tweet
  toggleSchedule(): void {
    this.isScheduled = !this.isScheduled;
    if (!this.isScheduled) {
      this.composerForm.patchValue({ scheduledFor: '' });
      this.scheduledDate = null;
    }
  }

  // Submit tweet
  submitTweet(): void {
    if (!this.canSubmit()) {
      alert('Please enter a valid tweet (1-280 characters)');
      return;
    }

    const content = this.composerForm.get('content')?.value;
    // ===== FIX: Use fresh display name from method, not stale property =====
    const displayName = this.getDisplayName();
    
    const newTweet: Omit<Tweet, 'id' | 'createdAt'> = {
      userId: this.currentUserId,
      username: this.currentUsername,
      displayName: displayName, // Use fresh display name
      profilePicture: this.currentProfilePicture,
      content: content,
      media: this.media.length > 0 ? this.media : undefined,
      likes: [],
      retweets: [],
      replies: [],
      isScheduled: this.isScheduled,
      scheduledFor: this.isScheduled ? this.scheduledDate || new Date() : undefined
    };

    console.log('📤 Submitting tweet with latest user data:', newTweet);

    this.tweetService.createTweet(newTweet).subscribe(
      (tweet: Tweet) => {
        this.tweetCreated.emit(tweet);
        this.resetForm();
        alert('Tweet posted successfully!');
      },
      error => {
        console.error('Error creating tweet:', error);
        alert('Error posting tweet. Please try again.');
      }
    );
  }

  // Preview tweet
  previewTweet(): void {
    const content = this.composerForm.get('content')?.value;
    console.log('Tweet Preview:', {
      content,
      media: this.media,
      isScheduled: this.isScheduled,
      scheduledFor: this.scheduledDate
    });
    alert(`Tweet Preview:\n\n${content}\n\nMedia: ${this.media.length} file(s)`);
  }

  // Reset form
  private resetForm(): void {
    this.composerForm.reset();
    this.characterCount = 0;
    this.media = [];
    this.isScheduled = false;
    this.scheduledDate = null;
  }

  // Extract and highlight hashtags and mentions
  getFormattedContent(): string {
    const content = this.composerForm.get('content')?.value || '';
    return content
      .replace(/#(\w+)/g, '<span class="hashtag">#$1</span>')
      .replace(/@(\w+)/g, '<span class="mention">@$1</span>');
  }
}
