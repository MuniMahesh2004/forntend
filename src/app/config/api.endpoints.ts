// API Endpoints Configuration for Microservices
// Base URLs - Configure these based on your environment

export const API_CONFIG = {
  // Base URLs for different microservices
  baseUrl: 'http://localhost:8700', // API Gateway - the main entry point
  
  userServiceUrl: 'http://localhost:8001',
  tweetServiceUrl: 'http://localhost:8002',
  followServiceUrl: 'http://localhost:8003',
  searchServiceUrl: 'http://localhost:8004',
  mediaServiceUrl: 'http://localhost:8005',
  
  // Timeout configurations
  defaultTimeout: 30000, // 30 seconds
  uploadTimeout: 120000, // 2 minutes for file uploads
  
  // Circuit breaker settings (as per SRS)
  circuitBreaker: {
    timeout: 3000, // 3 seconds
    errorThreshold: 50, // 50%
    failureThreshold: 10, // open after 10 consecutive failures
    resetTimeout: 60000 // 60 seconds before attempting to retry
  }
};

// User Microservice Endpoints
export const USER_ENDPOINTS = {
  // Authentication
  login: '/api/v1/auth/login',
  register: '/api/v1/auth/register',
  logout: '/api/v1/auth/logout',
  refreshToken: '/api/v1/auth/refresh-token',
  resetPassword: '/api/v1/auth/reset-password',
  confirmReset: '/api/v1/auth/confirm-reset',
  
  // User Profile
  getProfile: '/api/v1/users/profile',
  updateProfile: '/api/v1/users/profile',
  getUserById: '/api/v1/users/:userId',
  getUserByUsername: '/api/v1/users/username/:username',
  setupProfile: '/api/v1/users/setup-profile',
  
  // Session
  validateToken: '/api/v1/auth/validate',
  getCurrentUser: '/api/v1/users/me'
};

// Tweet Microservice Endpoints
export const TWEET_ENDPOINTS = {
  // Tweet CRUD
  createTweet: '/api/v1/tweets',
  getTweet: '/api/v1/tweets/:tweetId',
  updateTweet: '/api/v1/tweets/:tweetId',
  deleteTweet: '/api/v1/tweets/:tweetId',
  getAllTweets: '/api/v1/tweets',
  getUserTweets: '/api/v1/tweets/user/:userId',
  
  // Tweet Feed
  getFeed: '/api/v1/tweets/feed/:userId',
  
  // Tweet Interactions
  likeTweet: '/api/v1/tweets/:tweetId/like',
  unlikeTweet: '/api/v1/tweets/:tweetId/unlike',
  retweetTweet: '/api/v1/tweets/:tweetId/retweet',
  removeRetweet: '/api/v1/tweets/:tweetId/retweet',
  replyToTweet: '/api/v1/tweets/:tweetId/reply',
  
  // Scheduling
  scheduleTweet: '/api/v1/tweets/schedule',
  getScheduledTweets: '/api/v1/tweets/scheduled/:userId'
};

// Follow Microservice Endpoints
export const FOLLOW_ENDPOINTS = {
  followUser: '/api/v1/follows/follow/:userId',
  unfollowUser: '/api/v1/follows/unfollow/:userId',
  getFollowers: '/api/v1/follows/followers/:userId',
  getFollowing: '/api/v1/follows/following/:userId',
  isFollowing: '/api/v1/follows/is-following/:userId/:targetUserId',
  removeFollower: '/api/v1/follows/remove-follower/:followerId'
};

// Search Microservice Endpoints
export const SEARCH_ENDPOINTS = {
  searchUsers: '/api/v1/search/users',
  searchTweets: '/api/v1/search/tweets',
  getTrendingHashtags: '/api/v1/search/trending/hashtags',
  getTrendingSearches: '/api/v1/search/trending/searches',
  getUserSuggestions: '/api/v1/search/suggestions/users',
  getTweetSuggestions: '/api/v1/search/suggestions/tweets'
};

// Media Microservice Endpoints
export const MEDIA_ENDPOINTS = {
  uploadMedia: '/api/v1/media/upload',
  getMedia: '/api/v1/media/:mediaId',
  deleteMedia: '/api/v1/media/:mediaId',
  uploadProfilePicture: '/api/v1/media/profile-picture',
  uploadCoverPhoto: '/api/v1/media/cover-photo',
  getMediaConstraints: '/api/v1/media/constraints'
};

// Helper function to construct full endpoint URLs
export function constructUrl(baseUrl: string, endpoint: string, params: { [key: string]: string } = {}): string {
  let url = baseUrl + endpoint;
  
  // Replace path parameters
  Object.keys(params).forEach(key => {
    url = url.replace(`:${key}`, params[key]);
  });
  
  return url;
}

// HTTP Status Codes (as per SRS)
export enum HttpStatusCode {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  VALIDATION_ERROR = 422,
  INTERNAL_SERVER_ERROR = 500,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504
}

// Error Messages (as per SRS)
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Please log in to continue',
  FORBIDDEN: 'You do not have permission to perform this action',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Please provide valid information',
  NETWORK_ERROR: 'Network error occurred. Please try again',
  SERVER_ERROR: 'Server error occurred. Please try again later',
  SESSION_EXPIRED: 'Your session has expired. Please log in again',
  INVALID_EMAIL: 'Please provide a valid email address',
  INVALID_PASSWORD: 'Password must contain lowercase, uppercase, digits, and special characters (8-16 characters)',
  PASSWORD_MISMATCH: 'Passwords do not match',
  EMAIL_ALREADY_EXISTS: 'Email is already associated with an existing account',
  INVALID_CREDENTIALS: 'Invalid email or password',
  FILE_TOO_LARGE: 'File size exceeds maximum limit',
  INVALID_FILE_TYPE: 'Invalid file type. Please upload a valid file'
};
