import { MatchRequest } from '../../domain/entities/Match';
import { Player } from '../../domain/entities/User';
import { MatchRequestStatus } from '../../domain/enums';

export interface IPlayerRepository {
  getAllPlayers(): Player[];
  getPlayerById(id: string): Player | undefined;
  getCurrentPlayer(): Player;
  savePlayer(player: Player): void;
  toggleSuspension(playerId: string): Player | undefined;
}

export interface IMatchRequestRepository {
  getAllRequests(): MatchRequest[];
  saveRequest(request: MatchRequest): void;
  updateRequestStatus(
    id: string,
    status: MatchRequestStatus,
  ): MatchRequest | undefined;
}
