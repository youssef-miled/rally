import { CourtEnvironment, SportType } from '../enums';
import { IBookable, IEntity } from '../interfaces';

export interface SportInfo {
  type: SportType;
  tagline: string;
  imageUrl: string;
  defaultDurationMinutes: number;
  playersPerMatch: string;
  equipmentOptions: { id: string; name: string; priceTnd: number }[];
}

export class Venue implements IEntity {
  public readonly id: string;
  public name: string;
  public district: string;
  public address: string;
  public amenities: string[];

  constructor(props: {
    id: string;
    name: string;
    district: string;
    address: string;
    amenities: string[];
  }) {
    this.id = props.id;
    this.name = props.name;
    this.district = props.district;
    this.address = props.address;
    this.amenities = props.amenities;
  }
}

export class Court implements IEntity, IBookable {
  public readonly id: string;
  public name: string;
  public sport: SportType;
  public venueId: string;
  public environment: CourtEnvironment;
  public surfaceType: string;
  public pricePerHour: number;
  public isActive: boolean;
  public maxPlayers: number;

  constructor(props: {
    id: string;
    name: string;
    sport: SportType;
    venueId: string;
    environment: CourtEnvironment;
    surfaceType: string;
    pricePerHour: number;
    isActive?: boolean;
    maxPlayers?: number;
  }) {
    this.id = props.id;
    this.name = props.name;
    this.sport = props.sport;
    this.venueId = props.venueId;
    this.environment = props.environment;
    this.surfaceType = props.surfaceType;
    this.pricePerHour = props.pricePerHour;
    this.isActive = props.isActive ?? true;
    this.maxPlayers = props.maxPlayers ?? 4;
  }

  public calculateRentalPrice(durationMinutes: number): number {
    return Math.round((this.pricePerHour * (durationMinutes / 60)) * 100) / 100;
  }
}

export class TimeSlot {
  public readonly date: string; // YYYY-MM-DD
  public readonly startTime: string; // HH:mm
  public readonly durationMinutes: number;

  constructor(date: string, startTime: string, durationMinutes = 60) {
    this.date = date;
    this.startTime = startTime;
    this.durationMinutes = durationMinutes;
  }

  public getEndTime(): string {
    const [hours, minutes] = this.startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + this.durationMinutes;
    const endH = Math.floor(totalMinutes / 60) % 24;
    const endM = totalMinutes % 60;
    return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
  }

  public getCoveredHourSlots(): string[] {
    const [startH] = this.startTime.split(':').map(Number);
    const blocks = Math.ceil(this.durationMinutes / 60);
    const covered: string[] = [];
    for (let i = 0; i < blocks; i++) {
      covered.push(`${String(startH + i).padStart(2, '0')}:00`);
    }
    return covered;
  }
}
