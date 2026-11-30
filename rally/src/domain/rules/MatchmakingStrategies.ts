import { MatchmakingStrategyType, PlayIntensity, SkillLevel } from '../enums';
import {
  IMatchCompatibility,
  IMatchmakingStrategy,
  IPlayerProfileLike,
} from '../interfaces';

const SKILL_ORDER: Record<string, number> = {
  [SkillLevel.BEGINNER]: 1,
  [SkillLevel.INTERMEDIATE]: 2,
  [SkillLevel.ADVANCED]: 3,
  [SkillLevel.COMPETITIVE]: 4,
};

function sharedAvailabilityCount(a: string[], b: string[]): number {
  const setB = new Set(b);
  return a.filter((slot) => setB.has(slot)).length;
}

/**
 * Strategy 1: Balances skill proximity, shared sport, and overlapping availability.
 */
export class SkillBasedMatchmakingStrategy implements IMatchmakingStrategy {
  public readonly type = MatchmakingStrategyType.SKILL_BASED;
  public readonly label = 'Skill-Based';
  public readonly description =
    'Prioritizes tight skill parity, shared sport focus, and overlapping campus availability.';

  public calculateCompatibility(
    currentUser: IPlayerProfileLike,
    candidate: IPlayerProfileLike,
  ): IMatchCompatibility {
    let score = 45;
    const reasons: string[] = [];

    const sharedSports = candidate.sports.filter((s) =>
      currentUser.sports.includes(s),
    );
    if (sharedSports.length > 0) {
      score += 22;
      reasons.push(`Shared ${sharedSports[0]} focus`);
    }

    const userRank = SKILL_ORDER[currentUser.skillLevel] ?? 2;
    const candRank = SKILL_ORDER[candidate.skillLevel] ?? 2;
    const diff = Math.abs(userRank - candRank);

    if (diff === 0) {
      score += 20;
      reasons.push(`Identical ${candidate.skillLevel} tier`);
    } else if (diff === 1) {
      score += 11;
      reasons.push('Adjacent skill tier');
    } else {
      score -= 8;
    }

    const availOverlap = sharedAvailabilityCount(
      currentUser.availability,
      candidate.availability,
    );
    if (availOverlap > 0) {
      score += Math.min(10, availOverlap * 5);
      reasons.push(`${availOverlap} matching time windows`);
    }

    if (currentUser.preferredVenueId === candidate.preferredVenueId) {
      score += 3;
      reasons.push('Same preferred venue');
    }

    return {
      score: Math.max(40, Math.min(99, score)),
      reasons: reasons.slice(0, 3),
    };
  }
}

/**
 * Strategy 2: Prioritizes competitive intensity, ELO/rating proximity, and match experience.
 */
export class CompetitiveMatchmakingStrategy implements IMatchmakingStrategy {
  public readonly type = MatchmakingStrategyType.COMPETITIVE;
  public readonly label = 'Competitive';
  public readonly description =
    'Weights match rating, competitive intensity, and proven court experience.';

  public calculateCompatibility(
    currentUser: IPlayerProfileLike,
    candidate: IPlayerProfileLike,
  ): IMatchCompatibility {
    let score = 42;
    const reasons: string[] = [];

    const sharedSports = candidate.sports.filter((s) =>
      currentUser.sports.includes(s),
    );
    if (sharedSports.length > 0) {
      score += 18;
      reasons.push(`${sharedSports[0]} challenger`);
    }

    if (candidate.intensity === PlayIntensity.COMPETITIVE) {
      score += 16;
      reasons.push('High-intensity match mindset');
    }

    const ratingDiff = Math.abs(currentUser.rating - candidate.rating);
    if (ratingDiff <= 0.3) {
      score += 16;
      reasons.push('Near-identical rating');
    } else if (ratingDiff <= 0.6) {
      score += 8;
    }

    if (candidate.matchesPlayed >= 20) {
      score += 7;
      reasons.push(`${candidate.matchesPlayed} verified matches`);
    }

    return {
      score: Math.max(38, Math.min(99, score)),
      reasons: reasons.slice(0, 3),
    };
  }
}

/**
 * Strategy 3: Prioritizes casual play style, schedule flexibility, and nearby venue.
 */
export class CasualMatchmakingStrategy implements IMatchmakingStrategy {
  public readonly type = MatchmakingStrategyType.CASUAL;
  public readonly label = 'Casual';
  public readonly description =
    'Optimizes for relaxed sessions, shared availability, and convenient campus proximity.';

  public calculateCompatibility(
    currentUser: IPlayerProfileLike,
    candidate: IPlayerProfileLike,
  ): IMatchCompatibility {
    let score = 50;
    const reasons: string[] = [];

    if (candidate.intensity === PlayIntensity.CASUAL) {
      score += 18;
      reasons.push('Relaxed rally tempo');
    }

    const availOverlap = sharedAvailabilityCount(
      currentUser.availability,
      candidate.availability,
    );
    if (availOverlap > 0) {
      score += Math.min(16, availOverlap * 8);
      reasons.push('Flexible overlapping hours');
    }

    if (currentUser.preferredVenueId === candidate.preferredVenueId) {
      score += 9;
      reasons.push('Plays at your campus hub');
    }

    const sharedSports = candidate.sports.filter((s) =>
      currentUser.sports.includes(s),
    );
    if (sharedSports.length > 0) {
      score += 6;
      reasons.push(`Open for ${sharedSports[0]}`);
    }

    return {
      score: Math.max(45, Math.min(99, score)),
      reasons: reasons.slice(0, 3),
    };
  }
}

export class MatchmakingStrategyRegistry {
  private static strategies: Record<MatchmakingStrategyType, IMatchmakingStrategy> = {
    [MatchmakingStrategyType.SKILL_BASED]: new SkillBasedMatchmakingStrategy(),
    [MatchmakingStrategyType.COMPETITIVE]: new CompetitiveMatchmakingStrategy(),
    [MatchmakingStrategyType.CASUAL]: new CasualMatchmakingStrategy(),
  };

  public static getStrategy(type: MatchmakingStrategyType): IMatchmakingStrategy {
    return this.strategies[type] ?? this.strategies[MatchmakingStrategyType.SKILL_BASED];
  }

  public static getAll(): IMatchmakingStrategy[] {
    return Object.values(this.strategies);
  }
}
