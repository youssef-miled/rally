import { MatchmakingStrategyType, NotificationType, SportType } from '../enums';

export interface IEntity {
  readonly id: string;
}

export interface IValidationResult {
  valid: boolean;
  errors: string[];
}

export interface IValidatable<T> {
  validate(subject: T): IValidationResult;
}

export interface IBookable {
  id: string;
  name: string;
  pricePerHour: number;
  isActive: boolean;
}

export interface IMatchCompatibility {
  score: number;
  reasons: string[];
}

export interface IPlayerProfileLike {
  id: string;
  name: string;
  sports: SportType[];
  skillLevel: string;
  availability: string[];
  intensity: string;
  preferredFormat: string;
  preferredVenueId: string;
  rating: number;
  matchesPlayed: number;
}

/**
 * Strategy Pattern contract for interchangeable player matchmaking algorithms.
 */
export interface IMatchmakingStrategy {
  readonly type: MatchmakingStrategyType;
  readonly label: string;
  readonly description: string;
  calculateCompatibility(
    currentUser: IPlayerProfileLike,
    candidate: IPlayerProfileLike,
  ): IMatchCompatibility;
}

export interface IDomainNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionRoute?: string;
}

/**
 * Observer Pattern contract for real-time domain event subscribers.
 */
export interface INotificationObserver {
  update(notification: IDomainNotification): void;
}

export interface IPaymentProcessor {
  processPayment(amountTnd: number): { reference: string; paidAt: string };
}
