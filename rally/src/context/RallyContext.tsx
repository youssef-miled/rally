import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Booking } from '../domain/entities/Booking';
import { Court, Venue } from '../domain/entities/Court';
import { MenuItem, Order } from '../domain/entities/Food';
import { MatchRequest } from '../domain/entities/Match';
import { Administrator, Player } from '../domain/entities/User';
import {
  BookingStatus,
  MatchRequestStatus,
  MatchmakingStrategyType,
  OrderStatus,
  SportType,
  UserRole,
} from '../domain/enums';
import { IDomainNotification, INotificationObserver } from '../domain/interfaces';
import { resetAllLocalStorage } from '../repositories/implementations/LocalStorageRepositories';
import { serviceContainer } from '../services/ServiceContainer';
import { CreateBookingRequest } from '../services/booking/BookingService';
import { CartEntry } from '../services/food/FoodOrderService';

const CART_KEY = 'rally_cart_v1';
const STRATEGY_KEY = 'rally_strategy_v1';

interface RallyContextValue {
  currentPlayer: Player;
  adminUser: Administrator;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;

  bookings: Booking[];
  courts: Court[];
  venues: Venue[];
  players: Player[];
  menuItems: MenuItem[];
  orders: Order[];
  matchRequests: MatchRequest[];

  strategyType: MatchmakingStrategyType;
  setStrategyType: (strategy: MatchmakingStrategyType) => void;

  cart: CartEntry[];
  addToCart: (item: MenuItem) => void;
  updateCartQty: (menuItemId: string, delta: number) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;

  notifications: IDomainNotification[];
  toasts: IDomainNotification[];
  dismissToast: (id: string) => void;
  markNotificationsRead: () => void;

  createBooking: (req: Omit<CreateBookingRequest, 'player'>) => Booking;
  cancelBooking: (bookingId: string) => void;
  adminUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  addCourt: (court: Court) => void;
  updateCourt: (court: Court) => void;

  sendMatchRequest: (params: {
    toPlayer: Player;
    sport: SportType;
    proposedDate: string;
    proposedTime: string;
    message: string;
  }) => MatchRequest;
  respondToMatchRequest: (
    requestId: string,
    status: MatchRequestStatus.ACCEPTED | MatchRequestStatus.DECLINED,
  ) => void;

  placeFoodOrder: (params: {
    pickupTime: string;
    pickupLocation: string;
    linkedBookingRef?: string;
    notes?: string;
  }) => Order;
  advanceOrderStatus: (orderId: string) => void;
  setOrderStatus: (orderId: string, status: OrderStatus) => void;
  saveMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (id: string) => void;

  updateProfile: (updated: Player) => void;
  togglePlayerSuspension: (playerId: string) => void;
  resetDemoData: () => void;
  refreshAll: () => void;
}

const RallyContext = createContext<RallyContextValue | undefined>(undefined);

export const RallyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeRole, setActiveRole] = useState<UserRole>(UserRole.PLAYER);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(() =>
    serviceContainer.userService.getCurrentPlayer(),
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    serviceContainer.bookingService.getAllBookings(),
  );
  const [courts, setCourts] = useState<Court[]>(() =>
    serviceContainer.bookingService.getAllCourts(),
  );
  const [venues] = useState<Venue[]>(() =>
    serviceContainer.bookingService.getAllVenues(),
  );
  const [players, setPlayers] = useState<Player[]>(() =>
    serviceContainer.userService.getAllPlayers(),
  );
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() =>
    serviceContainer.foodOrderService.getMenu(),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    serviceContainer.foodOrderService.getAllOrders(),
  );
  const [matchRequests, setMatchRequests] = useState<MatchRequest[]>(() =>
    serviceContainer.matchmakingService.getAllMatchRequests(),
  );
  const [strategyType, setStrategyTypeState] = useState<MatchmakingStrategyType>(
    () => {
      const saved = localStorage.getItem(STRATEGY_KEY) as MatchmakingStrategyType | null;
      const initial = saved ?? MatchmakingStrategyType.SKILL_BASED;
      serviceContainer.matchmakingService.setStrategy(initial);
      return initial;
    },
  );
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as { id: string; quantity: number }[];
      const menu = serviceContainer.foodOrderService.getMenu();
      return parsed
        .map((entry) => {
          const item = menu.find((m) => m.id === entry.id);
          return item ? { item, quantity: entry.quantity } : null;
        })
        .filter((x): x is CartEntry => x !== null);
    } catch {
      return [];
    }
  });

  const [notifications, setNotifications] = useState<IDomainNotification[]>(() =>
    serviceContainer.notifications.getHistory(),
  );
  const [toasts, setToasts] = useState<IDomainNotification[]>([]);

  const refreshAll = useCallback(() => {
    setCurrentPlayer(serviceContainer.userService.getCurrentPlayer());
    setBookings(serviceContainer.bookingService.getAllBookings());
    setCourts(serviceContainer.bookingService.getAllCourts());
    setPlayers(serviceContainer.userService.getAllPlayers());
    setMenuItems(serviceContainer.foodOrderService.getMenu());
    setOrders(serviceContainer.foodOrderService.getAllOrders());
    setMatchRequests(serviceContainer.matchmakingService.getAllMatchRequests());
  }, []);

  // Subscribe to NotificationManager (Observer Pattern)
  useEffect(() => {
    const observer: INotificationObserver = {
      update: (notification) => {
        setNotifications(serviceContainer.notifications.getHistory());
        setToasts((prev) => [notification, ...prev].slice(0, 3));
        window.setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== notification.id));
        }, 4200);
      },
    };
    const unsubscribe = serviceContainer.notifications.subscribe(observer);
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      const compact = cart.map((c) => ({ id: c.item.id, quantity: c.quantity }));
      localStorage.setItem(CART_KEY, JSON.stringify(compact));
    } catch {
      // ignore storage failures
    }
  }, [cart]);

  const setStrategyType = useCallback((strategy: MatchmakingStrategyType) => {
    serviceContainer.matchmakingService.setStrategy(strategy);
    setStrategyTypeState(strategy);
    localStorage.setItem(STRATEGY_KEY, strategy);
  }, []);

  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id
            ? { ...c, quantity: Math.min(item.stock, c.quantity + 1) }
            : c,
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  }, []);

  const updateCartQty = useCallback((menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.item.id === menuItemId
            ? { ...c, quantity: Math.min(c.item.stock, c.quantity + delta) }
            : c,
        )
        .filter((c) => c.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((menuItemId: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== menuItemId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const markNotificationsRead = useCallback(() => {
    serviceContainer.notifications.markAllRead();
    setNotifications(serviceContainer.notifications.getHistory());
  }, []);

  const createBooking = useCallback(
    (req: Omit<CreateBookingRequest, 'player'>) => {
      const created = serviceContainer.bookingService.createBooking({
        ...req,
        player: currentPlayer,
      });
      refreshAll();
      return created;
    },
    [currentPlayer, refreshAll],
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      serviceContainer.bookingService.cancelBooking(bookingId);
      refreshAll();
    },
    [refreshAll],
  );

  const adminUpdateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus) => {
      serviceContainer.bookingService.adminUpdateStatus(bookingId, status);
      refreshAll();
    },
    [refreshAll],
  );

  const addCourt = useCallback(
    (court: Court) => {
      serviceContainer.bookingService.addCourt(court);
      refreshAll();
    },
    [refreshAll],
  );

  const updateCourt = useCallback(
    (court: Court) => {
      serviceContainer.bookingService.updateCourt(court);
      refreshAll();
    },
    [refreshAll],
  );

  const sendMatchRequest = useCallback(
    (params: {
      toPlayer: Player;
      sport: SportType;
      proposedDate: string;
      proposedTime: string;
      message: string;
    }) => {
      const created = serviceContainer.matchmakingService.sendMatchRequest({
        fromPlayer: currentPlayer,
        ...params,
      });
      refreshAll();
      return created;
    },
    [currentPlayer, refreshAll],
  );

  const respondToMatchRequest = useCallback(
    (
      requestId: string,
      status: MatchRequestStatus.ACCEPTED | MatchRequestStatus.DECLINED,
    ) => {
      serviceContainer.matchmakingService.respondToRequest(requestId, status);
      refreshAll();
    },
    [refreshAll],
  );

  const placeFoodOrder = useCallback(
    (params: {
      pickupTime: string;
      pickupLocation: string;
      linkedBookingRef?: string;
      notes?: string;
    }) => {
      const order = serviceContainer.foodOrderService.placeOrder({
        player: currentPlayer,
        cart,
        ...params,
      });
      setCart([]);
      refreshAll();
      return order;
    },
    [cart, currentPlayer, refreshAll],
  );

  const advanceOrderStatus = useCallback(
    (orderId: string) => {
      serviceContainer.foodOrderService.advanceOrderStatus(orderId);
      refreshAll();
    },
    [refreshAll],
  );

  const setOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      serviceContainer.foodOrderService.setOrderStatus(orderId, status);
      refreshAll();
    },
    [refreshAll],
  );

  const saveMenuItem = useCallback(
    (item: MenuItem) => {
      serviceContainer.foodOrderService.saveMenuItem(item);
      refreshAll();
    },
    [refreshAll],
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      serviceContainer.foodOrderService.deleteMenuItem(id);
      refreshAll();
    },
    [refreshAll],
  );

  const updateProfile = useCallback(
    (updated: Player) => {
      serviceContainer.userService.updatePlayerProfile(updated);
      refreshAll();
    },
    [refreshAll],
  );

  const togglePlayerSuspension = useCallback(
    (playerId: string) => {
      serviceContainer.userService.togglePlayerSuspension(playerId);
      refreshAll();
    },
    [refreshAll],
  );

  const resetDemoData = useCallback(() => {
    resetAllLocalStorage();
    setCart([]);
    refreshAll();
  }, [refreshAll]);

  return (
    <RallyContext.Provider
      value={{
        currentPlayer,
        adminUser: serviceContainer.userService.getAdministrator(),
        activeRole,
        setActiveRole,
        bookings,
        courts,
        venues,
        players,
        menuItems,
        orders,
        matchRequests,
        strategyType,
        setStrategyType,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        notifications,
        toasts,
        dismissToast,
        markNotificationsRead,
        createBooking,
        cancelBooking,
        adminUpdateBookingStatus,
        addCourt,
        updateCourt,
        sendMatchRequest,
        respondToMatchRequest,
        placeFoodOrder,
        advanceOrderStatus,
        setOrderStatus,
        saveMenuItem,
        deleteMenuItem,
        updateProfile,
        togglePlayerSuspension,
        resetDemoData,
        refreshAll,
      }}
    >
      {children}
    </RallyContext.Provider>
  );
};

export function useRally(): RallyContextValue {
  const ctx = useContext(RallyContext);
  if (!ctx) {
    throw new Error('useRally must be used within a RallyProvider');
  }
  return ctx;
}
