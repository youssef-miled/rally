import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Layers } from 'lucide-react';

type DiagramTab =
  | 'usecase'
  | 'class'
  | 'component'
  | 'sequence'
  | 'patterns';

export const ArchitecturePage: React.FC = () => {
  const [tab, setTab] = useState<DiagramTab>('usecase');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#F5F7F2] flex items-center gap-2.5">
            <Layers className="h-6 w-6 text-[#C8FF42]" />
            <span>System Architecture &amp; UML</span>
          </h2>
          <p className="mt-1 text-sm text-[#8B9498]">
            Layered architecture, SOLID principles, Design Patterns, and academic UML blueprints for RALLY
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'usecase', label: 'A. Use Case' },
            { id: 'class', label: 'B. Class Diagram' },
            { id: 'component', label: 'C. Component' },
            { id: 'sequence', label: 'D. Sequence' },
            { id: 'patterns', label: 'E. Patterns & SOLID' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as DiagramTab)}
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

      {/* A. Use Case Diagram */}
      {tab === 'usecase' && (
        <section className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
                UML Use Case Diagram — RALLY Sports Campus
              </h3>
              <p className="text-xs text-[#8B9498]">
                Actors: Player, Administrator, F&amp;B Staff · Includes &laquo;include&raquo; and &laquo;extend&raquo; relationships
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl bg-[#0B0D0F] border border-white/[0.06] p-4">
            <svg
              viewBox="0 0 1000 620"
              className="w-full min-w-[780px] h-auto"
              role="img"
              aria-label="RALLY UML Use Case Diagram"
            >
              {/* System Boundary */}
              <rect
                x="210"
                y="24"
                width="580"
                height="570"
                rx="14"
                fill="#13171A"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.5"
              />
              <text
                x="500"
                y="52"
                textAnchor="middle"
                fill="#C8FF42"
                fontSize="14"
                fontWeight="700"
              >
                RALLY Sports Campus Platform
              </text>

              {/* Actors */}
              {/* Player (Left) */}
              <g transform="translate(85, 220)" stroke="#F5F7F2" strokeWidth="1.8" fill="none">
                <circle cx="0" cy="-26" r="14" />
                <line x1="0" y1="-12" x2="0" y2="26" />
                <line x1="-18" y1="2" x2="18" y2="2" />
                <line x1="0" y1="26" x2="-14" y2="52" />
                <line x1="0" y1="26" x2="14" y2="52" />
                <text x="0" y="76" textAnchor="middle" fill="#F5F7F2" stroke="none" fontSize="13" fontWeight="600">
                  Player
                </text>
              </g>

              {/* Administrator (Right Top) */}
              <g transform="translate(905, 160)" stroke="#C8FF42" strokeWidth="1.8" fill="none">
                <circle cx="0" cy="-26" r="14" />
                <line x1="0" y1="-12" x2="0" y2="26" />
                <line x1="-18" y1="2" x2="18" y2="2" />
                <line x1="0" y1="26" x2="-14" y2="52" />
                <line x1="0" y1="26" x2="14" y2="52" />
                <text x="0" y="76" textAnchor="middle" fill="#C8FF42" stroke="none" fontSize="13" fontWeight="600">
                  Administrator
                </text>
              </g>

              {/* F&B Staff (Right Bottom) */}
              <g transform="translate(905, 430)" stroke="#80B947" strokeWidth="1.8" fill="none">
                <circle cx="0" cy="-26" r="14" />
                <line x1="0" y1="-12" x2="0" y2="26" />
                <line x1="-18" y1="2" x2="18" y2="2" />
                <line x1="0" y1="26" x2="-14" y2="52" />
                <line x1="0" y1="26" x2="14" y2="52" />
                <text x="0" y="76" textAnchor="middle" fill="#80B947" stroke="none" fontSize="13" fontWeight="600">
                  F&amp;B Staff
                </text>
              </g>

              {/* Use Case Ellipses */}
              {[
                { x: 350, y: 95, label: 'Register / Login' },
                { x: 350, y: 155, label: 'Browse Sports & Courts' },
                { x: 350, y: 215, label: 'Book Court' },
                { x: 590, y: 215, label: 'Check Availability' },
                { x: 350, y: 275, label: 'Cancel Booking' },
                { x: 350, y: 335, label: 'Find Players' },
                { x: 590, y: 315, label: 'Send Match Request' },
                { x: 590, y: 375, label: 'Accept Match Request' },
                { x: 350, y: 410, label: 'Browse Fuel Menu' },
                { x: 350, y: 470, label: 'Place Food Order' },
                { x: 350, y: 530, label: 'Track Order Status' },
                { x: 645, y: 95, label: 'Manage Courts' },
                { x: 645, y: 150, label: 'Manage Bookings' },
                { x: 645, y: 445, label: 'Manage Menu & Stock' },
                { x: 645, y: 505, label: 'Manage Users' },
                { x: 645, y: 560, label: 'View Campus Analytics' },
              ].map((uc) => (
                <g key={uc.label}>
                  <ellipse
                    cx={uc.x}
                    cy={uc.y}
                    rx="105"
                    ry="21"
                    fill="#181D20"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="1.2"
                  />
                  <text
                    x={uc.x}
                    y={uc.y + 4}
                    textAnchor="middle"
                    fill="#F5F7F2"
                    fontSize="11.5"
                    fontWeight="500"
                  >
                    {uc.label}
                  </text>
                </g>
              ))}

              {/* Player Associations */}
              {[95, 155, 215, 275, 335, 410, 470, 530].map((yTarget) => (
                <line
                  key={`p-${yTarget}`}
                  x1="108"
                  y1="225"
                  x2="245"
                  y2={yTarget}
                  stroke="rgba(245,247,242,0.35)"
                  strokeWidth="1.1"
                />
              ))}

              {/* Admin Associations */}
              {[95, 150, 505, 560].map((yTarget) => (
                <line
                  key={`a-${yTarget}`}
                  x1="882"
                  y1="165"
                  x2="750"
                  y2={yTarget}
                  stroke="rgba(200,255,66,0.4)"
                  strokeWidth="1.1"
                />
              ))}

              {/* F&B Staff Associations */}
              {[445, 530].map((yTarget) => (
                <line
                  key={`f-${yTarget}`}
                  x1="882"
                  y1="435"
                  x2={yTarget === 530 ? 455 : 750}
                  y2={yTarget}
                  stroke="rgba(128,185,71,0.45)"
                  strokeWidth="1.1"
                />
              ))}

              {/* <<include>> & <<extend>> */}
              <line
                x1="455"
                y1="215"
                x2="485"
                y2="215"
                stroke="#C8FF42"
                strokeDasharray="4 3"
              />
              <text x="470" y="205" textAnchor="middle" fill="#C8FF42" fontSize="9.5">
                «include»
              </text>

              <line
                x1="455"
                y1="335"
                x2="485"
                y2="315"
                stroke="#80B947"
                strokeDasharray="4 3"
              />
              <text x="466" y="315" textAnchor="middle" fill="#80B947" fontSize="9.5">
                «extend»
              </text>
            </svg>
          </div>
        </section>
      )}

      {/* B. Class Diagram */}
      {tab === 'class' && (
        <section className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-4">
          <div>
            <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
              UML Class Diagram — Domain Object Model
            </h3>
            <p className="text-xs text-[#8B9498]">
              Inheritance (User → Player / Administrator), Composition (Booking *— TimeSlot, Order *— OrderItem), and multiplicities
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl bg-[#0B0D0F] border border-white/[0.06] p-4">
            <svg
              viewBox="0 0 1040 650"
              className="w-full min-w-[820px] h-auto"
              role="img"
              aria-label="RALLY UML Class Diagram"
            >
              {/* Helper class box renderer */}
              {[
                {
                  x: 390,
                  y: 20,
                  w: 250,
                  h: 120,
                  title: '«abstract» User',
                  attrs: [
                    '+ id: string',
                    '+ name: string',
                    '+ email: string',
                    '+ role: UserRole',
                  ],
                  methods: ['+ getInitials(): string', '+ getPermissions(): string[]'],
                  accent: '#C8FF42',
                },
                {
                  x: 130,
                  y: 190,
                  w: 260,
                  h: 145,
                  title: 'Player',
                  attrs: [
                    '+ sports: SportType[]',
                    '+ skillLevel: SkillLevel',
                    '+ rating: number',
                    '+ matchesPlayed: number',
                  ],
                  methods: [
                    '+ getPermissions(): string[]',
                    '+ getPrimarySport(): SportType',
                  ],
                  accent: '#80B947',
                },
                {
                  x: 640,
                  y: 190,
                  w: 260,
                  h: 125,
                  title: 'Administrator',
                  attrs: ['+ department: string', '+ accessLevel: string'],
                  methods: ['+ getPermissions(): string[]'],
                  accent: '#80B947',
                },
                {
                  x: 380,
                  y: 380,
                  w: 270,
                  h: 155,
                  title: 'Booking',
                  attrs: [
                    '+ reference: string',
                    '+ status: BookingStatus',
                    '+ totalPriceTnd: number',
                    '- payment: Payment',
                  ],
                  methods: [
                    '+ getTimeSlot(): TimeSlot',
                    '+ cancel(): void',
                    '+ conflictsWith(d, h): boolean',
                  ],
                  accent: '#C8FF42',
                },
                {
                  x: 30,
                  y: 390,
                  w: 230,
                  h: 135,
                  title: 'Court',
                  attrs: [
                    '+ name: string',
                    '+ sport: SportType',
                    '+ pricePerHour: number',
                    '+ isActive: boolean',
                  ],
                  methods: ['+ calculateRentalPrice(m): number'],
                  accent: '#F5F7F2',
                },
                {
                  x: 30,
                  y: 550,
                  w: 230,
                  h: 85,
                  title: 'Venue',
                  attrs: ['+ name: string', '+ district: string'],
                  methods: [],
                  accent: '#8B9498',
                },
                {
                  x: 380,
                  y: 560,
                  w: 270,
                  h: 75,
                  title: 'TimeSlot & Payment',
                  attrs: ['+ date, startTime, durationMinutes', '+ amountTnd, method, reference'],
                  methods: [],
                  accent: '#8B9498',
                },
                {
                  x: 740,
                  y: 380,
                  w: 260,
                  h: 145,
                  title: 'Order & OrderItem',
                  attrs: [
                    '+ orderNumber: string',
                    '+ status: OrderStatus',
                    '+ items: OrderItem[]',
                    '+ totalTnd: number',
                  ],
                  methods: ['+ advanceStatus(): OrderStatus'],
                  accent: '#F5F7F2',
                },
                {
                  x: 740,
                  y: 550,
                  w: 260,
                  h: 85,
                  title: 'MenuItem',
                  attrs: ['+ name, priceTnd, stock', '+ category: FoodCategory'],
                  methods: [],
                  accent: '#8B9498',
                },
              ].map((cls) => (
                <g key={cls.title}>
                  <rect
                    x={cls.x}
                    y={cls.y}
                    width={cls.w}
                    height={cls.h}
                    rx="8"
                    fill="#181D20"
                    stroke="rgba(255,255,255,0.18)"
                  />
                  <rect
                    x={cls.x}
                    y={cls.y}
                    width={cls.w}
                    height="28"
                    rx="8"
                    fill="#20262A"
                  />
                  <text
                    x={cls.x + cls.w / 2}
                    y={cls.y + 18}
                    textAnchor="middle"
                    fill={cls.accent}
                    fontSize="12"
                    fontWeight="700"
                  >
                    {cls.title}
                  </text>
                  {cls.attrs.map((a, idx) => (
                    <text
                      key={a}
                      x={cls.x + 10}
                      y={cls.y + 46 + idx * 16}
                      fill="#F5F7F2"
                      fontSize="10.5"
                      fontFamily="monospace"
                    >
                      {a}
                    </text>
                  ))}
                  {cls.methods.length > 0 && (
                    <line
                      x1={cls.x}
                      y1={cls.y + 34 + cls.attrs.length * 16 + 4}
                      x2={cls.x + cls.w}
                      y2={cls.y + 34 + cls.attrs.length * 16 + 4}
                      stroke="rgba(255,255,255,0.12)"
                    />
                  )}
                  {cls.methods.map((m, idx) => (
                    <text
                      key={m}
                      x={cls.x + 10}
                      y={
                        cls.y +
                        34 +
                        cls.attrs.length * 16 +
                        20 +
                        idx * 15
                      }
                      fill="#8B9498"
                      fontSize="10.5"
                      fontFamily="monospace"
                    >
                      {m}
                    </text>
                  ))}
                </g>
              ))}

              {/* Inheritance arrows (Player -> User, Administrator -> User) */}
              <polyline
                points="260,190 260,165 515,165 515,140"
                fill="none"
                stroke="#C8FF42"
                strokeWidth="1.3"
              />
              <polyline
                points="770,190 770,165 515,165"
                fill="none"
                stroke="#C8FF42"
                strokeWidth="1.3"
              />
              <polygon points="515,140 509,152 521,152" fill="#0B0D0F" stroke="#C8FF42" />

              {/* Associations & Multiplicities */}
              <line x1="260" y1="335" x2="430" y2="380" stroke="rgba(255,255,255,0.4)" />
              <text x="275" y="355" fill="#8B9498" fontSize="10">1</text>
              <text x="415" y="372" fill="#8B9498" fontSize="10">0..*</text>

              <line x1="260" y1="455" x2="380" y2="455" stroke="rgba(255,255,255,0.4)" />
              <text x="270" y="446" fill="#8B9498" fontSize="10">1</text>
              <text x="355" y="446" fill="#8B9498" fontSize="10">0..*</text>

              <line x1="145" y1="525" x2="145" y2="550" stroke="rgba(255,255,255,0.4)" />
              <line x1="515" y1="535" x2="515" y2="560" stroke="#C8FF42" />
              <line x1="870" y1="525" x2="870" y2="550" stroke="rgba(255,255,255,0.4)" />
              <line x1="390" y1="265" x2="740" y2="420" stroke="rgba(255,255,255,0.25)" strokeDasharray="4 3" />
            </svg>
          </div>
        </section>
      )}

      {/* C. Component Diagram */}
      {tab === 'component' && (
        <section className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-5">
          <div>
            <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
              Layered Component Architecture
            </h3>
            <p className="text-xs text-[#8B9498]">
              Strict separation of concerns across Presentation, Application Services, Domain Rules, and Repositories
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                layer: '01. Presentation Layer',
                folder: 'src/pages/ & src/components/',
                items: [
                  'DashboardPage',
                  'BookingPage (6-step)',
                  'MatchmakingPage',
                  'FoodPage & Cart',
                  'AdminDashboardPage',
                  'RallyContext Provider',
                ],
                accent: 'border-[#C8FF42]/40',
              },
              {
                layer: '02. Service Layer',
                folder: 'src/services/',
                items: [
                  'BookingService',
                  'MatchmakingService',
                  'FoodOrderService',
                  'AnalyticsService',
                  'UserService',
                  'NotificationManager (Observer)',
                ],
                accent: 'border-[#80B947]/40',
              },
              {
                layer: '03. Domain Layer',
                folder: 'src/domain/',
                items: [
                  'Entities (User, Player, Court)',
                  'Entities (Booking, Order)',
                  'BookingValidator (SRP)',
                  'MatchmakingStrategies',
                  'BookingFactory & NotifFactory',
                  'ISP Interfaces & Enums',
                ],
                accent: 'border-white/20',
              },
              {
                layer: '04. Data Layer',
                folder: 'src/repositories/',
                items: [
                  'IBookingRepository',
                  'ICourtRepository',
                  'IPlayerRepository',
                  'IMenuRepository & IOrderRepo',
                  'LocalStorageRepositories',
                  'Tunis Campus Seed Data',
                ],
                accent: 'border-white/10',
              },
            ].map((col) => (
              <div
                key={col.layer}
                className={`rounded-xl bg-[#13171A] border ${col.accent} p-4 space-y-3`}
              >
                <div>
                  <p className="text-xs font-mono text-[#C8FF42]">
                    {col.folder}
                  </p>
                  <h4 className="mt-1 text-sm font-display font-semibold text-[#F5F7F2]">
                    {col.layer}
                  </h4>
                </div>
                <ul className="space-y-1.5 text-xs text-[#8B9498]">
                  {col.items.map((it) => (
                    <li
                      key={it}
                      className="px-2.5 py-1.5 rounded-lg bg-[#181D20] text-[#F5F7F2]/90"
                    >
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* D. Sequence Diagram */}
      {tab === 'sequence' && (
        <section className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-4">
          <div>
            <h3 className="text-lg font-display font-semibold text-[#F5F7F2]">
              UML Sequence Diagram — Court Booking Flow
            </h3>
            <p className="text-xs text-[#8B9498]">
              Player → BookingUI → BookingService → BookingValidator → CourtRepo → BookingRepo → Confirmation
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl bg-[#0B0D0F] border border-white/[0.06] p-4">
            <svg
              viewBox="0 0 1000 470"
              className="w-full min-w-[820px] h-auto"
              role="img"
              aria-label="Court booking sequence diagram"
            >
              {[
                { x: 75, name: 'Player' },
                { x: 225, name: 'BookingUI' },
                { x: 385, name: 'BookingService' },
                { x: 545, name: 'BookingValidator' },
                { x: 700, name: 'CourtRepo' },
                { x: 855, name: 'BookingRepo' },
              ].map((actor) => (
                <g key={actor.name}>
                  <rect
                    x={actor.x - 62}
                    y="16"
                    width="124"
                    height="32"
                    rx="6"
                    fill="#181D20"
                    stroke="#C8FF42"
                    strokeOpacity="0.45"
                  />
                  <text
                    x={actor.x}
                    y="36"
                    textAnchor="middle"
                    fill="#F5F7F2"
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {actor.name}
                  </text>
                  <line
                    x1={actor.x}
                    y1="48"
                    x2={actor.x}
                    y2="445"
                    stroke="rgba(255,255,255,0.18)"
                    strokeDasharray="4 4"
                  />
                </g>
              ))}

              {/* Messages */}
              {[
                { from: 75, to: 225, y: 90, label: '1. Select sport, court, date, time', color: '#F5F7F2' },
                { from: 225, to: 385, y: 130, label: '2. getCourtAvailability(courtId, date)', color: '#80B947' },
                { from: 385, to: 855, y: 165, label: '3. getByCourtAndDate(courtId, date)', color: '#80B947' },
                { from: 855, to: 225, y: 200, label: '4. Return available / booked slots', color: '#8B9498', dashed: true },
                { from: 75, to: 225, y: 240, label: '5. Submit booking details & confirm', color: '#C8FF42' },
                { from: 225, to: 385, y: 275, label: '6. createBooking(request)', color: '#C8FF42' },
                { from: 385, to: 700, y: 310, label: '7. getCourtById(courtId)', color: '#F5F7F2' },
                { from: 385, to: 545, y: 345, label: '8. validate(context) [No double booking]', color: '#C8FF42' },
                { from: 385, to: 855, y: 385, label: '9. save(BookingFactory.createBooking())', color: '#80B947' },
                { from: 385, to: 75, y: 425, label: '10. Emit Observer toast + QR Confirmation', color: '#C8FF42', dashed: true },
              ].map((m) => {
                const dir = m.to > m.from ? 1 : -1;
                return (
                  <g key={m.label}>
                    <line
                      x1={m.from}
                      y1={m.y}
                      x2={m.to}
                      y2={m.y}
                      stroke={m.color}
                      strokeWidth="1.4"
                      strokeDasharray={m.dashed ? '4 3' : undefined}
                    />
                    <polygon
                      points={`${m.to},${m.y} ${m.to - 7 * dir},${m.y - 4} ${m.to - 7 * dir},${m.y + 4}`}
                      fill={m.color}
                    />
                    <text
                      x={(m.from + m.to) / 2}
                      y={m.y - 7}
                      textAnchor="middle"
                      fill={m.color}
                      fontSize="10.5"
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>
      )}

      {/* E. Design Patterns & SOLID */}
      {tab === 'patterns' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: 'Strategy Pattern — Matchmaking',
              where: 'src/domain/rules/MatchmakingStrategies.ts',
              detail:
                'IMatchmakingStrategy defines calculateCompatibility(). SkillBased, Competitive, and Casual strategies are interchangeable at runtime on the Find Players page.',
            },
            {
              title: 'Factory Pattern — Bookings & Notifications',
              where: 'src/domain/rules/Factories.ts',
              detail:
                'BookingFactory encapsulates Payment creation, reference generation (RLY-...), and price totals. NotificationFactory builds typed domain alerts.',
            },
            {
              title: 'Observer & Singleton — NotificationManager',
              where: 'src/services/notifications/NotificationManager.ts',
              detail:
                'Centralized Singleton hub emits events on booking confirmation, cancellation, match invites, and ready food orders. React ToastHost subscribes as an observer.',
            },
            {
              title: 'Repository Pattern — Persistence Abstraction',
              where: 'src/repositories/interfaces/ & implementations/',
              detail:
                'Services depend strictly on IBookingRepository, ICourtRepository, and IOrderRepository interfaces. LocalStorage repositories can be swapped for REST/SQL APIs with zero service edits.',
            },
            {
              title: 'SOLID — SRP, OCP & LSP',
              where: 'src/domain/entities/User.ts & BookingValidator.ts',
              detail:
                'BookingValidator isolates validation rules (SRP). Adding a new SportType or PaymentMethod extends catalogs without rewriting core booking logic (OCP). Player and Administrator substitute User cleanly (LSP).',
            },
            {
              title: 'SOLID — ISP & Dependency Inversion',
              where: 'src/services/ServiceContainer.ts',
              detail:
                'Focused contracts (IBookable, IValidatable, IMatchmakingStrategy) avoid bloated interfaces. High-level services receive repository abstractions via constructor injection.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-5 space-y-2"
            >
              <p className="text-xs font-mono text-[#C8FF42]">{card.where}</p>
              <h4 className="text-base font-display font-semibold text-[#F5F7F2]">
                {card.title}
              </h4>
              <p className="text-xs text-[#8B9498] leading-relaxed">
                {card.detail}
              </p>
            </div>
          ))}
        </section>
      )}
    </motion.div>
  );
};
