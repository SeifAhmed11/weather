export type NotificationType = 'error' | 'success' | 'warning' | 'info';

export interface NotificationAction {
  label: string;
  callback: () => void;
  primary?: boolean;
}

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  title?: string;
  actions?: NotificationAction[];
  autoDismiss?: boolean;
  duration?: number;
  timestamp: number;
}

