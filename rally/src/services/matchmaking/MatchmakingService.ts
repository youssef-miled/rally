import { MatchRequest } from '../../domain/entities/Match';
import { Player } from '../../domain/entities/User';
import {
  MatchRequestStatus,
  MatchmakingStrategyType,
  NotificationType,
  SportType,
} from '../../domain/enums';
import { IMatchCompatibility, IMatchmakingStrategy } from '../../domain/interfaces';
import { MatchmakingStrategyRegistry } from '../../domain/rules/MatchmakingStrategies';
import {
  IMatchRequestRepository,
  IPlayerRepository,
} from '../../repositories/interfaces/IMatchmakingRepository';
import { NotificationManager } from '../notifications/NotificationManager';

export interface ScoredPlayer {
  player: Player;
  compatibility: IMatchCompatibility;
}

export class MatchmakingService {
  private strategy: IMatchmakingStrategy;

  constructor(
    private readonly playerRepo: IPlayerRepository,
    private readonly requestRepo: IMatchRequestRepository,
    private readonly notifications: NotificationManager,
    initialStrategy: MatchmakingStrategyType = MatchmakingStrategyType.SKILL_BASED,
  ) {
    this.strategy = MatchmakingStrategyRegistry.getStrategy(initialStrategy);
  }

  public setStrategy(type: MatchmakingStrategyType): IMatchmakingStrategy {
    this.strategy = MatchmakingStrategyRegistry.getStrategy(type);
    return this.strategy;
  }

  public getCurrentStrategy(): IMatchmakingStrategy {
    return this.strategy;
  }

  public getAvailableStrategies(): IMatchmakingStrategy[] {
    return MatchmakingStrategyRegistry.getAll();
  }

  public getRecommendedPlayers(currentPlayer: Player): ScoredPlayer[] {
    return this.playerRepo
      .getAllPlayers()
      .filter((p) => p.id !== currentPlayer.id && !p.isSuspended)
      .map((player) => ({
        player,
        compatibility: this.strategy.calculateCompatibility(currentPlayer, player),
      }))
      .sort((a, b) => b.compatibility.score - a.compatibility.score);
  }

  public getAllMatchRequests(): MatchRequest[] {
    return this.requestRepo.getAllRequests();
  }

  public sendMatchRequest(params: {
    fromPlayer: Player;
    toPlayer: Player;
    sport: SportType;
    proposedDate: string;
    proposedTime: string;
    message: string;
  }): MatchRequest {
    const request = new MatchRequest({
      id: `mr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      fromPlayerId: params.fromPlayer.id,
      fromPlayerName: params.fromPlayer.name,
      toPlayerId: params.toPlayer.id,
      toPlayerName: params.toPlayer.name,
      sport: params.sport,
      proposedDate: params.proposedDate,
      proposedTime: params.proposedTime,
      message: params.message,
      status: MatchRequestStatus.PENDING,
    });

    this.requestRepo.saveRequest(request);

    this.notifications.emit(
      NotificationType.MATCH_REQUEST,
      'Match Challenge Sent',
      `Invitation sent to ${params.toPlayer.name} for ${params.sport} on ${params.proposedDate} at ${params.proposedTime}.`,
      '/players',
    );

    return request;
  }

  public respondToRequest(
    requestId: string,
    status: MatchRequestStatus.ACCEPTED | MatchRequestStatus.DECLINED,
  ): MatchRequest | undefined {
    const updated = this.requestRepo.updateRequestStatus(requestId, status);
    if (updated) {
      this.notifications.emit(
        NotificationType.MATCH_REQUEST,
        status === MatchRequestStatus.ACCEPTED
          ? 'Match Request Accepted'
          : 'Match Request Declined',
        `${updated.fromPlayerName} vs ${updated.toPlayerName} (${updated.sport}) is now ${status}.`,
        '/players',
      );
    }
    return updated;
  }
}
