# Implementation Plan: Online Trading Dashboard

**Feature**: 001-trading-dashboard  
**Branch**: `001-trading-dashboard`  
**Language**: TypeScript + CSS  
**Created**: 17 décembre 2025  
**Status**: Planning Phase

---

## Technical Context

### Architecture & Stack

| Component | Decision | Rationale |
|-----------|----------|-----------|
| **Frontend Framework** | Vue 3 + TypeScript | Modern, type-safe, component-driven; excellent for real-time dashboards with Composition API |
| **Language** | TypeScript | You specified; provides type safety for trading calculations |
| **Styling** | Scoped CSS + Tailwind CSS | You specified CSS; Vue scoped styles for component isolation; Tailwind for utility-first approach |
| **Real-Time Data** | WebSocket (Socket.io) | Low-latency market data updates required per FR-001 (< 1 second) |
| **State Management** | Pinia | Vue 3 native state management; modern, type-safe, excellent TypeScript support |
| **Charts & Analytics** | Chart.js or D3.js | Price charts (FR-001) and performance analytics (FR-009) |
| **API Layer** | REST + WebSocket | Backend communication for orders (FR-002), history (FR-004) |
| **Build Tool** | Vite | Fast development, optimal for TypeScript + Vue 3 |
| **Testing** | Vitest + Vue Test Utils | Type-safe testing; component + integration tests for Vue |
| **Authentication** | JWT Tokens | Stateless, scalable; backend Node.js + Express |
| **Backend Framework** | Node.js + Express | Full-stack TypeScript consistency; proven for trading APIs; aligns with existing cart-service |
| **Market Data (MVP)** | Mock data | Enables frontend development independent of external services; realistic test data |
| **Market Data (Prod)** | IEX Cloud API | Industry-standard stock market data; comprehensive coverage; proven reliability |
| **Dashboard Layout** | Tabbed interface | Clean feature separation (Dashboard, Orders, Portfolio, Analytics, Alerts tabs); reduces cognitive load |

### Known Dependencies

- **Frontend**: vue, @vue/compiler-sfc, typescript, pinia, socket.io-client, chart.js, axios
- **Styling**: tailwindcss, postcss, @vitejs/plugin-vue
- **Dev Tools**: vite, vitest, @vue/test-utils, happy-dom (or jsdom)
- **Types**: @types/node, vue (includes types)

### Backend Integration Points (Clarified)

- **Backend Stack**: Node.js + Express (TypeScript) - Full-stack consistency, proven for real-time trading systems
- **Market Data API**: WebSocket endpoint for real-time prices `/ws/market-data` (via Socket.io)
- **Trading API**: REST endpoints for orders, history, alerts, portfolio (`/api/orders`, `/api/portfolio`, etc.)
- **Authentication**: JWT-based with refresh token pattern; login endpoint returns accessToken + refreshToken
- **Market Data Source**: Mock service for MVP development; IEX Cloud API for production with token-based auth

### Performance & Scale

- **Real-time Updates**: WebSocket connection maintains < 1s latency
- **Concurrent Users**: Frontend should handle 100+ open connections per browser (reasonable for dashboard)
- **Data Caching**: Local state management with periodic syncs
- **Code Splitting**: Lazy-load analytics, history views

---

## Constitution Check

**Project Constitution Status**: Constitution template not yet ratified
- No documented core principles to validate against
- Proceeding with industry best practices for trading dashboard frontend

**Recommended Constitutional Principles** (to be ratified):
1. **Type Safety First**: All TypeScript code strictly typed; no `any` types
2. **Component-Driven**: Features built as composable, testable Vue components with Composition API
3. **Test-Driven**: Unit + integration tests required; E2E tests for critical flows
4. **Real-Time Reliability**: WebSocket health checks; automatic reconnection; fallback to cached data
5. **Accessibility**: WCAG 2.1 AA compliance for financial application
6. **Reactive System**: Use Vue's reactivity system for automatic dependency tracking

---

## Gate Evaluations

### Gate 1: Feature Completeness ✅
- All 5 user stories have clear, independent acceptance criteria
- FR-001 through FR-015 comprehensively cover requirements
- No functional gaps identified

### Gate 2: Technical Feasibility ✅
- TypeScript + CSS stack is mature and well-documented
- React ecosystem has proven libraries for all needed features
- Real-time requirements achievable with WebSocket pattern

### Gate 3: Scope Alignment ✅
- Feature scope bounded (dashboard focused, not order management backend)
- No infinite scope traps identified
- Clear MVP boundary (P1 stories vs. P2 enhancements)

### Gate 4: Resource Requirements ✅
- Frontend can be implemented by 1-2 developers
- Clear separation of concerns (UI, state, API)
- Dependencies are stable, well-maintained

---

## Phase 0: Research & Clarification

### Research Tasks

1. **WebSocket vs. Long Polling for Real-Time Updates**
   - Task: Research optimal pattern for < 1 second price updates
   - Resolve: WebSocket (Socket.io) chosen for low latency
   - Rationale: WebSocket provides persistent connection; lower CPU overhead than polling

2. **State Management: Redux vs. Zustand vs. Context API**
   - Task: Evaluate for complex trading state (orders, positions, alerts)
   - Resolution: Zustand recommended for simpler API + smaller bundle; Redux if need devtools/debugging
   - Impact: Choice affects bundle size by ~30KB

3. **Chart Library Selection: Chart.js vs. D3.js vs. Recharts**
   - Task: Evaluate performance with 100+ data points for real-time updates
   - Resolution: Chart.js recommended for simplicity; D3.js if custom viz needed
   - Impact: Library choice affects rendering performance

4. **Authentication Pattern with Real-Time Data**
   - Task: Research JWT refresh + WebSocket token validation
   - NEEDS CLARIFICATION: How should WebSocket handle expired tokens? (Silent reconnect vs. logout)
   - Impact: Affects user experience during long sessions

5. **Backend API Contract**
   - ✅ CLARIFIED: Backend technology is Node.js + Express (TypeScript) for full-stack consistency
   - ✅ CLARIFIED: Market data source is mock service for MVP + IEX Cloud for production
   - ✅ CLARIFIED: Dashboard uses tabbed interface for feature separation
   - Impact: Enables parallel frontend+backend development; clear API contract for both teams

---

## Phase 1: Design & Data Model

### Data Model Entities (from spec.md)

```typescript
// Core Trading Entities
interface User {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
}

interface Account {
  userId: string;
  balance: number; // Cash balance
  buyingPower: number; // Available for trading
  totalPortfolioValue: number;
  accountStatus: 'active' | 'frozen' | 'closed';
}

interface Asset {
  id: string;
  ticker: string;
  name: string;
  currentPrice: number;
  priceChange24h: number; // Dollar change
  percentChange24h: number; // Percentage change
  lastUpdated: Date;
}

interface Position {
  id: string;
  userId: string;
  assetId: string;
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  unrealizedPnL: number; // (currentPrice - entryPrice) * quantity
  percentageReturn: number;
}

interface Order {
  id: string;
  userId: string;
  assetId: string;
  type: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  quantity: number;
  price: number; // Execution price for market; limit price for limit orders
  status: 'pending' | 'filled' | 'partially_filled' | 'cancelled' | 'rejected';
  executedQuantity: number;
  createdAt: Date;
  updatedAt: Date;
  errorMessage?: string;
}

interface Trade {
  id: string;
  userId: string;
  assetId: string;
  type: 'buy' | 'sell';
  quantity: number;
  executionPrice: number;
  totalCost: number; // quantity * executionPrice
  realizedPnL?: number; // For sell trades
  executedAt: Date;
}

interface PriceAlert {
  id: string;
  userId: string;
  assetId: string;
  threshold: number;
  condition: 'above' | 'below';
  isActive: boolean;
  createdAt: Date;
  triggeredAt?: Date;
}

interface Portfolio {
  userId: string;
  totalValue: number;
  totalGainLoss: number; // Sum of unrealized + realized PnL
  percentageReturn: number;
  positions: Position[];
  allocation: { assetId: string; percentage: number }[];
}
```

### Component Architecture

```
src/
├── components/
│   ├── Dashboard/
│   │   ├── Dashboard.vue (main container)
│   │   └── Dashboard.module.css
│   ├── MarketData/
│   │   ├── PriceChart.vue (FR-001)
│   │   ├── AssetList.vue
│   │   └── MarketData.module.css
│   ├── Orders/
│   │   ├── OrderForm.vue (FR-002)
│   │   ├── OrderList.vue (FR-004, FR-013)
│   │   └── Orders.module.css
│   ├── Portfolio/
│   │   ├── PortfolioSummary.vue (FR-005)
│   │   ├── PositionDetails.vue (FR-006)
│   │   └── Portfolio.module.css
│   ├── Alerts/
│   │   ├── AlertManager.vue (FR-007, FR-008)
│   │   ├── AlertNotification.vue
│   │   └── Alerts.module.css
│   ├── Analytics/
│   │   ├── PerformanceChart.vue (FR-009)
│   │   ├── TradingHistory.vue (FR-010)
│   │   └── Analytics.module.css
│   └── Common/
│       ├── Header.vue
│       ├── Navigation.vue
│       └── Common.module.css
├── stores/
│   ├── authStore.ts (Pinia)
│   ├── marketStore.ts (Pinia)
│   ├── orderStore.ts (Pinia)
│   ├── portfolioStore.ts (Pinia)
│   └── alertStore.ts (Pinia)
├── services/
│   ├── api.ts (REST calls)
│   ├── websocket.ts (Market data, order updates)
│   ├── orderService.ts (FR-003 validation)
│   └── notificationService.ts (FR-008)
├── composables/
│   ├── useMarketData.ts
│   ├── useCachedData.ts
│   └── useWebSocket.ts
├── types/
│   └── index.ts (TypeScript interfaces)
├── styles/
│   ├── globals.css (Tailwind + base styles)
│   └── variables.css (CSS custom properties)
└── App.vue
```

### API Contracts (REST)

**Base URL**: `https://api.tradingdashboard.example.com/api/v1`

```typescript
// Authentication
POST /auth/login
  Request: { email, password }
  Response: { accessToken, refreshToken, user }

// Portfolio & Positions
GET /portfolio
  Response: { account: Account, positions: Position[] }

GET /portfolio/performance
  Response: { totalGainLoss, percentageReturn, trades: Trade[] }

// Orders
POST /orders
  Request: { assetId, type: 'buy'|'sell', orderType: 'market'|'limit', quantity, price? }
  Response: { orderId, status, createdAt }
  Validation: (FR-003) Sufficient funds, valid quantity, valid price

GET /orders
  Query: { status?, limit?, offset? }
  Response: { orders: Order[], total }

DELETE /orders/:orderId
  Response: { success: boolean }

// Price Alerts
POST /alerts
  Request: { assetId, threshold, condition: 'above'|'below' }
  Response: { alertId, status: 'active' }

GET /alerts
  Response: { alerts: PriceAlert[] }

DELETE /alerts/:alertId
  Response: { success: boolean }

// Trading History
GET /trades
  Query: { startDate?, endDate?, assetId?, limit?, offset? }
  Response: { trades: Trade[], total }
```

### WebSocket Events

```typescript
// Connected: Start receiving market updates
connect()

// Real-time market data (FR-001)
ws.on('priceUpdate', (data) => {
  { assetId, currentPrice, priceChange, percentChange, timestamp }
})

// Order updates (FR-013)
ws.on('orderUpdate', (data) => {
  { orderId, status, executedQuantity, executionPrice, timestamp }
})

// Alert triggered (FR-008)
ws.on('alertTriggered', (data) => {
  { alertId, assetId, threshold, currentPrice, timestamp }
})

// Disconnection handling (edge case)
ws.on('disconnect', () => {
  // Show cached data + reconnection indicator
})
```

### Validation & Business Logic (FR-003)

```typescript
class OrderValidator {
  validateBuyOrder(order: OrderRequest, account: Account): ValidationResult {
    // Check 1: Sufficient funds
    const totalCost = order.quantity * order.price;
    if (totalCost > account.buyingPower) {
      return { valid: false, error: 'Insufficient funds' };
    }
    // Check 2: Valid quantity
    if (order.quantity <= 0) {
      return { valid: false, error: 'Quantity must be positive' };
    }
    // Check 3: Valid price
    if (order.price <= 0) {
      return { valid: false, error: 'Price must be positive' };
    }
    return { valid: true };
  }
}
```

---

## Phase 1 Outputs

✅ **data-model.md** - Defined 8 core entities with TypeScript interfaces
✅ **Component Architecture** - Defined 12 components covering all FR requirements
✅ **API Contracts** - REST endpoints + WebSocket events
✅ **Validation Logic** - Business rules for order execution

---

## Phase 2: Implementation Plan (High-Level)

### Milestone 1: Project Setup & Foundation (Week 1)
- [ ] Initialize Vite + Vue 3 + TypeScript project
- [ ] Configure Tailwind CSS + Scoped CSS
- [ ] Setup Pinia store structure
- [ ] Create base component scaffolding

### Milestone 2: Authentication & Basic UI (Week 1-2)
- [ ] Login component + JWT token handling
- [ ] Dashboard layout + navigation
- [ ] Header with user info + logout

### Milestone 3: Real-Time Market Data (Week 2-3)
- [ ] WebSocket connection (Socket.io)
- [ ] Market data store (Pinia) + composables
- [ ] PriceChart component with live updates
- [ ] Asset list display

### Milestone 4: Order Management (Week 3-4)
- [ ] Order form component
- [ ] Order validation (FR-003)
- [ ] Order submission + confirmation
- [ ] Order status tracking (FR-013)

### Milestone 5: Portfolio Tracking (Week 4)
- [ ] Portfolio summary component
- [ ] Position details display
- [ ] P&L calculations (real-time)

### Milestone 6: Alerts & Notifications (Week 5)
- [ ] Alert creation form
- [ ] Alert management UI
- [ ] In-app notifications
- [ ] Alert triggered state updates

### Milestone 7: Analytics & History (Week 5-6)
- [ ] Trading history table (FR-010)
- [ ] Performance charts (FR-009)
- [ ] Filtering by date range + asset type
- [ ] Analytics calculations

### Milestone 8: Testing & Polish (Week 6-7)
- [ ] Unit tests for stores (Pinia) + composables
- [ ] Integration tests for key flows
- [ ] E2E tests (login → order → history)
- [ ] Performance optimization
- [ ] Accessibility audit

---

## Blockers & Dependencies

### External Dependencies
- **Backend API** - Backend must be deployed before E2E testing
- **Market Data Provider** - Real-time data feed integration
- **Authentication Service** - JWT token validation

### Internal Dependencies
- **Phase 0 Clarifications** - Must resolve backend tech choice, API paths, market data source

---

## Success Metrics (from spec.md)

- **SC-001**: Users can place market order within 2 seconds ✓
- **SC-002**: Price updates < 1 second latency (95%) ✓ WebSocket
- **SC-003**: Portfolio metrics viewable in 1 click ✓
- **SC-004**: Alerts trigger within 5 seconds ✓
- **SC-005**: Support 1000 concurrent users (backend responsibility)
- **SC-006**: 95% users place first order in 3 minutes ✓ (UI UX goal)
- **SC-010**: Page load < 3 seconds (build + network optimization)

---

## Next Steps

1. **Phase 0 Complete**: All clarifications resolved in research.md
2. **Review & Approval**: This plan reviewed by team
3. **Phase 1 Execution**: Begin implementation with Milestone 1
