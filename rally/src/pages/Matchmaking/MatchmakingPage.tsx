import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Star } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { StatusText } from '../../components/ui/StatusText';
import { useRally } from '../../context/RallyContext';
import { formatDateISO } from '../../data/seedData';
import { Player } from '../../domain/entities/User';
import {
  MatchRequestStatus,
  MatchmakingStrategyType,
  PlayIntensity,
  PlayingFormat,
  SkillLevel,
  SportType,
} from '../../domain/enums';
import { serviceContainer } from '../../services/ServiceContainer';

export const MatchmakingPage: React.FC = () => {
  const {
    currentPlayer,
    players,
    venues,
    matchRequests,
    strategyType,
    setStrategyType,
    sendMatchRequest,
    respondToMatchRequest,
  } = useRally();

  const [searchQuery, setSearchQuery] = useState('');
  const [sportFilter, setSportFilter] = useState<string>('ALL');
  const [skillFilter, setSkillFilter] = useState<string>('ALL');
  const [formatFilter, setFormatFilter] = useState<string>('ALL');
  const [intensityFilter, setIntensityFilter] = useState<string>('ALL');
  const [venueFilter, setVenueFilter] = useState<string>('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('ALL');

  const [challengeTarget, setChallengeTarget] = useState<Player | null>(null);
  const [reqSport, setReqSport] = useState<SportType>(SportType.PADEL);
  const [reqDate, setReqDate] = useState<string>(formatDateISO(1));
  const [reqTime, setReqTime] = useState<string>('18:30');
  const [reqMessage, setReqMessage] = useState<string>('');

  const strategies = serviceContainer.matchmakingService.getAvailableStrategies();

  const scoredPlayers = useMemo(() => {
    return serviceContainer.matchmakingService.getRecommendedPlayers(
      currentPlayer,
    );
  }, [currentPlayer, players, strategyType]);

  const topMatches = scoredPlayers.slice(0, 3);

  const filteredPlayers = useMemo(() => {
    return scoredPlayers.filter(({ player }) => {
      if (
        searchQuery &&
        !`${player.name} ${player.campus} ${player.bio}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      if (
        sportFilter !== 'ALL' &&
        !player.sports.includes(sportFilter as SportType)
      ) {
        return false;
      }
      if (skillFilter !== 'ALL' && player.skillLevel !== skillFilter) {
        return false;
      }
      if (formatFilter !== 'ALL' && player.preferredFormat !== formatFilter) {
        return false;
      }
      if (intensityFilter !== 'ALL' && player.intensity !== intensityFilter) {
        return false;
      }
      if (venueFilter !== 'ALL' && player.preferredVenueId !== venueFilter) {
        return false;
      }
      if (
        availabilityFilter !== 'ALL' &&
        !player.availability.some((a) =>
          a.toLowerCase().includes(availabilityFilter.toLowerCase()),
        )
      ) {
        return false;
      }
      return true;
    });
  }, [
    scoredPlayers,
    searchQuery,
    sportFilter,
    skillFilter,
    formatFilter,
    intensityFilter,
    venueFilter,
    availabilityFilter,
  ]);

  const openChallengeModal = (player: Player) => {
    setChallengeTarget(player);
    setReqSport(player.sports[0] ?? SportType.PADEL);
    setReqMessage(
      `Hi ${player.name.split(' ')[0]}, interested in a ${player.preferredFormat.toLowerCase()} game this week?`,
    );
  };

  const handleSubmitChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeTarget) return;
    sendMatchRequest({
      toPlayer: challengeTarget,
      sport: reqSport,
      proposedDate: reqDate,
      proposedTime: reqTime,
      message: reqMessage,
    });
    setChallengeTarget(null);
  };

  const getSentStatusForPlayer = (playerId: string) =>
    matchRequests.find(
      (r) =>
        (r.fromPlayerId === currentPlayer.id && r.toPlayerId === playerId) ||
        (r.toPlayerId === currentPlayer.id && r.fromPlayerId === playerId),
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-8"
    >
      {/* Header + Strategy Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F5F7F2]">
            Your next match starts here.
          </h2>
          <p className="mt-1 text-sm text-[#8B9498]">
            Meet players. Match your level. Get on the court.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs text-[#8B9498]">Matching algorithm</p>
          <div className="inline-flex p-1 rounded-xl bg-[#181D20] border border-white/[0.08]">
            {strategies.map((st) => (
              <button
                key={st.type}
                type="button"
                onClick={() =>
                  setStrategyType(st.type as MatchmakingStrategyType)
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  strategyType === st.type
                    ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                    : 'text-[#8B9498] hover:text-[#F5F7F2]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Players that match your level */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Players that match your level
            </h3>
            <p className="text-xs text-[#8B9498]">
              {
                strategies.find((s) => s.type === strategyType)?.description
              }
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topMatches.map(({ player, compatibility }) => (
            <div
              key={player.id}
              className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar
                      name={player.name}
                      skillLevel={player.skillLevel}
                    />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-[#F5F7F2] truncate">
                        {player.name}
                      </p>
                      <p className="text-xs text-[#8B9498] truncate">
                        {player.campus} · {player.skillLevel}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-bold text-[#C8FF42] tabular-nums whitespace-nowrap shrink-0">
                    {compatibility.score}% Match
                  </span>
                </div>

                <p className="text-xs text-[#80B947]">
                  {compatibility.reasons.join(' · ')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openChallengeModal(player)}
                className="w-full py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-semibold hover:bg-[#C8FF42] hover:text-[#0B0D0F] transition-colors"
              >
                Challenge {player.name.split(' ')[0]}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Filters Bar */}
      <section className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#8B9498] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, campus, style..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] pl-9 pr-3 py-2 text-xs text-[#F5F7F2] placeholder:text-[#8B9498]"
            />
          </div>

          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
          >
            <option value="ALL">All Sports</option>
            {Object.values(SportType).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
          >
            <option value="ALL">All Skill Levels</option>
            {Object.values(SkillLevel).map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
          >
            <option value="ALL">Any Availability</option>
            <option value="Weekdays">Weekdays</option>
            <option value="Weekends">Weekends</option>
            <option value="Morning">Morning</option>
            <option value="Evening">Evening</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value)}
            className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
          >
            <option value="ALL">Singles / Doubles / Team</option>
            {Object.values(PlayingFormat).map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <select
            value={intensityFilter}
            onChange={(e) => setIntensityFilter(e.target.value)}
            className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
          >
            <option value="ALL">Competitive & Casual</option>
            {Object.values(PlayIntensity).map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>

          <select
            value={venueFilter}
            onChange={(e) => setVenueFilter(e.target.value)}
            className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
          >
            <option value="ALL">All Campus Locations</option>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Player Directory + Match Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPlayers.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl bg-[#181D20] border border-white/[0.08] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#F5F7F2]">
                No players match those filters
              </p>
              <p className="text-xs text-[#8B9498]">
                Try broadening the skill level or availability window.
              </p>
            </div>
          ) : (
            filteredPlayers.map(({ player, compatibility }) => {
              const existingReq = getSentStatusForPlayer(player.id);
              const venueName =
                venues.find((v) => v.id === player.preferredVenueId)?.name ??
                'Campus Hub';

              return (
                <div
                  key={player.id}
                  className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <PlayerAvatar
                          name={player.name}
                          skillLevel={player.skillLevel}
                        />
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-[#F5F7F2] truncate">
                            {player.name}, {player.age}
                          </p>
                          <p className="text-xs text-[#8B9498] truncate">
                            {player.sports.join(' · ')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono font-semibold text-[#C8FF42] tabular-nums">
                          {compatibility.score}%
                        </p>
                        <p className="text-xs text-[#8B9498] inline-flex items-center gap-1 tabular-nums">
                          <Star className="h-3 w-3 text-[#C8FF42]" />
                          {player.rating}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-[#80B947]">
                      {player.skillLevel} · {player.intensity} · Looking for{' '}
                      {player.lookingFor}
                    </div>

                    <p className="text-xs text-[#8B9498] leading-relaxed">
                      {player.bio}
                    </p>

                    <div className="pt-2 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-xs text-[#8B9498]">
                      <span>Style: {player.playingStyle}</span>
                      <span className="text-right font-mono tabular-nums">
                        {player.matchesPlayed} matches
                      </span>
                      <span>{player.availability[0]}</span>
                      <span className="text-right truncate">{venueName}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {existingReq ? (
                      <StatusText status={existingReq.status} />
                    ) : (
                      <span className="text-xs text-[#8B9498]">
                        {player.preferredFormat}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openChallengeModal(player)}
                      className="px-4 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold hover:bg-[#d6ff70] transition-colors whitespace-nowrap"
                    >
                      Send Match Request
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Match Requests Inbox / Outbox */}
        <aside className="lg:col-span-4 rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
          <div>
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Match Requests
            </h3>
            <p className="text-xs text-[#8B9498]">
              Incoming challenges & sent invitations
            </p>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {matchRequests.map((req) => {
              const isIncoming = req.toPlayerId === currentPlayer.id;
              return (
                <div key={req.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#F5F7F2]">
                      {isIncoming
                        ? `From ${req.fromPlayerName}`
                        : `To ${req.toPlayerName}`}
                    </p>
                    <StatusText status={req.status} />
                  </div>
                  <p className="text-xs text-[#80B947] font-mono tabular-nums">
                    {req.sport} · {req.proposedDate} at {req.proposedTime}
                  </p>
                  <p className="text-xs text-[#8B9498]">{req.message}</p>

                  {req.status === MatchRequestStatus.PENDING && (
                    <div className="flex items-center gap-2 pt-1">
                      {isIncoming ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              respondToMatchRequest(
                                req.id,
                                MatchRequestStatus.ACCEPTED,
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              respondToMatchRequest(
                                req.id,
                                MatchRequestStatus.DECLINED,
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#20262A] text-[#8B9498] text-xs font-medium hover:text-rose-400"
                          >
                            Decline
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            respondToMatchRequest(
                              req.id,
                              MatchRequestStatus.ACCEPTED,
                            )
                          }
                          className="text-xs text-[#8B9498] hover:text-[#C8FF42]"
                        >
                          Simulate player acceptance
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Challenge Modal */}
      <Modal
        open={Boolean(challengeTarget)}
        onClose={() => setChallengeTarget(null)}
        title={
          challengeTarget
            ? `Challenge ${challengeTarget.name}`
            : 'Send Match Request'
        }
        subtitle="Propose date, time, and sport"
      >
        {challengeTarget && (
          <form onSubmit={handleSubmitChallenge} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Sport
                </label>
                <select
                  value={reqSport}
                  onChange={(e) => setReqSport(e.target.value as SportType)}
                  className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
                >
                  {Object.values(SportType).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={reqDate}
                  onChange={(e) => setReqDate(e.target.value)}
                  className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Time
                </label>
                <input
                  type="time"
                  value={reqTime}
                  onChange={(e) => setReqTime(e.target.value)}
                  className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Message
              </label>
              <textarea
                rows={3}
                value={reqMessage}
                onChange={(e) => setReqMessage(e.target.value)}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setChallengeTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
              >
                Send Challenge
              </button>
            </div>
          </form>
        )}
      </Modal>
    </motion.div>
  );
};
