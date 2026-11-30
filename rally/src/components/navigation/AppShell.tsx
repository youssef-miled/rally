import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  Coffee,
  LayoutDashboard,
  Menu,
  Network,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useRally } from '../../context/RallyContext';
import { UserRole } from '../../domain/enums';
import { PlayerAvatar } from '../ui/PlayerAvatar';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/book': 'Book a Court',
  '/players': 'Find Players',
  '/food': 'Food & Drinks',
  '/bookings': 'My Bookings',
  '/profile': 'Profile',
  '/admin': 'Admin Dashboard',
  '/architecture': 'System Architecture',
};

const PRIMARY_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/book', label: 'Book a Court', icon: CalendarPlus },
  { to: '/players', label: 'Find Players', icon: Users },
  { to: '/food', label: 'Food & Drinks', icon: Coffee },
  { to: '/bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/profile', label: 'Profile', icon: UserIcon },
];

const SYSTEM_NAV = [
  { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
  { to: '/architecture', label: 'System Architecture', icon: Network },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    currentPlayer,
    adminUser,
    activeRole,
    setActiveRole,
    cart,
    notifications,
    markNotificationsRead,
  } = useRally();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'RALLY';
  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const activeUser =
    activeRole === UserRole.ADMIN ? adminUser : currentPlayer;

  const handleOpenNotifs = () => {
    setNotifOpen((prev) => !prev);
    if (!notifOpen && unreadCount > 0) {
      markNotificationsRead();
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-[#F5F7F2] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#13171A] border-r border-white/[0.08] z-30">
        <div className="px-6 h-16 flex items-center justify-between border-b border-white/[0.08]">
          <NavLink
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <rect width="24" height="24" rx="6" fill="#C8FF42" />
              <path
                d="M7 17V7H12.5C14.7 7 16 8.2 16 10.1C16 11.7 15.1 12.7 13.6 13.1L16.5 17H13.7L11.2 13.4H9.4V17H7ZM9.4 11.4H12.2C13.2 11.4 13.7 10.9 13.7 10.1C13.7 9.3 13.2 8.9 12.2 8.9H9.4V11.4Z"
                fill="#0B0D0F"
              />
            </svg>
            <span className="font-display text-lg font-bold tracking-tight text-[#F5F7F2]">
              RALLY
            </span>
          </NavLink>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                        : 'text-[#8B9498] hover:text-[#F5F7F2] hover:bg-white/[0.04]'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.to === '/food' && cartCount > 0 && (
                    <span className="font-mono text-xs tabular-nums opacity-80">
                      {cartCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/[0.08] space-y-1">
            <p className="px-3 pb-1.5 text-xs font-medium text-[#8B9498]">
              Campus Operations
            </p>
            {SYSTEM_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#20262A] text-[#C8FF42] border border-[#C8FF42]/30'
                        : 'text-[#8B9498] hover:text-[#F5F7F2] hover:bg-white/[0.04]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Active User & Role Switcher */}
        <div className="p-3 border-t border-white/[0.08]">
          <div className="p-3 rounded-xl bg-[#181D20] border border-white/[0.06] space-y-3">
            <div className="flex items-center gap-3">
              <PlayerAvatar name={activeUser.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#F5F7F2] truncate">
                  {activeUser.name}
                </p>
                <p className="text-xs text-[#8B9498] truncate">
                  {activeRole === UserRole.ADMIN
                    ? adminUser.department
                    : currentPlayer.campus}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B0D0F]">
              <button
                type="button"
                onClick={() => {
                  setActiveRole(UserRole.PLAYER);
                  if (location.pathname === '/admin') navigate('/');
                }}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeRole === UserRole.PLAYER
                    ? 'bg-[#20262A] text-[#F5F7F2]'
                    : 'text-[#8B9498] hover:text-[#F5F7F2]'
                }`}
              >
                Player
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveRole(UserRole.ADMIN);
                  navigate('/admin');
                }}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeRole === UserRole.ADMIN
                    ? 'bg-[#20262A] text-[#C8FF42]'
                    : 'text-[#8B9498] hover:text-[#F5F7F2]'
                }`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 bg-[#0B0D0F]/90 backdrop-blur-md border-b border-white/[0.08] px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#8B9498] hover:text-[#F5F7F2] hover:bg-white/[0.06]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="lg:hidden font-display font-bold text-[#C8FF42]">
                RALLY
              </span>
              <span className="lg:hidden text-[#8B9498]">/</span>
              <span className="hidden lg:inline text-[#8B9498]">RALLY Campus</span>
              <span className="hidden lg:inline text-[#8B9498]">/</span>
              <h1 className="font-display font-semibold text-[#F5F7F2] truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => navigate('/food')}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#181D20] border border-white/[0.08] text-xs font-medium text-[#F5F7F2] hover:border-[#C8FF42]/40 transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#C8FF42]" />
                <span className="tabular-nums">{cartCount} items</span>
              </button>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={handleOpenNotifs}
                className="relative p-2 rounded-lg bg-[#181D20] border border-white/[0.08] text-[#8B9498] hover:text-[#F5F7F2] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#C8FF42] text-[#0B0D0F] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#181D20] border border-white/[0.12] shadow-2xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#F5F7F2]">
                      Activity Feed
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#8B9498] hover:text-[#F5F7F2]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.06]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#8B9498]">
                        No recent notifications yet. Book a court or send a match request to see live observer events.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.actionRoute) navigate(n.actionRoute);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-white/[0.04] transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#F5F7F2]">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#8B9498] leading-relaxed">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('/book')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold hover:bg-[#d6ff70] transition-colors whitespace-nowrap shrink-0"
            >
              Book a Court
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-[#13171A] h-full border-r border-white/[0.08] p-4 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08]">
                <span className="font-display text-lg font-bold text-[#F5F7F2]">
                  RALLY
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-[#8B9498] hover:text-[#F5F7F2]"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-1">
                {[...PRIMARY_NAV, ...SYSTEM_NAV].map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium ${
                          isActive
                            ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                            : 'text-[#8B9498] hover:text-[#F5F7F2]'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-center gap-3">
              <PlayerAvatar name={activeUser.name} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#F5F7F2] truncate">
                  {activeUser.name}
                </p>
                <p className="text-xs text-[#8B9498] truncate">
                  {currentPlayer.campus}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation (compact <= 56px) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#13171A]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-5"
      >
        {[
          { to: '/', label: 'Home', icon: LayoutDashboard },
          { to: '/book', label: 'Book', icon: CalendarPlus },
          { to: '/players', label: 'Players', icon: Users },
          { to: '/food', label: 'Fuel', icon: Coffee },
          { to: '/bookings', label: 'Matches', icon: CalendarCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#C8FF42]' : 'text-[#8B9498]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
