import { Booking, EquipmentRentalItem } from '../../domain/entities/Booking';
import { Court, TimeSlot, Venue } from '../../domain/entities/Court';
import { Player } from '../../domain/entities/User';
import {
  BookingStatus,
  NotificationType,
  PaymentMethod,
  SportType,
} from '../../domain/enums';
import { BookingValidator } from '../../domain/rules/BookingValidator';
import { BookingFactory } from '../../domain/rules/Factories';
import { IBookingRepository } from '../../repositories/interfaces/IBookingRepository';
import { ICourtRepository } from '../../repositories/interfaces/ICourtRepository';
import { NotificationManager } from '../notifications/NotificationManager';

export interface TimeSlotAvailability {
  time: string;
  available: boolean;
  bookingRef?: string;
}

export interface CreateBookingRequest {
  player: Player;
  courtId: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  playersCount: number;
  participants: string[];
  equipment: EquipmentRentalItem[];
  paymentMethod: PaymentMethod;
  notes?: string;
}

export class BookingService {
  private readonly OPERATING_HOURS = [
    '08:00',
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
    '20:00',
    '21:00',
  ];

  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly courtRepo: ICourtRepository,
    private readonly validator: BookingValidator,
    private readonly notifications: NotificationManager,
  ) {}

  public getAllBookings(): Booking[] {
    return this.bookingRepo.getAll();
  }

  public getBookingsForPlayer(playerId: string): Booking[] {
    return this.bookingRepo.getAll().filter((b) => b.playerId === playerId);
  }

  public getNextUpcomingBooking(playerId: string): Booking | undefined {
    return this.getBookingsForPlayer(playerId)
      .filter((b) => b.status === BookingStatus.UPCOMING)
      .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))[0];
  }

  public getAllCourts(): Court[] {
    return this.courtRepo.getAllCourts();
  }

  public getAllVenues(): Venue[] {
    return this.courtRepo.getAllVenues();
  }

  public getCourtAvailability(courtId: string, date: string): TimeSlotAvailability[] {
    const existing = this.bookingRepo.getByCourtAndDate(courtId, date);
    return this.OPERATING_HOURS.map((hour) => {
      const conflict = existing.find((b) => b.conflictsWith(date, hour));
      return {
        time: hour,
        available: !conflict,
        bookingRef: conflict?.reference,
      };
    });
  }

  public canFitDuration(
    courtId: string,
    date: string,
    startTime: string,
    durationMinutes: number,
  ): boolean {
    const existing = this.bookingRepo.getByCourtAndDate(courtId, date);
    const slot = new TimeSlot(date, startTime, durationMinutes);
    const hoursNeeded = slot.getCoveredHourSlots();
    const allOperating = hoursNeeded.every((h) => this.OPERATING_HOURS.includes(h));
    if (!allOperating) return false;
    return !hoursNeeded.some((h) => existing.some((b) => b.conflictsWith(date, h)));
  }

  public createBooking(request: CreateBookingRequest): Booking {
    const court = this.courtRepo.getCourtById(request.courtId);
    const existingBookings = this.bookingRepo.getAll();

    const validation = this.validator.validate({
      court,
      date: request.date,
      startTime: request.startTime,
      durationMinutes: request.durationMinutes,
      playersCount: request.playersCount,
      existingBookings,
    });

    if (!validation.valid) {
      throw new Error(validation.errors[0]);
    }

    const venue = this.courtRepo.getVenueById(court!.venueId)!;
    const booking = BookingFactory.createBooking({
      player: request.player,
      court: court!,
      venue,
      date: request.date,
      startTime: request.startTime,
      durationMinutes: request.durationMinutes,
      playersCount: request.playersCount,
      participants: request.participants,
      equipment: request.equipment,
      paymentMethod: request.paymentMethod,
      notes: request.notes,
    });

    this.bookingRepo.save(booking);

    this.notifications.emit(
      NotificationType.BOOKING_CONFIRMED,
      'Court Reservation Confirmed',
      `${booking.courtName} booked for ${booking.date} at ${booking.startTime} (${booking.reference}).`,
      '/bookings',
    );

    return booking;
  }

  public cancelBooking(bookingId: string): Booking {
    const booking = this.bookingRepo.getById(bookingId);
    if (!booking) {
      throw new Error('Booking not found.');
    }
    booking.cancel();
    const updated = this.bookingRepo.updateStatus(bookingId, BookingStatus.CANCELLED);
    if (!updated) {
      throw new Error('Could not update booking status.');
    }

    this.notifications.emit(
      NotificationType.BOOKING_CANCELLED,
      'Booking Cancelled',
      `Reservation ${updated.reference} (${updated.courtName}) has been cancelled.`,
      '/bookings',
    );

    return updated;
  }

  public adminUpdateStatus(bookingId: string, status: BookingStatus): Booking | undefined {
    const updated = this.bookingRepo.updateStatus(bookingId, status);
    if (updated) {
      this.notifications.emit(
        NotificationType.SYSTEM,
        'Booking Updated',
        `Reservation ${updated.reference} marked as ${status}.`,
        '/admin',
      );
    }
    return updated;
  }

  public addCourt(court: Court): void {
    this.courtRepo.saveCourt(court);
    this.notifications.emit(
      NotificationType.SYSTEM,
      'New Court Added',
      `${court.name} (${court.sport}) is now registered on campus.`,
      '/admin',
    );
  }

  public updateCourt(court: Court): void {
    this.courtRepo.updateCourt(court);
  }

  public getLiveCourtSnapshot(date: string, targetHour = '19:00'): Array<{
    court: Court;
    venue: Venue;
    time: string;
    available: boolean;
  }> {
    const courts = this.courtRepo.getAllCourts().filter((c) => c.isActive);
    return courts.slice(0, 6).map((court) => {
      const venue = this.courtRepo.getVenueById(court.venueId)!;
      const existing = this.bookingRepo.getByCourtAndDate(court.id, date);
      const booked = existing.some((b) => b.conflictsWith(date, targetHour));
      return {
        court,
        venue,
        time: targetHour,
        available: !booked,
      };
    });
  }

  public getAvailableCountBySport(sport: SportType, date: string): number {
    const courts = this.courtRepo
      .getCourtsBySport(sport)
      .filter((c) => c.isActive);
    return courts.filter((court) =>
      this.getCourtAvailability(court.id, date).some((s) => s.available),
    ).length;
  }
}
