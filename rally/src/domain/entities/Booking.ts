import { BookingStatus, PaymentMethod, SportType } from '../enums';
import { IEntity } from '../interfaces';
import { TimeSlot } from './Court';

export interface EquipmentRentalItem {
  id: string;
  name: string;
  priceTnd: number;
}

export class Payment implements IEntity {
  public readonly id: string;
  public readonly amountTnd: number;
  public readonly method: PaymentMethod;
  public readonly reference: string;
  public readonly paidAt: string;

  constructor(props: {
    id: string;
    amountTnd: number;
    method: PaymentMethod;
    reference: string;
    paidAt: string;
  }) {
    this.id = props.id;
    this.amountTnd = props.amountTnd;
    this.method = props.method;
    this.reference = props.reference;
    this.paidAt = props.paidAt;
  }
}

export interface BookingProps {
  id: string;
  reference: string;
  playerId: string;
  playerName: string;
  courtId: string;
  courtName: string;
  venueId: string;
  venueName: string;
  sport: SportType;
  date: string;
  startTime: string;
  durationMinutes: number;
  playersCount: number;
  participants: string[];
  equipment: EquipmentRentalItem[];
  totalPriceTnd: number;
  status: BookingStatus;
  payment: Payment;
  createdAt: string;
  notes?: string;
}

export class Booking implements IEntity {
  public readonly id: string;
  public readonly reference: string;
  public readonly playerId: string;
  public readonly playerName: string;
  public readonly courtId: string;
  public readonly courtName: string;
  public readonly venueId: string;
  public readonly venueName: string;
  public readonly sport: SportType;
  public readonly date: string;
  public readonly startTime: string;
  public readonly durationMinutes: number;
  public playersCount: number;
  public participants: string[];
  public equipment: EquipmentRentalItem[];
  public totalPriceTnd: number;
  public status: BookingStatus;
  public readonly payment: Payment;
  public readonly createdAt: string;
  public notes?: string;

  constructor(props: BookingProps) {
    this.id = props.id;
    this.reference = props.reference;
    this.playerId = props.playerId;
    this.playerName = props.playerName;
    this.courtId = props.courtId;
    this.courtName = props.courtName;
    this.venueId = props.venueId;
    this.venueName = props.venueName;
    this.sport = props.sport;
    this.date = props.date;
    this.startTime = props.startTime;
    this.durationMinutes = props.durationMinutes;
    this.playersCount = props.playersCount;
    this.participants = props.participants;
    this.equipment = props.equipment;
    this.totalPriceTnd = props.totalPriceTnd;
    this.status = props.status;
    this.payment = props.payment;
    this.createdAt = props.createdAt;
    this.notes = props.notes;
  }

  public getTimeSlot(): TimeSlot {
    return new TimeSlot(this.date, this.startTime, this.durationMinutes);
  }

  public cancel(): void {
    if (this.status === BookingStatus.COMPLETED) {
      throw new Error('Completed bookings cannot be cancelled.');
    }
    this.status = BookingStatus.CANCELLED;
  }

  public conflictsWith(date: string, hourSlot: string): boolean {
    if (this.status === BookingStatus.CANCELLED || this.date !== date) {
      return false;
    }
    return this.getTimeSlot().getCoveredHourSlots().includes(hourSlot);
  }
}
