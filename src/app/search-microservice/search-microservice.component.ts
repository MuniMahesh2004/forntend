import { Component, OnInit } from '@angular/core';
import { SearchService } from '../services/search.service';
import { UserSearchResult, TweetSearchResult, SearchFilterOptions } from '../models/search.model';

@Component({
  selector: 'app-search-microservice',
  templateUrl: './search-microservice.component.html',
  styleUrls: ['./search-microservice.component.css']
})
export class SearchMicroserviceComponent implements OnInit {
  searchQuery = '';
  searchType: 'users' | 'tweets' | 'all' = 'all'; // 'users', 'tweets', or 'all'
  userResults: UserSearchResult[] = [];
  tweetResults: TweetSearchResult[] = [];
  suggestions: string[] = [];
  
  showSuggestions = false;
  isSearching = false;
  hasSearched = false;
  
  trendingSearches: string[] = [];
  sortBy: 'relevance' | 'date' | 'engagement' = 'relevance';
  showFilters = false;
  
  currentUserId = 'user123'; // Should come from auth service

  constructor(private searchService: SearchService) {}

  ngOnInit(): void {
    this.loadTrendingSearches();
  }

  onSearchInput(event: any): void {
    this.searchQuery = event.target.value;

    if (this.searchQuery.length === 0) {
      this.suggestions = [];
      this.showSuggestions = false;
      this.hasSearched = false;
      this.userResults = [];
      this.tweetResults = [];
      return;
    }

    // Get suggestions
    if (this.searchType === 'users' || this.searchType === 'all') {
      this.searchService.getUserSuggestions(this.searchQuery).subscribe(
        (suggestions: string[]) => {
          this.suggestions = suggestions;
          this.showSuggestions = true;
        },
        error => console.error('Error getting suggestions:', error)
      );
    }
  }

  selectSuggestion(suggestion: string): void {
    this.searchQuery = suggestion;
    this.showSuggestions = false;
    this.performSearch();
  }

  performSearch(): void {
    if (this.searchQuery.trim().length === 0) {
      return;
    }

    this.hasSearched = true;
    this.isSearching = true;
    this.showSuggestions = false;

    if (this.searchType === 'users' || this.searchType === 'all') {
      this.searchService.searchUsers(this.searchQuery).subscribe(
        (results: UserSearchResult[]) => {
          this.userResults = results;
          if (this.searchType === 'users') {
            this.isSearching = false;
          }
        },
        error => {
          console.error('Error searching users:', error);
          this.isSearching = false;
        }
      );
    }

    if (this.searchType === 'tweets' || this.searchType === 'all') {
      const filters: SearchFilterOptions = {
        sortBy: this.sortBy
      };

      this.searchService.searchTweets(this.searchQuery, filters).subscribe(
        (results: TweetSearchResult[]) => {
          this.tweetResults = results;
          if (this.searchType === 'tweets') {
            this.isSearching = false;
          } else {
            this.isSearching = false;
          }
        },
        error => {
          console.error('Error searching tweets:', error);
          this.isSearching = false;
        }
      );
    }
  }

  setSearchType(type: 'users' | 'tweets' | 'all'): void {
    this.searchType = type;
    if (this.hasSearched) {
      this.performSearch();
    }
  }

  setSortBy(sort: 'relevance' | 'date' | 'engagement'): void {
    this.sortBy = sort;
    if (this.hasSearched) {
      this.performSearch();
    }
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  followUser(userId: string): void {
    console.log('Following user:', userId);
    // Call follow service
  }

  unfollowUser(userId: string): void {
    console.log('Unfollowing user:', userId);
    // Call follow service
  }

  viewUserProfile(username: string): void {
    console.log('Viewing profile:', username);
    // Navigate to profile
  }

  viewTweetDetails(tweetId: string): void {
    console.log('Viewing tweet:', tweetId);
    // Navigate to tweet details
  }

  loadTrendingSearches(): void {
    this.searchService.getTrendingSearches().subscribe(
      (trending: string[]) => {
        this.trendingSearches = trending;
      },
      error => console.error('Error loading trending searches:', error)
    );
  }

  selectTrendingSearch(search: string): void {
    this.searchQuery = search;
    this.performSearch();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.userResults = [];
    this.tweetResults = [];
    this.suggestions = [];
    this.hasSearched = false;
    this.showSuggestions = false;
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
