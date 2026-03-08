import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  message: string = '';
  messageType: 'error' | 'success' = 'error';
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private modalService: ModalService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  /**
   * Handle login form submission
   * Calls AuthService.login() which validates credentials with backend
   * On success: stores user data, closes modal, redirects to app
   * On error: displays specific error message based on error type
   */
  onLogin(): void {
    // Validate form before submission
    if (this.loginForm.invalid) {
      this.errorMessage = 'Please enter a valid email and password';
      return;
    }

    this.clearMessages();
    this.isLoading = true;

    const email = this.loginForm.value.email.trim();
    const password = this.loginForm.value.password;

    // Call AuthService.login() which handles backend communication and auth state
    // Note: Backend expects { emailId, password } not { email, password }
    this.authService.login({ emailId: email, password }).subscribe(
      (response: any) => {
        this.isLoading = false;
        
        // Verify response contains user data
        const userData = response.data || response;
        if (userData && userData.userId) {
          // Store user data in localStorage for components that need direct access
          localStorage.setItem('userId', userData.userId.toString());
          localStorage.setItem('userName', userData.userName || '');
          localStorage.setItem('emailId', userData.emailId || '');
          localStorage.setItem('firstName', userData.firstName || '');
          if (userData.lastName) {
            localStorage.setItem('lastName', userData.lastName);
          }
          
          this.successMessage = 'Login Successful! Redirecting...';
          
          // Use setTimeout to ensure all observables have updated
          // AuthService has already set isAuthenticatedSubject.next(true) in the tap operator
          setTimeout(() => {
            this.modalService.closeModal();
            // Navigate to tweet feed - AuthGuard will allow this since we're now authenticated
            this.router.navigate(['/app']).catch((err) => {
              console.error('Navigation failed:', err);
              // Fallback navigation
              window.location.href = '/app';
            });
          }, 300);
        } else {
          // Response doesn't contain expected user data
          this.errorMessage = 'Login failed. Server response missing user data. Please try again.';
          console.error('Login response missing userId:', userData);
        }
      },
      (error: HttpErrorResponse) => {
        this.isLoading = false;
        
        // Log detailed error information for debugging
        console.error('Login error details:', {
          status: error.status,
          statusText: error.statusText,
          errorBody: error.error,
          message: error.message
        });
        
        // Handle different error responses from backend
        if (error.status === 404) {
          // Email not found in database
          this.errorMessage = 'Email not found. Please check your email address or register first.';
        } else if (error.status === 401) {
          // Unauthorized - password incorrect
          this.errorMessage = 'Incorrect password. Please try again.';
        } else if (error.status === 400) {
          // Bad request - could be validation error or wrong credentials
          const errorMsg = error.error?.message || error.error?.error || error.error;
          console.log('400 Error message:', errorMsg);
          
          if (errorMsg) {
            if (typeof errorMsg === 'string') {
              if (errorMsg.toLowerCase().includes('password')) {
                this.errorMessage = 'Incorrect password. Please try again.';
              } else if (errorMsg.toLowerCase().includes('email') || errorMsg.toLowerCase().includes('not found')) {
                this.errorMessage = 'Email not found. Please check your email address or register first.';
              } else {
                this.errorMessage = errorMsg;
              }
            } else {
              this.errorMessage = 'Invalid email or password. Please try again.';
            }
          } else {
            this.errorMessage = 'Invalid email or password. Please try again.';
          }
        } else if (error.status === 0) {
          // Network error - could be no internet or server not responding
          if (error.message === 'Unknown Error') {
            this.errorMessage = 'Unable to connect to server. Please check if the server is running and try again.';
          } else {
            this.errorMessage = 'Unable to connect to server. Please check your internet connection and try again.';
          }
        } else if (error.status === 500) {
          // Server error
          this.errorMessage = 'Server error. Please try again later or contact support.';
        } else if (error.error && typeof error.error === 'object') {
          // Try to extract error message from response body
          const errorMsg = error.error.message || error.error.error || error.error.msg;
          if (errorMsg) {
            this.errorMessage = errorMsg;
          } else {
            this.errorMessage = `Login failed (Error ${error.status}). Please try again.`;
          }
        } else {
          // Generic error fallback
          this.errorMessage = `Login failed. Please try again. (${error.status})`;
        }
        
        console.error('Final error message to display:', this.errorMessage);
      }
    );
  }

  private clearMessages(): void {
    this.message = '';
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeModal(): void {
    this.modalService.closeModal();
  }
}