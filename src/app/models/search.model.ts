export interface SearchResult {
  id: string;
  type: 'user' | 'tweet';
  data: any;
  relevance?: number;
}

export interface UserSearchResult {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  profilePicture: string;
  isFollowing: boolean;
  followerCount: number;
}

export interface TweetSearchResult {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  profilePicture: string;
  content: string;
  createdAt: Date;
  likes: number;
  retweets: number;
  replies: number;
  timestamp: string;
}

export interface SearchFilterOptions {
  sortBy: 'relevance' | 'date' | 'engagement';
  filterBy?: 'recent' | 'popular' | 'images' | 'videos';
  dateRange?: {
    from: Date;
    to: Date;
  };
}
