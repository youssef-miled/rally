import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Coffee,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { Modal } from '../../components/ui/Modal';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { QrCodeVisual } from '../../components/ui/QrCodeVisual';
import { SportVisual } from '../../components/ui/SportVisual';
import { StatusText } from '../../components/ui/StatusText';
import { useRally } from '../../context/RallyContext';
import {
  HERO_IMAGE,
  SPORTS_CATALOG,
  formatDateISO,
} from '../../data/seedData';
import { Booking } from '../../domain/entities/Booking';
import { Player } from '../../domain/entities/User';
import { BookingStatus, SportType } from '../../domain/enums';
import { serviceContainer } from '../../services/ServiceContainer';
import {
  getCountdownText,
  getTimeBasedGreeting,
} from '../../utils/calendarExport';

const WEEKLY_ACTIVITY = [
  { day: 'Mon', hours: 1.5 },
  { day: 'Tue', hours: 0 },
  { day: 'Wed', hours: 1.5 },
  { day: 'Thu', hours: 1.0 },
  { day: 'Fri', hours: 2.0 },
  { day: 'Sat', hours: 1.5 },
  { day: 'Sun', hours: 1.0 },
];

export const DashboardPage: React.FC = () => {
  const {
    currentPlayer,
    bookings,
    players,
    cancelBooking,
    sendMatchRequest,
  } = useRally();
  const navigate = useNavigate();

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [connectPlayer, setConnectPlayer] = useState<Player | null>(null);
  const [connectSport, setConnectSport] = useState<SportType>(SportType.PADEL);
  const [connectDate, setConnectDate] = useState<string>(formatDateISO(1));
  const [connectTime, setConnectTime] = useState<string>('18:00');
  const [connectMessage, setConnectMessage] = useState<string>('');

  const today = formatDateISO(0);
  const greeting = getTimeBasedGreeting();
  const firstName = currentPlayer.name.split(' ')[0];

  const upcomingBookings = useMemo(
    () =>
      bookings
        .filter(
          (b) =>
            b.playerId === currentPlayer.id &&
            b.status === BookingStatus.UPCOMING,
        )
        .sort((a, b) =>
          `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
        ),
    [bookings, currentPlayer.id],
  );

  const nextMatch = upcomingBookings[0];

  const liveSnapshot = useMemo(
    () => serviceContainer.bookingService.getLiveCourtSnapshot(today, '19:00'),
    [bookings, today],
  );

  const lookingPlayers = useMemo(
    () =>
      players
        .filter((p) => p.id !== currentPlayer.id && !p.isSuspended)
        .slice(0, 3),
    [players, currentPlayer.id],
  );

  const handleOpenConnect = (player: Player) => {
    setConnectPlayer(player);
    setConnectSport(player.sports[0] ?? SportType.PADEL);
    setConnectMessage(
      `Hey ${player.name.split(' ')[0]}, want to play ${player.sports[0] ?? 'Padel'} at INSAT Complex?`,
    );
  };

  const handleSendConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectPlayer) return;
    sendMatchRequest({
      toPlayer: connectPlayer,
      sport: connectSport,
      proposedDate: connectDate,
      proposedTime: connectTime,
      message: connectMessage,
    });
    setConnectPlayer(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-8"
    >
      {/* Dynamic Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-sm text-[#8B9498]">
            {greeting}, {firstName}.
          </p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#F5F7F2]">
            Ready for your next match?
          </h2>
        </div>
        <p className="text-xs text-[#8B9498] font-mono tabular-nums">
          {currentPlayer.campus} · {today}
        </p>
      </div>

      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#13171A] min-h-[300px] lg:min-h-[340px] flex items-end">
        <SportVisual
          src={HERO_IMAGE}
          alt="RALLY floodlit panoramic padel court at twilight"
          label="RALLY Campus Arena"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F]/95 via-[#0B0D0F]/75 to-[#0B0D0F]/25"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-5">
          <div className="space-y-2.5">
            <p className="text-xs font-medium tracking-wide text-[#C8FF42]">
              Your game. Your people. Your court.
            </p>
            <h3 className="text-3xl sm:text-4xl lg:text-[42px] leading-[1.1] font-display font-bold text-[#F5F7F2] text-balance">
              Game on. Everything else, handled.
            </h3>
            <p className="text-sm sm:text-base text-[#F5F7F2]/80 max-w-lg leading-relaxed">
              Book your court, find your next opponent, and make every match count.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-sm font-semibold hover:bg-[#d6ff70] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Book a Court</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/players')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#181D20]/90 border border-white/[0.14] text-[#F5F7F2] text-sm font-medium hover:bg-[#20262A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Find Players</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Book a Court',
            sub: 'Instant slot confirmation',
            icon: Plus,
            to: '/book',
            accent: true,
          },
          {
            label: 'Find a Player',
            sub: 'Skill-matched opponents',
            icon: Users,
            to: '/players',
          },
          {
            label: 'Order Food',
            sub: 'Ready before tip-off',
            icon: Coffee,
            to: '/food',
          },
          {
            label: 'View My Matches',
            sub: `${upcomingBookings.length} upcoming bookings`,
            icon: Calendar,
            to: '/bookings',
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              onClick={() => navigate(action.to)}
              className="group text-left p-4 rounded-xl bg-[#181D20] border border-white/[0.08] hover:border-[#C8FF42]/40 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F5F7F2] group-hover:text-[#C8FF42] transition-colors truncate">
                  {action.label}
                </p>
                <p className="text-xs text-[#8B9498] mt-0.5 truncate">
                  {action.sub}
                </p>
              </div>
              <div
                className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                  action.accent
                    ? 'bg-[#C8FF42] text-[#0B0D0F]'
                    : 'bg-[#20262A] text-[#F5F7F2]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Upcoming Match + Campus Activity Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 flex flex-col justify-between">
          {nextMatch ? (
            <>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[#8B9498]">
                    <span className="font-medium text-[#C8FF42]">
                      Upcoming Match
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{nextMatch.sport}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {nextMatch.reference}
                    </span>
                  </div>
                  <StatusText status={nextMatch.status} tone="lime" />
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-[#F5F7F2]">
                    {nextMatch.courtName}
                  </h3>
                  <p className="mt-1 text-sm text-[#8B9498] flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#80B947]" />
                    <span>{nextMatch.venueName}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-white/[0.08]">
                  <div>
                    <p className="text-xs text-[#8B9498]">Date</p>
                    <p className="mt-1 text-sm font-medium font-mono tabular-nums text-[#F5F7F2]">
                      {nextMatch.date}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#8B9498]">Kickoff</p>
                    <p className="mt-1 text-sm font-medium font-mono tabular-nums text-[#F5F7F2]">
                      {nextMatch.startTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#8B9498]">Duration</p>
                    <p className="mt-1 text-sm font-medium font-mono tabular-nums text-[#F5F7F2]">
                      {nextMatch.durationMinutes} min
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#8B9498]">Countdown</p>
                    <p className="mt-1 text-sm font-semibold text-[#C8FF42] tabular-nums">
                      {getCountdownText(nextMatch.date, nextMatch.startTime)}
                    </p>
                  </div>
                </div>

                <div className="text-xs text-[#8B9498]">
                  <span className="text-[#F5F7F2] font-medium">Squad: </span>
                  {nextMatch.participants.join(', ')}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(nextMatch)}
                  className="px-4 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold hover:bg-[#d6ff70] transition-colors whitespace-nowrap"
                >
                  View Booking
                </button>
                <button
                  type="button"
                  onClick={() => cancelBooking(nextMatch.id)}
                  className="px-4 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium hover:bg-rose-500/20 hover:text-rose-300 transition-colors whitespace-nowrap"
                >
                  Cancel Booking
                </button>
              </div>
            </>
          ) : (
            <div className="py-8 flex flex-col items-start justify-center space-y-3">
              <p className="text-sm font-semibold text-[#F5F7F2]">
                No upcoming matches scheduled
              </p>
              <p className="text-sm text-[#8B9498]">
                Reserve a court across INSAT, El Manar, or La Marsa to get started.
              </p>
              <button
                type="button"
                onClick={() => navigate('/book')}
                className="px-4 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
              >
                Book Your Next Court
              </button>
            </div>
          )}
        </div>

        {/* Campus Activity Statistics */}
        <div className="lg:col-span-5 rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Campus Activity
            </h3>
            <p className="text-xs text-[#8B9498] mt-0.5">
              Your weekly court rhythm and match summary
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#8B9498]">Matches this week</p>
              <p className="mt-1 text-2xl font-display font-bold text-[#F5F7F2] tabular-nums">
                4
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8B9498]">Hours played</p>
              <p className="mt-1 text-2xl font-display font-bold text-[#C8FF42] tabular-nums">
                8.5h
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8B9498]">Favorite sport</p>
              <p className="mt-1 text-sm font-semibold text-[#F5F7F2]">
                {currentPlayer.getPrimarySport()}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8B9498]">Upcoming bookings</p>
              <p className="mt-1 text-sm font-semibold font-mono tabular-nums text-[#F5F7F2]">
                {upcomingBookings.length}
              </p>
            </div>
          </div>

          <div className="h-28 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ACTIVITY}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8B9498', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#20262A',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F5F7F2',
                  }}
                  formatter={(value: any) => [`${value} hrs`, 'Court time']}
                />
                <Bar
                  dataKey="hours"
                  fill="#C8FF42"
                  radius={[4, 4, 0, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Sports Overview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
              Sports Overview
            </h3>
            <p className="text-xs text-[#8B9498]">
              Select a discipline to reserve available campus courts today
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/book')}
            className="text-xs font-medium text-[#C8FF42] hover:underline whitespace-nowrap"
          >
            Explore all courts
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SPORTS_CATALOG.map((sport) => {
            const availCount =
              serviceContainer.bookingService.getAvailableCountBySport(
                sport.type,
                today,
              );
            const sportCourts = serviceContainer.bookingService
              .getAllCourts()
              .filter((c) => c.sport === sport.type);
            const minPrice = Math.min(
              ...sportCourts.map((c) => c.pricePerHour),
            );

            return (
              <div
                key={sport.type}
                className="group rounded-2xl overflow-hidden bg-[#181D20] border border-white/[0.08] hover:border-[#C8FF42]/40 transition-colors flex flex-col"
              >
                <div className="relative h-36 overflow-hidden">
                  <SportVisual
                    src={sport.imageUrl}
                    alt={`${sport.type} campus facility`}
                    label={sport.type}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#181D20] via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-display font-semibold text-[#F5F7F2]">
                      {sport.type}
                    </h4>
                    <p className="mt-1 text-xs text-[#8B9498] tabular-nums">
                      {availCount} courts open · From {minPrice} TND/h
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/book?sport=${encodeURIComponent(sport.type)}`)
                    }
                    className="w-full py-2 rounded-lg bg-[#20262A] text-[#F5F7F2] text-xs font-medium group-hover:bg-[#C8FF42] group-hover:text-[#0B0D0F] transition-colors"
                  >
                    Book {sport.type}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Available Courts Now + Players Looking for a Match */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Available Courts Now */}
        <div className="lg:col-span-7 rounded-2xl bg-[#181D20] border border-white/[0.08] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
                Available Courts Now
              </h3>
              <p className="text-xs text-[#8B9498]">
                Evening prime-time availability at 19:00 today
              </p>
            </div>
            <span className="text-xs font-mono text-[#8B9498] tabular-nums">
              19:00 Slot
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#8B9498]">
                  <th className="py-3 px-6 font-medium">Court</th>
                  <th className="py-3 px-3 font-medium">Sport</th>
                  <th className="py-3 px-3 font-medium">Time</th>
                  <th className="py-3 px-3 font-medium text-right">Price</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {liveSnapshot.map(({ court, venue, time, available }) => (
                  <tr
                    key={court.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-[#F5F7F2]">{court.name}</p>
                      <p className="text-xs text-[#8B9498]">{venue.name}</p>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#F5F7F2]">
                      {court.sport}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-mono tabular-nums text-[#8B9498]">
                      {time}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-mono tabular-nums text-[#F5F7F2] text-right">
                      {court.pricePerHour} TND
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusText
                        status={available ? 'Available' : 'Booked'}
                        tone={available ? 'lime' : 'danger'}
                      />
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        disabled={!available}
                        onClick={() =>
                          navigate(
                            `/book?sport=${encodeURIComponent(
                              court.sport,
                            )}&court=${encodeURIComponent(court.id)}`,
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                          available
                            ? 'bg-[#20262A] text-[#C8FF42] hover:bg-[#C8FF42] hover:text-[#0B0D0F] transition-colors'
                            : 'text-[#8B9498]/50 cursor-not-allowed'
                        }`}
                      >
                        {available ? 'Reserve' : 'Full'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Community Activity */}
        <div className="lg:col-span-5 rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
                Players looking for a match
              </h3>
              <p className="text-xs text-[#8B9498]">
                Active campus athletes ready to play
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/players')}
              className="text-xs font-medium text-[#C8FF42] hover:underline whitespace-nowrap"
            >
              See all
            </button>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {lookingPlayers.map((player) => (
              <div
                key={player.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <PlayerAvatar
                    name={player.name}
                    skillLevel={player.skillLevel}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F5F7F2] truncate">
                      {player.name}
                    </p>
                    <p className="text-xs text-[#80B947]">
                      {player.sports[0]} · {player.skillLevel} ·{' '}
                      <span className="text-[#8B9498]">
                        {player.availability[0]}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-[#8B9498] line-clamp-2">
                      {player.bio}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenConnect(player)}
                  className="px-3 py-1.5 rounded-lg bg-[#20262A] text-[#F5F7F2] hover:bg-[#C8FF42] hover:text-[#0B0D0F] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* View Booking Modal */}
      <Modal
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title="Match Pass & Details"
        subtitle={
          selectedBooking
            ? `${selectedBooking.reference} · ${selectedBooking.venueName}`
            : undefined
        }
      >
        {selectedBooking && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-[#13171A] border border-white/[0.08]">
              <QrCodeVisual value={selectedBooking.reference} size={112} />
              <div className="space-y-2 text-center sm:text-left">
                <p className="text-xs text-[#8B9498]">Entry Reference</p>
                <p className="text-lg font-mono font-semibold text-[#C8FF42] tabular-nums">
                  {selectedBooking.reference}
                </p>
                <p className="text-sm font-medium text-[#F5F7F2]">
                  {selectedBooking.courtName} ({selectedBooking.sport})
                </p>
                <p className="text-xs text-[#8B9498] flex items-center justify-center sm:justify-start gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="tabular-nums">
                    {selectedBooking.date} · {selectedBooking.startTime} (
                    {selectedBooking.durationMinutes} min)
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-[#13171A]">
                <p className="text-xs text-[#8B9498]">Total Paid</p>
                <p className="mt-1 font-mono font-semibold tabular-nums text-[#F5F7F2]">
                  {selectedBooking.totalPriceTnd} TND
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#13171A]">
                <p className="text-xs text-[#8B9498]">Players</p>
                <p className="mt-1 font-medium text-[#F5F7F2]">
                  {selectedBooking.playersCount} athletes
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  cancelBooking(selectedBooking.id);
                  setSelectedBooking(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#20262A] text-rose-400 text-xs font-medium hover:bg-rose-500/20"
              >
                Cancel Booking
              </button>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Connect / Challenge Modal */}
      <Modal
        open={Boolean(connectPlayer)}
        onClose={() => setConnectPlayer(null)}
        title={
          connectPlayer ? `Invite ${connectPlayer.name}` : 'Send Match Request'
        }
        subtitle="Propose a court time and match message"
      >
        {connectPlayer && (
          <form onSubmit={handleSendConnect} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Sport
                </label>
                <select
                  value={connectSport}
                  onChange={(e) => setConnectSport(e.target.value as SportType)}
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
                  value={connectDate}
                  onChange={(e) => setConnectDate(e.target.value)}
                  className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Time
                </label>
                <input
                  type="time"
                  value={connectTime}
                  onChange={(e) => setConnectTime(e.target.value)}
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
                value={connectMessage}
                onChange={(e) => setConnectMessage(e.target.value)}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConnectPlayer(null)}
                className="px-4 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
              >
                Send Request
              </button>
            </div>
          </form>
        )}
      </Modal>
    </motion.div>
  );
};
