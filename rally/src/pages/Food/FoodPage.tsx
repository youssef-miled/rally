import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Coffee,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { SportVisual } from '../../components/ui/SportVisual';
import { StatusText } from '../../components/ui/StatusText';
import { useRally } from '../../context/RallyContext';
import { FOOD_HERO_IMAGE } from '../../data/seedData';
import { Order } from '../../domain/entities/Food';
import { BookingStatus, FoodCategory, OrderStatus } from '../../domain/enums';

const ORDER_STEPS = [
  OrderStatus.PLACED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.COMPLETED,
];

export const FoodPage: React.FC = () => {
  const {
    menuItems,
    cart,
    orders,
    bookings,
    currentPlayer,
    addToCart,
    updateCartQty,
    removeFromCart,
    placeFoodOrder,
    advanceOrderStatus,
  } = useRally();

  const [category, setCategory] = useState<FoodCategory>(FoodCategory.ALL);
  const [search, setSearch] = useState('');
  const [pickupTime, setPickupTime] = useState('18:45');
  const [pickupLocation, setPickupLocation] = useState(
    'INSAT Fuel Bar — Court A Counter',
  );
  const [linkedBookingRef, setLinkedBookingRef] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [latestOrder, setLatestOrder] = useState<Order | null>(
    () => orders.find((o) => o.playerId === currentPlayer.id) ?? orders[0] ?? null,
  );

  const upcomingMatches = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.playerId === currentPlayer.id &&
          b.status === BookingStatus.UPCOMING,
      ),
    [bookings, currentPlayer.id],
  );

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (category !== FoodCategory.ALL && item.category !== category) {
        return false;
      }
      if (
        search &&
        !`${item.name} ${item.description}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [menuItems, category, search]);

  const subtotalTnd = useMemo(
    () =>
      cart.reduce(
        (sum, entry) => sum + entry.item.priceTnd * entry.quantity,
        0,
      ),
    [cart],
  );

  const myOrders = useMemo(
    () => orders.filter((o) => o.playerId === currentPlayer.id),
    [orders, currentPlayer.id],
  );

  const activeTrackedOrder =
    myOrders.find((o) => o.id === latestOrder?.id) ?? myOrders[0] ?? null;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const created = placeFoodOrder({
      pickupTime,
      pickupLocation,
      linkedBookingRef,
      notes,
    });
    setLatestOrder(created);
    setNotes('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-8"
    >
      {/* Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#13171A] min-h-[200px] flex items-end">
        <SportVisual
          src={FOOD_HERO_IMAGE}
          alt="Campus fuel bar grilled chicken wrap, fresh orange juice, and protein shake"
          label="RALLY Fuel Bar"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F]/95 via-[#0B0D0F]/80 to-[#0B0D0F]/30" />
        <div className="relative z-10 p-6 sm:p-8 max-w-xl space-y-2">
          <p className="text-xs font-medium text-[#C8FF42]">
            Campus Fuel Bar · Pre-Order
          </p>
          <h2 className="text-3xl font-display font-bold text-[#F5F7F2]">
            Fuel your game.
          </h2>
          <p className="text-sm text-[#F5F7F2]/80">
            Order before your match. Pick it up when you&apos;re ready.
          </p>
        </div>
      </section>

      {/* Category Filter + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {Object.values(FoodCategory).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                category === cat
                  ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                  : 'bg-[#181D20] text-[#8B9498] border border-white/[0.08] hover:text-[#F5F7F2]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="h-4 w-4 text-[#8B9498] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-[#181D20] border border-white/[0.08] pl-9 pr-3 py-2 text-xs text-[#F5F7F2] placeholder:text-[#8B9498]"
          />
        </div>
      </div>

      {/* Menu Grid + Cart / Order Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Menu Items */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredMenu.map((item) => {
            const inCart = cart.find((c) => c.item.id === item.id);
            const outOfStock = item.stock <= 0;

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#181D20] border border-white/[0.08] overflow-hidden flex flex-col justify-between"
              >
                {item.imageUrl ? (
                  <div className="h-36 relative overflow-hidden">
                    <SportVisual
                      src={item.imageUrl}
                      alt={item.name}
                      label={item.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#181D20] via-transparent to-transparent" />
                  </div>
                ) : (
                  <div className="h-24 px-5 flex items-center justify-between bg-gradient-to-br from-[#20262A] to-[#13171A] border-b border-white/[0.06]">
                    <div>
                      <p className="text-xs font-medium text-[#80B947]">
                        {item.category}
                      </p>
                      <p className="text-xs text-[#8B9498] mt-0.5 tabular-nums">
                        {item.calories} kcal · {item.prepMinutes} min prep
                      </p>
                    </div>
                    <Coffee className="h-6 w-6 text-[#C8FF42]/70" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-semibold text-[#F5F7F2]">
                        {item.name}
                      </h3>
                      <span className="font-mono font-bold text-[#C8FF42] tabular-nums whitespace-nowrap">
                        {item.priceTnd} TND
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#8B9498] leading-relaxed">
                      {item.description}
                    </p>
                    <p className="mt-2 text-xs text-[#80B947]">
                      {item.accentTag} · {item.stock} in stock
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {inCart ? (
                      <div className="flex items-center gap-2 w-full justify-between bg-[#13171A] border border-white/[0.1] rounded-xl px-3 py-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, -1)}
                          className="p-1 text-[#8B9498] hover:text-[#F5F7F2]"
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-xs font-mono font-semibold tabular-nums">
                          {inCart.quantity} in cart
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 1)}
                          className="p-1 text-[#C8FF42]"
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => addToCart(item)}
                        className="w-full py-2 rounded-xl bg-[#20262A] text-[#F5F7F2] text-xs font-semibold hover:bg-[#C8FF42] hover:text-[#0B0D0F] disabled:opacity-40 transition-colors"
                      >
                        {outOfStock ? 'Sold Out' : 'Add to Order'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cart & Live Order Tracking */}
        <div className="lg:col-span-4 space-y-6">
          {/* Shopping Cart */}
          <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-[#F5F7F2] flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#C8FF42]" />
                <span>Your Order</span>
              </h3>
              <span className="text-xs font-mono text-[#8B9498] tabular-nums">
                {cart.reduce((s, c) => s + c.quantity, 0)} items
              </span>
            </div>

            {cart.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#8B9498]">
                Add drinks, wraps, or protein shakes from the menu to pre-order before your match.
              </p>
            ) : (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="divide-y divide-white/[0.06]">
                  {cart.map((entry) => (
                    <div
                      key={entry.item.id}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#F5F7F2] truncate">
                          {entry.item.name}
                        </p>
                        <p className="text-[#8B9498] font-mono tabular-nums">
                          {entry.item.priceTnd} TND × {entry.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.item.id, -1)}
                          className="p-1 rounded bg-[#13171A] text-[#8B9498]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.item.id, 1)}
                          className="p-1 rounded bg-[#13171A] text-[#F5F7F2]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.item.id)}
                          className="p-1 rounded text-[#8B9498] hover:text-rose-400"
                          aria-label={`Remove ${entry.item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-2 border-t border-white/[0.08]">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#8B9498] mb-1">
                        Pickup time
                      </label>
                      <input
                        type="time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-2.5 py-2 text-xs text-[#F5F7F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#8B9498] mb-1">
                        Link to match
                      </label>
                      <select
                        value={linkedBookingRef}
                        onChange={(e) => setLinkedBookingRef(e.target.value)}
                        className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-2.5 py-2 text-xs text-[#F5F7F2]"
                      >
                        <option value="">None</option>
                        {upcomingMatches.map((b) => (
                          <option key={b.id} value={b.reference}>
                            {b.reference} ({b.startTime})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#8B9498] mb-1">
                      Pickup counter
                    </label>
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-2.5 py-2 text-xs text-[#F5F7F2]"
                    >
                      <option value="INSAT Fuel Bar — Court A Counter">
                        INSAT Fuel Bar — Court A Counter
                      </option>
                      <option value="El Manar Hub — Main Desk">
                        El Manar Hub — Main Desk
                      </option>
                      <option value="Carthage Club — Lounge Terrace">
                        Carthage Club — Lounge Terrace
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#8B9498] mb-1">
                      Notes (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="No ice, extra protein scoop..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-xs text-[#F5F7F2]"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-white/[0.08] space-y-2 text-xs">
                  <div className="flex justify-between text-[#8B9498]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {subtotalTnd} TND
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[#F5F7F2]">
                    <span>Total</span>
                    <span className="font-mono text-[#C8FF42] tabular-nums">
                      {subtotalTnd} TND
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold hover:bg-[#d6ff70] transition-colors"
                >
                  Confirm Pre-Order · {subtotalTnd} TND
                </button>
              </form>
            )}
          </div>

          {/* Live Order Tracker */}
          {activeTrackedOrder && (
            <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-[#8B9498]">Active Order Tracking</p>
                  <h4 className="text-base font-mono font-bold text-[#F5F7F2] tabular-nums">
                    {activeTrackedOrder.orderNumber}
                  </h4>
                </div>
                <StatusText status={activeTrackedOrder.status} />
              </div>

              {/* Status Progression */}
              <div className="space-y-2">
                {ORDER_STEPS.map((st, idx) => {
                  const currentIdx = ORDER_STEPS.indexOf(
                    activeTrackedOrder.status,
                  );
                  const reached = idx <= currentIdx;
                  return (
                    <div
                      key={st}
                      className="flex items-center justify-between text-xs"
                    >
                      <span
                        className={`flex items-center gap-2 ${
                          reached ? 'text-[#F5F7F2] font-medium' : 'text-[#8B9498]/50'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${
                            reached ? 'text-[#C8FF42]' : 'text-[#8B9498]/30'
                          }`}
                        />
                        {st}
                      </span>
                      {idx === currentIdx && (
                        <span className="text-[11px] font-mono text-[#80B947]">
                          Current
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-white/[0.08] space-y-1 text-xs text-[#8B9498]">
                <p>
                  <span className="text-[#F5F7F2]">Pickup:</span>{' '}
                  {activeTrackedOrder.pickupTime} ·{' '}
                  {activeTrackedOrder.pickupLocation}
                </p>
                <p>
                  <span className="text-[#F5F7F2]">Est. prep:</span>{' '}
                  <span className="font-mono tabular-nums">
                    {activeTrackedOrder.estimatedPrepMinutes} min
                  </span>
                </p>
                <p>
                  <span className="text-[#F5F7F2]">Items:</span>{' '}
                  {activeTrackedOrder.items
                    .map((i) => `${i.quantity}× ${i.name}`)
                    .join(', ')}
                </p>
              </div>

              {activeTrackedOrder.status !== OrderStatus.COMPLETED && (
                <button
                  type="button"
                  onClick={() => advanceOrderStatus(activeTrackedOrder.id)}
                  className="w-full py-2 rounded-xl bg-[#20262A] text-[#C8FF42] text-xs font-medium hover:bg-white/[0.1] transition-colors"
                >
                  Simulate Next Preparation Stage
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
