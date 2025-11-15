import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, fromEvent, merge } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Service for monitoring network connectivity status.
 * Listens to browser online/offline events and provides observable state.
 */
@Injectable({
  providedIn: 'root'
})
export class NetworkService {
  private onlineStatusSubject = new BehaviorSubject<boolean>(this.getInitialOnlineStatus());
  isOnline$: Observable<boolean> = this.onlineStatusSubject.asObservable();

  constructor() {
    if (typeof window !== 'undefined') {
      this.listenToNetworkChanges();
    }
  }

  private getInitialOnlineStatus(): boolean {
    if (typeof navigator !== 'undefined' && navigator.onLine !== undefined) {
      return navigator.onLine;
    }
    return true; // Default to online if can't determine
  }

  /**
   * Checks current network connection status synchronously.
   * 
   * @returns {boolean} True if online, false if offline, defaults to true if status unknown
   */
  checkConnection(): boolean {
    if (typeof navigator !== 'undefined' && navigator.onLine !== undefined) {
      return navigator.onLine;
    }
    return true; // Default to online
  }

  listenToNetworkChanges(): void {
    if (typeof window !== 'undefined') {
      const online$ = fromEvent(window, 'online').pipe(map(() => true));
      const offline$ = fromEvent(window, 'offline').pipe(map(() => false));

      merge(online$, offline$)
        .subscribe(isOnline => {
          this.onlineStatusSubject.next(isOnline);
        });

      this.onlineStatusSubject.next(navigator.onLine);
    }
  }
}

