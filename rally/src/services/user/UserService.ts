import { CURRENT_ADMIN } from '../../data/seedData';
import { Administrator, Player } from '../../domain/entities/User';
import { NotificationType } from '../../domain/enums';
import { IPlayerRepository } from '../../repositories/interfaces/IMatchmakingRepository';
import { NotificationManager } from '../notifications/NotificationManager';

export class UserService {
  constructor(
    private readonly playerRepo: IPlayerRepository,
    private readonly notifications: NotificationManager,
  ) {}

  public getCurrentPlayer(): Player {
    return this.playerRepo.getCurrentPlayer();
  }

  public getAdministrator(): Administrator {
    return CURRENT_ADMIN;
  }

  public getAllPlayers(): Player[] {
    return this.playerRepo.getAllPlayers();
  }

  public updatePlayerProfile(updated: Player): Player {
    this.playerRepo.savePlayer(updated);
    this.notifications.emit(
      NotificationType.SYSTEM,
      'Profile Updated',
      'Your sports preferences and profile details have been saved.',
      '/profile',
    );
    return updated;
  }

  public togglePlayerSuspension(playerId: string): Player | undefined {
    const result = this.playerRepo.toggleSuspension(playerId);
    if (result) {
      this.notifications.emit(
        NotificationType.SYSTEM,
        result.isSuspended ? 'Player Suspended' : 'Player Reactivated',
        `${result.name} account status updated.`,
        '/admin',
      );
    }
    return result;
  }
}
