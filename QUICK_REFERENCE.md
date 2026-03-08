# Quick Reference - Phase 6 Changes

## 🎯 What Changed?

### 1. Profile Pictures Now Work Properly ✅
- **Location**: `tweet-card.component.*`
- **Fix**: Added fallback placeholder + error handler
- **Usage**: Automatically handles broken images

### 2. Sidebar is Now Functional ✅  
- **Location**: `sidebar.component.*`
- **Feature**: Click menu items to navigate
- **Added**: Home, Explore, Notifications, Messages, Bookmarks, Profile, Logout

### 3. Compilation Issues Fixed ✅
- **Locations**: `validators.ts`, `tweet-composer.spec.ts`, `search.component.css`
- **Fixed**: TypeScript types, async syntax, CSS compatibility

---

## 📂 Files Modified Summary (Phase 6)

| File | Changes | Impact |
|------|---------|--------|
| `tweet-card.component.ts` | + Profile error handler | Profile pics fallback |
| `tweet-card.component.html` | + Error handler, click binding | Click to navigate |
| `tweet-card.component.css` | + Hover effects, styling | Better UX |
| `sidebar.component.ts` | Complete rewrite (was empty) | Full navigation |
| `sidebar.component.html` | Complete rewrite | Functional menu |
| `sidebar.component.css` | Complete redesign | Responsive layout |
| `validators.ts` | Fixed TypeScript type | Zero compilation errors |
| `tweet-composer.spec.ts` | Fixed async syntax | Tests work |
| `search.component.css` | Added CSS compatibility | Cross-browser support |

---

## ✨ Key Features Added

### Sidebar Navigation (NEW)
- [x] Home → `/tweet`
- [x] Explore → `/search`  
- [x] Notifications → `/notifications`
- [x] Messages → `/messages`
- [x] Bookmarks → `/bookmarks`
- [x] Profile → `/profile/:username`
- [x] Logout (with confirmation)
- [x] Compose Tweet button
- [x] Mobile responsive
- [x] Notification badges

### Profile Pictures (FIXED)
- [x] Fallback placeholder
- [x] Error handling
- [x] Click to navigate
- [x] Hover effects

---

## 🚀 How to Use

### Test Profile Pictures
```
1. Go to /tweet page
2. Click on any profile picture
3. Should navigate to that user's profile
4. Broken images show placeholder
```

### Test Sidebar Navigation
```
1. Sidebar appears on left side
2. Click "Explore" → Goes to /search
3. Click "Home" → Returns to /tweet
4. Click profile → Goes to your profile
5. On mobile: Sidebar shows icons only
```

---

## File Location Reference (Previous - Still Valid)
- `src/app/services/tweet.service.ts` - Tweet operations
- `src/app/services/search.service.ts` - User & tweet search
- `src/app/services/follow.service.ts` - Follow management

### Components - Tweet Management
- `src/app/tweet-microservice/tweet-composer/` - Create tweets
- `src/app/tweet-microservice/tweet-feed/` - Display tweet feed
- `src/app/tweet-microservice/tweet-card/` - Individual tweet
- `src/app/tweet-microservice/tweet-layout/` - Main container

### Components - Follow Management
- `src/app/follow-management/` - Followers/Following lists

### Components - Search
- `src/app/search-microservice/` - User & tweet search

### Configuration
- `src/app/app.module.ts` - Module declarations
- `src/app/app-routing.module.ts` - Route definitions

---

## Key Imports

### Using TweetService
```typescript
import { TweetService } from '../services/tweet.service';

constructor(private tweetService: TweetService) {}
```

### Using SearchService
```typescript
import { SearchService } from '../services/search.service';

constructor(private searchService: SearchService) {}
```

### Using FollowService
```typescript
import { FollowService } from '../services/follow.service';

constructor(private followService: FollowService) {}
```

### Using Models
```typescript
import { Tweet, Media } from '../models/tweet.model';
import { UserSearchResult } from '../models/search.model';
import { User } from '../models/user.model';
```

---

## Common Service Methods

### Tweet Service
```typescript
// Create
this.tweetService.createTweet(tweet).subscribe(result => {});

// Update
this.tweetService.updateTweet(id, updates).subscribe(result => {});

// Delete
this.tweetService.deleteTweet(id).subscribe(() => {});

// Get all
this.tweetService.getAllTweets().subscribe(tweets => {});

// Get by user
this.tweetService.getTweetsByUserId(userId).subscribe(tweets => {});

// Like
this.tweetService.toggleLikeTweet(tweetId, userId).subscribe(result => {});

// Retweet
this.tweetService.retweetTweet(tweetId, userId).subscribe(result => {});

// Subscribe to updates
this.tweetService.tweets$.subscribe(tweets => {});
```

### Search Service
```typescript
// Search users
this.searchService.searchUsers(query).subscribe(results => {});

// User suggestions
this.searchService.getUserSuggestions(query).subscribe(suggestions => {});

// Search tweets
this.searchService.searchTweets(query, filters).subscribe(results => {});

// Trending searches
this.searchService.getTrendingSearches().subscribe(trending => {});

// Trending hashtags
this.searchService.getTrendingHashtags().subscribe(hashtags => {});
```

### Follow Service
```typescript
// Get followers
this.followService.getFollowers(userId).subscribe(followers => {});

// Get following
this.followService.getFollowing(userId).subscribe(following => {});

// Follow user
this.followService.followUser(currentId, targetId).subscribe(result => {});

// Unfollow user
this.followService.unfollowUser(currentId, targetId).subscribe(result => {});

// Check if following
this.followService.isFollowing(currentId, targetId).subscribe(isFollowing => {});

// Set current user
this.followService.setCurrentUser(user);
```

---

## Component Inputs/Outputs

### TweetComposerComponent
```typescript
// Output when tweet is created
@Output() tweetCreated = new EventEmitter<Tweet>();

// Usage
<app-tweet-composer (tweetCreated)="onTweetCreated($event)"></app-tweet-composer>
```

### TweetCardComponent
```typescript
// Input tweet to display
@Input() tweet!: Tweet;
@Input() currentUserId!: string;

// Outputs
@Output() tweetDeleted = new EventEmitter<string>();
@Output() tweetUpdated = new EventEmitter<Tweet>();

// Usage
<app-tweet-card 
  [tweet]="tweet"
  [currentUserId]="userId"
  (tweetDeleted)="onDelete($event)"
  (tweetUpdated)="onUpdate($event)">
</app-tweet-card>
```

### TweetFeedComponent
```typescript
// Properties
filteredTweets: Tweet[] = [];
currentUserId: string;
filterBy: 'all' | 'following' | 'media';

// Methods
setFilter(filter: string)
refreshFeed()
onTweetCreated(tweet: Tweet)
onTweetDeleted(tweetId: string)
```

### FollowManagementComponent
```typescript
// Properties
followers: UserProfile[] = [];
following: UserProfile[] = [];
activeTab: 'followers' | 'following';

// Methods
setActiveTab(tab: string)
unfollowUser(userId: string)
removeFollower(userId: string)
viewUserProfile(username: string)
```

### SearchMicroserviceComponent
```typescript
// Properties
searchQuery: string;
searchType: 'users' | 'tweets' | 'all';
userResults: UserSearchResult[] = [];
tweetResults: TweetSearchResult[] = [];

// Methods
performSearch()
setSearchType(type: string)
setSortBy(sort: string)
clearSearch()
```

---

## Routes

| Path | Component | Purpose |
|------|-----------|---------|
| `/` | Home | Home page |
| `/tweet` | TweetLayout | Main feed with composer |
| `/search` | Search | Search users & tweets |
| `/follows` | FollowManagement | Followers & following |
| `/profile` | Profile | User profile |
| `/login` | Login | Login page |
| `/register` | Register | Register page |

---

## Data Models Quick Reference

### Tweet
```typescript
{
  id: string;              // Unique ID
  userId: string;          // Author ID
  username: string;        // @username
  displayName: string;     // Full name
  profilePicture: string;  // Avatar URL
  content: string;         // 1-280 chars
  media: Media[];          // Up to 4 files
  likes: string[];         // Liker IDs
  retweets: string[];      // Retweeter IDs
  replies: string[];       // Reply tweet IDs
  createdAt: Date;         // Timestamp
  isScheduled: boolean;    // Scheduled flag
  scheduledFor: Date;      // Schedule time
}
```

### Media
```typescript
{
  type: 'image' | 'video' | 'gif';
  url: string;
  altText?: string;
}
```

### User
```typescript
{
  id: string;
  username: string;
  email: string;
  displayName: string;
  password?: string;
  bio?: string;
  profilePicture?: string;
  followers?: string[];    // Follower IDs
  following?: string[];    // Following IDs
  createdAt?: Date;
}
```

### UserProfile
```typescript
{
  id: string;
  username: string;
  displayName: string;
  bio: string;
  profilePicture: string;
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
}
```

---

## Common Patterns

### Getting current user data
```typescript
const user = this.followService.getCurrentUser();
```

### Extracting hashtags from content
```typescript
const hashtags = this.tweetService.extractHashtags(content);
```

### Extracting mentions
```typescript
const mentions = this.tweetService.extractMentions(content);
```

### Extracting URLs
```typescript
const urls = this.tweetService.extractUrls(content);
```

### Format time ago
```typescript
getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  // ... more logic
  return formatted;
}
```

---

## Error Handling Examples

### Catching errors
```typescript
this.tweetService.createTweet(tweet).subscribe(
  (result: Tweet) => {
    // Success
    console.log('Tweet created:', result);
  },
  (error: any) => {
    // Error
    console.error('Error:', error);
    alert('Failed to create tweet');
  }
);
```

### With finally
```typescript
this.searchService.searchUsers(query)
  .pipe(
    finalize(() => this.isLoading = false)
  )
  .subscribe(
    results => this.userResults = results,
    error => console.error('Search failed:', error)
  );
```

---

## Template Binding Examples

### Two-way binding
```html
<input [(ngModel)]="searchQuery" (input)="onSearchInput($event)">
```

### Conditional rendering
```html
<div *ngIf="isLoading">Loading...</div>
<div *ngIf="!isLoading && results.length === 0">No results</div>
```

### Iteration with trackBy
```html
<div *ngFor="let tweet of tweets; trackBy: (_, t) => t.id">
  {{ tweet.content }}
</div>
```

### Class binding
```html
<button [class.active]="activeTab === 'followers'">
  Followers
</button>
```

### Event binding
```html
<button (click)="followUser(user.id)">Follow</button>
<input (keyup.enter)="performSearch()">
```

### Property binding
```html
<img [src]="user.profilePicture" [alt]="user.username">
<div [innerHTML]="formattedContent"></div>
```

---

## Debugging Tips

### Check service calls
```typescript
this.tweetService.getAllTweets().subscribe(
  tweets => console.log('All tweets:', tweets)
);
```

### Monitor component lifecycle
```typescript
ngOnInit() {
  console.log('Component initialized');
}

ngOnDestroy() {
  console.log('Component destroyed');
}
```

### Verify data binding
```html
<!-- Show object structure -->
<pre>{{ data | json }}</pre>
```

### Check route
```typescript
constructor(private router: Router) {
  console.log('Current route:', this.router.url);
}
```

---

## Performance Tips

1. Use `trackBy` in *ngFor loops
2. Unsubscribe from observables in ngOnDestroy
3. Use OnPush change detection where applicable
4. Lazy load images
5. Implement virtual scrolling for long lists
6. Use async pipe in templates
7. Avoid *ngIf with expensive operations

---

## Common Issues & Solutions

### Issue: "Cannot read property 'length' of undefined"
**Solution**: Check if array exists before accessing
```typescript
if (tweets && tweets.length > 0) { }
```

### Issue: FormModule not found
**Solution**: Import FormsModule in app.module.ts
```typescript
import { FormsModule } from '@angular/forms';
imports: [FormsModule, ...]
```

### Issue: Service not injected
**Solution**: Add to module providers or service decorator
```typescript
@Injectable({ providedIn: 'root' })
```

### Issue: ngModel doesn't work
**Solution**: Ensure FormsModule is imported
```typescript
import { FormsModule } from '@angular/forms';
```

---

## Resources

- **Documentation**: See `IMPLEMENTATION_GUIDE.md`
- **Setup**: See `SETUP_GUIDE.md`
- **Summary**: See `IMPLEMENTATION_SUMMARY.md`
- **Angular Docs**: https://angular.io/docs
- **RxJS Docs**: https://rxjs.dev/

