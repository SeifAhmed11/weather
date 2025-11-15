import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

/**
 * Centralized logging service for development debugging.
 * All logging is disabled in production builds.
 */
@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private readonly isProduction = false; // Will be set based on build

  /**
   * Logs HTTP error details to console (dev mode only).
   * 
   * @param {HttpErrorResponse} error - HTTP error response object
   * @param {any} [context] - Optional context with method and URL
   */
  logHttpError(error: HttpErrorResponse, context?: any): void {
    if (this.isProduction) return;

    const timestamp = new Date().toISOString();
    const errorInfo = {
      timestamp,
      status: error.status,
      statusText: error.statusText,
      url: error.url || 'Unknown',
      method: context?.method || 'GET',
      message: error.message,
      error: error.error
    };

    console.group(`%cHTTP Error [${timestamp}]`, 'color: #ff4444; font-weight: bold');
    console.error('Status:', `${error.status} ${error.statusText}`);
    console.error('URL:', error.url || 'Unknown');
    console.error('Method:', context?.method || 'GET');
    console.error('Message:', error.message);
    if (error.error) {
      console.error('Error Details:', error.error);
    }
    console.groupEnd();
  }

  /**
   * Logs HTTP retry attempt information (dev mode only).
   * 
   * @param {string} url - Request URL being retried
   * @param {number} attemptNumber - Current attempt number (1-based)
   * @param {number} maxAttempts - Maximum number of retry attempts
   */
  logRetryAttempt(url: string, attemptNumber: number, maxAttempts: number): void {
    if (this.isProduction) return;

    console.log(
      `%cRetry Attempt ${attemptNumber}/${maxAttempts}`,
      'color: #ffa500; font-weight: bold',
      url
    );
  }

  /**
   * Logs network status changes (dev mode only).
   * 
   * @param {boolean} isOnline - True if network is online, false if offline
   */
  logNetworkStatus(isOnline: boolean): void {
    if (this.isProduction) return;

    const color = isOnline ? '#00aa00' : '#ff4444';
    console.log(
      `%cNetwork Status: ${isOnline ? 'Online' : 'Offline'}`,
      `color: ${color}; font-weight: bold`
    );
  }

  info(message: string, ...args: any[]): void {
    if (this.isProduction) return;
    console.log(`%c${message}`, 'color: #0066cc', ...args);
  }

  warn(message: string, ...args: any[]): void {
    if (this.isProduction) return;
    console.warn(`%c${message}`, 'color: #ffa500', ...args);
  }

  error(message: string, ...args: any[]): void {
    if (this.isProduction) return;
    console.error(`%c${message}`, 'color: #ff4444', ...args);
  }
}

