# Complete SRS Implementation Plan

## Overview
This document outlines all remaining work needed to fully implement the Twitter clone application according to the SRS specification.

## Completed Components (US 04-07)
✅ Tweet Creation and Storage (US 04)
✅ Followers/Following Management (US 05)  
✅ Search Users (US 06)
✅ Search Tweets (US 07)

## Completed Foundation Services
✅ AuthService (Authentication, Session, Token Management)
✅ ErrorHandlerService (Centralized Error Handling)
✅ Custom Validators (Email, Password, Name per SRS specs)
✅ AuthInterceptor (HTTP Auth & Token Refresh)
✅ AuthGuard & PublicGuard (Route Protection)
✅ API Endpoints Configuration
✅ Data Models (Auth, Profile, Media, API Response)

---

## Remaining Implementation Tasks

### PHASE 1: Complete User Authentication (US 01, US 02, US 11)

#### 1.1 Create User Registration Component (US 01)
**File**: `src/app/user-microservice/register/register.component.ts`
**Requirements**:
- Form with fields: First Name, Email, Password, Confirm Password
- Validations per SRS:
  - First Name: Only English letters, capitalized (1+ word)
  - Email: Valid format with domains (com, org, in)
  - Password: 8-16 chars, lowercase, uppercase, digit, special char
  - Confirm Password: Match validation with real-time feedback
- Display: "Passwords do not match" warning
- Error handling: Email already exists detection
- Success: Account creation confirmation message

**Template**: `src/app/user-microservice/register/register.component.html`
**Styling**: `src/app/user-microservice/register/register.component.css`
- Twitter-inspired design matching existing components
- Responsive layout for mobile/tablet/desktop
- Real-time validation feedback with color coding
- Loading state during submission

#### 1.2 Create User Login Component (US 02)
**File**: `src/app/user-microservice/login/login.component.ts`
**Requirements**:
- Form fields: Email, Password
- Error messages for incorrect credentials
- "Forgot Password" option with reset flow
- Redirect to dashboard on success
- Session timeout handling (short-lived sessions per SRS)

**Template**: `src/app/user-microservice/login/login.component.html`
**Styling**: `src/app/user-microservice/login/login.component.css`

#### 1.3 Create Password Reset Component
**File**: `src/app/user-microservice/forgot-password/forgot-password.component.ts`
**Requirements**:
- Step 1: Email verification
- Step 2: Password reset with validation
- Token-based reset flow
- Success confirmation

#### 1.4 Implement Logout (US 11)
**File**: Update app component with navbar
**Requirements**:
- Logout button accessible from all pages
- Session termination
- Token cleanup
- Redirect to login

### PHASE 2: User Profile Management (US 03, US 10)

#### 2.1 Create Profile Setup Component (US 03)
**File**: `src/app/user-microservice/profile/profile.component.ts`
**Requirements**:
- Initial setup page post-registration
- Fields: Profile picture, Cover photo, Bio, Location, Website
- Image preview before upload
- Character limit for bio (280 chars)
- Ability to skip fields and complete later
- Profile updates reflected in public profile

**Features**:
- Drag-and-drop image upload
- Image cropping tool
- File format validation (JPG, PNG, GIF)
- File size limits (per SRS media handling)
- Real-time preview

#### 2.2 Create View Profile Component (US 10)
**File**: `src/app/user-microservice/user-view-profile/view-profile.component.ts`
**Requirements**:
- Display: Profile picture, cover, display name, username, bio, location, website
- Show user's tweets and retweets in scrollable timeline
- Follow/Unfollow button
- Message option (if enabled)
- Media gallery from tweets
- Edit profile (if own profile)

### PHASE 3: Services Implementation

#### 3.1 Create Profile Service
**File**: `src/app/services/profile.service.ts`
**Methods**:
- `getProfile(userId)`: Get user's profile
- `updateProfile(userId, data)`: Update profile fields
- `setupProfile(userId, data)`: Initial profile setup
- `getPublicProfile(userId)`: Get other user's profile
- `checkUsernameExists(username)`: Check availability

#### 3.2 Create Media Service
**File**: `src/app/services/media.service.ts`
**Requirements** (per SRS):
- Upload images, videos, GIFs (max 4 files per tweet)
- Image formats: JPG, PNG, GIF, WebP
- Video formats: MP4, WebM
- File size validation
- Upload progress tracking
- Preview generation
- Secure storage reference

**Methods**:
- `uploadProfilePicture(file)`: Upload profile picture
- `uploadCoverPhoto(file)`: Upload cover photo
- `uploadTweetMedia(files)`: Upload tweet attachments
- `deleteMedia(mediaId)`: Remove media
- `getMediaConstraints()`: Get upload limits

### PHASE 4: Component Updates

#### 4.1 Update App Layout
**File**: `src/app/app.component.ts` and `.html`
**Requirements**:
- Add navigation bar with:
  - Logo/Home link
  - Search bar (unified for users/tweets)
  - User profile menu
  - Logout option
  - Notifications (future)
  - Messages (future)
- Responsive design
- Mobile hamburger menu
- Active route indication

#### 4.2 Create Home Component
**File**: Update/create `src/app/home/home.component.ts`
**Requirements**:
- Landing page for non-authenticated users
- Sign Up and Login buttons
- Project description
- Feature highlights
- Redirect to feed if authenticated

#### 4.3 Update Existing Tweet Components
**Files**: Tweet-related components already created
**Additions Needed**:
- Media service integration
- Enhanced media gallery
- Edit/delete confirmation modals
- Like/retweet animations
- Reply threading (if applicable)

### PHASE 5: Routing Updates

**File**: `src/app/app-routing.module.ts`
**Routes to Add**:
```typescript
const routes: Routes = [
  // Public routes
  { path: '', component: HomeComponent },
  { path: 'register', component: RegisterComponent, canActivate: [PublicGuard] },
  { path: 'login', component: LoginComponent, canActivate: [PublicGuard] },
  { path: 'forgot-password', component: ForgotPasswordComponent, canActivate: [PublicGuard] },
  
  // Protected routes
  { path: 'tweet', component: TweetLayoutComponent, canActivate: [AuthGuard] },
  { path: 'search', component: SearchMicroserviceComponent, canActivate: [AuthGuard] },
  { path: 'follows', component: FollowManagementComponent, canActivate: [AuthGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'profile/setup', component: ProfileSetupComponent, canActivate: [AuthGuard] },
  { path: 'profile/:username', component: ViewProfileComponent },
  
  // Catch-all
  { path: '**', redirectTo: '' }
];
```

### PHASE 6: Module Configuration

**File**: `src/app/app.module.ts`
**Updates Needed**:
- Import HttpClientModule (if not done)
- Import AuthInterceptor in providers
- Import AuthGuard and PublicGuard
- Import all new components
- Import ReactiveFormsModule and FormsModule
- Configure HTTP interceptors

```typescript
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { AuthGuard, PublicGuard } from './guards/auth.guard';

@NgModule({
  // ... other config
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    AuthGuard,
    PublicGuard
  ]
})
export class AppModule { }
```

### PHASE 7: Backend Integration Documentation

**File**: `API_CONTRACTS.md`
**Should Include**:

#### Authentication Endpoints
- POST /api/v1/auth/register
  - Request: { firstName, email, password, confirmPassword }
  - Response: { success, data: { token, user, expiresIn }, message }
  
- POST /api/v1/auth/login
  - Request: { email, password }
  - Response: { success, data: { token, user, expiresIn }, message }

- POST /api/v1/auth/logout
  - Headers: Authorization: Bearer {token}
  - Response: { success, message }

- POST /api/v1/auth/validate
  - Headers: Authorization: Bearer {token}
  - Response: { success, message }

- POST /api/v1/auth/refresh-token
  - Request: { token }
  - Response: { success, data: { token, expiresAt }, message }

#### User Profile Endpoints
- GET /api/v1/users/profile
  - Headers: Authorization: Bearer {token}
  - Response: { success, data: UserProfileResponse }

- PUT /api/v1/users/profile
  - Headers: Authorization: Bearer {token}
  - Request: ProfileUpdateRequest
  - Response: { success, data: UserProfileResponse }

- POST /api/v1/users/setup-profile
  - Headers: Authorization: Bearer {token}
  - Request: UserProfileSetup
  - Response: { success, message }

- GET /api/v1/users/:userId
  - Response: { success, data: PublicUserProfile }

#### Media Endpoints
- POST /api/v1/media/upload
  - Headers: Authorization: Bearer {token}, multipart/form-data
  - Request: FormData with files
  - Response: { success, data: { mediaIds, urls } }

- POST /api/v1/media/profile-picture
  - Headers: Authorization: Bearer {token}, multipart/form-data
  - Response: { success, data: { url } }

---

## Testing Checklist

### Registration (US 01)
- [ ] Form displays all required fields
- [ ] First name validation works (only letters, capitalized)
- [ ] Email validation works
- [ ] Password shows strength indicator
- [ ] Confirm password shows mismatch warning
- [ ] Error: Email already exists
- [ ] Success: Account created, auto-login

### Login (US 02)
- [ ] Form fields display correctly
- [ ] Invalid credentials show error
- [ ] Valid credentials redirect to feed
- [ ] Forgot password link works
- [ ] Session timeout triggers logout
- [ ] Token refresh works before expiration

### Profile Setup (US 03)
- [ ] Form displays all fields
- [ ] Image upload with preview works
- [ ] Bio character counter (280 max)
- [ ] Optional fields can be skipped
- [ ] Updates reflected in public profile

### Tweet Creation (US 04) - Existing
- [ ] Already implemented and tested

### Followers/Following (US 05) - Existing
- [ ] Already implemented and tested

### Search Users (US 06) - Existing
- [ ] Already implemented and tested

### Search Tweets (US 07) - Existing
- [ ] Already implemented and tested

### Media Handling (US 08)
- [ ] Upload images (JPG, PNG, GIF, WebP)
- [ ] Upload videos (MP4, WebM)
- [ ] Max 4 files per tweet
- [ ] File size limits enforced
- [ ] Preview before posting
- [ ] Media visible in feed
- [ ] Delete tweet removes media

### View Profile (US 10)
- [ ] Public profile displays all info
- [ ] Follow/Unfollow button works
- [ ] User's tweets display
- [ ] Media gallery visible
- [ ] Can navigate to other profiles from tweets

### Logout (US 11)
- [ ] Logout button accessible
- [ ] Session terminates
- [ ] Token cleared
- [ ] Redirected to login

---

## Priority Order for Implementation

1. **CRITICAL** (Blocks other work):
   - Register Component (US 01)
   - Login Component (US 02)
   - App Module Auth Interceptor setup
   - Routing with guards

2. **HIGH** (Core functionality):
   - Profile Setup Component (US 03)
   - Profile Service
   - Media Service
   - View Profile Component (US 10)
   - Logout Implementation (US 11)

3. **MEDIUM** (Enhancement):
   - Password Reset flow
   - App Navigation Bar
   - Home Component
   - Profile editing

4. **LOW** (Future/Polish):
   - Profile picture cropping
   - Advanced media preview
   - Analytics/Notifications

---

## File Structure Summary

```
src/app/
├── config/
│   └── api.endpoints.ts ✅
├── models/
│   ├── auth.model.ts ✅
│   ├── profile.model.ts ✅
│   ├── media.model.ts ✅
│   ├── api-response.model.ts ✅
│   └── ... (existing models)
├── services/
│   ├── auth.service.ts ✅
│   ├── error-handler.service.ts ✅
│   ├── profile.service.ts ❌
│   ├── media.service.ts ❌
│   └── ... (existing services)
├── guards/
│   └── auth.guard.ts ✅
├── interceptors/
│   └── auth.interceptor.ts ✅
├── utils/
│   └── validators.ts ✅
├── user-microservice/
│   ├── register/ ❌ (NEW)
│   ├── login/ ❌ (NEW)
│   ├── forgot-password/ ❌ (NEW)
│   ├── profile/ ✅ (needs update)
│   └── user-view-profile/ ❌ (NEW)
└── app.component.ts (needs navbar)
```

---

## Next Steps

1. **Immediate**: Update app.module.ts with AuthInterceptor
2. **Next**: Create Register Component with all validations
3. **Then**: Create Login Component with forgot password
4. **Then**: Create/Update Profile components
5. **Final**: Integrate all with working backend

---

## Notes

- All components follow Twitter design pattern
- Responsive mobile-first design maintained
- SRS security requirements implemented (hashed passwords, session tokens, validation)
- Error handling centralized through ErrorHandlerService
- All validators follow SRS specifications exactly
- APIs designed for microservice architecture with circuit breaker patterns
- Documentation includes sample request/response formats for backend team

**Total Remaining Files**: ~8-10 new components + updates
**Estimated Lines of Code**: 3000-4000 additional LOC
**Backend Endpoints Required**: ~20 endpoints (documented in API_CONTRACTS.md)
