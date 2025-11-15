import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Service for managing global loading state across HTTP requests.
 * Uses a counter to track multiple concurrent requests.
 */
@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingCount = 0;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  isLoading$: Observable<boolean> = this.loadingSubject.asObservable();

  constructor() {}

  /**
   * Increments loading counter and shows loading state.
   * Called by HTTP interceptor for each request.
   */
  show(): void {
    this.loadingCount++;
    this.updateState();
  }

  /**
   * Decrements loading counter and hides loading state when counter reaches 0.
   * Called by HTTP interceptor when request completes.
   */
  hide(): void {
    this.loadingCount = Math.max(0, this.loadingCount - 1);
    this.updateState();
  }

  /**
   * Resets loading counter to 0 and immediately hides loading state.
   * Useful for error recovery or manual state management.
   */
  reset(): void {
    this.loadingCount = 0;
    this.updateState();
  }

  private updateState(): void {
    this.loadingSubject.next(this.loadingCount > 0);
  }
}

