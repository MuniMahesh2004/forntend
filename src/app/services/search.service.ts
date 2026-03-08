import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { UserSearchResult, TweetSearchResult, SearchFilterOptions } from '../models/search.model';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private usersApiUrl = 'http://localhost:3000/users';
  private tweetsApiUrl = 'http://localhost:3000/tweets';
  
  private searchResultsSubject = new BehaviorSubject<any[]>([]);
  public searchResults$ = this.searchResultsSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Search for users
  searchUsers(query: string): Observable<UserSearchResult[]> {
    if (!query || query.trim().length === 0) {
      return new Observable(observer => {
        observer.next([]);
        observer.complete();
      });
    }
    
    return new Observable(observer => {
      this.http.get<any[]>(this.usersApiUrl).subscribe(
        users => {
          const results = users.filter(user =>
            user.username.toLowerCase().includes(query.toLowerCase()) ||
            user.displayName.toLowerCase().includes(query.toLowerCase()) ||
            (user.bio && user.bio.toLowerCase().includes(query.toLowerCase()))
          ).map(user => ({
            id: user.id,
            username: user.username,
            displayName: user.displayName,
            bio: user.bio || '',
            profilePicture: user.profilePicture || 'assets/default-profile.png',
            isFollowing: false,
            followerCount: user.followers ? user.followers.length : 0
          }));
          observer.next(results);
          observer.complete();
        },
        error => observer.error(error)
      );
    });
  }

  // Get user suggestions (for real-time suggestions as user types)
  getUserSuggestions(query: string): Observable<string[]> {
    if (!query || query.trim().length === 0) {
      return new Observable(observer => {
        observer.next([]);
        observer.complete();
      });
    }

    return new Observable(observer => {
      this.http.get<any[]>(this.usersApiUrl).subscribe(
        users => {
          const suggestions = users
            .filter(user =>
              user.username.toLowerCase().startsWith(query.toLowerCase()) ||
              user.displayName.toLowerCase().startsWith(query.toLowerCase())
            )
            .map(user => `@${user.username}`)
            .slice(0, 10);
          observer.next(suggestions);
          observer.complete();
        },
        error => observer.error(error)
      );
    });
  }

  // Search for tweets
  searchTweets(query: string, filters?: SearchFilterOptions): Observable<TweetSearchResult[]> {
    if (!query || query.trim().length === 0) {
      return new Observable(observer => {
        observer.next([]);
        observer.complete();
      });
    }

    return new Observable(observer => {
      this.http.get<any[]>(this.tweetsApiUrl).subscribe(
        tweets => {
          let results = tweets.filter(tweet =>
            tweet.content.toLowerCase().includes(query.toLowerCase()) ||
            tweet.username.toLowerCase().includes(query.toLowerCase())
          ).map(tweet => ({
            id: tweet.id,
            userId: tweet.userId,
            username: tweet.username,
            displayName: tweet.displayName,
            profilePicture: tweet.profilePicture,
            content: tweet.content,
            createdAt: new Date(tweet.createdAt),
            likes: tweet.likes ? tweet.likes.length : 0,
            retweets: tweet.retweets ? tweet.retweets.length : 0,
            replies: tweet.replies ? tweet.replies.length : 0,
            timestamp: this.formatTimestamp(new Date(tweet.createdAt))
          }));

          // Apply filters if provided
          if (filters) {
            results = this.applyFilters(results, filters);
          }

          observer.next(results);
          observer.complete();
        },
        error => observer.error(error)
      );
    });
  }

  // Get trending hashtags
  getTrendingHashtags(): Observable<string[]> {
    return new Observable(observer => {
      this.http.get<any[]>(this.tweetsApiUrl).subscribe(
        tweets => {
          const hashtagMap = new Map<string, number>();
          
          tweets.forEach(tweet => {
            const hashtags = this.extractHashtags(tweet.content);
            hashtags.forEach(tag => {
              hashtagMap.set(tag, (hashtagMap.get(tag) || 0) + 1);
            });
          });

          const trending = Array.from(hashtagMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([tag]) => tag);

          observer.next(trending);
          observer.complete();
        },
        error => observer.error(error)
      );
    });
  }

  // Get trending searches
  getTrendingSearches(): Observable<string[]> {
    return new Observable(observer => {
      // In a real app, this would track search history
      const trending = [
        '#TechNews',
        '#WebDevelopment',
        '#Angular',
        '#JavaScript',
        '#ClimateAction',
        '#Innovation',
        '#StartupLife'
      ];
      observer.next(trending);
      observer.complete();
    });
  }

  // Apply filters to search results
  private applyFilters(results: TweetSearchResult[], filters: SearchFilterOptions): TweetSearchResult[] {
    let filtered = [...results];

    // Sort by selected option
    switch (filters.sortBy) {
      case 'date':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'engagement':
        filtered.sort((a, b) => (b.likes + b.retweets + b.replies) - (a.likes + a.retweets + a.replies));
        break;
      case 'relevance':
      default:
        // Keep original order (relevance based on search algorithm)
        break;
    }

    // Apply additional filters
    if (filters.filterBy) {
      switch (filters.filterBy) {
        case 'recent':
          const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          filtered = filtered.filter(t => new Date(t.createdAt) > oneDayAgo);
          break;
        case 'popular':
          filtered = filtered.filter(t => (t.likes + t.retweets) > 5);
          break;
      }
    }

    // Apply date range filter
    if (filters.dateRange) {
      filtered = filtered.filter(t =>
        new Date(t.createdAt) >= filters.dateRange!.from &&
        new Date(t.createdAt) <= filters.dateRange!.to
      );
    }

    return filtered;
  }

  // Extract hashtags from content
  private extractHashtags(content: string): string[] {
    const hashtagRegex = /#(\w+)/g;
    const hashtags: string[] = [];
    let match;
    while ((match = hashtagRegex.exec(content)) !== null) {
      hashtags.push(match[1]);
    }
    return hashtags;
  }

  // Format timestamp for display
  private formatTimestamp(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  }

  // Update search results in subject
  updateSearchResults(results: any[]): void {
    this.searchResultsSubject.next(results);
  }
}
