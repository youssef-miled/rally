import { BookingValidator } from '../domain/rules/BookingValidator';
import {
  LocalStorageBookingRepository,
  LocalStorageCourtRepository,
  LocalStorageMatchRequestRepository,
  LocalStorageMenuRepository,
  LocalStorageOrderRepository,
  LocalStoragePlayerRepository,
} from '../repositories/implementations/LocalStorageRepositories';
import { AnalyticsService } from './analytics/AnalyticsService';
import { BookingService } from './booking/BookingService';
import { FoodOrderService } from './food/FoodOrderService';
import { MatchmakingService } from './matchmaking/MatchmakingService';
import { NotificationManager } from './notifications/NotificationManager';
import { UserService } from './user/UserService';

/**
 * Dependency Inversion Composition Root:
 * Instantiates concrete repositories and injects abstractions into domain services.
 */
class ServiceContainer {
  public readonly notifications = NotificationManager.getInstance();
  private readonly bookingRepo = new LocalStorageBookingRepository();
  private readonly courtRepo = new LocalStorageCourtRepository();
  private readonly playerRepo = new LocalStoragePlayerRepository();
  private readonly menuRepo = new LocalStorageMenuRepository();
  private readonly orderRepo = new LocalStorageOrderRepository();
  private readonly matchRequestRepo = new LocalStorageMatchRequestRepository();
  private readonly bookingValidator = new BookingValidator();

  public readonly bookingService = new BookingService(
    this.bookingRepo,
    this.courtRepo,
    this.bookingValidator,
    this.notifications,
  );

  public readonly matchmakingService = new MatchmakingService(
    this.playerRepo,
    this.matchRequestRepo,
    this.notifications,
  );

  public readonly foodOrderService = new FoodOrderService(
    this.menuRepo,
    this.orderRepo,
    this.notifications,
  );

  public readonly analyticsService = new AnalyticsService(
    this.bookingRepo,
    this.courtRepo,
    this.orderRepo,
    this.playerRepo,
  );

  public readonly userService = new UserService(
    this.playerRepo,
    this.notifications,
  );
}

export const serviceContainer = new ServiceContainer();
