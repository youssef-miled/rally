import { NotificationType } from '../../domain/enums';
import { IDomainNotification, INotificationObserver } from '../../domain/interfaces';
import { NotificationFactory } from '../../domain/rules/Factories';

/**
 * Singleton + Observer Pattern: Centralized event hub notifying subscribed UI/domain observers.
 */
export class NotificationManager {
  private static instance: NotificationManager | null = null;
  private observers: Set<INotificationObserver> = new Set();
  private history: IDomainNotification[] = [];

  private constructor() {}

  public static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  public subscribe(observer: INotificationObserver): () => void {
    this.observers.add(observer);
    return () => {
      this.observers.delete(observer);
    };
  }

  public emit(
    type: NotificationType,
    title: string,
    message: string,
    actionRoute?: string,
  ): IDomainNotification {
    const notification = NotificationFactory.create(
      type,
      title,
      message,
      actionRoute,
    );
    this.history = [notification, ...this.history].slice(0, 25);
    this.observers.forEach((observer) => observer.update(notification));
    return notification;
  }

  public getHistory(): IDomainNotification[] {
    return this.history;
  }

  public markAllRead(): void {
    this.history = this.history.map((n) => ({ ...n, read: true }));
  }

  public clear(): void {
    this.history = [];
  }
}
