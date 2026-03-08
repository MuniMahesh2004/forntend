import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Tweet, Media } from '../models/tweet.model';

@Injectable({
  providedIn: 'root'
})
export class TweetService {
  private apiUrl = 'http://localhost:3000/tweets';
  private tweetsSubject = new BehaviorSubject<Tweet[]>([]);
  public tweets$ = this.tweetsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadTweets();
  }

  // Load all tweets
  loadTweets(): void {
    this.http.get<Tweet[]>(this.apiUrl).subscribe(
      tweets => {
        // Convert date strings to Date objects
        const processedTweets = tweets.map(tweet => ({
          ...tweet,
          createdAt: new Date(tweet.createdAt)
        }));
        this.tweetsSubject.next(processedTweets);
      }
    );
  }

  // Get all tweets
  getAllTweets(): Observable<Tweet[]> {
    return this.http.get<Tweet[]>(this.apiUrl);
  }

  // Get tweets by user ID
  getTweetsByUserId(userId: string): Observable<Tweet[]> {
    return this.http.get<Tweet[]>(`${this.apiUrl}?userId=${userId}`);
  }

  // Get tweets for feed (combine user's tweets and followed users' tweets)
  getTweetsFeed(userId: string, followingList: string[]): Observable<Tweet[]> {
    const userIds = [userId, ...followingList];
    const query = userIds.map(id => `userId=${id}`).join('&');
    return this.http.get<Tweet[]>(`${this.apiUrl}?${query}`);
  }

  // Create a new tweet
  createTweet(tweet: Omit<Tweet, 'id' | 'createdAt'>): Observable<Tweet> {
    const newTweet = {
      ...tweet,
      createdAt: new Date(),
      likes: [],
      retweets: [],
      replies: []
    };
    return this.http.post<Tweet>(this.apiUrl, newTweet);
  }

  // Get tweet by ID
  getTweetById(id: string): Observable<Tweet> {
    return this.http.get<Tweet>(`${this.apiUrl}/${id}`);
  }

  // Update tweet
  updateTweet(id: string, updates: Partial<Tweet>): Observable<Tweet> {
    return this.http.patch<Tweet>(`${this.apiUrl}/${id}`, {
      ...updates,
      updatedAt: new Date()
    });
  }

  // Delete tweet
  deleteTweet(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Like/Unlike tweet
  toggleLikeTweet(tweetId: string, userId: string): Observable<Tweet> {
    return this.http.patch<Tweet>(`${this.apiUrl}/${tweetId}/like`, { userId });
  }

  // Retweet
  retweetTweet(tweetId: string, userId: string): Observable<Tweet> {
    return this.http.patch<Tweet>(`${this.apiUrl}/${tweetId}/retweet`, { userId });
  }

  // Add reply
  addReply(tweetId: string, replyId: string): Observable<Tweet> {
    return this.http.patch<Tweet>(`${this.apiUrl}/${tweetId}/reply`, { replyId });
  }

  // Get local tweets subject
  getTweetsSubject(): BehaviorSubject<Tweet[]> {
    return this.tweetsSubject;
  }

  // Update tweets in local subject
  updateTweetsSubject(tweets: Tweet[]): void {
    this.tweetsSubject.next(tweets);
  }

  // Parse mentions from tweet content
  extractMentions(content: string): string[] {
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let match;
    while ((match = mentionRegex.exec(content)) !== null) {
      mentions.push(match[1]);
    }
    return mentions;
  }

  // Parse hashtags from tweet content
  extractHashtags(content: string): string[] {
    const hashtagRegex = /#(\w+)/g;
    const hashtags: string[] = [];
    let match;
    while ((match = hashtagRegex.exec(content)) !== null) {
      hashtags.push(match[1]);
    }
    return hashtags;
  }

  // Parse URLs from tweet content
  extractUrls(content: string): string[] {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls: string[] = [];
    let match;
    while ((match = urlRegex.exec(content)) !== null) {
      urls.push(match[1]);
    }
    return urls;
  }

  // Schedule tweet
  scheduleTweet(tweet: Tweet, scheduledFor: Date): Observable<Tweet> {
    return this.http.post<Tweet>(`${this.apiUrl}/schedule`, {
      ...tweet,
      isScheduled: true,
      scheduledFor
    });
  }
}
