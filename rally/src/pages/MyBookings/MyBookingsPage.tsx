import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, Clock, MapPin, Search } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { QrCodeVisual } from '../../components/ui/QrCodeVisual';
import { StatusText } from '../../components/ui/StatusText';
import { useRally } from '../../context/RallyContext';
import { Booking } from '../../domain/entities/Booking';
import { BookingStatus, SportType } from '../../domain/enums';
import { downloadBookingICS } from '../../utils/calendarExport';

export const MyBookingsPage: React.FC = () => {
  const { bookings, currentPlayer, cancelBooking } = useRally();
  const navigate = useNavigate();

  const [tab, setTab] = useState<BookingStatus>(BookingStatus.UPCOMING);
  const [sportFilter, setSportFilter] = useState<string>('ALL');
  const [searchRef, setSearchRef] = useState('');
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);

  const playerBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (b.playerId !== currentPlayer.id) return false;
      if (b.status !== tab) return false;
      if (sportFilter !== 'ALL' && b.sport !== sportFilter) return false;
      if (
        searchRef &&
        !`${b.reference} ${b.courtName} ${b.venueName}`
          .toLowerCase()
          .includes(searchRef.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, currentPlayer.id, tab, sportFilter, searchRef]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#F5F7F2]">
            My Bookings
          </h2>
          <p className="text-sm text-[#8B9498]">
            Manage upcoming court passes, past sessions, and cancellations
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/book')}
          className="px-4 py-2.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold hover:bg-[#d6ff70] whitespace-nowrap self-start sm:self-auto"
        >
          New Reservation
        </button>
      </div>

      {/* Tabs + Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-xl bg-[#181D20] border border-white/[0.08]">
          {Object.values(BookingStatus).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setTab(status)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                tab === status
                  ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                  : 'text-[#8B9498] hover:text-[#F5F7F2]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[#8B9498] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reference (RLY-...)"
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              className="rounded-xl bg-[#181D20] border border-white/[0.08] pl-9 pr-3 py-2 text-xs text-[#F5F7F2] placeholder:text-[#8B9498]"
            />
          </div>

          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="rounded-xl bg-[#181D20] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
          >
            <option value="ALL">All Sports</option>
            {Object.values(SportType).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bookings List */}
      {playerBookings.length === 0 ? (
        <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#F5F7F2]">
            No {tab.toLowerCase()} bookings found
          </p>
          <p className="text-xs text-[#8B9498]">
            Reservations you create or cancel will stay synced here automatically.
          </p>
          <button
            type="button"
            onClick={() => navigate('/book')}
            className="px-4 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
          >
            Book a Court
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {playerBookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#8B9498] tabular-nums">
                    {booking.reference} · {booking.sport}
                  </span>
                  <StatusText status={booking.status} />
                </div>

                <div>
                  <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
                    {booking.courtName}
                  </h3>
                  <p className="text-xs text-[#8B9498] flex items-center gap-1.5 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-[#80B947]" />
                    <span>{booking.venueName}</span>
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 py-3 border-y border-white/[0.06] text-xs">
                  <div>
                    <span className="text-[#8B9498] flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Date
                    </span>
                    <p className="mt-1 font-mono tabular-nums text-[#F5F7F2]">
                      {booking.date}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#8B9498] flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Time
                    </span>
                    <p className="mt-1 font-mono tabular-nums text-[#F5F7F2]">
                      {booking.startTime} ({booking.durationMinutes}m)
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[#8B9498]">Total</span>
                    <p className="mt-1 font-mono font-semibold tabular-nums text-[#C8FF42]">
                      {booking.totalPriceTnd} TND
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setDetailBooking(booking)}
                  className="px-3.5 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium hover:bg-white/[0.12]"
                >
                  View Details
                </button>
                <div className="flex items-center gap-2">
                  {booking.status === BookingStatus.UPCOMING ? (
                    <button
                      type="button"
                      onClick={() => cancelBooking(booking.id)}
                      className="px-3.5 py-2 rounded-xl bg-[#13171A] text-rose-400 text-xs font-medium hover:bg-rose-500/15"
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/book?sport=${encodeURIComponent(
                            booking.sport,
                          )}&court=${encodeURIComponent(booking.courtId)}`,
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
                    >
                      Book Again
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Details Modal */}
      <Modal
        open={Boolean(detailBooking)}
        onClose={() => setDetailBooking(null)}
        title="Booking Details"
        subtitle={
          detailBooking
            ? `${detailBooking.reference} · ${detailBooking.venueName}`
            : undefined
        }
      >
        {detailBooking && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-[#13171A] border border-white/[0.08]">
              <QrCodeVisual value={detailBooking.reference} size={116} />
              <div className="space-y-1.5 text-center sm:text-left">
                <StatusText status={detailBooking.status} />
                <p className="text-lg font-display font-bold text-[#F5F7F2]">
                  {detailBooking.courtName}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#8B9498]">
                  {detailBooking.date} · {detailBooking.startTime} (
                  {detailBooking.durationMinutes} min)
                </p>
                <p className="text-xs text-[#80B947]">
                  Paid via {detailBooking.payment.method} (
                  {detailBooking.payment.reference})
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-[#8B9498]">
                <span className="text-[#F5F7F2] font-medium">Participants:</span>{' '}
                {detailBooking.participants.join(', ')}
              </p>
              {detailBooking.equipment.length > 0 && (
                <p className="text-[#8B9498]">
                  <span className="text-[#F5F7F2] font-medium">Equipment:</span>{' '}
                  {detailBooking.equipment.map((e) => e.name).join(', ')}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => downloadBookingICS(detailBooking)}
                className="px-4 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium"
              >
                Add to Calendar
              </button>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="px-4 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
};
