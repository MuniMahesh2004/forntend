import { Component, OnInit } from '@angular/core';
import { TweetService } from '../../services/tweet.service';
import { FollowService } from '../../services/follow.service';
import { Tweet } from '../../models/tweet.model';

@Component({
  selector: 'app-tweet-feed',
  templateUrl: './tweet-feed.component.html',
  styleUrls: ['./tweet-feed.component.css']
})
export class TweetFeedComponent implements OnInit {
  tweets: Tweet[] = [];
  filteredTweets: Tweet[] = [];
  isLoading = false;
  filterBy = 'all'; // all, following, media
  currentUserId: string;
  followingList: string[] = [];

  constructor(
    private tweetService: TweetService,
    private followService: FollowService
  ) {
    // Get current user ID from localStorage
    // This is set during login by the login component
    this.currentUserId = localStorage.getItem('userId') || '';
  }

  ngOnInit(): void {
    // Load tweets for the authenticated user
    if (this.currentUserId) {
      this.loadTweets();
    } else {
      console.warn('No user ID found. User may not be logged in.');
    }
    this.subscribeToTweets();
  }

  loadTweets(): void {
    if (!this.currentUserId) return;
    
    this.isLoading = true;
    
    // Load tweets for feed (user's tweets + following users' tweets)
    this.tweetService.getTweetsFeed(this.currentUserId, this.followingList).subscribe(
      (tweets: Tweet[]) => {
        this.tweets = tweets.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.applyFilter();
        this.isLoading = false;
      },
      error => {
        console.error('Error loading tweets:', error);
        this.isLoading = false;
      }
    );
  }

  refreshFeed(): void {
    this.loadTweets();
  }

  trackByTweet(index: number, tweet: Tweet): string {
    return tweet.id || index.toString();
  }

  subscribeToTweets(): void {
    this.tweetService.tweets$.subscribe(tweets => {
      this.tweets = tweets;
      this.applyFilter();
    });
  }

  applyFilter(): void {
    switch (this.filterBy) {
      case 'following':
        this.filteredTweets = this.tweets.filter(tweet =>
          this.followingList.includes(tweet.userId) || tweet.userId === this.currentUserId
        );
        break;
      case 'media':
        this.filteredTweets = this.tweets.filter(tweet =>
          tweet.media && tweet.media.length > 0
        );
        break;
      case 'all':
      default:
        this.filteredTweets = this.tweets;
    }
  }

  setFilter(filter: string): void {
    this.filterBy = filter;
    this.applyFilter();
  }

  onTweetCreated(tweet: Tweet): void {
    console.log('New tweet created:', tweet);
    this.loadTweets(); // Reload tweets to show the new one
  }

  onTweetDeleted(tweetId: string): void {
    this.tweets = this.tweets.filter(tweet => tweet.id !== tweetId);
    this.applyFilter();
  }

  onTweetUpdated(updatedTweet: Tweet): void {
    const index = this.tweets.findIndex(tweet => tweet.id === updatedTweet.id);
    if (index > -1) {
      this.tweets[index] = updatedTweet;
      this.applyFilter();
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
}
