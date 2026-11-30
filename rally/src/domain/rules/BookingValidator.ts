import { Booking } from '../entities/Booking';
import { Court, TimeSlot } from '../entities/Court';
import { BookingStatus } from '../enums';
import { IValidatable, IValidationResult } from '../interfaces';

export interface BookingValidationContext {
  court: Court | undefined;
  date: string;
  startTime: string;
  durationMinutes: number;
  playersCount: number;
  existingBookings: Booking[];
}

/**
 * Single Responsibility Principle (SRP): Dedicated booking rule validator.
 */
export class BookingValidator implements IValidatable<BookingValidationContext> {
  public validate(ctx: BookingValidationContext): IValidationResult {
    const errors: string[] = [];

    if (!ctx.court) {
      errors.push('Selected court could not be found.');
      return { valid: false, errors };
    }

    if (!ctx.court.isActive) {
      errors.push(`${ctx.court.name} is currently closed for maintenance.`);
    }

    if (!ctx.date || !ctx.startTime) {
      errors.push('Please select both a date and a start time.');
    }

    if (ctx.durationMinutes < 60 || ctx.durationMinutes > 180) {
      errors.push('Booking duration must be between 60 and 180 minutes.');
    }

    if (ctx.playersCount < 1 || ctx.playersCount > ctx.court.maxPlayers) {
      errors.push(
        `Player count for ${ctx.court.name} must be between 1 and ${ctx.court.maxPlayers}.`,
      );
    }

    const requestedSlot = new TimeSlot(ctx.date, ctx.startTime, ctx.durationMinutes);
    const coveredHours = requestedSlot.getCoveredHourSlots();

    const conflicting = ctx.existingBookings.find(
      (b) =>
        b.courtId === ctx.court!.id &&
        b.status !== BookingStatus.CANCELLED &&
        coveredHours.some((hour) => b.conflictsWith(ctx.date, hour)),
    );

    if (conflicting) {
      errors.push(
        `Time slot overlaps with existing reservation ${conflicting.reference}.`,
      );
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
