import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Tweet } from '../../models/tweet.model';
import { TweetService } from '../../services/tweet.service';

@Component({
  selector: 'app-tweet-card',
  templateUrl: './tweet-card.component.html',
  styleUrls: ['./tweet-card.component.css']
})
export class TweetCardComponent implements OnInit {
  @Input() tweet!: Tweet;
  @Input() currentUserId!: string;
  @Output() tweetDeleted = new EventEmitter<string>();
  @Output() tweetUpdated = new EventEmitter<Tweet>();

  isLiked = false;
  isRetweeted = false;
  isEditing = false;
  editedContent = '';
  showOptions = false;
  defaultProfilePic = 'https://via.placeholder.com/48/1DA1F2/FFFFFF?text=User';

  constructor(
    private tweetService: TweetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkIfLiked();
    this.checkIfRetweeted();
    // Set default profile picture if not provided
    if (!this.tweet.profilePicture) {
      this.tweet.profilePicture = this.defaultProfilePic;
    }
  }

  checkIfLiked(): void {
    this.isLiked = this.tweet.likes && this.tweet.likes.includes(this.currentUserId);
  }

  checkIfRetweeted(): void {
    this.isRetweeted = this.tweet.retweets && this.tweet.retweets.includes(this.currentUserId);
  }

  toggleLike(): void {
    if (this.isLiked) {
      // Remove like
      this.tweet.likes = this.tweet.likes.filter(id => id !== this.currentUserId);
    } else {
      // Add like
      if (!this.tweet.likes) this.tweet.likes = [];
      this.tweet.likes.push(this.currentUserId);
    }
    this.isLiked = !this.isLiked;

    this.tweetService.updateTweet(this.tweet.id, { likes: this.tweet.likes }).subscribe(
      (updatedTweet: Tweet) => {
        this.tweetUpdated.emit(updatedTweet);
      },
      error => console.error('Error updating like:', error)
    );
  }

  toggleRetweet(): void {
    if (this.isRetweeted) {
      // Remove retweet
      this.tweet.retweets = this.tweet.retweets.filter(id => id !== this.currentUserId);
    } else {
      // Add retweet
      if (!this.tweet.retweets) this.tweet.retweets = [];
      this.tweet.retweets.push(this.currentUserId);
    }
    this.isRetweeted = !this.isRetweeted;

    this.tweetService.updateTweet(this.tweet.id, { retweets: this.tweet.retweets }).subscribe(
      (updatedTweet: Tweet) => {
        this.tweetUpdated.emit(updatedTweet);
      },
      error => console.error('Error updating retweet:', error)
    );
  }

  toggleOptions(): void {
    this.showOptions = !this.showOptions;
  }

  startEdit(): void {
    this.editedContent = this.tweet.content;
    this.isEditing = true;
    this.showOptions = false;
  }

  saveEdit(): void {
    if (this.editedContent.trim().length === 0 || this.editedContent.length > 280) {
      alert('Tweet must be between 1-280 characters');
      return;
    }

    this.tweetService.updateTweet(this.tweet.id, { content: this.editedContent }).subscribe(
      (updatedTweet: Tweet) => {
        this.tweet = updatedTweet;
        this.isEditing = false;
        this.tweetUpdated.emit(updatedTweet);
        alert('Tweet updated successfully!');
      },
      error => {
        console.error('Error updating tweet:', error);
        alert('Error updating tweet');
      }
    );
  }

  cancelEdit(): void {
    this.isEditing = false;
  }

  deleteTweet(): void {
    if (confirm('Are you sure you want to delete this tweet?')) {
      this.tweetService.deleteTweet(this.tweet.id).subscribe(
        () => {
          this.tweetDeleted.emit(this.tweet.id);
          alert('Tweet deleted successfully!');
        },
        error => {
          console.error('Error deleting tweet:', error);
          alert('Error deleting tweet');
        }
      );
    }
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    
    return new Date(date).toLocaleDateString();
  }

  getDisplayName(): string {
    if (!this.tweet) return '';
    
    const firstName = this.tweet.firstName || '';
    const lastName = this.tweet.lastName || '';
    
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (this.tweet.displayName) {
      return this.tweet.displayName;
    }
    
    return this.tweet.username || '';
  }

  canEdit(): boolean {
    return this.tweet.userId === this.currentUserId;
  }

  canDelete(): boolean {
    return this.tweet.userId === this.currentUserId;
  }

  replyToTweet(): void {
    console.log('Reply to tweet:', this.tweet.id);
    // This would open a reply composer modal in future
  }

  goToUserProfile(): void {
    this.router.navigate(['/profile', this.tweet.username]);
  }

  onProfilePicError(event: any): void {
    event.target.src = this.defaultProfilePic;
  }
}
