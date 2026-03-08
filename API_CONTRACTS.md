# Twitter Clone - API Contracts Documentation

This document defines all REST API endpoints required for backend implementation.

## Base URL Configuration

```
Development: http://localhost:3000
Production: https://api.twitter-app.com
```

## Authentication

All authenticated endpoints require the `Authorization` header:
```
Authorization: Bearer {JWT_TOKEN}
```

## Response Format

All endpoints return standardized responses:

### Success Response (2xx)
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* payload */ },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

### Paged Success Response
```json
{
  "success": true,
  "message": "Retrieved successfully",
  "data": [ /* array of items */ ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalElements": 150,
    "totalPages": 8
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ],
  "timestamp": 1709787600000,
  "statusCode": 400
}
```

---

## Authentication Endpoints

### 1. User Registration
**Endpoint**: `POST /api/v1/auth/register`
**Authentication**: None (Public)
**Description**: Register a new user account

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "firstName": "John",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

**Validations**:
- firstName: Only English letters, first letter of each word capitalized, 1+ word
- email: Valid email format with domain (com, org, in, etc.)
- password: 8-16 chars, includes lowercase, uppercase, digit, special character
- confirmPassword: Must match password field
- email: Must not already exist in system

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_123456789",
      "email": "john@example.com",
      "firstName": "John",
      "username": "john_123",
      "displayName": "John Doe"
    },
    "expiresIn": 3600
  },
  "timestamp": 1709787600000,
  "statusCode": 201
}
```

**Error Responses**:
- 400: Invalid input (validation errors)
- 409: Email already exists
- 422: Validation error with field details

---

### 2. User Login
**Endpoint**: `POST /api/v1/auth/login`
**Authentication**: None (Public)
**Description**: Authenticate user and return JWT token

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_123456789",
      "email": "john@example.com",
      "firstName": "John",
      "username": "john_123",
      "displayName": "John Doe",
      "profilePicture": "https://cdn.example.com/profiles/usr_123456789.jpg"
    },
    "expiresIn": 3600
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

**Error Responses**:
- 400: Missing credentials
- 401: Invalid email or password
- 500: Server error

---

### 3. User Logout
**Endpoint**: `POST /api/v1/auth/logout`
**Authentication**: Required (Bearer Token)
**Description**: Logout user and invalidate token

**Request Body**: `{}`

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Logged out successfully",
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 4. Validate Token
**Endpoint**: `POST /api/v1/auth/validate`
**Authentication**: Required (Bearer Token)
**Description**: Validate JWT token

**Request Body**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Token is valid",
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

**Error Responses**:
- 401: Invalid or expired token

---

### 5. Refresh Token
**Endpoint**: `POST /api/v1/auth/refresh-token`
**Authentication**: Optional
**Description**: Refresh authentication token before expiration

**Request Body**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Token refreshed",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresAt": 1709791200000
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 6. Request Password Reset
**Endpoint**: `POST /api/v1/auth/reset-password`
**Authentication**: None (Public)
**Description**: Send password reset email

**Request Body**:
```json
{
  "email": "john@example.com"
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Password reset email sent",
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 7. Confirm Password Reset
**Endpoint**: `POST /api/v1/auth/confirm-reset`
**Authentication**: None (Public)
**Description**: Confirm password reset with token

**Request Body**:
```json
{
  "token": "reset_token_from_email",
  "password": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Password reset successfully",
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

## User Profile Endpoints

### 1. Get Current User Profile
**Endpoint**: `GET /api/v1/users/profile`
**Authentication**: Required
**Description**: Get current authenticated user's profile

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Profile retrieved",
  "data": {
    "id": "usr_123456789",
    "firstName": "John",
    "username": "john_doe_123",
    "displayName": "John Doe",
    "email": "john@example.com",
    "bio": "Software developer and tech enthusiast",
    "location": "San Francisco, CA",
    "website": "https://johndoe.com",
    "profilePicture": "https://cdn.example.com/profiles/usr_123456789.jpg",
    "coverPhoto": "https://cdn.example.com/covers/usr_123456789.jpg",
    "followerCount": 150,
    "followingCount": 200,
    "tweetsCount": 45,
    "createdAt": "2023-01-15T10:30:00Z"
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 2. Update User Profile
**Endpoint**: `PUT /api/v1/users/profile`
**Authentication**: Required
**Description**: Update user profile information

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "displayName": "John Doe",
  "bio": "Updated bio",
  "location": "New York, NY",
  "website": "https://newwebsite.com",
  "profilePictureUrl": "https://cdn.example.com/profiles/new_pic.jpg",
  "coverPhotoUrl": "https://cdn.example.com/covers/new_cover.jpg"
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { /* updated profile */ },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 3. Setup Initial Profile
**Endpoint**: `POST /api/v1/users/setup-profile`
**Authentication**: Required
**Description**: Initial profile setup after registration

**Request Headers**:
```
Content-Type: multipart/form-data
```

**Request Body** (FormData):
```
- profilePicture: File (image)
- coverPhoto: File (image)
- bio: string (max 280 chars)
- location: string
- website: string
```

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Profile setup completed",
  "data": { /* user profile */ },
  "timestamp": 1709787600000,
  "statusCode": 201
}
```

---

### 4. Get User by ID
**Endpoint**: `GET /api/v1/users/{userId}`
**Authentication**: Optional
**Description**: Get public user profile by ID

**URL Parameters**:
- `userId` (required): User ID

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "User retrieved",
  "data": {
    "id": "usr_123456789",
    "username": "john_doe_123",
    "displayName": "John Doe",
    "bio": "Software developer",
    "location": "San Francisco, CA",
    "profilePicture": "https://cdn.example.com/profiles/usr_123456789.jpg",
    "coverPhoto": "https://cdn.example.com/covers/usr_123456789.jpg",
    "followerCount": 150,
    "followingCount": 200,
    "tweetsCount": 45,
    "isFollowing": false,
    "isFollowedBy": false,
    "joinedDate": "2023-01-15T10:30:00Z"
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 5. Get User by Username
**Endpoint**: `GET /api/v1/users/username/{username}`
**Authentication**: Optional
**Description**: Get public user profile by username

**URL Parameters**:
- `username` (required): Username

**Success Response**: Same as Get User by ID

---

### 6. Get Current Authenticated User
**Endpoint**: `GET /api/v1/users/me`
**Authentication**: Required
**Description**: Get current authenticated user details

**Success Response**: Same as Get Current User Profile

---

## Tweet Endpoints

### 1. Create Tweet
**Endpoint**: `POST /api/v1/tweets`
**Authentication**: Required
**Description**: Create a new tweet

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "content": "This is my first tweet! #excited",
  "mediaIds": ["med_123", "med_456"],
  "hashtags": ["excited", "twitter"],
  "mentions": ["@username1", "@username2"],
  "urls": ["https://example.com"],
  "scheduledFor": null
}
```

**Validations**:
- content: 1-280 characters (mandatory)
- mediaIds: Array (max 4 items)
- scheduledFor: Optional ISO 8601 datetime

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Tweet created successfully",
  "data": {
    "id": "twt_123456789",
    "content": "This is my first tweet! #excited",
    "authorId": "usr_123456789",
    "author": {
      "id": "usr_123456789",
      "username": "john_doe_123",
      "displayName": "John Doe",
      "profilePicture": "https://cdn.example.com/profiles/usr_123456789.jpg"
    },
    "media": [],
    "likeCount": 0,
    "retweetCount": 0,
    "replyCount": 0,
    "createdAt": "2024-03-06T16:30:00Z",
    "updatedAt": "2024-03-06T16:30:00Z"
  },
  "timestamp": 1709787600000,
  "statusCode": 201
}
```

---

### 2. Get Tweet by ID
**Endpoint**: `GET /api/v1/tweets/{tweetId}`
**Authentication**: Optional
**Description**: Get tweet details

**URL Parameters**:
- `tweetId` (required): Tweet ID

**Query Parameters**:
- `includeReplies` (optional): boolean, include replies

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tweet retrieved",
  "data": { /* tweet object */ },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 3. Update Tweet
**Endpoint**: `PUT /api/v1/tweets/{tweetId}`
**Authentication**: Required
**Description**: Update tweet (only by author)

**URL Parameters**:
- `tweetId` (required): Tweet ID

**Request Body**:
```json
{
  "content": "Updated tweet content",
  "mediaIds": ["med_123"]
}
```

**Authorization Check**: User must be tweet author

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tweet updated successfully",
  "data": { /* updated tweet */ },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 4. Delete Tweet
**Endpoint**: `DELETE /api/v1/tweets/{tweetId}`
**Authentication**: Required
**Description**: Delete tweet (only by author)

**Authorization Check**: User must be tweet author

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tweet deleted successfully",
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 5. Get User Tweets
**Endpoint**: `GET /api/v1/tweets/user/{userId}`
**Authentication**: Optional
**Description**: Get all tweets by a user with pagination

**URL Parameters**:
- `userId` (required): User ID

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `pageSize` (optional): Items per page (default: 20, max: 100)
- `sort` (optional): Sort order (newest, oldest)

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tweets retrieved",
  "data": [ /* array of tweets */ ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalElements": 150,
    "totalPages": 8
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 6. Get Tweet Feed
**Endpoint**: `GET /api/v1/tweets/feed/{userId}`
**Authentication**: Required
**Description**: Get feed for current user (user's + following users' tweets)

**URL Parameters**:
- `userId` (required): Current user ID

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `pageSize` (optional): Items per page (default: 20)
- `filter` (optional): all, following, media

**Success Response**: Paged array of tweets

---

### 7. Like Tweet
**Endpoint**: `POST /api/v1/tweets/{tweetId}/like`
**Authentication**: Required
**Description**: Like a tweet

**URL Parameters**:
- `tweetId` (required): Tweet ID

**Request Body**: `{}`

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tweet liked",
  "data": {
    "likeCount": 42,
    "isLiked": true
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 8. Unlike Tweet
**Endpoint**: `DELETE /api/v1/tweets/{tweetId}/like`
**Authentication**: Required
**Description**: Remove like from tweet

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Like removed",
  "data": {
    "likeCount": 41,
    "isLiked": false
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 9. Retweet
**Endpoint**: `POST /api/v1/tweets/{tweetId}/retweet`
**Authentication**: Required
**Description**: Retweet a tweet

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Retweet successful",
  "data": {
    "retweetCount": 25,
    "isRetweeted": true,
    "retweetId": "rtwt_123456789"
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 10. Remove Retweet
**Endpoint**: `DELETE /api/v1/tweets/{tweetId}/retweet`
**Authentication**: Required
**Description**: Remove retweet

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Retweet removed",
  "data": {
    "retweetCount": 24,
    "isRetweeted": false
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 11. Reply to Tweet
**Endpoint**: `POST /api/v1/tweets/{tweetId}/reply`
**Authentication**: Required
**Description**: Reply to a tweet

**URL Parameters**:
- `tweetId` (required): Tweet ID being replied to

**Request Body**:
```json
{
  "content": "Great tweet!",
  "mediaIds": []
}
```

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Reply created successfully",
  "data": { /* reply tweet object */ },
  "timestamp": 1709787600000,
  "statusCode": 201
}
```

---

### 12. Schedule Tweet
**Endpoint**: `POST /api/v1/tweets/schedule`
**Authentication**: Required
**Description**: Schedule a tweet for later

**Request Body**:
```json
{
  "content": "Scheduled tweet content",
  "mediaIds": [],
  "scheduledFor": "2024-03-10T14:30:00Z"
}
```

**Validation**: scheduledFor must be in future

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Tweet scheduled successfully",
  "data": {
    "id": "twt_123456789",
    "content": "Scheduled tweet content",
    "scheduledFor": "2024-03-10T14:30:00Z",
    "status": "SCHEDULED"
  },
  "timestamp": 1709787600000,
  "statusCode": 201
}
```

---

## Follow Management Endpoints

### 1. Follow User
**Endpoint**: `POST /api/v1/follows/follow/{userId}`
**Authentication**: Required
**Description**: Follow a user

**URL Parameters**:
- `userId` (required): User to follow

**Request Body**: `{}`

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "User followed successfully",
  "data": {
    "followingId": "usr_123456789",
    "followingCount": 201,
    "isFollowing": true
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 2. Unfollow User
**Endpoint**: `DELETE /api/v1/follows/follow/{userId}`
**Authentication**: Required
**Description**: Unfollow a user

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "User unfollowed successfully",
  "data": {
    "followingId": "usr_123456789",
    "followingCount": 200,
    "isFollowing": false
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 3. Get Followers
**Endpoint**: `GET /api/v1/follows/followers/{userId}`
**Authentication**: Optional
**Description**: Get list of followers for a user

**URL Parameters**:
- `userId` (required): User ID

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `pageSize` (optional): Items per page (default: 20)
- `search` (optional): Search follower names

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Followers retrieved",
  "data": [
    {
      "id": "usr_987654321",
      "username": "jane_doe",
      "displayName": "Jane Doe",
      "profilePicture": "https://cdn.example.com/profiles/usr_987654321.jpg",
      "isFollowing": false,
      "followerCount": 500
    }
  ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalElements": 150,
    "totalPages": 8
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 4. Get Following
**Endpoint**: `GET /api/v1/follows/following/{userId}`
**Authentication**: Optional
**Description**: Get list of users that a user is following

**URL Parameters**:
- `userId` (required): User ID

**Query Parameters**:
- `page` (optional): Page number
- `pageSize` (optional): Items per page
- `search` (optional): Search following names

**Success Response**: Same as Get Followers

---

### 5. Check Is Following
**Endpoint**: `GET /api/v1/follows/is-following/{userId}/{targetUserId}`
**Authentication**: Optional
**Description**: Check if one user follows another

**URL Parameters**:
- `userId` (required): Current user ID
- `targetUserId` (required): User to check

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Check completed",
  "data": {
    "isFollowing": true
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 6. Remove Follower
**Endpoint**: `DELETE /api/v1/follows/remove-follower/{followerId}`
**Authentication**: Required
**Description**: Remove a follower from current user's followers

**URL Parameters**:
- `followerId` (required): Follower to remove

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Follower removed successfully",
  "data": {
    "followerId": "usr_123456789",
    "followerCount": 149
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

## Search Endpoints

### 1. Search Users
**Endpoint**: `GET /api/v1/search/users`
**Authentication**: Optional
**Description**: Search for users

**Query Parameters**:
- `query` (required): Search query
- `page` (optional): Page number
- `pageSize` (optional): Items per page

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Users found",
  "data": [
    {
      "id": "usr_123456789",
      "username": "john_doe_123",
      "displayName": "John Doe",
      "bio": "Software developer",
      "profilePicture": "https://cdn.example.com/profiles/usr_123456789.jpg",
      "followerCount": 150,
      "isFollowing": false
    }
  ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalElements": 5,
    "totalPages": 1
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 2. Search Tweets
**Endpoint**: `GET /api/v1/search/tweets`
**Authentication**: Optional
**Description**: Search for tweets

**Query Parameters**:
- `query` (required): Search query or hashtag
- `sortBy` (optional): relevance, latest, mostLiked
- `fromUserId` (optional): Filter by user
- `page` (optional): Page number
- `pageSize` (optional): Items per page

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Tweets found",
  "data": [ /* array of tweets */ ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalElements": 45,
    "totalPages": 3
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 3. Get User Suggestions
**Endpoint**: `GET /api/v1/search/suggestions/users`
**Authentication**: Optional
**Description**: Get user suggestions (real-time as user types)

**Query Parameters**:
- `query` (required): Partial query

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Suggestions retrieved",
  "data": [
    {
      "id": "usr_123456789",
      "username": "john_doe_123",
      "displayName": "John Doe",
      "profilePicture": "https://cdn.example.com/profiles/usr_123456789.jpg"
    }
  ],
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 4. Get Tweet Suggestions
**Endpoint**: `GET /api/v1/search/suggestions/tweets`
**Authentication**: Optional
**Description**: Get tweet suggestions (hashtags/searches)

**Query Parameters**:
- `query` (required): Partial query

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Suggestions retrieved",
  "data": [
    {
      "text": "#excited",
      "count": 1250
    }
  ],
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 5. Get Trending Hashtags
**Endpoint**: `GET /api/v1/search/trending/hashtags`
**Authentication**: Optional
**Description**: Get trending hashtags

**Query Parameters**:
- `limit` (optional): Number of hashtags (default: 10, max: 50)

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Trending hashtags retrieved",
  "data": [
    {
      "hashtag": "#twitter",
      "tweetCount": 50000,
      "rank": 1
    }
  ],
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 6. Get Trending Searches
**Endpoint**: `GET /api/v1/search/trending/searches`
**Authentication**: Optional
**Description**: Get trending search queries

**Query Parameters**:
- `limit` (optional): Number of searches (default: 10)

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Trending searches retrieved",
  "data": [
    {
      "query": "Angular",
      "searchCount": 15000,
      "rank": 1
    }
  ],
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

## Media Endpoints

### 1. Upload Media
**Endpoint**: `POST /api/v1/media/upload`
**Authentication**: Required
**Description**: Upload media files (images, videos, GIFs)

**Request Headers**:
```
Content-Type: multipart/form-data
```

**Request Body** (FormData):
```
- files: File[] (max 4 files)
- type: string (tweet, profile, cover)
```

**Validation**:
- Max file size: 50MB per file (configurable per SRS)
- Allowed types: image/jpeg, image/png, image/gif, video/mp4, video/webm
- Max 4 files per upload

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Files uploaded successfully",
  "data": {
    "mediaIds": ["med_123", "med_456"],
    "urls": [
      "https://cdn.example.com/media/med_123.jpg",
      "https://cdn.example.com/media/med_456.mp4"
    ]
  },
  "timestamp": 1709787600000,
  "statusCode": 201
}
```

**Error Response (413)**:
```json
{
  "success": false,
  "message": "File size exceeds maximum limit",
  "errors": [
    {
      "field": "file",
      "message": "File too large"
    }
  ],
  "statusCode": 413
}
```

---

### 2. Get Media
**Endpoint**: `GET /api/v1/media/{mediaId}`
**Authentication**: Optional
**Description**: Get media metadata

**URL Parameters**:
- `mediaId` (required): Media ID

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Media retrieved",
  "data": {
    "id": "med_123",
    "fileName": "photo.jpg",
    "fileSize": 2097152,
    "mimeType": "image/jpeg",
    "width": 1920,
    "height": 1080,
    "uploadedAt": "2024-03-06T16:30:00Z",
    "uploadedBy": "usr_123456789",
    "url": "https://cdn.example.com/media/med_123.jpg"
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 3. Delete Media
**Endpoint**: `DELETE /api/v1/media/{mediaId}`
**Authentication**: Required
**Description**: Delete media file

**URL Parameters**:
- `mediaId` (required): Media ID

**Authorization**: User who uploaded the media

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Media deleted successfully",
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

### 4. Upload Profile Picture
**Endpoint**: `POST /api/v1/media/profile-picture`
**Authentication**: Required
**Description**: Upload profile picture

**Request Headers**:
```
Content-Type: multipart/form-data
```

**Request Body** (FormData):
```
- file: File (image only, max 10MB)
```

**Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Profile picture uploaded",
  "data": {
    "url": "https://cdn.example.com/profiles/usr_123456789.jpg",
    "mediaId": "med_123"
  },
  "timestamp": 1709787600000,
  "statusCode": 201
}
```

---

### 5. Upload Cover Photo
**Endpoint**: `POST /api/v1/media/cover-photo`
**Authentication**: Required
**Description**: Upload cover photo

**Request Body** (FormData):
```
- file: File (image only, max 20MB)
```

**Success Response**: Same as Upload Profile Picture

---

### 6. Get Media Constraints
**Endpoint**: `GET /api/v1/media/constraints`
**Authentication**: Optional
**Description**: Get media upload constraints

**Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Constraints retrieved",
  "data": {
    "maxFileSize": 52428800,
    "maxFiles": 4,
    "allowedMimeTypes": [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/webm"
    ],
    "allowedExtensions": ["jpg", "jpeg", "png", "gif", "webp", "mp4", "webm"]
  },
  "timestamp": 1709787600000,
  "statusCode": 200
}
```

---

## HTTP Status Codes

| Code | Meaning | Use Case |
|------|---------|----------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | User doesn't have permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Email/username already exists |
| 413 | Payload Too Large | File size exceeds limit |
| 422 | Unprocessable Entity | Validation error |
| 500 | Server Error | Unexpected server error |
| 503 | Service Unavailable | Service is down |
| 504 | Gateway Timeout | Request timeout (3s per SRS) |

---

## Circuit Breaker Pattern Implementation

Per SRS requirements, implement circuit breaker for critical services:

- **Timeout**: 3 seconds
- **Error Threshold**: 50%
- **Failure Threshold**: 10 consecutive failures
- **Reset Timeout**: 60 seconds
- **Fallback**: Return generic error message

Applied to: User, Tweet, Follow, Search, Media services

---

## Rate Limiting (Recommended)

- **General endpoints**: 100 requests/minute per user
- **Upload endpoints**: 10 uploads/minute
- **Search endpoints**: 50 requests/minute
- **Authentication**: 5 attempts/minute

Return 429 (Too Many Requests) when exceeded.

---

## Security Requirements (Per SRS)

- All passwords: Hashed using bcrypt (10+ rounds)
- All tokens: JWT with 1-hour expiration
- All HTTPS: Use HTTPS in production
- CORS: Configure allowed origins
- CSRF: Implement CSRF tokens for state-changing operations
- Input Validation: Validate all inputs server-side
- SQL Injection: Use parameterized queries
- XSS Protection: Sanitize all user inputs

---

## Database Schema Notes

### Users Table
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  bio VARCHAR(280),
  location VARCHAR(100),
  website VARCHAR(255),
  profile_picture_url VARCHAR(500),
  cover_photo_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_username ON users(username);
```

### Tweets Table
```sql
CREATE TABLE tweets (
  id VARCHAR(36) PRIMARY KEY,
  content VARCHAR(280) NOT NULL,
  author_id VARCHAR(36) NOT NULL,
  like_count INT DEFAULT 0,
  retweet_count INT DEFAULT 0,
  reply_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  scheduled_for TIMESTAMP NULL,
  status ENUM('DRAFT', 'PUBLISHED', 'SCHEDULED', 'DELETED'),
  FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE INDEX idx_author_id ON tweets(author_id);
CREATE INDEX idx_created_at ON tweets(created_at);
CREATE INDEX idx_scheduled_for ON tweets(scheduled_for) WHERE scheduled_for IS NOT NULL;
```

---

## Testing with Postman/Insomnia

1. Import the API collection
2. Set authorization header with bearer token
3. Test each endpoint with sample data
4. Verify response codes and structure
5. Test error scenarios
6. Load test critical endpoints

---

End of API Contracts Documentation
