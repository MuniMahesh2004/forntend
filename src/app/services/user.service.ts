import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

@Injectable({

  providedIn: 'root'

})

export class UserService {

  // Backend API Gateway URL
  api="http://localhost:8700/user_ms";
  
  // Media Service URL for file uploads
  mediaApi="http://localhost:8700/media_ms";

  constructor(private http:HttpClient){}

  /**
   * Register new user with required fields only (firstName, userName, emailId, password)
   * Other fields will be NULL and can be updated later through updateUserProfile
   * NOTE: Directly calls user microservice to bypass gateway routing issues
   */
  registerUser(data:any){
    // Call the user microservice directly with the full endpoint path
    // This works while the API Gateway routing is being fixed
    return this.http.post('http://localhost:8001/api/v1/auth/register-new', data);
  }

  /**
   * Login user with email and password
   * NOTE: Directly calls user microservice to bypass gateway routing issues
   */
  loginUser(email:string, password:string){
    return this.http.post('http://localhost:8001/api/v1/auth/login', {
      emailId: email,
      password: password
    });
  }

  /**
   * Update user profile with optional fields (firstName, lastName, bio, location, website, dob, mobileNumber)
   * userId is passed in path, requestData contains fields to update
   * NOTE: Directly calls user microservice to bypass gateway routing issues
   */
  updateUserProfile(userId: number, data: any){
    // Call the user microservice directly with the full endpoint path
    return this.http.put(`http://localhost:8001/api/v1/auth/profile/${userId}`, data);
  }

  /**
   * Legacy update method - kept for backward compatibility
   */
  updateUser(id:any, data:any){
    return this.http.put(this.api + "/" + id, data);
  }

  /**
   * Get user by ID
   * Calls user microservice directly to bypass gateway routing issues
   * Backend endpoint: GET /api/v1/auth/profile/{id}
   */
  getUserById(id: number) {
    return this.http.get(`http://localhost:8001/api/v1/auth/profile/${id}`);
  }

  /**
   * Get all users (legacy endpoint)
   */
  getUsers() {
    return this.http.get(this.api);
  }

  /**
   * Check if username already exists
   */
  checkUsernameExists(username: string) {
    return this.http.get(this.api + "/username/" + username);
  }

  /**
   * Check if email already exists
   */
  checkEmailExists(email: string) {
    return this.http.get(this.api + "/email/" + email);
  }

  /**
   * Upload profile picture to Media Service
   * Returns file URL for storing in profile
   * NOTE: Directly calls media microservice to bypass gateway routing issues
   * CORRECTED: Media service runs on port 8004, not 8005
   */
  uploadProfilePhoto(userId: number, file: File) {
    const formData = new FormData();
    formData.append('userId', userId.toString());
    formData.append('file', file);
    return this.http.post('http://localhost:8004/profile', formData);
  }

  /**
   * Upload cover photo to Media Service
   * Returns file URL for storing in profile
   * NOTE: Directly calls media microservice to bypass gateway routing issues
   * CORRECTED: Media service runs on port 8004, not 8005
   */
  uploadCoverPhoto(userId: number, file: File) {
    const formData = new FormData();
    formData.append('userId', userId.toString());
    formData.append('file', file);
    return this.http.post('http://localhost:8004/cover', formData);
  }

  /**
   * Get user profile picture from Media Service
   * Returns profile picture URL and metadata
   * NOTE: Directly calls media microservice
   * CORRECTED: Media service runs on port 8004, not 8005
   */
  getProfilePhoto(userId: number) {
    return this.http.get(`http://localhost:8004/profile/${userId}`);
  }

  /**
   * Get user cover photo from Media Service
   * Returns cover photo URL and metadata
   * NOTE: Directly calls media microservice
   * CORRECTED: Media service runs on port 8004, not 8005
   */
  getCoverPhoto(userId: number) {
    return this.http.get(`http://localhost:8004/cover/${userId}`);
  }

  /**
   * ===== ISSUE #2 FIX: Get ALL media for a user in one call =====
   * Fetches both PROFILE_PHOTO and COVER_PHOTO in single request
   * This method handles the new flow where we get all media by mediaType
   * 
   * Returns: Array of media objects with mediaType field:
   * [
   *   { userId: 1, mediaType: "PROFILE_PHOTO", fileUrl: "...", uploadedAt: "..." },
   *   { userId: 1, mediaType: "COVER_PHOTO", fileUrl: "...", uploadedAt: "..." }
   * ]
   * 
   * Frontend parses by mediaType to separate profile and cover photos
   */
  getMediaByUserId(userId: number) {
    return this.http.get<any[]>(`http://localhost:8004/user/${userId}`);
  }

}