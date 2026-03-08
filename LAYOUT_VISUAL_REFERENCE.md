# Twitter Layout - Visual & Code Reference

## Visual Layout Diagram

```
╔════════════════════════════════════════════════════════════════════╗
║                          Browser Viewport                         ║
║  (width: 100%, height: 100vh)                                     ║
╠════════════════════════════════════════════════════════════════════╣
║                                                                    ║
║ ┌──────────┐  ┌─────────────────────────┐  ┌────────────────┐   ║
║ │  SIDEBAR │  │    MAIN CONTENT AREA    │  │    TRENDS      │   ║
║ │ 280px    │  │   (Flexible, ~600px)    │  │    350px       │   ║
║ │          │  │                         │  │                │   ║
║ │ [Home]   │  │ ┌─────────────────────┐ │  │ ┌────────────┐ │   ║
║ │ [Search] │  │ │  Tweet Composer     │ │  │ │   Search   │ │   ║
║ │ [Profile]│  │ │  (Sticky)           │ │  │ │            │ │   ║
║ │ [Follows]│  │ └─────────────────────┘ │  │ ├────────────┤ │   ║
║ │  [More]  │  │                         │  │ │ Trending   │ │   ║
║ │          │  │ ┌─────────────────────┐ │  │ │ #Tag1      │ │   ║
║ │ ┌──────┐ │  │ │  Feed Header        │ │  │ │ #Tag2      │ │   ║
║ │ │ USER │ │  │ │  [Filters]          │ │  │ │ #Tag3      │ │   ║
║ │ └──────┘ │  │ └─────────────────────┘ │  │ │ #Tag4      │ │   ║
║ │          │  │                         │  │ └────────────┘ │   ║
║ │ [Logout] │  │ ┌─────────────────────┐ │  │                │   ║
║ │          │  │ │  Tweet Card 1 (s)   │ │  │  (Scrollable)  │   ║
║ └──────────┘  │ │  Tweet Card 2 (s)   │ │  │                │   ║
║  (Sticky)     │ │  Tweet Card 3 (s)   │ │  │                │   ║
║  (Scrollable) │ └─────────────────────┘ │  └────────────────┘   ║
║  (Overflow:y) │                         │  (Sticky)             ║
║               │  (Scrollable)           │  (Overflow:y)         ║
║               │  (Overflow:y)           │                       ║
║               └─────────────────────────┘                       ║
║                                                                    ║
╚════════════════════════════════════════════════════════════════════╝

Legend:
(s) = sticky position
Arrows → = scrolling direction
═ = fixed width
─ = flexible width
```

## Grid Layout CSS

### Main Container
```css
.twitter-container {
  display: grid;
  grid-template-columns: 280px 1fr 350px;  /* 3 columns */
  gap: 0;                                   /* No gap */
  width: 100%;
  height: 100vh;
  background: #ffffff;
  overflow: hidden;                         /* Prevent body scroll */
}
```

### Column Sizing Reference
| Column | Width | Layout | Properties |
|--------|-------|--------|-----------|
| Sidebar | 280px | Fixed | `position: sticky; top: 0; overflow-y: auto;` |
| Content | 1fr (flexible) | Flexible | `overflow-y: auto; border-right: 1px solid #eff3f4;` |
| Trends | 350px | Fixed | `position: sticky; top: 0; overflow-y: auto;` |

## Route Navigation Flow

### How Routing Works

```
User visits: https://twitter.com/

                    ↓ (URL: /)

Route matches: '' → TweetLayoutComponent
                    ├── children: [
                    │   path: '' → TweetFeedComponent ← Renders here
                    ├── ]

Result: Layout visible with TweetFeedComponent in center

                    ↓ (User clicks "Search")

Route matches: 'search' → TweetLayoutComponent (stays visible)
                          └── SearchMicroserviceComponent ← Renders here

Result: Layout persists, center content changes
```

### Route Configuration Code

```typescript
const routes: Routes = [
  // Auth routes (no layout)
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },

  // Main app with layout (all children inside layout)
  {
    path: '',
    component: TweetLayoutComponent,
    children: [
      { path: '', component: TweetFeedComponent },          // /
      { path: 'home', component: TweetFeedComponent },      // /home
      { path: 'search', component: SearchMicroserviceComponent },  // /search
      { path: 'profile', component: ProfileComponent },     // /profile
      { path: 'follows', component: FollowManagementComponent },   // /follows
      { path: 'tweet', component: TweetFeedComponent }      // /tweet (legacy)
    ]
  },

  // Catch-all
  { path: '**', redirectTo: '' }
];
```

## Component Template Structure

### app.component.html
```html
<!-- BEFORE (Old way - full pages) -->
<router-outlet></router-outlet>

<!-- AFTER (New way - just routing) -->
<router-outlet></router-outlet>

<!-- Same template! The magic is in the routing -->
```

### tweet-layout.component.html
```html
<div class="twitter-container">
  <!-- LEFT SIDEBAR - Always visible -->
  <div class="sidebar-wrapper">
    <app-sidebar></app-sidebar>
  </div>

  <!-- CENTER CONTENT - Changes based on route -->
  <div class="main-content">
    <router-outlet></router-outlet>
    <!-- This renders:
         / → TweetFeedComponent
         /search → SearchMicroserviceComponent
         /profile → ProfileComponent
         etc...
    -->
  </div>

  <!-- RIGHT SIDEBAR - Always visible -->
  <div class="trends-wrapper">
    <app-trends></app-trends>
  </div>
</div>
```

### tweet-feed.component.html
```html
<div class="tweet-feed-container">
  <!-- COMPOSER - Sticky at top -->
  <div class="composer-section">
    <app-tweet-composer (tweetCreated)="onTweetCreated($event)"></app-tweet-composer>
  </div>

  <!-- HEADER - Sticky below composer -->
  <div class="feed-header">
    <h2>Timeline</h2>
    <button (click)="refreshFeed()">🔄</button>
  </div>

  <!-- FILTERS - Sticky below header -->
  <div class="feed-filters">
    <button [class.active]="filterBy === 'all'" (click)="setFilter('all')">
      All Tweets
    </button>
    <button [class.active]="filterBy === 'following'" (click)="setFilter('following')">
      Following
    </button>
    <button [class.active]="filterBy === 'media'" (click)="setFilter('media')">
      Media
    </button>
  </div>

  <!-- TWEETS - Main scrollable area -->
  <div class="tweets-list">
    <app-tweet-card
      *ngFor="let tweet of filteredTweets; trackBy: trackByTweet"
      [tweet]="tweet"
      [currentUserId]="currentUserId"
      (tweetDeleted)="onTweetDeleted($event)"
      (tweetUpdated)="onTweetUpdated($event)">
    </app-tweet-card>
  </div>
</div>
```

## Z-Index Layering

```
z-index: 1000+ ← Modals, Dropdowns, Alerts
         ↑
         │
z-index: 101  ← Composer (top sticky element)
         │
z-index: 100  ← Feed Header (sticky below composer)
         │
z-index: 99   ← Feed Filters (sticky below header)
         │
z-index: 98   ← Sidebar/Trends
         ↓
z-index: auto ← Content, Cards
```

## Sticky Position Explanation

### What is "position: sticky"?

```css
.composer-section {
  position: sticky;
  top: 0;  /* Stick to top of scroll container */
  z-index: 101;
}

/*
Behavior:
1. Starts as relative positioned (flows in document)
2. When user scrolls to it, becomes fixed relative to scroll container
3. Stays visible until parent container scrolls out of view

Diagram:
Before scroll:
┌─────────────────┐
│ [Composer]      │ ← Normal position
│                 │
│ [Header]        │
│ [Filters]       │
│ [Tweet]         │
│ [Tweet]         │
└─────────────────┘

During scroll:
┌─────────────────┐
│ [Composer]      │ ← Sticks to top!
├─────────────────┤
│ [Header]        │ ← Scrolls out of view
│ [Tweet]         │
│ [Tweet]         │
└─────────────────┘
*/
```

## Navigation Examples

### Sidebar Navigation (TypeScript)

```typescript
// sidebar.component.ts
export class SidebarComponent implements OnInit {
  constructor(private router: Router) {}

  navigateToHome(): void {
    this.router.navigate(['/']);
  }

  navigateToSearch(): void {
    this.router.navigate(['/search']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/profile']);
  }

  navigateToFollows(): void {
    this.router.navigate(['/follows']);
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}
```

### Alternative: Using routerLink Directive

```html
<!-- sidebar.component.html -->
<nav class="sidebar-nav">
  <ul>
    <li routerLink="/" routerLinkActive="active">
      <span>Home</span>
    </li>
    <li routerLink="/search" routerLinkActive="active">
      <span>Search</span>
    </li>
    <li routerLink="/profile" routerLinkActive="active">
      <span>Profile</span>
    </li>
    <li routerLink="/follows" routerLinkActive="active">
      <span>Following</span>
    </li>
  </ul>
</nav>
```

## Responsive Design Breakpoints

### Breakpoint 1: Large Desktop (>1400px)
```css
.twitter-container {
  grid-template-columns: 280px 1fr 350px;  /* Full layout */
}
```
✓ Sidebar: 280px (full)
✓ Content: flexible
✓ Trends: 350px (full)

### Breakpoint 2: Tablet (1024px - 1400px)
```css
@media (max-width: 1400px) {
  .twitter-container {
    grid-template-columns: 280px 1fr 280px;  /* Trends narrower */
  }
}
```
✓ Sidebar: 280px (full)
✓ Content: flexible
✓ Trends: 280px (narrower)

### Breakpoint 3: Small Tablet (768px - 1024px)
```css
@media (max-width: 1024px) {
  .twitter-container {
    grid-template-columns: 70px 1fr 280px;  /* Collapsed sidebar */
  }
  
  .sidebar { width: 70px; }
  .sidebar-nav li span { display: none; }  /* Hide text */
}
```
✓ Sidebar: 70px (collapsed, icon only)
✓ Content: flexible
✓ Trends: 280px

### Breakpoint 4: Mobile (<768px)
```css
@media (max-width: 768px) {
  .twitter-container {
    grid-template-columns: 1fr;  /* Single column */
  }
  
  .sidebar-wrapper,
  .trends-wrapper {
    display: none;  /* Hide sidebars */
  }
}
```
✓ Sidebar: hidden
✓ Content: full width
✓ Trends: hidden

## Component Communication

### Data Flow: Tweet Creation

```
User types tweet and clicks "Send"
    ↓
TweetComposerComponent.onSend()
    ↓
emits: (tweetCreated)="onTweetCreated($event)"
    ↓
TweetFeedComponent.onTweetCreated()
    ↓
Updates tweets array
    ↓
Updates filteredTweets
    ↓
*ngFor renders new tweets

Diagram:
┌─────────────────────────────┐
│ TweetComposerComponent      │
│ [Compose Tweet Form]        │
│ └─────→ (tweetCreated)      │
│         Event emitted       │
└────────────┬────────────────┘
             │
             ↓ Event bubbles up
┌─────────────────────────────┐
│ TweetFeedComponent          │
│ onTweetCreated(event)       │
│ └─→ tweets.push(newTweet)   │
│ └─→ TweetService.update()   │
│ └─→ *ngFor re-renders       │
└─────────────────────────────┘
             ↓
        ┌────────────────┐
        │ Tweet Cards    │
        │ re-render      │
        └────────────────┘
```

## Key CSS Properties Explained

### Grid - Flexible Middle Column
```css
grid-template-columns: 280px 1fr 350px;
                             ↑
                         1fr = 1 fraction
                         Takes up remaining space
                         Grows/shrinks based on viewport
```

### Position: Sticky
```css
position: sticky;
top: 0;
/*
Sticks to top of scrolling container
Stays visible until parent scrolls out of view
Best for: headers, filters, tabs
*/
```

### Overflow: Hidden
```css
overflow: hidden;
/*
Prevents scrollbars from appearing
When combined with position: sticky children,
they get their own scrollbars
*/
```

### Display: Grid vs Flexbox
```css
/* Using Grid (current) */
display: grid;
grid-template-columns: 280px 1fr 350px;
/*
✓ Better for: 2D layouts (columns + rows)
✓ Better for: Different width columns
✓ Better for: Fixed + flexible combinations
*/

/* Alternative: Flexbox */
display: flex;
.sidebar { flex: 0 0 280px; }      /* Fixed 280px */
.content { flex: 1; }              /* Flexible */
.trends { flex: 0 0 350px; }       /* Fixed 350px */
/*
✓ Also works, but grid is cleaner for this use case
*/
```

## Common Modifications

### Make Content Area Wider
```css
.twitter-container {
  /* FROM */
  grid-template-columns: 280px 1fr 350px;
  
  /* TO (wider content) */
  grid-template-columns: 280px 1.5fr 350px;
  
  /* Or (narrower sidebars) */
  grid-template-columns: 200px 1fr 300px;
}
```

### Change Sidebars Width
```css
.sidebar-wrapper {
  grid-column: 1;
  /* FROM */
  width: 280px;
  
  /* TO */
  width: 250px;  /* Narrower */
  width: 320px;  /* Wider */
}

.trends-wrapper {
  grid-column: 3;
  /* FROM */
  width: 350px;
  
  /* TO */
  width: 300px;  /* Narrower */
  width: 400px;  /* Wider */
}
```

### Add Dark Mode
```css
/* Add this to styles.css */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f7f9fa;
  --text-primary: #0f1419;
  --text-secondary: #657786;
  --border-color: #eff3f4;
}

/* Dark mode */
:root.dark-mode {
  --bg-primary: #000000;
  --bg-secondary: #15181c;
  --text-primary: #ffffff;
  --text-secondary: #8999a5;
  --border-color: #2f3336;
}

/* Apply in components */
.twitter-container {
  background: var(--bg-primary);
  color: var(--text-primary);
  border-color: var(--border-color);
}
```

## Performance Tips

### 1. Use TrackBy in *ngFor
```html
<!-- Good (Fast) -->
<app-tweet-card
  *ngFor="let tweet of tweets; trackBy: trackByTweet"
></app-tweet-card>

<!-- Not optimized (Slower) -->
<app-tweet-card
  *ngFor="let tweet of tweets"
></app-tweet-card>
```

```typescript
trackByTweet(index: number, tweet: Tweet): string {
  return tweet.id;  // Tell Angular how to track items
}
```

### 2. OnPush Change Detection
```typescript
@Component({
  selector: 'app-my-component',
  changeDetection: ChangeDetectionStrategy.OnPush  // Only check on input changes
})
export class MyComponent {
  @Input() data: any;
}
```

### 3. Lazy Load Heavy Components
```typescript
// In app-routing.module.ts
{
  path: 'heavy',
  loadChildren: () => import('./heavy/heavy.module').then(m => m.HeavyModule)
}
```

## Testing the Layout

### Test Checklist
```
Navigation:
☐ Click Home → content changes
☐ Click Search → content changes
☐ Click Profile → content changes
☐ Click Follows → content changes
☐ Sidebar stays visible throughout

Scrolling:
☐ Scroll in center area
☐ Sidebar doesn't move (sticky)
☐ Trends doesn't move (sticky)
☐ Only center content scrolls

Responsive:
☐ Desktop (1920px) - full layout
☐ Tablet (1024px) - collapsed sidebar
☐ Mobile (375px) - single column

Sticky Elements:
☐ Composer stays at top
☐ Header sticks below composer
☐ Filters stick below header
☐ Scrolling reveals tweets
```

## Debugging

### Check Computed Styles
```javascript
// In browser console
const container = document.querySelector('.twitter-container');
const styles = window.getComputedStyle(container);
console.log('display:', styles.display);
console.log('grid-template-columns:', styles.gridTemplateColumns);
console.log('height:', styles.height);
```

### Check Z-Index Stacking
```javascript
// Find which element is on top
document.querySelector('.composer-section');
// Check z-index
window.getComputedStyle(el).zIndex;
```

### Check Sticky Positioning
```javascript
const sticky = document.querySelector('.composer-section');
const styles = window.getComputedStyle(sticky);
console.log('position:', styles.position);
console.log('top:', styles.top);
```
