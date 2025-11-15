import { Injectable, Injector } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
  HTTP_INTERCEPTORS
} from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, retryWhen, mergeMap, finalize, timeout } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';
import { LoadingService } from '../services/loading.service';
import { NetworkService } from '../services/network.service';
import { LoggerService } from '../services/logger.service';
import { TranslateService } from '@ngx-translate/core';

/**
 * HTTP Interceptor for handling errors, loading states, timeouts, and retries.
 * Intercepts all HTTP requests to provide centralized error handling and user notifications.
 * Uses lazy service injection to avoid circular dependencies.
 */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private readonly REQUEST_TIMEOUT = 8000; // 8 seconds - faster timeout
  private readonly MAX_RETRIES = 1; // Only 1 retry for faster error display
  private readonly RETRY_DELAYS = [500]; // Quick retry delay

  // Use Injector to avoid circular dependency
  private notificationService?: NotificationService;
  private loadingService?: LoadingService;
  private networkService?: NetworkService;
  private logger?: LoggerService;
  private translate?: TranslateService;

  constructor(private injector: Injector) {}

  /**
   * Intercepts HTTP requests to add timeout, retry logic, and error handling.
   * Shows loading state during requests and handles errors with user-friendly notifications.
   * 
   * @param {HttpRequest<unknown>} request - The outgoing HTTP request
   * @param {HttpHandler} next - The next handler in the interceptor chain
   * @returns {Observable<HttpEvent<unknown>>} Observable of HTTP events
   */
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Lazy load services to avoid circular dependency
    if (!this.loadingService) {
      this.loadingService = this.injector.get(LoadingService);
    }
    this.loadingService.show();

    return next.handle(request).pipe(
      timeout(this.REQUEST_TIMEOUT),
      retryWhen(errors =>
        errors.pipe(
          mergeMap((error, index) => {
            if (index >= this.MAX_RETRIES) {
              return throwError(() => error);
            }

            // Don't retry 4xx errors (client errors)
            if (error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500) {
              return throwError(() => error);
            }

            // Only retry 5xx errors (server errors), not network errors (status 0)
            // Network errors (status 0) should fail fast to show error message quickly
            if (error instanceof HttpErrorResponse && error.status >= 500) {
              const delay = this.RETRY_DELAYS[index] || this.RETRY_DELAYS[this.RETRY_DELAYS.length - 1];
              if (!this.logger) {
                this.logger = this.injector.get(LoggerService);
              }
              this.logger.logRetryAttempt(request.url, index + 1, this.MAX_RETRIES);
              return timer(delay);
            }
            
            // For network errors (status 0), fail immediately without retry
            // This allows error message to show quickly when backend is down

            return throwError(() => error);
          })
        )
      ),
      catchError((error: HttpErrorResponse | Error) => {
        this.handleError(error, request);
        return throwError(() => error);
      }),
      finalize(() => {
        if (this.loadingService) {
          this.loadingService.hide();
        }
      })
    );
  }

  private handleError(error: HttpErrorResponse | Error, request: HttpRequest<unknown>): void {
    // Lazy load services to avoid circular dependency
    if (!this.notificationService) {
      this.notificationService = this.injector.get(NotificationService);
    }
    if (!this.translate) {
      this.translate = this.injector.get(TranslateService);
    }
    if (!this.logger) {
      this.logger = this.injector.get(LoggerService);
    }

    // Check if it's a timeout error first
    if (error instanceof Error && (error.name === 'TimeoutError' || error.message?.includes('timeout'))) {
      const message = this.translate.instant('ERRORS.NETWORK.TIMEOUT');
      const actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.RETRY'),
          callback: () => {
            window.location.reload();
          },
          primary: true
        }
      ];
      this.notificationService.showError(message, actions);
      return;
    }

    // Handle HttpErrorResponse
    if (!(error instanceof HttpErrorResponse)) {
      const message = this.translate.instant('ERRORS.UNKNOWN');
      this.notificationService.showError(message);
      return;
    }

    this.logger.logHttpError(error, { method: request.method, url: request.url });

    let messageKey = 'ERRORS.UNKNOWN';
    let actions: any[] = [];

    if (error.status === 0) {
      // Network error
      messageKey = 'ERRORS.NETWORK.NO_CONNECTION';
      actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.RETRY'),
          callback: () => {
            // Retry will be handled by the retry logic
            window.location.reload();
          },
          primary: true
        }
      ];
    } else if (error.status === 400) {
      messageKey = 'ERRORS.CLIENT.BAD_REQUEST';
      actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.DISMISS'),
          callback: () => {},
          primary: false
        }
      ];
    } else if (error.status === 401) {
      messageKey = 'ERRORS.CLIENT.UNAUTHORIZED';
      actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.REFRESH'),
          callback: () => window.location.reload(),
          primary: true
        }
      ];
    } else if (error.status === 403) {
      messageKey = 'ERRORS.CLIENT.FORBIDDEN';
      actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.DISMISS'),
          callback: () => {},
          primary: false
        }
      ];
    } else if (error.status === 404) {
      messageKey = 'ERRORS.CLIENT.NOT_FOUND';
      actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.DISMISS'),
          callback: () => {},
          primary: false
        }
      ];
    } else if (error.status >= 500) {
      // Server errors
      if (error.status === 500) {
        messageKey = 'ERRORS.SERVER.ERROR_500';
      } else if (error.status === 502) {
        messageKey = 'ERRORS.SERVER.ERROR_502';
      } else if (error.status === 503) {
        messageKey = 'ERRORS.SERVER.ERROR_503';
      } else if (error.status === 504) {
        messageKey = 'ERRORS.SERVER.ERROR_504';
      } else {
        messageKey = 'ERRORS.SERVER.UNAVAILABLE';
      }

      actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.RETRY'),
          callback: () => {
            window.location.reload();
          },
          primary: true
        },
        {
          label: this.translate.instant('ERRORS.ACTIONS.DISMISS'),
          callback: () => {},
          primary: false
        }
      ];
    } else {
      // Unknown error
      messageKey = 'ERRORS.UNKNOWN';
      actions = [
        {
          label: this.translate.instant('ERRORS.ACTIONS.RETRY'),
          callback: () => {
            window.location.reload();
          },
          primary: true
        },
        {
          label: this.translate.instant('ERRORS.ACTIONS.DISMISS'),
          callback: () => {},
          primary: false
        }
      ];
    }

    const message = this.translate.instant(messageKey);
    this.notificationService.showError(message, actions);
  }
}

export const ErrorInterceptorProvider = {
  provide: HTTP_INTERCEPTORS,
  useClass: ErrorInterceptor,
  multi: true
};

