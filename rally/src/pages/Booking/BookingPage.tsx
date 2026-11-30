import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import { QrCodeVisual } from '../../components/ui/QrCodeVisual';
import { SportVisual } from '../../components/ui/SportVisual';
import { StatusText } from '../../components/ui/StatusText';
import { useRally } from '../../context/RallyContext';
import { SPORTS_CATALOG, formatDateISO } from '../../data/seedData';
import { Booking, EquipmentRentalItem } from '../../domain/entities/Booking';
import { PaymentMethod, SportType } from '../../domain/enums';
import { serviceContainer } from '../../services/ServiceContainer';
import { downloadBookingICS } from '../../utils/calendarExport';

const STEPS = [
  'Sport',
  'Venue & Court',
  'Date',
  'Time Slot',
  'Details',
  'Confirm',
];

export const BookingPage: React.FC = () => {
  const { courts, venues, bookings, createBooking, currentPlayer } = useRally();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const paramSport = searchParams.get('sport') as SportType | null;
  const paramCourt = searchParams.get('court');

  const [step, setStep] = useState<number>(() => (paramCourt ? 2 : paramSport ? 1 : 0));
  const [selectedSport, setSelectedSport] = useState<SportType>(
    paramSport && Object.values(SportType).includes(paramSport)
      ? paramSport
      : SportType.PADEL,
  );
  const [selectedVenueId, setSelectedVenueId] = useState<string>('ALL');
  const [selectedCourtId, setSelectedCourtId] = useState<string>(paramCourt ?? '');
  const [calendarBaseOffset, setCalendarBaseOffset] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<string>(formatDateISO(0));
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [playersCount, setPlayersCount] = useState<number>(4);
  const [teammateInput, setTeammateInput] = useState<string>('');
  const [selectedEquipmentIds, setSelectedEquipmentIds] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.CAMPUS_WALLET,
  );
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const sportInfo = useMemo(
    () =>
      SPORTS_CATALOG.find((s) => s.type === selectedSport) ?? SPORTS_CATALOG[0],
    [selectedSport],
  );

  const matchingCourts = useMemo(() => {
    return courts.filter(
      (c) =>
        c.sport === selectedSport &&
        (selectedVenueId === 'ALL' || c.venueId === selectedVenueId),
    );
  }, [courts, selectedSport, selectedVenueId]);

  useEffect(() => {
    if (
      !selectedCourtId ||
      !matchingCourts.some((c) => c.id === selectedCourtId)
    ) {
      const firstActive = matchingCourts.find((c) => c.isActive) ?? matchingCourts[0];
      if (firstActive) {
        setSelectedCourtId(firstActive.id);
        setPlayersCount(Math.min(4, firstActive.maxPlayers));
      }
    }
  }, [matchingCourts, selectedCourtId]);

  const selectedCourt = courts.find((c) => c.id === selectedCourtId);
  const selectedVenue = venues.find((v) => v.id === selectedCourt?.venueId);

  const calendarDays = useMemo(() => {
    const list: { iso: string; weekday: string; dayNum: string; monthLabel: string }[] = [];
    for (let i = 0; i < 14; i++) {
      const offset = calendarBaseOffset + i;
      const d = new Date();
      d.setDate(d.getDate() + offset);
      list.push({
        iso: formatDateISO(offset),
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: String(d.getDate()).padStart(2, '0'),
        monthLabel: d.toLocaleDateString('en-US', { month: 'short' }),
      });
    }
    return list;
  }, [calendarBaseOffset]);

  const timeSlots = useMemo(() => {
    if (!selectedCourt) return [];
    return serviceContainer.bookingService.getCourtAvailability(
      selectedCourt.id,
      selectedDate,
    );
  }, [selectedCourt, selectedDate, bookings]);

  const selectedEquipment: EquipmentRentalItem[] = useMemo(() => {
    return sportInfo.equipmentOptions.filter((eq) =>
      selectedEquipmentIds.includes(eq.id),
    );
  }, [sportInfo, selectedEquipmentIds]);

  const totalPriceTnd = useMemo(() => {
    const courtRate = selectedCourt
      ? selectedCourt.calculateRentalPrice(durationMinutes)
      : 0;
    const eqRate = selectedEquipment.reduce((s, e) => s + e.priceTnd, 0);
    return Math.round((courtRate + eqRate) * 100) / 100;
  }, [selectedCourt, durationMinutes, selectedEquipment]);

  const canConfirmDuration = useMemo(() => {
    if (!selectedCourt || !selectedTime) return false;
    return serviceContainer.bookingService.canFitDuration(
      selectedCourt.id,
      selectedDate,
      selectedTime,
      durationMinutes,
    );
  }, [selectedCourt, selectedDate, selectedTime, durationMinutes, bookings]);

  const handleToggleEquipment = (id: string) => {
    setSelectedEquipmentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleConfirmBooking = () => {
    setErrorMsg('');
    if (!selectedCourt || !selectedTime) {
      setErrorMsg('Please pick an available court and time slot.');
      return;
    }

    const extraNames = teammateInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const booking = createBooking({
        courtId: selectedCourt.id,
        date: selectedDate,
        startTime: selectedTime,
        durationMinutes,
        playersCount,
        participants: [currentPlayer.name, ...extraNames],
        equipment: selectedEquipment,
        paymentMethod,
      });
      setConfirmedBooking(booking);
      setStep(5);
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Unable to complete booking.');
    }
  };

  const resetForAnother = () => {
    setConfirmedBooking(null);
    setSelectedTime('');
    setSelectedEquipmentIds([]);
    setTeammateInput('');
    setStep(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Header & Stepper */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#F5F7F2]">
            Reserve Your Court
          </h2>
          <p className="text-sm text-[#8B9498]">
            Real-time campus slot availability across Tunis facilities
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STEPS.map((label, idx) => {
            const active = step === idx;
            const completed = step > idx || (confirmedBooking && idx === 5);
            return (
              <button
                key={label}
                type="button"
                disabled={idx === 5 && !confirmedBooking}
                onClick={() => {
                  if (idx < 5 && !confirmedBooking) setStep(idx);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                    : completed
                      ? 'bg-[#20262A] text-[#80B947]'
                      : 'bg-[#181D20] text-[#8B9498]'
                }`}
              >
                {idx + 1}. {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Confirmation Screen (Step 6) */}
      {step === 5 && confirmedBooking ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl bg-[#181D20] border border-[#C8FF42]/40 p-6 sm:p-8 max-w-3xl mx-auto space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div>
              <StatusText status="Booking Confirmed" tone="lime" />
              <h3 className="mt-2 text-2xl font-display font-bold text-[#F5F7F2]">
                {confirmedBooking.courtName}
              </h3>
              <p className="text-sm text-[#8B9498]">
                {confirmedBooking.venueName}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#8B9498]">Reference</p>
              <p className="text-lg font-mono font-bold text-[#C8FF42] tabular-nums">
                {confirmedBooking.reference}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 flex justify-center">
              <QrCodeVisual value={confirmedBooking.reference} size={148} />
            </div>
            <div className="md:col-span-8 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#8B9498]">Sport</p>
                <p className="mt-1 font-medium text-[#F5F7F2]">
                  {confirmedBooking.sport}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8B9498]">Date & Time</p>
                <p className="mt-1 font-mono font-medium tabular-nums text-[#F5F7F2]">
                  {confirmedBooking.date} · {confirmedBooking.startTime}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8B9498]">Duration</p>
                <p className="mt-1 font-mono tabular-nums text-[#F5F7F2]">
                  {confirmedBooking.durationMinutes} min
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8B9498]">Total Price</p>
                <p className="mt-1 font-mono font-semibold tabular-nums text-[#C8FF42]">
                  {confirmedBooking.totalPriceTnd} TND
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-[#8B9498]">Players</p>
                <p className="mt-1 text-[#F5F7F2]">
                  {confirmedBooking.participants.join(', ')}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => downloadBookingICS(confirmedBooking)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium hover:bg-white/[0.12] whitespace-nowrap"
              >
                <CalendarPlus className="h-4 w-4 text-[#C8FF42]" />
                <span>Add to Calendar</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="px-4 py-2.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold hover:bg-[#d6ff70] whitespace-nowrap"
              >
                View My Bookings
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={resetForAnother}
                className="text-xs text-[#8B9498] hover:text-[#F5F7F2]"
              >
                Book another court
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-xs font-medium text-[#C8FF42] hover:underline"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Wizard Area */}
          <div className="lg:col-span-8 rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-6">
            {/* Step 1: Choose Sport */}
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
                    Step 1 — Choose a sport
                  </h3>
                  <p className="text-xs text-[#8B9498]">
                    Pick your discipline to see matching courts and equipment
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SPORTS_CATALOG.map((sport) => {
                    const isSelected = selectedSport === sport.type;
                    return (
                      <button
                        key={sport.type}
                        type="button"
                        onClick={() => {
                          setSelectedSport(sport.type);
                          setSelectedTime('');
                          setSelectedEquipmentIds([]);
                        }}
                        className={`group text-left rounded-xl overflow-hidden border transition-colors ${
                          isSelected
                            ? 'border-[#C8FF42] bg-[#20262A]'
                            : 'border-white/[0.08] bg-[#13171A] hover:border-white/25'
                        }`}
                      >
                        <div className="h-32 relative overflow-hidden">
                          <SportVisual
                            src={sport.imageUrl}
                            alt={sport.type}
                            label={sport.type}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#13171A] via-transparent to-transparent" />
                        </div>
                        <div className="p-4 flex items-center justify-between">
                          <div>
                            <p className="font-display font-semibold text-[#F5F7F2]">
                              {sport.type}
                            </p>
                            <p className="text-xs text-[#8B9498] mt-0.5">
                              {sport.playersPerMatch}
                            </p>
                          </div>
                          {isSelected && (
                            <span className="h-6 w-6 rounded-full bg-[#C8FF42] text-[#0B0D0F] flex items-center justify-center">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Venue & Court */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
                      Step 2 — Choose a venue and court
                    </h3>
                    <p className="text-xs text-[#8B9498]">
                      Showing {selectedSport} courts across campus venues
                    </p>
                  </div>
                  <select
                    value={selectedVenueId}
                    onChange={(e) => setSelectedVenueId(e.target.value)}
                    className="rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-xs text-[#F5F7F2]"
                  >
                    <option value="ALL">All Campus Venues</option>
                    {venues.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  {matchingCourts.map((court) => {
                    const venue = venues.find((v) => v.id === court.venueId);
                    const isSelected = selectedCourtId === court.id;
                    return (
                      <button
                        key={court.id}
                        type="button"
                        disabled={!court.isActive}
                        onClick={() => {
                          setSelectedCourtId(court.id);
                          setSelectedTime('');
                          setPlayersCount(Math.min(4, court.maxPlayers));
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          !court.isActive
                            ? 'opacity-50 cursor-not-allowed bg-[#13171A] border-white/[0.06]'
                            : isSelected
                              ? 'bg-[#20262A] border-[#C8FF42]'
                              : 'bg-[#13171A] border-white/[0.08] hover:border-white/25'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-display font-semibold text-[#F5F7F2]">
                              {court.name}
                            </p>
                            {!court.isActive && (
                              <StatusText status="Maintenance" tone="danger" />
                            )}
                          </div>
                          <p className="text-xs text-[#8B9498] flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#80B947]" />
                            <span>
                              {venue?.name} · {court.environment} ·{' '}
                              {court.surfaceType}
                            </span>
                          </p>
                        </div>
                        <div className="text-left sm:text-right shrink-0">
                          <p className="text-base font-mono font-bold text-[#C8FF42] tabular-nums">
                            {court.pricePerHour} TND/h
                          </p>
                          <p className="text-xs text-[#8B9498] tabular-nums">
                            Up to {court.maxPlayers} players
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3: Select Date */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
                      Step 3 — Select date
                    </h3>
                    <p className="text-xs text-[#8B9498]">
                      Navigate days and choose your match day
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={calendarBaseOffset <= 0}
                      onClick={() =>
                        setCalendarBaseOffset((o) => Math.max(0, o - 7))
                      }
                      className="p-2 rounded-lg bg-[#13171A] border border-white/[0.08] text-[#F5F7F2] disabled:opacity-40"
                      aria-label="Previous week"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalendarBaseOffset((o) => o + 7)}
                      className="p-2 rounded-lg bg-[#13171A] border border-white/[0.08] text-[#F5F7F2]"
                      aria-label="Next week"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
                  {calendarDays.map((day) => {
                    const active = selectedDate === day.iso;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => {
                          setSelectedDate(day.iso);
                          setSelectedTime('');
                        }}
                        className={`p-3 rounded-xl border text-center transition-colors ${
                          active
                            ? 'bg-[#C8FF42] text-[#0B0D0F] border-[#C8FF42]'
                            : 'bg-[#13171A] text-[#F5F7F2] border-white/[0.08] hover:border-white/25'
                        }`}
                      >
                        <p
                          className={`text-xs ${
                            active ? 'text-[#0B0D0F]/80' : 'text-[#8B9498]'
                          }`}
                        >
                          {day.weekday}
                        </p>
                        <p className="mt-1 text-xl font-display font-bold tabular-nums">
                          {day.dayNum}
                        </p>
                        <p
                          className={`text-[11px] ${
                            active ? 'text-[#0B0D0F]/80' : 'text-[#8B9498]'
                          }`}
                        >
                          {day.monthLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Time Slot */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
                      Step 4 — Choose a time slot
                    </h3>
                    <p className="text-xs text-[#8B9498]">
                      {selectedCourt?.name} · {selectedDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#8B9498]">
                    <span>Available</span>
                    <span className="text-[#C8FF42] font-medium">Selected</span>
                    <span className="opacity-50">Booked</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                  {timeSlots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          !slot.available
                            ? 'bg-[#13171A]/60 border-white/[0.04] text-[#8B9498]/40 cursor-not-allowed'
                            : isSelected
                              ? 'bg-[#C8FF42] border-[#C8FF42] text-[#0B0D0F]'
                              : 'bg-[#13171A] border-white/[0.08] text-[#F5F7F2] hover:border-[#C8FF42]/50'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold tabular-nums">
                          {slot.time}
                        </p>
                        <p
                          className={`mt-1 text-[11px] ${
                            isSelected
                              ? 'text-[#0B0D0F] font-semibold'
                              : slot.available
                                ? 'text-[#80B947]'
                                : 'text-[#8B9498]/50'
                          }`}
                        >
                          {slot.available
                            ? isSelected
                              ? 'Selected'
                              : 'Available'
                            : 'Booked'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 5: Booking Details */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
                    Step 5 — Match details & equipment
                  </h3>
                  <p className="text-xs text-[#8B9498]">
                    Customize duration, roster, rental gear, and payment method
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#8B9498] mb-2">
                      Duration
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[60, 90, 120].map((mins) => {
                        const fits =
                          selectedCourt && selectedTime
                            ? serviceContainer.bookingService.canFitDuration(
                                selectedCourt.id,
                                selectedDate,
                                selectedTime,
                                mins,
                              )
                            : true;
                        const active = durationMinutes === mins;
                        return (
                          <button
                            key={mins}
                            type="button"
                            disabled={!fits}
                            onClick={() => setDurationMinutes(mins)}
                            className={`py-2.5 rounded-xl border text-xs font-mono font-semibold tabular-nums ${
                              !fits
                                ? 'opacity-40 cursor-not-allowed bg-[#13171A] border-white/[0.05] text-[#8B9498]'
                                : active
                                  ? 'bg-[#C8FF42] text-[#0B0D0F] border-[#C8FF42]'
                                  : 'bg-[#13171A] text-[#F5F7F2] border-white/[0.08]'
                            }`}
                          >
                            {mins} min
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#8B9498] mb-2">
                      Number of players (max {selectedCourt?.maxPlayers ?? 4})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={selectedCourt?.maxPlayers ?? 14}
                      value={playersCount}
                      onChange={(e) => setPlayersCount(Number(e.target.value))}
                      className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2.5 text-sm font-mono tabular-nums text-[#F5F7F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#8B9498] mb-2">
                    Teammates or opponents (optional, comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Amira Ben Salem, Mehdi Trabelsi"
                    value={teammateInput}
                    onChange={(e) => setTeammateInput(e.target.value)}
                    className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3.5 py-2.5 text-sm text-[#F5F7F2] placeholder:text-[#8B9498]/60"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#8B9498] mb-2">
                    Equipment rental
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {sportInfo.equipmentOptions.map((item) => {
                      const checked = selectedEquipmentIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleToggleEquipment(item.id)}
                          className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                            checked
                              ? 'bg-[#20262A] border-[#C8FF42]'
                              : 'bg-[#13171A] border-white/[0.08]'
                          }`}
                        >
                          <span className="text-xs font-medium text-[#F5F7F2]">
                            {item.name}
                          </span>
                          <span className="text-xs font-mono text-[#C8FF42] tabular-nums shrink-0">
                            +{item.priceTnd} TND
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#8B9498] mb-2">
                    Payment method
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {Object.values(PaymentMethod).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors ${
                          paymentMethod === method
                            ? 'bg-[#20262A] border-[#C8FF42] text-[#C8FF42]'
                            : 'bg-[#13171A] border-white/[0.08] text-[#F5F7F2]'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">
                    {errorMsg}
                  </p>
                )}
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="px-4 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium disabled:opacity-40"
              >
                Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  disabled={
                    (step === 1 && !selectedCourtId) ||
                    (step === 3 && !selectedTime)
                  }
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="px-5 py-2.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold disabled:opacity-40 hover:bg-[#d6ff70]"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canConfirmDuration}
                  onClick={handleConfirmBooking}
                  className="px-5 py-2.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold disabled:opacity-40 hover:bg-[#d6ff70]"
                >
                  Confirm Booking · {totalPriceTnd} TND
                </button>
              )}
            </div>
          </div>

          {/* Live Booking Summary Sidebar */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-5 lg:sticky lg:top-24">
            <div>
              <p className="text-xs font-medium text-[#C8FF42]">
                Reservation Summary
              </p>
              <h3 className="mt-1 text-lg font-display font-semibold text-[#F5F7F2]">
                {selectedCourt?.name ?? 'Select a court'}
              </h3>
              <p className="text-xs text-[#8B9498]">
                {selectedVenue?.name ?? 'Tunis Campus Network'}
              </p>
            </div>

            <div className="space-y-3 py-4 border-y border-white/[0.08] text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#8B9498]">Sport</span>
                <span className="font-medium text-[#F5F7F2]">{selectedSport}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B9498]">Date</span>
                <span className="font-mono tabular-nums text-[#F5F7F2]">
                  {selectedDate}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B9498]">Time</span>
                <span className="font-mono tabular-nums text-[#F5F7F2]">
                  {selectedTime || 'Not selected'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B9498] flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Duration
                </span>
                <span className="font-mono tabular-nums text-[#F5F7F2]">
                  {durationMinutes} min
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B9498] flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Players
                </span>
                <span className="font-mono tabular-nums text-[#F5F7F2]">
                  {playersCount}
                </span>
              </div>
              {selectedEquipment.length > 0 && (
                <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
                  {selectedEquipment.map((eq) => (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-[#8B9498]">{eq.name}</span>
                      <span className="font-mono tabular-nums text-[#F5F7F2]">
                        {eq.priceTnd} TND
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#8B9498]">Total</span>
              <span className="text-2xl font-display font-bold font-mono tabular-nums text-[#C8FF42]">
                {totalPriceTnd} TND
              </span>
            </div>
          </aside>
        </div>
      )}
    </motion.div>
  );
};
