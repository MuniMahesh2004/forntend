import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpStatusCode, ERROR_MESSAGES } from '../config/api.endpoints';
import { ErrorResponse } from '../models/api-response.model';

export interface AppError {
  code: number;
  message: string;
  details?: string;
  timestamp: number;
  fields?: { [key: string]: string }; // For validation errors
}

/**
 * Centralized Error Handling Service
 * Follows SRS guidelines for error handling and logging
 */
@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private errorSubject = new BehaviorSubject<AppError | null>(null);
  public error$ = this.errorSubject.asObservable();

  private errorHistorySubject = new BehaviorSubject<AppError[]>([]);
  public errorHistory$ = this.errorHistorySubject.asObservable();

  constructor() {}

  /**
   * Handle HTTP errors and translate them into user-friendly messages
   */
  handleHttpError(error: HttpErrorResponse): AppError {
    let appError: AppError;

    console.error('HTTP Error:', error);

    switch (error.status) {
      case HttpStatusCode.BAD_REQUEST:
        appError = this.handleBadRequest(error);
        break;

      case HttpStatusCode.UNAUTHORIZED:
        appError = {
          code: error.status,
          message: ERROR_MESSAGES.UNAUTHORIZED,
          details: 'Your session has expired or credentials are invalid',
          timestamp: Date.now()
        };
        // Trigger logout or redirect to login
        break;

      case HttpStatusCode.FORBIDDEN:
        appError = {
          code: error.status,
          message: ERROR_MESSAGES.FORBIDDEN,
          details: 'You do not have permission to access this resource',
          timestamp: Date.now()
        };
        break;

      case HttpStatusCode.NOT_FOUND:
        appError = {
          code: error.status,
          message: ERROR_MESSAGES.NOT_FOUND,
          details: 'The requested resource was not found',
          timestamp: Date.now()
        };
        break;

      case HttpStatusCode.CONFLICT:
        appError = {
          code: error.status,
          message: error.error?.message || 'Resource conflict',
          details: 'The operation could not be completed due to conflict',
          timestamp: Date.now()
        };
        break;

      case HttpStatusCode.VALIDATION_ERROR:
        appError = this.handleValidationError(error);
        break;

      case HttpStatusCode.INTERNAL_SERVER_ERROR:
        appError = {
          code: error.status,
          message: ERROR_MESSAGES.SERVER_ERROR,
          details: 'An unexpected error occurred on the server',
          timestamp: Date.now()
        };
        break;

      case HttpStatusCode.SERVICE_UNAVAILABLE:
      case HttpStatusCode.GATEWAY_TIMEOUT:
        appError = {
          code: error.status,
          message: 'Service temporarily unavailable',
          details: 'The service is currently unavailable. Please try again later',
          timestamp: Date.now()
        };
        break;

      case 0:
        appError = {
          code: 0,
          message: ERROR_MESSAGES.NETWORK_ERROR,
          details: 'Network error or service is unreachable',
          timestamp: Date.now()
        };
        break;

      default:
        appError = {
          code: error.status || 500,
          message: error.message || ERROR_MESSAGES.SERVER_ERROR,
          details: 'An unexpected error occurred',
          timestamp: Date.now()
        };
    }

    this.logError(appError);
    this.setError(appError);

    return appError;
  }

  /**
   * Handle validation errors from backend
   */
  private handleValidationError(error: HttpErrorResponse): AppError {
    const fields: { [key: string]: string } = {};
    const errorBody = error.error;

    if (errorBody?.errors && Array.isArray(errorBody.errors)) {
      errorBody.errors.forEach((err: any) => {
        fields[err.field] = err.message;
      });
    }

    return {
      code: HttpStatusCode.VALIDATION_ERROR,
      message: ERROR_MESSAGES.VALIDATION_ERROR,
      details: 'Please correct the validation errors',
      timestamp: Date.now(),
      fields
    };
  }

  /**
   * Handle bad request errors
   */
  private handleBadRequest(error: HttpErrorResponse): AppError {
    let message = ERROR_MESSAGES.VALIDATION_ERROR;
    let details = 'Invalid request parameters';

    if (error.error?.message) {
      message = error.error.message;
    }

    // Check for specific error types
    if (error.error?.error === 'INVALID_EMAIL') {
      message = ERROR_MESSAGES.INVALID_EMAIL;
    } else if (error.error?.error === 'INVALID_PASSWORD') {
      message = ERROR_MESSAGES.INVALID_PASSWORD;
    } else if (error.error?.error === 'PASSWORD_MISMATCH') {
      message = ERROR_MESSAGES.PASSWORD_MISMATCH;
    } else if (error.error?.error === 'EMAIL_ALREADY_EXISTS') {
      message = ERROR_MESSAGES.EMAIL_ALREADY_EXISTS;
    }

    return {
      code: error.status,
      message,
      details,
      timestamp: Date.now()
    };
  }

  /**
   * Handle client-side errors
   */
  handleClientError(error: any): AppError {
    const appError: AppError = {
      code: 999,
      message: error?.message || 'An unexpected error occurred',
      details: error?.stack || 'Client-side error',
      timestamp: Date.now()
    };

    this.logError(appError);
    this.setError(appError);

    return appError;
  }

  /**
   * Set current error
   */
  setError(error: AppError | null): void {
    this.errorSubject.next(error);

    if (error) {
      this.addToHistory(error);
    }
  }

  /**
   * Get current error
   */
  getError(): AppError | null {
    return this.errorSubject.value;
  }

  /**
   * Clear current error
   */
  clearError(): void {
    this.errorSubject.next(null);
  }

  /**
   * Add error to history for logging
   */
  private addToHistory(error: AppError): void {
    const history = this.errorHistorySubject.value;
    // Keep only last 50 errors
    const updatedHistory = [error, ...history].slice(0, 50);
    this.errorHistorySubject.next(updatedHistory);
  }

  /**
   * Get error history
   */
  getErrorHistory(): AppError[] {
    return this.errorHistorySubject.value;
  }

  /**
   * Clear error history
   */
  clearErrorHistory(): void {
    this.errorHistorySubject.next([]);
  }

  /**
   * Log error using AspectLogging (as per SRS)
   * In production, this would send to a logging service
   */
  private logError(error: AppError): void {
    const timestamp = new Date(error.timestamp).toISOString();
    const logMessage = `[${timestamp}] Error [${error.code}]: ${error.message}`;

    console.error(logMessage);
    if (error.details) {
      console.error('Details:', error.details);
    }
    if (error.fields) {
      console.error('Validation Errors:', error.fields);
    }

    // TODO: Send to logging service/backend when available
    // this.logService.error(logMessage, error);
  }

  /**
   * Format validation error message
   */
  formatValidationErrors(fields: { [key: string]: string }): string {
    return Object.values(fields).join('. ');
  }

  /**
   * Check if error is authentication related
   */
  isAuthenticationError(error: AppError): boolean {
    return error.code === HttpStatusCode.UNAUTHORIZED ||
           error.message === ERROR_MESSAGES.UNAUTHORIZED ||
           error.message === ERROR_MESSAGES.SESSION_EXPIRED;
  }

  /**
   * Check if error is validation related
   */
  isValidationError(error: AppError): boolean {
    return error.code === HttpStatusCode.VALIDATION_ERROR ||
           error.fields !== undefined;
  }
}
