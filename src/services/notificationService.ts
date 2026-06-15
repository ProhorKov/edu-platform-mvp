import { AppState, Notification, NotificationType } from '../types';
import { addActivity } from './activityService';

export function addNotification(
  state: AppState,
  userId: string,
  type: NotificationType,
  title: string,
  message: string
) {
  const notification: Notification = {
    id: `n-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    userId,
    type,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString()
  };
  state.notifications.unshift(notification);
  addActivity(state, `Создано уведомление «${title}»`, userId);
  return notification;
}

export function markNotificationRead(state: AppState, notificationId: string) {
  const notification = state.notifications.find((item) => item.id === notificationId);
  if (notification) {
    notification.read = true;
    addActivity(state, `Уведомление «${notification.title}» отмечено прочитанным`, notification.userId);
  }
}
