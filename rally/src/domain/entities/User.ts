import {
  PlayIntensity,
  PlayingFormat,
  SkillLevel,
  SportType,
  UserRole,
} from '../enums';
import { IEntity } from '../interfaces';

export interface UserProps {
  id: string;
  name: string;
  email: string;
  campus: string;
  studentId: string;
  role: UserRole;
  bio: string;
  isSuspended?: boolean;
}

/**
 * Abstract base User entity demonstrating Inheritance and Liskov Substitution Principle (LSP).
 */
export abstract class User implements IEntity {
  public readonly id: string;
  public name: string;
  public email: string;
  public campus: string;
  public studentId: string;
  public readonly role: UserRole;
  public bio: string;
  public isSuspended: boolean;

  protected constructor(props: UserProps) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.campus = props.campus;
    this.studentId = props.studentId;
    this.role = props.role;
    this.bio = props.bio;
    this.isSuspended = props.isSuspended ?? false;
  }

  public getInitials(): string {
    return this.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  public abstract getPermissions(): string[];
}

export interface PlayerProps extends Omit<UserProps, 'role'> {
  age: number;
  sports: SportType[];
  sportSkillMap: Partial<Record<SportType, SkillLevel>>;
  skillLevel: SkillLevel;
  playingStyle: string;
  availability: string[];
  matchesPlayed: number;
  winRate: number;
  hoursPlayed: number;
  rating: number;
  lookingFor: 'Opponent' | 'Teammate' | 'Team';
  preferredFormat: PlayingFormat;
  intensity: PlayIntensity;
  preferredVenueId: string;
  genderPreference?: 'Any' | 'Men' | 'Women';
  notificationsEnabled?: boolean;
  publicProfile?: boolean;
}

export class Player extends User {
  public age: number;
  public sports: SportType[];
  public sportSkillMap: Partial<Record<SportType, SkillLevel>>;
  public skillLevel: SkillLevel;
  public playingStyle: string;
  public availability: string[];
  public matchesPlayed: number;
  public winRate: number;
  public hoursPlayed: number;
  public rating: number;
  public lookingFor: 'Opponent' | 'Teammate' | 'Team';
  public preferredFormat: PlayingFormat;
  public intensity: PlayIntensity;
  public preferredVenueId: string;
  public genderPreference: 'Any' | 'Men' | 'Women';
  public notificationsEnabled: boolean;
  public publicProfile: boolean;

  constructor(props: PlayerProps) {
    super({ ...props, role: UserRole.PLAYER });
    this.age = props.age;
    this.sports = props.sports;
    this.sportSkillMap = props.sportSkillMap;
    this.skillLevel = props.skillLevel;
    this.playingStyle = props.playingStyle;
    this.availability = props.availability;
    this.matchesPlayed = props.matchesPlayed;
    this.winRate = props.winRate;
    this.hoursPlayed = props.hoursPlayed;
    this.rating = props.rating;
    this.lookingFor = props.lookingFor;
    this.preferredFormat = props.preferredFormat;
    this.intensity = props.intensity;
    this.preferredVenueId = props.preferredVenueId;
    this.genderPreference = props.genderPreference ?? 'Any';
    this.notificationsEnabled = props.notificationsEnabled ?? true;
    this.publicProfile = props.publicProfile ?? true;
  }

  public getPermissions(): string[] {
    return ['book_court', 'find_players', 'order_food', 'manage_own_bookings'];
  }

  public getPrimarySport(): SportType {
    return this.sports[0] ?? SportType.PADEL;
  }
}

export interface AdministratorProps extends Omit<UserProps, 'role'> {
  department: string;
  accessLevel: 'Campus' | 'SuperAdmin';
}

export class Administrator extends User {
  public department: string;
  public accessLevel: 'Campus' | 'SuperAdmin';

  constructor(props: AdministratorProps) {
    super({ ...props, role: UserRole.ADMIN });
    this.department = props.department;
    this.accessLevel = props.accessLevel;
  }

  public getPermissions(): string[] {
    return [
      'book_court',
      'manage_courts',
      'manage_bookings',
      'manage_menu',
      'manage_users',
      'view_analytics',
    ];
  }
}
