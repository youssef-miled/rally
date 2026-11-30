import { MatchRequestStatus, SportType } from '../enums';
import { IEntity } from '../interfaces';

export class MatchRequest implements IEntity {
  public readonly id: string;
  public readonly fromPlayerId: string;
  public readonly fromPlayerName: string;
  public readonly toPlayerId: string;
  public readonly toPlayerName: string;
  public readonly sport: SportType;
  public readonly proposedDate: string;
  public readonly proposedTime: string;
  public readonly message: string;
  public status: MatchRequestStatus;
  public readonly createdAt: string;

  constructor(props: {
    id: string;
    fromPlayerId: string;
    fromPlayerName: string;
    toPlayerId: string;
    toPlayerName: string;
    sport: SportType;
    proposedDate: string;
    proposedTime: string;
    message: string;
    status?: MatchRequestStatus;
    createdAt?: string;
  }) {
    this.id = props.id;
    this.fromPlayerId = props.fromPlayerId;
    this.fromPlayerName = props.fromPlayerName;
    this.toPlayerId = props.toPlayerId;
    this.toPlayerName = props.toPlayerName;
    this.sport = props.sport;
    this.proposedDate = props.proposedDate;
    this.proposedTime = props.proposedTime;
    this.message = props.message;
    this.status = props.status ?? MatchRequestStatus.PENDING;
    this.createdAt = props.createdAt ?? new Date().toISOString();
  }

  public accept(): void {
    this.status = MatchRequestStatus.ACCEPTED;
  }

  public decline(): void {
    this.status = MatchRequestStatus.DECLINED;
  }
}

export class Match implements IEntity {
  public readonly id: string;
  public readonly sport: SportType;
  public readonly playerIds: string[];
  public readonly date: string;
  public readonly time: string;
  public readonly venueName: string;
  public readonly scoreSummary?: string;

  constructor(props: {
    id: string;
    sport: SportType;
    playerIds: string[];
    date: string;
    time: string;
    venueName: string;
    scoreSummary?: string;
  }) {
    this.id = props.id;
    this.sport = props.sport;
    this.playerIds = props.playerIds;
    this.date = props.date;
    this.time = props.time;
    this.venueName = props.venueName;
    this.scoreSummary = props.scoreSummary;
  }
}
