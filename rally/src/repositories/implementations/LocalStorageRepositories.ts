import { Booking, Payment } from '../../domain/entities/Booking';
import { Court, Venue } from '../../domain/entities/Court';
import { MenuItem, Order, OrderItem } from '../../domain/entities/Food';
import { MatchRequest } from '../../domain/entities/Match';
import { Player } from '../../domain/entities/User';
import { BookingStatus, MatchRequestStatus, OrderStatus, SportType } from '../../domain/enums';
import {
  SEED_COURTS,
  SEED_MENU,
  SEED_PLAYERS,
  SEED_VENUES,
  createSeedBookings,
  createSeedMatchRequests,
  createSeedOrders,
} from '../../data/seedData';
import { IBookingRepository } from '../interfaces/IBookingRepository';
import { ICourtRepository } from '../interfaces/ICourtRepository';
import { IMenuRepository, IOrderRepository } from '../interfaces/IFoodRepository';
import { IMatchRequestRepository, IPlayerRepository } from '../interfaces/IMatchmakingRepository';

const KEYS = {
  BOOKINGS: 'rally_bookings_v1',
  COURTS: 'rally_courts_v1',
  PLAYERS: 'rally_players_v1',
  MENU: 'rally_menu_v1',
  ORDERS: 'rally_orders_v1',
  MATCH_REQUESTS: 'rally_match_requests_v1',
  CURRENT_PLAYER_ID: 'rally_current_player_id_v1',
};

function readJson<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = fallback();
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

function writeJson<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Graceful degradation if storage quota is exceeded
  }
}

export function resetAllLocalStorage(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  localStorage.removeItem('rally_cart_v1');
  localStorage.removeItem('rally_strategy_v1');
}

export class LocalStorageBookingRepository implements IBookingRepository {
  private hydrate(raw: any): Booking {
    return new Booking({
      ...raw,
      payment: new Payment(raw.payment),
    });
  }

  public getAll(): Booking[] {
    const raw = readJson<any[]>(KEYS.BOOKINGS, () => createSeedBookings());
    return raw.map((item) => this.hydrate(item));
  }

  public getById(id: string): Booking | undefined {
    return this.getAll().find((b) => b.id === id);
  }

  public getByCourtAndDate(courtId: string, date: string): Booking[] {
    return this.getAll().filter(
      (b) => b.courtId === courtId && b.date === date && b.status !== BookingStatus.CANCELLED,
    );
  }

  public save(booking: Booking): void {
    const all = this.getAll();
    const index = all.findIndex((b) => b.id === booking.id);
    if (index >= 0) {
      all[index] = booking;
    } else {
      all.unshift(booking);
    }
    writeJson(KEYS.BOOKINGS, all);
  }

  public updateStatus(id: string, status: BookingStatus): Booking | undefined {
    const all = this.getAll();
    const target = all.find((b) => b.id === id);
    if (!target) return undefined;
    target.status = status;
    writeJson(KEYS.BOOKINGS, all);
    return target;
  }
}

export class LocalStorageCourtRepository implements ICourtRepository {
  public getAllCourts(): Court[] {
    const raw = readJson<any[]>(KEYS.COURTS, () => SEED_COURTS);
    return raw.map((c) => new Court(c));
  }

  public getCourtsBySport(sport: SportType): Court[] {
    return this.getAllCourts().filter((c) => c.sport === sport);
  }

  public getCourtById(id: string): Court | undefined {
    return this.getAllCourts().find((c) => c.id === id);
  }

  public saveCourt(court: Court): void {
    const all = this.getAllCourts();
    all.push(court);
    writeJson(KEYS.COURTS, all);
  }

  public updateCourt(court: Court): void {
    const all = this.getAllCourts();
    const idx = all.findIndex((c) => c.id === court.id);
    if (idx >= 0) {
      all[idx] = court;
      writeJson(KEYS.COURTS, all);
    }
  }

  public getAllVenues(): Venue[] {
    return SEED_VENUES;
  }

  public getVenueById(id: string): Venue | undefined {
    return SEED_VENUES.find((v) => v.id === id);
  }
}

export class LocalStoragePlayerRepository implements IPlayerRepository {
  public getAllPlayers(): Player[] {
    const raw = readJson<any[]>(KEYS.PLAYERS, () => SEED_PLAYERS);
    return raw.map((p) => new Player(p));
  }

  public getPlayerById(id: string): Player | undefined {
    return this.getAllPlayers().find((p) => p.id === id);
  }

  public getCurrentPlayer(): Player {
    const currentId =
      localStorage.getItem(KEYS.CURRENT_PLAYER_ID) ?? 'plr-youssef';
    const found = this.getPlayerById(currentId);
    return found ?? this.getAllPlayers()[0];
  }

  public savePlayer(player: Player): void {
    const all = this.getAllPlayers();
    const idx = all.findIndex((p) => p.id === player.id);
    if (idx >= 0) {
      all[idx] = player;
    } else {
      all.push(player);
    }
    writeJson(KEYS.PLAYERS, all);
  }

  public toggleSuspension(playerId: string): Player | undefined {
    const all = this.getAllPlayers();
    const target = all.find((p) => p.id === playerId);
    if (!target) return undefined;
    target.isSuspended = !target.isSuspended;
    writeJson(KEYS.PLAYERS, all);
    return target;
  }
}

export class LocalStorageMenuRepository implements IMenuRepository {
  public getAllItems(): MenuItem[] {
    const raw = readJson<any[]>(KEYS.MENU, () => SEED_MENU);
    return raw.map((m) => new MenuItem(m));
  }

  public getItemById(id: string): MenuItem | undefined {
    return this.getAllItems().find((m) => m.id === id);
  }

  public saveItem(item: MenuItem): void {
    const all = this.getAllItems();
    const idx = all.findIndex((m) => m.id === item.id);
    if (idx >= 0) {
      all[idx] = item;
    } else {
      all.unshift(item);
    }
    writeJson(KEYS.MENU, all);
  }

  public deleteItem(id: string): void {
    const all = this.getAllItems().filter((m) => m.id !== id);
    writeJson(KEYS.MENU, all);
  }

  public decrementStock(id: string, quantity: number): void {
    const all = this.getAllItems();
    const item = all.find((m) => m.id === id);
    if (item) {
      item.stock = Math.max(0, item.stock - quantity);
      writeJson(KEYS.MENU, all);
    }
  }
}

export class LocalStorageOrderRepository implements IOrderRepository {
  private hydrate(raw: any): Order {
    return new Order({
      ...raw,
      items: (raw.items ?? []).map((i: any) => new OrderItem(i)),
    });
  }

  public getAllOrders(): Order[] {
    const raw = readJson<any[]>(KEYS.ORDERS, () => createSeedOrders());
    return raw.map((o) => this.hydrate(o));
  }

  public getOrderById(id: string): Order | undefined {
    return this.getAllOrders().find((o) => o.id === id);
  }

  public saveOrder(order: Order): void {
    const all = this.getAllOrders();
    const idx = all.findIndex((o) => o.id === order.id);
    if (idx >= 0) {
      all[idx] = order;
    } else {
      all.unshift(order);
    }
    writeJson(KEYS.ORDERS, all);
  }

  public updateOrderStatus(id: string, status: OrderStatus): Order | undefined {
    const all = this.getAllOrders();
    const target = all.find((o) => o.id === id);
    if (!target) return undefined;
    target.status = status;
    writeJson(KEYS.ORDERS, all);
    return target;
  }
}

export class LocalStorageMatchRequestRepository implements IMatchRequestRepository {
  public getAllRequests(): MatchRequest[] {
    const raw = readJson<any[]>(KEYS.MATCH_REQUESTS, () => createSeedMatchRequests());
    return raw.map((r) => new MatchRequest(r));
  }

  public saveRequest(request: MatchRequest): void {
    const all = this.getAllRequests();
    const idx = all.findIndex((r) => r.id === request.id);
    if (idx >= 0) {
      all[idx] = request;
    } else {
      all.unshift(request);
    }
    writeJson(KEYS.MATCH_REQUESTS, all);
  }

  public updateRequestStatus(
    id: string,
    status: MatchRequestStatus,
  ): MatchRequest | undefined {
    const all = this.getAllRequests();
    const target = all.find((r) => r.id === id);
    if (!target) return undefined;
    target.status = status;
    writeJson(KEYS.MATCH_REQUESTS, all);
    return target;
  }
}
