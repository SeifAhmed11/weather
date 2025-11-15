import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Notification, NotificationType, NotificationAction } from '../models/notification.model';

/**
 * Service for managing toast notifications throughout the application.
 * Supports different notification types (error, success, warning, info) with auto-dismiss.
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly MAX_VISIBLE = 3;
  private readonly DEFAULT_DURATION = 5000;
  
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  notifications$: Observable<Notification[]> = this.notificationsSubject.asObservable();

  constructor() {}

  /**
   * Shows an error notification toast.
   * 
   * @param {string} message - Error message to display
   * @param {NotificationAction[]} [actions] - Optional action buttons
   * @returns {string} Notification ID for programmatic dismissal
   * @example
   * notificationService.showError('Failed to load data', [
   *   { label: 'Retry', callback: () => retry(), primary: true }
   * ]);
   */
  showError(message: string, actions?: NotificationAction[]): string {
    return this.show('error', message, actions);
  }

  /**
   * Shows a success notification toast.
   * 
   * @param {string} message - Success message to display
   * @param {NotificationAction[]} [actions] - Optional action buttons
   * @returns {string} Notification ID for programmatic dismissal
   */
  showSuccess(message: string, actions?: NotificationAction[]): string {
    return this.show('success', message, actions);
  }

  /**
   * Shows a warning notification toast.
   * 
   * @param {string} message - Warning message to display
   * @param {NotificationAction[]} [actions] - Optional action buttons
   * @returns {string} Notification ID for programmatic dismissal
   */
  showWarning(message: string, actions?: NotificationAction[]): string {
    return this.show('warning', message, actions);
  }

  /**
   * Shows an info notification toast.
   * 
   * @param {string} message - Info message to display
   * @param {NotificationAction[]} [actions] - Optional action buttons
   * @returns {string} Notification ID for programmatic dismissal
   */
  showInfo(message: string, actions?: NotificationAction[]): string {
    return this.show('info', message, actions);
  }

  private show(
    type: NotificationType,
    message: string,
    actions?: NotificationAction[],
    autoDismiss: boolean = true,
    duration: number = this.DEFAULT_DURATION
  ): string {
    const notification: Notification = {
      id: this.generateId(),
      type,
      message,
      actions,
      autoDismiss,
      duration,
      timestamp: Date.now()
    };

    const current = this.notificationsSubject.value;
    const updated = [...current, notification].slice(-this.MAX_VISIBLE);
    this.notificationsSubject.next(updated);

    if (autoDismiss && !actions?.length) {
      setTimeout(() => {
        this.dismiss(notification.id);
      }, duration);
    }

    return notification.id;
  }

  /**
   * Dismisses a specific notification by ID.
   * 
   * @param {string} id - Notification ID returned from show methods
   */
  dismiss(id: string): void {
    const current = this.notificationsSubject.value;
    const updated = current.filter(n => n.id !== id);
    this.notificationsSubject.next(updated);
  }

  /**
   * Dismisses all currently visible notifications.
   */
  dismissAll(): void {
    this.notificationsSubject.next([]);
  }

  private generateId(): string {
    return `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

