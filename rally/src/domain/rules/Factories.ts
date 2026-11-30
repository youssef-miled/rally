import { Booking, EquipmentRentalItem, Payment } from '../entities/Booking';
import { Court, Venue } from '../entities/Court';
import { Notification } from '../entities/Notification';
import { Player } from '../entities/User';
import { BookingStatus, NotificationType, PaymentMethod } from '../enums';

export interface CreateBookingPayload {
  player: Player;
  court: Court;
  venue: Venue;
  date: string;
  startTime: string;
  durationMinutes: number;
  playersCount: number;
  participants: string[];
  equipment: EquipmentRentalItem[];
  paymentMethod: PaymentMethod;
  notes?: string;
}

/**
 * Factory Pattern: Encapsulates construction of Booking aggregates and Notifications.
 */
export class BookingFactory {
  public static createBooking(payload: CreateBookingPayload): Booking {
    const courtCost = payload.court.calculateRentalPrice(payload.durationMinutes);
    const equipmentCost = payload.equipment.reduce(
      (sum, item) => sum + item.priceTnd,
      0,
    );
    const totalPriceTnd = Math.round((courtCost + equipmentCost) * 100) / 100;

    const id = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const refNumber = Math.floor(1000 + Math.random() * 9000);
    const reference = `RLY-${payload.court.sport.slice(0, 3).toUpperCase()}-${refNumber}`;

    const payment = new Payment({
      id: `pay-${Date.now()}`,
      amountTnd: totalPriceTnd,
      method: payload.paymentMethod,
      reference: `TXN-${refNumber}`,
      paidAt: new Date().toISOString(),
    });

    return new Booking({
      id,
      reference,
      playerId: payload.player.id,
      playerName: payload.player.name,
      courtId: payload.court.id,
      courtName: payload.court.name,
      venueId: payload.venue.id,
      venueName: payload.venue.name,
      sport: payload.court.sport,
      date: payload.date,
      startTime: payload.startTime,
      durationMinutes: payload.durationMinutes,
      playersCount: payload.playersCount,
      participants: payload.participants,
      equipment: payload.equipment,
      totalPriceTnd,
      status: BookingStatus.UPCOMING,
      payment,
      createdAt: new Date().toISOString(),
      notes: payload.notes,
    });
  }
}

export class NotificationFactory {
  public static create(
    type: NotificationType,
    title: string,
    message: string,
    actionRoute?: string,
  ): Notification {
    return new Notification({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      actionRoute,
    });
  }
}
