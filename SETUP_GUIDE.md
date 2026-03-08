# Twitter Clone - Quick Setup & Testing Guide

## Project Structure Overview

```
group26-frontend/
├── src/
│   └── app/
│       ├── models/                    # Data models
│       │   ├── user.model.ts
│       │   ├── tweet.model.ts
│       │   └── search.model.ts
│       ├── services/                  # Business logic
│       │   ├── user.service.ts
│       │   ├── tweet.service.ts       # NEW
│       │   ├── search.service.ts      # NEW
│       │   └── follow.service.ts      # NEW
│       ├── tweet-microservice/
│       │   ├── tweet-composer/        # NEW - Create tweets
│       │   ├── tweet-feed/            # UPDATED - List tweets
│       │   ├── tweet-card/            # UPDATED - Single tweet
│       │   ├── tweet-layout/          # UPDATED - Main container
│       │   ├── sidebar/
│       │   └── trends/
│       ├── follow-management/         # NEW - Follow/Followers
│       ├── search-microservice/       # UPDATED - User & tweet search
│       ├── app.module.ts              # UPDATED
│       ├── app-routing.module.ts      # UPDATED
│       └── ...other components
├── package.json
├── db.json                             # JSON Server database
├── angular.json
└── README.md
```

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start JSON Server (Backend Mock)
```bash
npm install -g json-server
json-server --watch db.json --port 3000
```

### 3. Start Angular Development Server
```bash
ng serve
# or
npm start
```

Navigate to `http://localhost:4200/`

## Features Checklist

### ✅ US 04: Tweet Creation and Storage

**Component**: `app-tweet-composer`

Features:
- [x] Create tweet option in dashboard
- [x] Tweet composer with 280 character limit
- [x] Character counter (green/yellow/red states)
- [x] Disable "Tweet" button when exceeding limit
- [x] Add images (up to 4 files)
- [x] Add videos
- [x] Add GIFs
- [x] Add emojis with emoji picker
- [x] Preview tweet before posting
- [x] Support hashtags, mentions (@), URLs
- [x] Schedule tweet for later
- [x] Publish tweet immediately
- [x] Visible in timeline and profile
- [x] Edit own tweets
- [x] Delete own tweets
- [x] Secure storage with user association

**How to Test**:
1. Navigate to `/tweet` route
2. Click on tweet composer
3. Type a tweet (max 280 chars)
4. Add emoji, media, or schedule
5. Click "Post Tweet"
6. See tweet appear in feed immediately

---

### ✅ US 05: Followers/Following Management

**Component**: `app-follow-management`

Features:
- [x] Manage followers and following from profile/dashboard
- [x] View followers list with profile pictures and usernames
- [x] View following list with profile pictures and usernames
- [x] View profile option
- [x] Follow/Unfollow button
- [x] Send direct message button
- [x] Clicking username leads to profile
- [x] Unfollow hides user's tweets from timeline
- [x] Still able to view unfollowed user's profile

**How to Test**:
1. Navigate to `/follows` route
2. View "Followers" tab to see your followers
3. View "Following" tab to see who you're following
4. Use search box to filter users
5. Click "👤" to view profile
6. Click "👋" to unfollow (Following tab) or "❌" to remove follower (Followers tab)
7. Check if tweets are still visible in their profile after unfollowing

---

### ✅ US 06: Search Users

**Component**: `app-search-microservice`

Features:
- [x] Search bar accessible from any page
- [x] Real-time suggestions for users as you type
- [x] Search results with all user info
- [x] Each result shows: profile pic, username, display name, bio, follow button
- [x] Follower count display
- [x] Click username to view profile
- [x] "No user found" message when no results
- [x] Follow/Unfollow directly from search results
- [x] View their profile to follow/unfollow

**How to Test**:
1. Navigate to `/search` route
2. Start typing a username
3. See suggestions appear in real-time
4. Select a suggestion or press Enter
5. View search results with user cards
6. Click profile picture to view profile
7. Click "Follow" button to follow user
8. Search for non-existent user to see "No user found"

---

### ✅ US 07: Search Tweets

**Component**: `app-search-microservice`

Features:
- [x] Search bar for tweets accessible anywhere
- [x] Real-time suggestions for hashtags and searches
- [x] Search results page showing tweets
- [x] Each tweet shows: content, author, timestamp, like/retweet/reply counts
- [x] Detailed view of tweets
- [x] Filters: sort by relevance, date, engagement
- [x] Sorting options available
- [x] "No tweets found" message when no results
- [x] View full conversation
- [x] Like, retweet, reply options

**How to Test**:
1. Navigate to `/search` route
2. Select "Tweets" tab
3. Type search query or hashtag
4. See trending searches if not searched yet
5. View search results with tweets
6. Use sort dropdown to change sorting
7. Click tweet to view details
8. Like/Retweet/Reply to tweets
9. Search for non-existent term to see "No tweets found"

---

## Database Setup (db.json)

Ensure your `db.json` includes these resources:

```json
{
  "users": [
    {
      "id": "user123",
      "username": "john_doe",
      "email": "john@example.com",
      "displayName": "John Doe",
      "password": "password123",
      "bio": "Developer and coffee enthusiast",
      "profilePicture": "https://i.pravatar.cc/150?u=john",
      "followers": ["user456", "user789"],
      "following": ["user456"],
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "tweets": [
    {
      "id": "tweet1",
      "userId": "user123",
      "username": "john_doe",
      "displayName": "John Doe",
      "profilePicture": "https://i.pravatar.cc/150?u=john",
      "content": "Hello #Twitter! This is my first tweet.",
      "media": [],
      "likes": ["user456"],
      "retweets": ["user789"],
      "replies": [],
      "createdAt": "2024-01-15T12:00:00Z"
    }
  ]
}
```

## Component Routes

| Route | Component | Feature |
|-------|-----------|---------|
| `/` | HomeComponent | Home page |
| `/tweet` | TweetLayoutComponent | Tweet feed with composer |
| `/search` | SearchMicroserviceComponent | User & tweet search |
| `/follows` | FollowManagementComponent | Followers/Following management |
| `/profile` | ProfileComponent | User profile |
| `/login` | LoginComponent | Login |
| `/register` | RegisterComponent | Register |

## Important Notes

1. **Authentication**: Replace hardcoded `currentUserId` values in components with actual authenticated user ID from your auth service

2. **Image Uploads**: Currently uses base64 encoding. For production, implement proper file upload to cloud storage

3. **Database**: Ensure your JSON Server or backend supports all required endpoints

4. **Styling**: All components are styled to match Twitter's design language. Customize colors in CSS files as needed

5. **Real-time Updates**: Tweet feed updates via RxJS BehaviorSubject. Consider implementing WebSockets for real-time updates in production

## API Calls Made

### TweetService
- `GET /tweets` - Fetch all tweets
- `GET /tweets?userId=X` - Fetch user's tweets
- `POST /tweets` - Create tweet
- `PATCH /tweets/:id` - Update tweet
- `DELETE /tweets/:id` - Delete tweet

### SearchService
- `GET /users` - Get all users (filters on client)
- `GET /tweets` - Get all tweets (filters on client)

### FollowService
- `GET /users/:id` - Get user with followers/following
- `PATCH /users/:id` - Update followers/following lists

### UserService (Existing)
- `GET /users` - Get all users
- `GET /users?email=X&password=Y` - Login
- `POST /users` - Register
- `PATCH /users/:id` - Update user

## Troubleshooting

### Issue: "Cannot find module" errors
**Solution**: Ensure all components are declared in `app.module.ts` and `FormsModule` is imported

### Issue: Services not working
**Solution**: Ensure `HttpClientModule` is imported in `app.module.ts`

### Issue: ngModel not working
**Solution**: Import `FormsModule` in `app.module.ts`

### Issue: JSON Server not responding
**Solution**: 
- Verify JSON Server is running on port 3000
- Check `db.json` for syntax errors
- Restart the server

### Issue: Tweets not appearing
**Solution**: 
- Check if tweet was posted to backend successfully
- Verify `GET /tweets` endpoint returns data
- Check browser console for errors

## Performance Considerations

- Tweet feed uses `trackBy` for efficient list rendering
- Services use RxJS for reactive data management
- Lazy loading for media files
- Debouncing on search input recommended for production

## Security Notes

- Passwords are stored in plain text in demo (use proper hashing in production)
- Implement JWT authentication
- Validate all inputs on server-side
- Use HTTPS in production
- Implement CORS properly
- Rate limit API endpoints

## Next Steps for Production

1. Replace JSON Server with real backend
2. Implement proper authentication/authorization
3. Add error handling and user feedback
4. Implement caching strategy
5. Add unit and integration tests
6. Optimize images and media
7. Implement real-time notifications
8. Add analytics
9. Implement rate limiting
10. Add comprehensive logging

