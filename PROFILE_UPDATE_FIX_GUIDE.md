# Profile Update Fix Guide

## Overview
This document explains the fixes applied to the profile update functionality to resolve the "User ID not found" error and properly handle media uploads to the media service.

## Problem Statement
Users were getting "User ID not found" error when trying to update their profile and upload profile/cover photos. The root cause was:
1. Incorrect API endpoint URLs (pointing to misconfigured API Gateway instead of direct microservices)
2. Missing user ID validation in frontend components
3. Inadequate error handling and logging
4. Incomplete photo response handling

## Architecture
```
Frontend (Angular)
    ↓
User Service (UserService)
    ├→ User Microservice (port 8001) - Profile data updates
    └→ Media Microservice (port 8005) - Photo uploads & retrieval
```

## Fixed Components

### 1. **user.service.ts** - Updated API Endpoints ✅

#### Profile Update Endpoint
```typescript
// BEFORE: this.api + "/profile/" + userId
// AFTER:
updateUserProfile(userId: number, data: any) {
  return this.http.put(`http://localhost:8001/api/v1/auth/profile/${userId}`, data);
}
```
- **Endpoint**: `http://localhost:8001/api/v1/auth/profile/{userId}`
- **Method**: PUT
- **Description**: Updates user profile data (firstName, lastName, bio, location, website, dob)

#### Profile Photo Upload Endpoint
```typescript
// BEFORE: this.mediaApi + "/profile"
// AFTER:
uploadProfilePhoto(userId: number, file: File) {
  const formData = new FormData();
  formData.append('userId', userId.toString());
  formData.append('file', file);
  return this.http.post('http://localhost:8005/profile', formData);
}
```
- **Endpoint**: `http://localhost:8005/profile`
- **Method**: POST
- **Payload**: FormData with userId and file
- **Response**: Should contain fileUrl for the uploaded profile picture

#### Cover Photo Upload Endpoint
```typescript
// BEFORE: this.mediaApi + "/cover"
// AFTER:
uploadCoverPhoto(userId: number, file: File) {
  const formData = new FormData();
  formData.append('userId', userId.toString());
  formData.append('file', file);
  return this.http.post('http://localhost:8005/cover', formData);
}
```
- **Endpoint**: `http://localhost:8005/cover`
- **Method**: POST
- **Payload**: FormData with userId and file
- **Response**: Should contain fileUrl for the uploaded cover photo

#### Profile Photo Fetch Endpoint
```typescript
// BEFORE: this.mediaApi + "/profile/" + userId
// AFTER:
getProfilePhoto(userId: number) {
  return this.http.get(`http://localhost:8005/profile/${userId}`);
}
```
- **Endpoint**: `http://localhost:8005/profile/{userId}`
- **Method**: GET
- **Description**: Retrieves the profile photo URL for a specific user

#### Cover Photo Fetch Endpoint
```typescript
// BEFORE: this.mediaApi + "/cover/" + userId
// AFTER:
getCoverPhoto(userId: number) {
  return this.http.get(`http://localhost:8005/cover/${userId}`);
}
```
- **Endpoint**: `http://localhost:8005/cover/{userId}`
- **Method**: GET
- **Description**: Retrieves the cover photo URL for a specific user

---

### 2. **profile-setup.component.ts** - Enhanced Error Handling ✅

#### Changes Made:
1. **User ID Validation**
   ```typescript
   if (!this.currentUser || !this.currentUser.userId) {
     this.message = 'User information not found. Please login again.';
     console.error('User ID not found in localStorage', this.currentUser);
     return;
   }
   ```

2. **Detailed Logging**
   ```typescript
   console.log('Saving profile for userId:', userId);
   console.log('Uploading profile photo for userId:', userId);
   console.log('Uploading cover photo for userId:', userId);
   ```

3. **Better Error Messages**
   ```typescript
   if (error.status === 404) {
     this.message = 'User not found. Please login again.';
   } else if (error.status === 400) {
     this.message = `Error: ${error.error?.message || 'Invalid data. Please check your inputs.'}`;
   } else if (error.status === 500) {
     this.message = 'Server error. Please try again later.';
   } else {
     this.message = `Error updating profile: ${error.message || 'Please try again.'}`;
   }
   ```

4. **Proper Photo Upload Sequencing**
   - Sequential promise-based uploads instead of just calling service methods
   - Graceful handling of photo upload failures (still navigates even if photos fail)

---

### 3. **profile.component.ts** - Enhanced User Initialization & Error Handling ✅

#### Changes Made:
1. **Initialize currentLoggedInUser in ngOnInit()**
   ```typescript
   ngOnInit(): void {
     const userIdStr = localStorage.getItem('userId');
     const userEmail = localStorage.getItem('userEmail');
     const userName = localStorage.getItem('userName');
     
     this.currentLoggedInUser = {
       userId: userIdStr ? parseInt(userIdStr) : null,
       userEmail: userEmail,
       userName: userName
     };
     
     console.log('Current logged-in user:', this.currentLoggedInUser);
     
     if (!this.currentLoggedInUser.userId) {
       console.error('User not logged in - no userId in localStorage');
       this.isLoading = false;
       return;
     }
     
     this.loadUserProfile();
   }
   ```

2. **Improved Profile Loading with Logging**
   ```typescript
   loadUserProfile(): void {
     const userId = localStorage.getItem('userId');
     
     if (userId) {
       console.log('Loading profile for userId:', userId);
       
       this.userService.getUserById(parseInt(userId)).subscribe(
         (userData: any) => {
           console.log('User data retrieved:', userData);
           // ... process userData
         },
         error => {
           console.error('Error loading user profile:', error);
           this.isLoading = false;
         }
       );
     }
   }
   ```

3. **Enhanced saveProfile() Method**
   - Validates currentLoggedInUser.userId before attempting save
   - Logs all important values for debugging
   - Updates all currentUser properties after successful save
   - Handles specific HTTP error codes

4. **Improved Photo Upload Methods**
   ```typescript
   private uploadProfilePhoto(userId: number, file: File): void {
     console.log(`Uploading profile photo for userId: ${userId}, file: ${file.name}`);
     
     this.userService.uploadProfilePhoto(userId, file).subscribe(
       (response: any) => {
         console.log('Profile photo uploaded successfully:', response);
         
         // Use returned URL if available
         if (response && response.fileUrl) {
           this.currentUser.avatar = response.fileUrl;
         } else {
           this.currentUser.avatar = URL.createObjectURL(file);
         }
       },
       (error) => {
         console.error('Error uploading profile photo:', error);
         // Specific error handling...
       }
     );
   }
   ```

---

## Data Flow for Profile Update

### Step 1: User Initiation
User clicks "Edit Profile" button and sees the edit modal

### Step 2: Profile Data Update
```
Profile Component → UserService.updateUserProfile(userId, data)
  ↓
http://localhost:8001/api/v1/auth/profile/{userId} [PUT]
  ↓
User Microservice updates database
  ↓
Response: Updated user object
```

### Step 3: Photo Upload (Profile Picture)
```
Profile Component → UserService.uploadProfilePhoto(userId, file)
  ↓
http://localhost:8005/profile [POST]
  ├ userId
  └ file
  ↓
Media Microservice stores file and returns:
  {
    fileUrl: "http://localhost:8005/uploads/profile/userId/filename",
    mediaType: "PROFILE_PICTURE",
    fileType: "image/jpeg"
  }
  ↓
Frontend displays the returned fileUrl
```

### Step 4: Photo Upload (Cover Picture)
```
Same as Step 3 but:
- Endpoint: http://localhost:8005/cover
- mediaType: "COVER_PHOTO"
```

---

## Error Handling

### User ID Not Found
**Cause**: localStorage doesn't contain 'userId'
**Solution**: User must login again, profile updates require valid userId

### Profile Update Failed (404)
**Response**: User not found
**Action**: Ask user to login again, userId may be invalid

### Profile Update Failed (400)
**Response**: Invalid data in request
**Action**: Check input fields, ensure valid data format

### Profile Update Failed (500)
**Response**: Server error
**Action**: User service is not responding, check backend logs

### Photo Upload Failed (404)
**Response**: User not found in media service
**Action**: Ensure userId is valid, may need to re-login

### Photo Upload Failed (400)
**Response**: Invalid file or format
**Action**: Check file type and size, ensure it's a valid image

---

## Testing Checklist

- [ ] User can login successfully
- [ ] User ID is stored in localStorage
- [ ] Edit Profile modal opens correctly
- [ ] Can update text fields (firstName, lastName, bio, etc.)
- [ ] Can upload profile photo
- [ ] Can upload cover photo
- [ ] Media service returns fileUrl in response
- [ ] Uploaded photos display correctly in profile
- [ ] Error messages show specific errors
- [ ] Profile updates persist after page refresh
- [ ] Photos persist after page refresh

---

## LocalStorage Keys

The following keys are used from localStorage:

| Key | Value | Set By | Used By |
|-----|-------|--------|---------|
| `userId` | numeric user ID | AuthService (on login) | All profile operations |
| `userEmail` | user email | AuthService (on login) | Display purposes |
| `userName` | username | AuthService (on login) | Display purposes |

---

## Key Improvements Summary

✅ **Direct Microservice Calls** - Bypassed misconfigured API Gateway
✅ **User ID Validation** - Check userId before any API calls
✅ **Enhanced Logging** - Console logs for debugging
✅ **Specific Error Messages** - Different messages for different HTTP status codes
✅ **Media URL Handling** - Properly handle responses from media service
✅ **Sequential Photo Uploads** - Upload photos after profile update completes
✅ **Graceful Degradation** - Continue even if photo upload fails

---

## Next Steps

1. **Test the profile update flow end-to-end**
2. **Verify media service response format** - Check if it includes fileUrl
3. **Implement photo display** - Use returned fileUrl to show photos
4. **Verify data persistence** - Check if updates are saved in database
5. **Test error scenarios** - Try invalid userId, invalid files, etc.
