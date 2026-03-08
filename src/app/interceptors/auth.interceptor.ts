import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { ErrorHandlerService } from '../services/error-handler.service';

/**
 * HTTP Interceptor for Authentication
 * Adds bearer token to requests and handles 401 errors by refreshing token
 * Implements SRS security requirements
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;

  constructor(
    private authService: AuthService,
    private errorHandler: ErrorHandlerService
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Add token to request if available
    const token = this.authService.getToken();
    if (token) {
      request = this.addToken(request, token);
    }

    return next.handle(request).pipe(
      catchError(error => {
        // If 401, try to refresh token
        if (error instanceof HttpErrorResponse && error.status === 401 && !this.isRefreshing) {
          this.isRefreshing = true;

          return this.authService.refreshToken().pipe(
            switchMap(response => {
              this.isRefreshing = false;
              const newToken = response.token;
              request = this.addToken(request, newToken);
              return next.handle(request);
            }),
            catchError(err => {
              this.isRefreshing = false;
              // Refresh failed, logout user
              this.authService.logout().subscribe();
              return throwError(() => err);
            })
          );
        }

        // Handle other errors
        if (error instanceof HttpErrorResponse) {
          this.errorHandler.handleHttpError(error);
        }

        return throwError(() => error);
      })
    );
  }

  private addToken(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  }
}
