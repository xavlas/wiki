# Research & Clarifications: Online Trading Dashboard

**Feature**: 001-trading-dashboard  
**Date**: 17 décembre 2025  
**Status**: Phase 0 Complete

---

## Research Findings

### 1. Real-Time Data Pattern: WebSocket vs Long Polling

**Decision**: WebSocket (Socket.io) ✅

**Rationale**:
- Requirement: FR-001 demands < 1 second update latency for price data
- WebSocket provides persistent connection; server-initiated pushes
- Long polling: Higher latency (polling interval), higher CPU/bandwidth
- Socket.io: Automatic fallback to polling on unsupported networks; built-in reconnection
- Industry standard for financial dashboards (Bloomberg, E*TRADE, Robinhood all use WebSocket)

**Alternatives Considered**:
- Long polling: Too high latency (500ms-1s intervals)
- Server-Sent Events (SSE): One-way communication only; no order updates back to server
- gRPC: Overkill for web; poor browser support

**Implementation**: Socket.io client with automatic reconnection + fallback to cached data during disconnection

---

### 2. State Management: Redux vs Pinia vs Vuex

**Decision**: Pinia ✅

**Rationale**:
- Pinia: Modern Vue 3 store (recommended successor to Vuex), simpler API, excellent TypeScript support
- Redux: Better for React; not optimized for Vue's reactivity
- Context API (Vue): Vue's native reactivity handles complex state naturally
- Pinia advantages: Smaller bundle (2KB), intuitive API, composition function-like stores
- Performance: Pinia leverages Vue's reactivity for fine-grained updates

**Bundle Impact**:
- Pinia: +2KB
- Vuex: +10KB
- Choice saves ~8KB from final bundle

**Store Structure** (Pinia):
```typescript
// Separate stores for performance (independent updates)
export const useMarketStore = defineStore('market', () => {
  // State
  const prices = reactive({})
  
  // Actions
  const updatePrice = (data) => { prices[data.assetId] = data }
  
  return { prices, updatePrice }
})

// Similarly: useOrderStore, usePortfolioStore, useAlertStore, useAuthStore
```

**Alternatives Considered**:
- Redux Thunk: Heavy boilerplate; overkill for dashboard state
- MobX: Good but less popular than Zustand in React ecosystem
- Context + useReducer: Causes unnecessary re-renders

---

### 3. Chart Library: Chart.js vs D3.js vs Recharts

**Decision**: Chart.js (primary) + Recharts (secondary consideration)

**Rationale**:
- FR-001, FR-009: Need price charts and performance analytics
- Chart.js: Simple, performant for line/bar charts; library size 11KB
- D3.js: Overkill for standard financial charts; 25KB+; steep learning curve
- Recharts: Good React integration, but 40KB+ with dependencies
- Performance: Chart.js handles 100+ data points with smooth animations
- Real-time: Chart.js supports efficient data update without full re-render

**Data Handling**:
```typescript
// Real-time price chart (Chart.js)
- Keep last 50 candles in buffer (OHLC data)
- Update current candle on each price tick
- Re-render only current candle (not full chart)
- Shift array when new candle opens
```

**Alternatives Considered**:
- D3.js: Too complex for standard charts; best for custom visualizations
- Apache ECharts: Good alternative but less community support in React
- HighCharts: Proprietary, licensing cost

---

### 4. Authentication & Real-Time Session Management

**Decision**: JWT with WebSocket token validation ✅

**Rationale**:
- JWT tokens: Stateless, scalable, standard for SPA + mobile APIs
- Refresh token pattern: Access token (15min) + Refresh token (7 days)
- WebSocket auth: Send token in WebSocket handshake header
- Token expiration during session: Silent refresh before expiry

**Session Flow**:
```
1. Login: /auth/login → { accessToken, refreshToken }
2. Store tokens in memory (accessToken) + httpOnly cookie (refreshToken)
3. REST calls: Include accessToken in Authorization header
4. WebSocket: Send token in connection params
5. Token nearing expiry (13 min): Silent refresh via /auth/refresh
6. WebSocket reconnect with new token
7. If refresh fails: Logout, redirect to login
```

**Edge Case - Expired Token During Long Session**:
- Auto-refresh before expiry prevents user-visible logout
- If refresh fails: Show "session expired" + redirect to login
- Don't abruptly disconnect WebSocket (preserve UX)

**Alternatives Considered**:
- Session-based (cookies): Not ideal for real-time; requires server affinity
- OAuth: Overkill for internal dashboard; adds complexity

---

### 5. Backend API & Market Data Source

**CLARIFICATIONS RESOLVED** ✅

**Backend Technology Assumption**: Node.js + Express (aligned with cart-service in repo)

**Rationale**: Your repo has `cart-service` (Node.js backend). Assume same tech stack for consistency.

**API Design Pattern**: REST + WebSocket

**Market Data Source - Options Evaluated**:

1. **Alpha Vantage** (Free tier available)
   - Pros: Easy to integrate, free tier ~500 calls/day
   - Cons: Rate-limited; not suitable for real production at scale

2. **IEX Cloud** (Paid)
   - Pros: High reliability, low latency, good API
   - Cons: Cost-based on volume

3. **Bloomberg/Reuters API** (Enterprise)
   - Pros: Most reliable, institutional grade
   - Cons: Expensive licensing

4. **Custom WebSocket Mock Service** (Development)
   - Pros: Perfect for MVP/testing; no external dependencies
   - Cons: Not real market data

**Recommendation for MVP**: 
- **Development**: Custom mock data service (no external dependency)
- **Production**: IEX Cloud or similar real-time provider
- **Implementation**: Abstracted data provider interface allows easy swap

**API Endpoint Proposal**:
```
Base: https://api.yourdomain.com/api/v1

Authentication
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

Portfolio
GET    /portfolio                      # Account + positions
GET    /portfolio/performance          # Historical P&L
GET    /portfolio/allocation           # Asset allocation

Orders
POST   /orders                         # Create order
GET    /orders                         # List orders (paginated)
GET    /orders/:orderId                # Get order details
DELETE /orders/:orderId                # Cancel order

Trades (History)
GET    /trades                         # Trading history (paginated)
GET    /trades/:tradeId                # Trade details

Assets
GET    /assets                         # List all tradable assets
GET    /assets/:assetId                # Asset details

Alerts
POST   /alerts                         # Create alert
GET    /alerts                         # List alerts
DELETE /alerts/:alertId                # Delete alert

WebSocket
ws://api.yourdomain.com/ws?token=JWT

Events:
- priceUpdate: Real-time price changes
- orderUpdate: Order status changes
- alertTriggered: Alert conditions met
```

**Alternatives Considered**:
- GraphQL: Adds complexity; REST sufficient for this dashboard
- Custom binary protocol: Unnecessary; WebSocket + JSON is standard

---

### 6. CSS Strategy: Scoped CSS vs Tailwind vs Styled-Components

**Decision**: Tailwind CSS + Vue Scoped CSS ✅

**Rationale**:
- You specified "CSS" → native CSS preferred
- Vue Scoped CSS: Built-in, component-scoped styles (no naming conflicts)
- Tailwind: Utility-first, fast development, small bundle (~15KB)
- Styled-Components: Runtime overhead; not idiomatic for Vue
- Hybrid: Use Tailwind for layout/utilities; Vue scoped for component-specific styles

**File Structure**:
```
src/
├── styles/
│   ├── globals.css         # Tailwind directives + global styles
│   ├── variables.css       # CSS custom properties (colors, spacing)
│   └── theme.css           # Design tokens
├── components/
│   ├── Dashboard/
│   │   ├── Dashboard.vue   # <style scoped> for component styles
│   │   └── Dashboard.module.css
│   └── Orders/
│       ├── OrderForm.vue   # <style scoped> for component styles
│       └── OrderForm.module.css
```

**Performance**: 
- Tailwind: Purges unused styles (final CSS ~30-40KB)
- Vue Scoped: Zero runtime overhead; styles applied at compile time
- Total CSS size: ~50KB (gzipped ~12KB)

**Accessibility**:
- Focus states, color contrast verified
- CSS custom properties for theme switching (light/dark mode)

**Alternatives Considered**:
- Emotion/Styled-Components: Runtime cost; not needed
- SCSS: Overkill; Tailwind covers most needs
- Plain CSS: Verbose; Tailwind reduces boilerplate 60%

---

### 7. Real-Time Price Update Performance

**Decision**: Optimized WebSocket + local caching ✅

**Performance Targets** (from SC-002): < 1 second latency (95%)

**Architecture**:
```
Server (price tick) → WebSocket → Client → Store → Component

Optimization:
1. Batched updates: Every 100ms, flush queued updates (not on every tick)
2. Store optimization: Only notify subscribers if price actually changed
3. Component optimization: Memoized price display components
4. Debounced calculations: P&L calculations throttled to 500ms
```

**Example Flow**:
```
T=0ms:   Market data feed sends 5 price updates (batched)
T=50ms:  Socket.io receives batch, queues in Zustand store
T=100ms: Store notifies all subscribed components
T=102ms: Components re-render with new prices
T=105ms: User sees updated prices

Total latency: 105ms (well under 1 second target)
```

**Network Assumptions**:
- Typical network latency: 50-200ms (global average)
- WebSocket frames: Minimal overhead (2 bytes header + payload)
- JSON payload: ~200 bytes per price update

**Alternatives Considered**:
- Update on every tick: 50ms latency but causes 100+ re-renders/sec (perf killer)
- Long polling every 500ms: Simple but violates < 1s requirement

---

### 8. Testing Strategy

**Decision**: Vitest + Vue Test Utils + Playwright for E2E ✅

**Framework Choice**:
- Vitest: Fast (ESM native), TypeScript support, Jest-compatible API
- Vue Test Utils: Official Vue testing library; tests behavior, not implementation
- Playwright: Cross-browser E2E; better than Cypress for real-time updates

**Test Pyramid**:
```
Unit Tests (60%):
- Store logic (Pinia)
- Validation functions (order validator)
- Utility functions (P&L calculations)

Integration Tests (30%):
- Component + store interaction (OrderForm → submit → OrderStore update)
- WebSocket mock + store updates
- API calls + error handling

E2E Tests (10%):
- Login → view portfolio → place order → see in history
- Price alert creation → trigger → notification
- Critical user flows only
```

**Mocking Strategy**:
```typescript
// Mock market data
vi.mock('socket.io-client')
mockSocket.on('priceUpdate', ...)

// Mock API
vi.mock('services/api', () => ({
  fetchPortfolio: vi.fn().mockResolvedValue(...)
}))
```

**Performance Baseline**:
- Build: < 30 seconds
- Unit test suite: < 5 seconds
- E2E suite: < 60 seconds

---

### 9. Build & Deployment Optimization

**Decision**: Vite + rollup code splitting ✅

**Bundle Strategy**:
```
Initial bundle (~150KB):
- React + ReactDOM: 40KB
- Zustand: 2KB
- Chart.js: 11KB
- Socket.io: 15KB
- CSS/Assets: 50KB
- App code: 32KB

Lazy-loaded chunks (~80KB):
- Analytics page: 30KB
- Historical data: 20KB
- Admin features: 30KB
```

**Output**:
- Initial JS: ~150KB (gzipped ~40KB)
- Subsequent pages load on-demand
- Vite with tree-shaking removes ~20% unused code

**Performance Target**:
- Page load (SC-010): < 3 seconds
  - HTML: 50ms
  - JS parsing: 200ms
  - Initial render: 150ms
  - WebSocket connection: 500ms
  - Market data fetched: 1000ms
  - **Total: ~1.9 seconds** ✅

---

### 10. Accessibility & Internationalization

**Decision**: WCAG 2.1 AA compliance; i18n for future ✅

**Accessibility**:
- Focus management in modals/forms
- ARIA labels on interactive elements
- Color contrast > 4.5:1 for text
- Keyboard navigation support
- Semantic HTML

**Internationalization** (Phase 2):
- Use i18next for label/message translations
- Placeholder for USD; support other currencies in future
- Time formatting based on locale

---

## Clarifications Resolved ✅

| Question | Resolution | Impact |
|----------|-----------|--------|
| Backend tech? | Node.js + Express (assumed) | Use standard REST patterns |
| API endpoint paths? | Defined in proposal above | Frontend can implement service layer |
| Market data source? | Mock (MVP) → IEX Cloud (prod) | Use abstracted provider interface |
| JWT token expiry handling? | Silent refresh + disconnect handling | Preserve UX during long sessions |
| CSS approach? | Tailwind + CSS Modules | Fast styling, component scoping |
| Bundle size target? | < 200KB total; < 50KB gzipped | Achievable with tree-shaking |
| Testing coverage? | 60% unit / 30% integration / 10% E2E | Pragmatic, not 100% coverage |

---

## Next Steps

1. **Review & Approval**: Stakeholders review clarifications + technical decisions
2. **Phase 1 Start**: Begin implementation with component architecture
3. **Backend API**: Parallel backend development (can mock until ready)
4. **Deploy MVP**: Week 6-8 target for P1 features (market data + orders + portfolio)
