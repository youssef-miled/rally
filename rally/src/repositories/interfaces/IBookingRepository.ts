import { Booking } from '../../domain/entities/Booking';
import { BookingStatus } from '../../domain/enums';

export interface IBookingRepository {
  getAll(): Booking[];
  getById(id: string): Booking | undefined;
  getByCourtAndDate(courtId: string, date: string): Booking[];
  save(booking: Booking): void;
  updateStatus(id: string, status: BookingStatus): Booking | undefined;
}
