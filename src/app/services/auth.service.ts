import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { API_CONFIG, USER_ENDPOINTS, constructUrl } from '../config/api.endpoints';
import { LoginRequest, RegisterRequest, AuthResponse, CurrentUser, AuthToken } from '../models/auth.model';
import { ApiResponse } from '../models/api-response.model';
import { ErrorHandlerService } from './error-handler.service';

/**
 * Authentication Service
 * Handles user authentication, session management, and token management
 * Implements security requirements from SRS
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(this.getCurrentUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasValidToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private tokenRefreshTimer: any;

  constructor(
    private http: HttpClient,
    private errorHandler: ErrorHandlerService
  ) {
    this.initializeSession();
  }

  /**
   * User login
   * Backend returns user data (userId, firstName, emailId, userName, etc.)
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    // Call the user microservice directly with the full endpoint path
    // This bypasses the gateway while routing issues are being resolved
    const url = 'http://localhost:8001/api/v1/auth/login';

    return this.http.post<any>(url, credentials).pipe(
      tap(response => {
        // Handle direct response or wrapped in data property
        const userData = response.data || response;
        
        if (userData && userData.userId) {
          // Store user data in localStorage
          localStorage.setItem('currentUser', JSON.stringify({
            id: userData.userId,
            email: userData.emailId,
            firstName: userData.firstName,
            username: userData.userName
          }));
          
          // Store userId separately for components that need it
          localStorage.setItem('userId', userData.userId.toString());
          
          // Update current user subject
          const user: CurrentUser = {
            id: userData.userId,
            email: userData.emailId,
            firstName: userData.firstName,
            username: userData.userName
          };
          this.currentUserSubject.next(user);
          
          // Mark as authenticated - login successful means authenticated
          // (not dependent on token presence for basic login flow)
          this.isAuthenticatedSubject.next(true);
          
          console.log('Login successful for user:', userData.userId);
        }
      }),
      catchError(error => {
        console.error('Login HTTP error:', error);
        this.errorHandler.handleHttpError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * User registration
   */
  register(registration: RegisterRequest): Observable<AuthResponse> {
    // Call the user microservice directly with the full endpoint path
    const url = 'http://localhost:8001/api/v1/auth/register';

    return this.http.post<ApiResponse<any>>(url, registration).pipe(
      tap(response => {
        // Auto-login after registration
        if (response.data?.token) {
          this.storeToken(response.data.token, response.data.expiresIn);
          const user: CurrentUser = {
            id: response.data.user.id,
            email: response.data.user.email,
            firstName: response.data.user.firstName,
            username: response.data.user.username
          };
          this.setCurrentUser(user);
          this.isAuthenticatedSubject.next(true);
          this.scheduleTokenRefresh(response.data.expiresIn);
        }
      }),
      catchError(error => {
        this.errorHandler.handleHttpError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * User logout
   * Attempts to notify backend then clears local session
   */
  logout(): Observable<any> {
    // Call the user microservice directly
    const url = 'http://localhost:8001/api/v1/auth/logout';

    return this.http.post(url, {}).pipe(
      tap(() => {
        this.clearSessionData();
      }),
      catchError(error => {
        // Clear session even if logout call fails
        this.clearSessionData();
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout locally without calling backend
   * Used when token is invalid or user wants immediate logout
   */
  logoutLocal(): void {
    this.clearSessionData();
  }

  /**
   * Check if email already exists (for registration validation)
   */
  checkEmailExists(email: string): Observable<boolean> {
    const url = constructUrl(API_CONFIG.baseUrl, USER_ENDPOINTS.getProfile);
    return this.http.get<any>(`${url}?email=${email}`).pipe(
      map(() => true), // If succeeds, email exists
      catchError(error => {
        if (error.status === 404) {
          return new Observable<boolean>(obs => {
            obs.next(false);
            obs.complete();
          });
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Request password reset
   */
  requestPasswordReset(email: string): Observable<ApiResponse<any>> {
    const url = constructUrl(API_CONFIG.baseUrl, USER_ENDPOINTS.resetPassword);

    return this.http.post<ApiResponse<any>>(url, { email }).pipe(
      catchError(error => {
        this.errorHandler.handleHttpError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Confirm password reset
   */
  confirmPasswordReset(token: string, password: string, confirmPassword: string): Observable<ApiResponse<any>> {
    const url = constructUrl(API_CONFIG.baseUrl, USER_ENDPOINTS.confirmReset);

    return this.http.post<ApiResponse<any>>(url, { token, password, confirmPassword }).pipe(
      catchError(error => {
        this.errorHandler.handleHttpError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Validate current token
   */
  validateToken(): Observable<boolean> {
    const url = constructUrl(API_CONFIG.baseUrl, USER_ENDPOINTS.validateToken);
    const token = this.getToken();

    if (!token) {
      return new Observable<boolean>(obs => {
        obs.next(false);
        obs.complete();
      });
    }

    return this.http.post<any>(url, { token }).pipe(
      map(() => true),
      catchError(() => {
        this.clearSessionData();
        return new Observable<boolean>(obs => {
          obs.next(false);
          obs.complete();
        });
      })
    );
  }

  /**
   * Refresh authentication token
   */
  refreshToken(): Observable<AuthToken> {
    const url = constructUrl(API_CONFIG.baseUrl, USER_ENDPOINTS.refreshToken);
    const token = this.getToken();

    return this.http.post<ApiResponse<AuthToken>>(url, { token }).pipe(
      tap(response => {
        if (response.data) {
          this.storeToken(response.data.token, Math.floor((response.data.expiresAt - Date.now()) / 1000));
          this.scheduleTokenRefresh(Math.floor((response.data.expiresAt - Date.now()) / 1000));
        }
      }),
      map(response => response.data!),
      catchError(error => {
        this.clearSessionData();
        return throwError(() => error);
      })
    );
  }

  /**
   * Get current user
   */
  getCurrentUser(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  /**
   * Set current user AND update authentication state
   */
  setCurrentUser(user: CurrentUser): void {
    this.currentUserSubject.next(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    // If we have a current user, we're authenticated
    if (user && user.id) {
      this.isAuthenticatedSubject.next(true);
    } else {
      this.isAuthenticatedSubject.next(false);
    }
  }

  /**
   * Check if user is authenticated
   * Returns true if currentUser exists (userId is present)
   */
  isAuthenticated(): boolean {
    const user = this.currentUserSubject.value;
    return user !== null && user.id !== null && user.id !== undefined;
  }

  /**
   * Get authentication token
   */
  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  /**
   * Store authentication token
   */
  private storeToken(token: string, expiresIn: number): void {
    const expiresAt = Date.now() + (expiresIn * 1000);
    localStorage.setItem('authToken', token);
    localStorage.setItem('tokenExpiresAt', expiresAt.toString());
  }

  /**
   * Check if token is valid and not expired
   */
  private hasValidToken(): boolean {
    const token = localStorage.getItem('authToken');
    const expiresAt = localStorage.getItem('tokenExpiresAt');

    if (!token || !expiresAt) {
      return false;
    }

    return Date.now() < parseInt(expiresAt, 10);
  }

  /**
   * Schedule token refresh before expiration
   * Refresh 5 minutes before expiration
   */
  private scheduleTokenRefresh(expiresIn: number): void {
    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
    }

    // Refresh 5 minutes before expiration
    const refreshTime = (expiresIn - 300) * 1000;

    if (refreshTime > 0) {
      this.tokenRefreshTimer = setTimeout(() => {
        this.refreshToken().subscribe({
          error: () => {
            // Token refresh failed, user needs to login again
            this.clearSessionData();
          }
        });
      }, refreshTime);
    }
  }

  /**
   * Get current user from storage
   */
  private getCurrentUserFromStorage(): CurrentUser | null {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      try {
        return JSON.parse(userJson);
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Initialize session on app start
   * Restores user data from localStorage if available
   */
  private initializeSession(): void {
    const currentUser = this.getCurrentUserFromStorage();
    if (currentUser && currentUser.id) {
      this.currentUserSubject.next(currentUser);
      this.isAuthenticatedSubject.next(true);
    }
  }

  /**
   * Clear all session data
   * Clears localStorage, resets BehaviorSubjects, cancels token refresh
   */
  private clearSessionData(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('tokenExpiresAt');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);

    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
    }
  }
}
