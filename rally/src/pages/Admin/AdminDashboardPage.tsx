import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Search } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Modal } from '../../components/ui/Modal';
import { StatusText } from '../../components/ui/StatusText';
import { useRally } from '../../context/RallyContext';
import { formatDateISO } from '../../data/seedData';
import { Court } from '../../domain/entities/Court';
import { MenuItem } from '../../domain/entities/Food';
import {
  BookingStatus,
  CourtEnvironment,
  FoodCategory,
  OrderStatus,
  SportType,
} from '../../domain/enums';
import { serviceContainer } from '../../services/ServiceContainer';
import { AnalyticsRange } from '../../services/analytics/AnalyticsService';

type AdminTab = 'analytics' | 'courts' | 'bookings' | 'food' | 'players';

export const AdminDashboardPage: React.FC = () => {
  const {
    bookings,
    courts,
    venues,
    menuItems,
    orders,
    players,
    addCourt,
    updateCourt,
    adminUpdateBookingStatus,
    setOrderStatus,
    saveMenuItem,
    deleteMenuItem,
    togglePlayerSuspension,
  } = useRally();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [range, setRange] = useState<AnalyticsRange>('7D');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingSportFilter, setBookingSportFilter] = useState('ALL');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [playerSearch, setPlayerSearch] = useState('');

  // Add Court modal
  const [courtModalOpen, setCourtModalOpen] = useState(false);
  const [newCourtName, setNewCourtName] = useState('');
  const [newCourtSport, setNewCourtSport] = useState<SportType>(SportType.PADEL);
  const [newCourtVenue, setNewCourtVenue] = useState(venues[0]?.id ?? 'ven-urbain');
  const [newCourtEnv, setNewCourtEnv] = useState<CourtEnvironment>(
    CourtEnvironment.OUTDOOR,
  );
  const [newCourtPrice, setNewCourtPrice] = useState(35);

  // Add Menu Item modal
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState(8);
  const [newItemStock, setNewItemStock] = useState(25);
  const [newItemCat, setNewItemCat] = useState<FoodCategory>(FoodCategory.SNACKS);

  const today = formatDateISO(0);

  const kpis = useMemo(
    () => serviceContainer.analyticsService.getKpiSummary(today),
    [bookings, courts, orders, players, today],
  );

  const revenueSeries = useMemo(
    () => serviceContainer.analyticsService.getBookingsAndRevenueSeries(range),
    [range],
  );

  const popularSports = useMemo(
    () => serviceContainer.analyticsService.getSportPopularity(),
    [bookings],
  );

  const hourlyOccupancy = useMemo(
    () => serviceContainer.analyticsService.getHourlyOccupancy(),
    [],
  );

  const foodSales = useMemo(
    () => serviceContainer.analyticsService.getFoodSalesByCategory(),
    [orders],
  );

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (bookingSportFilter !== 'ALL' && b.sport !== bookingSportFilter) {
        return false;
      }
      if (bookingStatusFilter !== 'ALL' && b.status !== bookingStatusFilter) {
        return false;
      }
      if (
        bookingSearch &&
        !`${b.reference} ${b.playerName} ${b.courtName}`
          .toLowerCase()
          .includes(bookingSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, bookingSportFilter, bookingStatusFilter, bookingSearch]);

  const filteredPlayers = useMemo(() => {
    return players.filter(
      (p) =>
        !playerSearch ||
        `${p.name} ${p.email} ${p.campus}`
          .toLowerCase()
          .includes(playerSearch.toLowerCase()),
    );
  }, [players, playerSearch]);

  const handleAddCourt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourtName.trim()) return;
    addCourt(
      new Court({
        id: `crt-${Date.now()}`,
        name: newCourtName.trim(),
        sport: newCourtSport,
        venueId: newCourtVenue,
        environment: newCourtEnv,
        surfaceType: 'Pro Campus Surface',
        pricePerHour: Number(newCourtPrice),
        isActive: true,
        maxPlayers: newCourtSport === SportType.FOOTBALL ? 12 : 4,
      }),
    );
    setNewCourtName('');
    setCourtModalOpen(false);
  };

  const handleAddMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    saveMenuItem(
      new MenuItem({
        id: `menu-${Date.now()}`,
        name: newItemName.trim(),
        description: newItemDesc.trim() || 'Freshly prepared campus fuel.',
        priceTnd: Number(newItemPrice),
        category: newItemCat,
        prepMinutes: 5,
        calories: 240,
        stock: Number(newItemStock),
        accentTag: 'Campus Special',
      }),
    );
    setNewItemName('');
    setNewItemDesc('');
    setMenuModalOpen(false);
  };

  const tooltipStyle = {
    backgroundColor: '#20262A',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    fontSize: '12px',
    color: '#F5F7F2',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Header + Management Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#F5F7F2]">
            Campus Operations Console
          </h2>
          <p className="text-sm text-[#8B9498]">
            Real-time facility utilization, bookings, F&amp;B orders, and athlete directory
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'analytics', label: 'Analytics' },
            { id: 'courts', label: 'Courts' },
            { id: 'bookings', label: 'Bookings' },
            { id: 'food', label: 'F&B Orders' },
            { id: 'players', label: 'Players' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as AdminTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                tab === item.id
                  ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                  : 'bg-[#181D20] text-[#8B9498] border border-white/[0.08] hover:text-[#F5F7F2]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Bookings today', value: kpis.bookingsToday, accent: false },
          {
            label: 'Revenue today',
            value: `${kpis.revenueTodayTnd} TND`,
            accent: true,
          },
          {
            label: 'Court occupancy',
            value: `${kpis.occupancyRatePct}%`,
            accent: false,
          },
          { label: 'Active players', value: kpis.activePlayers, accent: false },
          { label: 'Total matches', value: kpis.totalMatches, accent: false },
          {
            label: 'Cancellations',
            value: kpis.pendingCancellations,
            accent: false,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl bg-[#181D20] border border-white/[0.08] p-4"
          >
            <p className="text-xs text-[#8B9498]">{kpi.label}</p>
            <p
              className={`mt-1.5 text-xl font-display font-bold font-mono tabular-nums ${
                kpi.accent ? 'text-[#C8FF42]' : 'text-[#F5F7F2]'
              }`}
            >
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Tab 1: Analytics */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Performance &amp; Utilization
            </h3>
            <div className="inline-flex p-1 rounded-xl bg-[#181D20] border border-white/[0.08]">
              {(['7D', '30D', 'SEMESTER'] as AnalyticsRange[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium ${
                    range === r
                      ? 'bg-[#20262A] text-[#C8FF42]'
                      : 'text-[#8B9498] hover:text-[#F5F7F2]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue & Bookings Over Time */}
            <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
              <div>
                <h4 className="text-sm font-display font-semibold text-[#F5F7F2]">
                  Court &amp; F&amp;B Revenue (TND)
                </h4>
                <p className="text-xs text-[#8B9498]">
                  Combined facility revenue progression
                </p>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueSeries}>
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.06)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8B9498', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8B9498', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="revenueTnd"
                      name="Court Revenue (TND)"
                      stroke="#C8FF42"
                      fill="#C8FF42"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="foodTnd"
                      name="F&B Revenue (TND)"
                      stroke="#80B947"
                      fill="#80B947"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Hourly Occupancy */}
            <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
              <div>
                <h4 className="text-sm font-display font-semibold text-[#F5F7F2]">
                  Peak Hours &amp; Court Occupancy (%)
                </h4>
                <p className="text-xs text-[#8B9498]">
                  Hourly utilization across all campus courts
                </p>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyOccupancy}>
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.06)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="hour"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8B9498', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8B9498', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar
                      dataKey="occupancy"
                      name="Occupancy %"
                      fill="#C8FF42"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Popular Sports */}
            <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
              <div>
                <h4 className="text-sm font-display font-semibold text-[#F5F7F2]">
                  Most Popular Sports
                </h4>
                <p className="text-xs text-[#8B9498]">
                  Total reservations by discipline
                </p>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={popularSports} layout="vertical">
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.06)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8B9498', fontSize: 11 }}
                    />
                    <YAxis
                      dataKey="sport"
                      type="category"
                      axisLine={false}
                      tickLine={false}
                      width={80}
                      tick={{ fill: '#F5F7F2', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar
                      dataKey="bookings"
                      name="Bookings"
                      fill="#80B947"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* F&B Sales */}
            <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
              <div>
                <h4 className="text-sm font-display font-semibold text-[#F5F7F2]">
                  Food &amp; Beverage Sales (TND)
                </h4>
                <p className="text-xs text-[#8B9498]">
                  Pre-order revenue by menu category
                </p>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={foodSales}>
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.06)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="category"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8B9498', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8B9498', fontSize: 11 }}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar
                      dataKey="revenueTnd"
                      name="Revenue (TND)"
                      fill="#C8FF42"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Court Management */}
      {tab === 'courts' && (
        <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
                Court Inventory &amp; Pricing
              </h3>
              <p className="text-xs text-[#8B9498]">
                Manage active courts, hourly TND rates, and maintenance windows
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCourtModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Court</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#8B9498]">
                  <th className="py-3 px-6 font-medium">Court</th>
                  <th className="py-3 px-3 font-medium">Sport</th>
                  <th className="py-3 px-3 font-medium">Environment</th>
                  <th className="py-3 px-3 font-medium text-right">Rate (TND/h)</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {courts.map((court) => {
                  const venue = venues.find((v) => v.id === court.venueId);
                  return (
                    <tr key={court.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-[#F5F7F2] text-sm">
                          {court.name}
                        </p>
                        <p className="text-[#8B9498]">{venue?.name}</p>
                      </td>
                      <td className="py-3.5 px-3 text-[#F5F7F2]">
                        {court.sport}
                      </td>
                      <td className="py-3.5 px-3 text-[#8B9498]">
                        {court.environment}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <input
                          type="number"
                          min={5}
                          value={court.pricePerHour}
                          onChange={(e) =>
                            updateCourt(
                              new Court({
                                ...court,
                                pricePerHour: Number(e.target.value),
                              }),
                            )
                          }
                          className="w-20 text-right rounded-lg bg-[#13171A] border border-white/[0.1] px-2 py-1 font-mono tabular-nums text-[#F5F7F2]"
                        />
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusText
                          status={court.isActive ? 'Active' : 'Maintenance'}
                          tone={court.isActive ? 'lime' : 'danger'}
                        />
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            updateCourt(
                              new Court({
                                ...court,
                                isActive: !court.isActive,
                              }),
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#20262A] text-[#F5F7F2] hover:bg-white/[0.1]"
                        >
                          {court.isActive ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Booking Management */}
      {tab === 'bookings' && (
        <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              All Campus Bookings
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-[#8B9498] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search ref, player..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="rounded-xl bg-[#13171A] border border-white/[0.08] pl-8 pr-3 py-1.5 text-xs text-[#F5F7F2]"
                />
              </div>
              <select
                value={bookingSportFilter}
                onChange={(e) => setBookingSportFilter(e.target.value)}
                className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-1.5 text-xs text-[#F5F7F2]"
              >
                <option value="ALL">All Sports</option>
                {Object.values(SportType).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-1.5 text-xs text-[#F5F7F2]"
              >
                <option value="ALL">All Statuses</option>
                {Object.values(BookingStatus).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#8B9498]">
                  <th className="py-3 px-6 font-medium">Reference</th>
                  <th className="py-3 px-3 font-medium">Player</th>
                  <th className="py-3 px-3 font-medium">Court</th>
                  <th className="py-3 px-3 font-medium">Schedule</th>
                  <th className="py-3 px-3 font-medium text-right">Amount</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-6 font-mono text-[#C8FF42] tabular-nums">
                      {b.reference}
                    </td>
                    <td className="py-3.5 px-3 text-[#F5F7F2] font-medium">
                      {b.playerName}
                    </td>
                    <td className="py-3.5 px-3 text-[#8B9498]">
                      {b.courtName} ({b.sport})
                    </td>
                    <td className="py-3.5 px-3 font-mono tabular-nums text-[#F5F7F2]">
                      {b.date} · {b.startTime}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#F5F7F2]">
                      {b.totalPriceTnd} TND
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusText status={b.status} />
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          adminUpdateBookingStatus(
                            b.id,
                            e.target.value as BookingStatus,
                          )
                        }
                        className="rounded-lg bg-[#13171A] border border-white/[0.1] px-2 py-1 text-xs text-[#F5F7F2]"
                      >
                        {Object.values(BookingStatus).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: F&B Management */}
      {tab === 'food' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Active Pre-Orders Queue
            </h3>
            <div className="divide-y divide-white/[0.06]">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-mono font-bold text-[#C8FF42] tabular-nums">
                      {order.orderNumber} · {order.totalTnd} TND
                    </p>
                    <p className="text-sm font-medium text-[#F5F7F2]">
                      {order.playerName} · Pickup {order.pickupTime}
                    </p>
                    <p className="text-xs text-[#8B9498]">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(', ')}
                    </p>
                  </div>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      setOrderStatus(order.id, e.target.value as OrderStatus)
                    }
                    className="rounded-lg bg-[#13171A] border border-white/[0.1] px-2.5 py-1.5 text-xs text-[#F5F7F2]"
                  >
                    {Object.values(OrderStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
                Menu Catalog &amp; Stock
              </h3>
              <button
                type="button"
                onClick={() => setMenuModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Product</span>
              </button>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#F5F7F2]">{item.name}</p>
                    <p className="text-[#8B9498] font-mono tabular-nums">
                      {item.priceTnd} TND · {item.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      value={item.stock}
                      onChange={(e) =>
                        saveMenuItem(
                          new MenuItem({
                            ...item,
                            stock: Number(e.target.value),
                          }),
                        )
                      }
                      className="w-16 text-right rounded-lg bg-[#13171A] border border-white/[0.1] px-2 py-1 font-mono tabular-nums text-[#F5F7F2]"
                    />
                    <button
                      type="button"
                      onClick={() => deleteMenuItem(item.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#20262A] text-rose-400 hover:bg-rose-500/20"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Player Management */}
      {tab === 'players' && (
        <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Registered Campus Athletes
            </h3>
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#8B9498] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search athletes..."
                value={playerSearch}
                onChange={(e) => setPlayerSearch(e.target.value)}
                className="rounded-xl bg-[#13171A] border border-white/[0.08] pl-8 pr-3 py-1.5 text-xs text-[#F5F7F2]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#8B9498]">
                  <th className="py-3 px-6 font-medium">Athlete</th>
                  <th className="py-3 px-3 font-medium">Campus</th>
                  <th className="py-3 px-3 font-medium">Primary Sport</th>
                  <th className="py-3 px-3 font-medium text-right">Matches</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {filteredPlayers.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-6">
                      <p className="font-semibold text-[#F5F7F2] text-sm">
                        {p.name}
                      </p>
                      <p className="text-[#8B9498]">{p.email}</p>
                    </td>
                    <td className="py-3.5 px-3 text-[#8B9498]">{p.campus}</td>
                    <td className="py-3.5 px-3 text-[#F5F7F2]">
                      {p.getPrimarySport()} ({p.skillLevel})
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#F5F7F2]">
                      {p.matchesPlayed}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusText
                        status={p.isSuspended ? 'Suspended' : 'Active'}
                        tone={p.isSuspended ? 'danger' : 'lime'}
                      />
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => togglePlayerSuspension(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#20262A] text-[#F5F7F2] hover:bg-white/[0.1]"
                      >
                        {p.isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Court Modal */}
      <Modal
        open={courtModalOpen}
        onClose={() => setCourtModalOpen(false)}
        title="Add New Campus Court"
      >
        <form onSubmit={handleAddCourt} className="space-y-4">
          <div>
            <label className="block text-xs text-[#8B9498] mb-1.5">
              Court Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Court E — Rooftop Padel"
              value={newCourtName}
              onChange={(e) => setNewCourtName(e.target.value)}
              className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Sport
              </label>
              <select
                value={newCourtSport}
                onChange={(e) => setNewCourtSport(e.target.value as SportType)}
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
                Venue
              </label>
              <select
                value={newCourtVenue}
                onChange={(e) => setNewCourtVenue(e.target.value)}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Environment
              </label>
              <select
                value={newCourtEnv}
                onChange={(e) =>
                  setNewCourtEnv(e.target.value as CourtEnvironment)
                }
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
              >
                {Object.values(CourtEnvironment).map((env) => (
                  <option key={env} value={env}>
                    {env}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Price (TND/hour)
              </label>
              <input
                type="number"
                min={5}
                value={newCourtPrice}
                onChange={(e) => setNewCourtPrice(Number(e.target.value))}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm font-mono text-[#F5F7F2]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCourtModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
            >
              Save Court
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Menu Product Modal */}
      <Modal
        open={menuModalOpen}
        onClose={() => setMenuModalOpen(false)}
        title="Add F&B Product"
      >
        <form onSubmit={handleAddMenuItem} className="space-y-4">
          <div>
            <label className="block text-xs text-[#8B9498] mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Isotonic Berry Mix"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#8B9498] mb-1.5">
              Description
            </label>
            <input
              type="text"
              value={newItemDesc}
              onChange={(e) => setNewItemDesc(e.target.value)}
              className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Price (TND)
              </label>
              <input
                type="number"
                min={1}
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(Number(e.target.value))}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm font-mono text-[#F5F7F2]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Stock
              </label>
              <input
                type="number"
                min={0}
                value={newItemStock}
                onChange={(e) => setNewItemStock(Number(e.target.value))}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm font-mono text-[#F5F7F2]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Category
              </label>
              <select
                value={newItemCat}
                onChange={(e) => setNewItemCat(e.target.value as FoodCategory)}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.1] px-3 py-2 text-sm text-[#F5F7F2]"
              >
                {Object.values(FoodCategory)
                  .filter((c) => c !== FoodCategory.ALL)
                  .map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMenuModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold"
            >
              Add Product
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};
