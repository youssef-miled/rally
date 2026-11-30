import { Court, Venue } from '../../domain/entities/Court';
import { SportType } from '../../domain/enums';

export interface ICourtRepository {
  getAllCourts(): Court[];
  getCourtsBySport(sport: SportType): Court[];
  getCourtById(id: string): Court | undefined;
  saveCourt(court: Court): void;
  updateCourt(court: Court): void;
  getAllVenues(): Venue[];
  getVenueById(id: string): Venue | undefined;
}
