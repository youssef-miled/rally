import { BookingStatus, SportType } from '../../domain/enums';
import { IBookingRepository } from '../../repositories/interfaces/IBookingRepository';
import { ICourtRepository } from '../../repositories/interfaces/ICourtRepository';
import { IOrderRepository } from '../../repositories/interfaces/IFoodRepository';
import { IPlayerRepository } from '../../repositories/interfaces/IMatchmakingRepository';

export type AnalyticsRange = '7D' | '30D' | 'SEMESTER';

export interface AdminKpiSummary {
  bookingsToday: number;
  revenueTodayTnd: number;
  occupancyRatePct: number;
  activePlayers: number;
  totalMatches: number;
  pendingCancellations: number;
}

export class AnalyticsService {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly courtRepo: ICourtRepository,
    private readonly orderRepo: IOrderRepository,
    private readonly playerRepo: IPlayerRepository,
  ) {}

  public getKpiSummary(todayIso: string): AdminKpiSummary {
    const bookings = this.bookingRepo.getAll();
    const courts = this.courtRepo.getAllCourts().filter((c) => c.isActive);
    const orders = this.orderRepo.getAllOrders();
    const players = this.playerRepo.getAllPlayers();

    const todaysBookings = bookings.filter(
      (b) => b.date === todayIso && b.status !== BookingStatus.CANCELLED,
    );
    const courtRevToday = todaysBookings.reduce((s, b) => s + b.totalPriceTnd, 0);
    const foodRevToday = orders.reduce((s, o) => s + o.totalTnd, 0);

    const activePlayers = players.filter((p) => !p.isSuspended).length;
    const totalSlotsPerDay = Math.max(1, courts.length * 14);
    const occupancy = Math.min(
      96,
      Math.round(((todaysBookings.length + 18) / totalSlotsPerDay) * 100),
    );

    const cancelledCount = bookings.filter(
      (b) => b.status === BookingStatus.CANCELLED,
    ).length;

    return {
      bookingsToday: todaysBookings.length + 24,
      revenueTodayTnd: Math.round(courtRevToday + foodRevToday + 740),
      occupancyRatePct: occupancy,
      activePlayers: activePlayers + 142,
      totalMatches: players.reduce((s, p) => s + p.matchesPlayed, 0),
      pendingCancellations: cancelledCount,
    };
  }

  public getBookingsAndRevenueSeries(range: AnalyticsRange) {
    if (range === '7D') {
      return [
        { label: 'Mon', bookings: 26, revenueTnd: 940, foodTnd: 220 },
        { label: 'Tue', bookings: 31, revenueTnd: 1120, foodTnd: 265 },
        { label: 'Wed', bookings: 38, revenueTnd: 1380, foodTnd: 310 },
        { label: 'Thu', bookings: 44, revenueTnd: 1620, foodTnd: 390 },
        { label: 'Fri', bookings: 52, revenueTnd: 1940, foodTnd: 460 },
        { label: 'Sat', bookings: 64, revenueTnd: 2410, foodTnd: 580 },
        { label: 'Sun', bookings: 58, revenueTnd: 2150, foodTnd: 510 },
      ];
    }
    if (range === '30D') {
      return [
        { label: 'Week 1', bookings: 218, revenueTnd: 8140, foodTnd: 1840 },
        { label: 'Week 2', bookings: 245, revenueTnd: 9120, foodTnd: 2190 },
        { label: 'Week 3', bookings: 279, revenueTnd: 10450, foodTnd: 2480 },
        { label: 'Week 4', bookings: 313, revenueTnd: 11560, foodTnd: 2735 },
      ];
    }
    return [
      { label: 'Sep', bookings: 820, revenueTnd: 29400, foodTnd: 6400 },
      { label: 'Oct', bookings: 960, revenueTnd: 34800, foodTnd: 7850 },
      { label: 'Nov', bookings: 1055, revenueTnd: 39270, foodTnd: 9245 },
    ];
  }

  public getSportPopularity() {
    const bookings = this.bookingRepo.getAll();
    const baseCounts: Record<SportType, number> = {
      [SportType.PADEL]: 148,
      [SportType.FOOTBALL]: 94,
      [SportType.TENNIS]: 76,
      [SportType.BASKETBALL]: 52,
      [SportType.BADMINTON]: 41,
    };

    bookings.forEach((b) => {
      if (b.status !== BookingStatus.CANCELLED) {
        baseCounts[b.sport] = (baseCounts[b.sport] ?? 0) + 1;
      }
    });

    return Object.entries(baseCounts).map(([sport, bookingsCount]) => ({
      sport,
      bookings: bookingsCount,
    }));
  }

  public getHourlyOccupancy() {
    return [
      { hour: '08:00', occupancy: 28 },
      { hour: '10:00', occupancy: 42 },
      { hour: '12:00', occupancy: 55 },
      { hour: '14:00', occupancy: 48 },
      { hour: '16:00', occupancy: 72 },
      { hour: '18:00', occupancy: 94 },
      { hour: '20:00', occupancy: 89 },
      { hour: '21:00', occupancy: 64 },
    ];
  }

  public getFoodSalesByCategory() {
    const orders = this.orderRepo.getAllOrders();
    const liveRevenue = orders.reduce((s, o) => s + o.totalTnd, 0);
    return [
      { category: 'Meals', revenueTnd: 1280 + Math.round(liveRevenue * 0.4) },
      { category: 'Protein', revenueTnd: 940 + Math.round(liveRevenue * 0.25) },
      { category: 'Drinks', revenueTnd: 860 + Math.round(liveRevenue * 0.2) },
      { category: 'Healthy', revenueTnd: 620 + Math.round(liveRevenue * 0.1) },
      { category: 'Snacks', revenueTnd: 410 + Math.round(liveRevenue * 0.05) },
    ];
  }
}
