export enum SportType {
  PADEL = 'Padel',
  TENNIS = 'Tennis',
  FOOTBALL = 'Football',
  BASKETBALL = 'Basketball',
  BADMINTON = 'Badminton',
}

export enum SkillLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
  COMPETITIVE = 'Competitive',
}

export enum BookingStatus {
  UPCOMING = 'Upcoming',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export enum OrderStatus {
  PLACED = 'Order placed',
  PREPARING = 'Preparing',
  READY = 'Ready for pickup',
  COMPLETED = 'Completed',
}

export enum MatchRequestStatus {
  PENDING = 'Pending',
  ACCEPTED = 'Accepted',
  DECLINED = 'Declined',
}

export enum UserRole {
  PLAYER = 'Player',
  ADMIN = 'Administrator',
}

export enum CourtEnvironment {
  INDOOR = 'Indoor',
  OUTDOOR = 'Outdoor',
}

export enum PlayingFormat {
  SINGLES = 'Singles',
  DOUBLES = 'Doubles',
  TEAM = 'Team',
}

export enum PlayIntensity {
  CASUAL = 'Casual',
  COMPETITIVE = 'Competitive',
}

export enum MatchmakingStrategyType {
  SKILL_BASED = 'skill-based',
  COMPETITIVE = 'competitive',
  CASUAL = 'casual',
}

export enum FoodCategory {
  ALL = 'All',
  DRINKS = 'Drinks',
  SNACKS = 'Snacks',
  MEALS = 'Meals',
  HEALTHY = 'Healthy',
  PROTEIN = 'Protein',
}

export enum PaymentMethod {
  CAMPUS_WALLET = 'Campus Wallet',
  CARD = 'Bank Card',
  ON_SITE = 'Pay at Desk',
}

export enum NotificationType {
  BOOKING_CONFIRMED = 'BOOKING_CONFIRMED',
  BOOKING_CANCELLED = 'BOOKING_CANCELLED',
  MATCH_REQUEST = 'MATCH_REQUEST',
  ORDER_READY = 'ORDER_READY',
  SYSTEM = 'SYSTEM',
}
