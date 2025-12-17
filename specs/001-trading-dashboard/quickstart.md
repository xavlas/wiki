# Quick Start Guide: Trading Dashboard

**Feature**: 001-trading-dashboard  
**Language**: TypeScript + CSS  
**Created**: 17 décembre 2025

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Trading Dashboard                        │
│                   (Vue 3 + TypeScript)                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  App.vue                                                    │
│  ├── MarketData (PriceChart, AssetList)                   │
│  ├── Orders (OrderForm, OrderList)                         │
│  ├── Portfolio (Summary, PositionDetails)                 │
│  ├── Alerts (AlertManager)                                │
│  └── Analytics (PerformanceChart, TradingHistory)        │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│             State Management (Pinia)                        │
│  ├── marketStore       (price updates)                     │
│  ├── orderStore        (orders + trades)                   │
│  ├── portfolioStore    (positions + P&L)                  │
│  ├── alertStore        (price alerts)                      │
│  └── authStore         (user session)                      │
├─────────────────────────────────────────────────────────────┤
│                    API Layer                                │
│  ├── REST Client (axios)    → /api/v1/*                   │
│  ├── WebSocket (Socket.io)  → /ws                         │
│  └── Services (orderService, notificationService)          │
└─────────────────────────────────────────────────────────────┘
        │                                          │
        ▼                                          ▼
   Backend API                              Market Data Provider
   (Node.js + Express)                      (IEX Cloud / Mock)
```

---

## Project Structure

```
trading-dashboard/
├── src/
│   ├── index.ts                 # App entry point
│   ├── App.vue                  # Root component
│   │
│   ├── components/              # Vue components
│   │   ├── Dashboard/
│   │   │   ├── Dashboard.vue    # Main dashboard container
│   │   │   └── Dashboard.module.css
│   │   │
│   │   ├── MarketData/
│   │   │   ├── PriceChart.vue   # Real-time price chart
│   │   │   ├── AssetList.vue    # List of tradable assets
│   │   │   └── MarketData.module.css
│   │   │
│   │   ├── Orders/
│   │   │   ├── OrderForm.vue    # Buy/Sell order form
│   │   │   ├── OrderList.vue    # Order history
│   │   │   └── Orders.module.css
│   │   │
│   │   ├── Portfolio/
│   │   │   ├── PortfolioSummary.vue
│   │   │   ├── PositionDetails.vue
│   │   │   └── Portfolio.module.css
│   │   │
│   │   ├── Alerts/
│   │   │   ├── AlertManager.vue
│   │   │   ├── AlertNotification.vue
│   │   │   └── Alerts.module.css
│   │   │
│   │   ├── Analytics/
│   │   │   ├── PerformanceChart.vue
│   │   │   ├── TradingHistory.vue
│   │   │   └── Analytics.module.css
│   │   │
│   │   └── Common/
│   │       ├── Header.vue
│   │       ├── Navigation.vue
│   │       └── Common.module.css
│   │
│   ├── stores/                  # Pinia stores
│   │   ├── authStore.ts
│   │   ├── marketStore.ts
│   │   ├── orderStore.ts
│   │   ├── portfolioStore.ts
│   │   └── alertStore.ts
│   │
│   ├── services/                # API & business logic
│   │   ├── api.ts               # REST API client
│   │   ├── websocket.ts         # WebSocket client
│   │   ├── orderService.ts      # Order validation
│   │   └── notificationService.ts
│   │
│   ├── composables/             # Vue Composition API
│   │   ├── useMarketData.ts
│   │   ├── useCachedData.ts
│   │   └── useWebSocket.ts
│   │
│   ├── types/                   # TypeScript interfaces
│   │   └── index.ts
│   │
│   ├── styles/                  # Global styles
│   │   ├── globals.css          # Tailwind + base styles
│   │   ├── variables.css        # CSS custom properties
│   │   └── theme.css
│   │
│   └── utils/                   # Utility functions
│       ├── pnlCalculator.ts
│       ├── formatter.ts
│       └── localStorage.ts
│
├── tests/
│   ├── stores/                  # Store unit tests
│   ├── components/              # Component tests
│   ├── services/                # Service tests
│   └── integration/             # E2E tests (Playwright)
│
├── public/                      # Static assets
│   └── favicon.ico
│
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Dependencies
├── tailwind.config.js           # Tailwind configuration
├── postcss.config.js            # PostCSS configuration
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running (or use mock server for development)

### Installation

```bash
# 1. Clone repository
git clone <repo-url>
cd trading-dashboard

# 2. Install dependencies
npm install

# 3. Create .env file
cat > .env.local << EOF
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_WS_URL=ws://localhost:3000/ws
VITE_DEBUG_MODE=true
EOF

# 4. Start development server
npm run dev

# 5. Open browser
open http://localhost:5173
```

### Environment Variables

```bash
# .env.local (create this file)

# API Configuration
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_WS_URL=ws://localhost:3000/ws

# Feature Flags
VITE_DEBUG_MODE=false
VITE_MOCK_DATA=false              # Set true to use mock market data

# Feature Toggles
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_ALERTS=true
```

---

## Development Workflow

### 1. Start Dev Server

```bash
npm run dev
```

Output:
```
  VITE v4.5.0  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 2. Write Vue Components (TypeScript)

```vue
<!-- src/components/MyComponent.vue -->
<template>
  <div class="container">
    <h3>{{ title }}</h3>
    <p class="text-lg font-bold">{{ value }}</p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title: string;
  value: number;
}

defineProps<Props>();
</script>

<style module>
.container {
  padding: 1rem;
  border-radius: 0.5rem;
}
</style>
```

### 3. Create Pinia Store

```typescript
// src/stores/exampleStore.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useExampleStore = defineStore('example', () => {
  const data = ref<string[]>([]);
  
  const addItem = (item: string) => {
    data.value.push(item);
  };
  
  return { data, addItem };
});
```

### 4. Use in Component

```vue
<template>
  <div>
    <div v-for="item in data" :key="item">{{ item }}</div>
    <button @click="addItem('new item')">Add</button>
  </div>
</template>

<script setup lang="ts">
import { useExampleStore } from '@/stores/exampleStore';

const store = useExampleStore();
const { data, addItem } = store;
</script>
```

### 5. Run Tests

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

### 6. Build for Production

```bash
npm run build

# Output in dist/ folder
# Analyze bundle size
npm run build -- --analyze
```

---

## Key Integration Points

### 1. Authentication Flow

```typescript
// src/services/api.ts
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.accessToken) {
    config.headers.Authorization = `Bearer ${authStore.accessToken}`;
  }
  return config;
});

// Handle token expiry
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      const refreshed = await authStore.refreshToken();
      if (refreshed) {
        return apiClient.request(error.config);
      } else {
        authStore.logout();
      }
    }
    return Promise.reject(error);
  }
);
```

### 2. WebSocket Connection

```typescript
// src/services/websocket.ts
import io from 'socket.io-client';
import { useMarketStore } from '@/stores/marketStore';
import { useOrderStore } from '@/stores/orderStore';

export const connectWebSocket = (token: string) => {
  const socket = io(import.meta.env.VITE_WS_URL, {
    query: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 30000,
    reconnectionAttempts: Infinity,
  });

  socket.on('priceUpdate', (data) => {
    useMarketStore().updatePrice(data);
  });

  socket.on('orderUpdate', (data) => {
    useOrderStore().updateOrder(data);
  });

  return socket;
};
```

### 3. Real-Time Price Updates with Composable

```typescript
// src/composables/useMarketData.ts
import { computed } from 'vue';
import { useMarketStore } from '@/stores/marketStore';

export const useMarketData = (assetId: string) => {
  const marketStore = useMarketStore();
  
  const price = computed(() => 
    marketStore.prices[assetId]?.currentPrice
  );
  
  return { price };
};
```

Usage in component:
```vue
<template>
  <div>Current price: {{ price }}</div>
</template>

<script setup lang="ts">
import { useMarketData } from '@/composables/useMarketData';

const { price } = useMarketData('asset_123');
</script>
```

### 4. Order Validation

```typescript
// src/services/orderService.ts
import { OrderValidator } from '../utils/validators';

export const validateOrder = (
  order: OrderRequest,
  account: Account
): ValidationResult => {
  const validator = new OrderValidator();
  
  if (order.type === 'buy') {
    return validator.validateBuyOrder(order, account);
  } else {
    return validator.validateSellOrder(order, account);
  }
};

// In component:
const handleSubmitOrder = async (order: OrderRequest) => {
  const validation = validateOrder(order, account);
  if (!validation.valid) {
    setError(validation.error);
    return;
  }
  
  // Submit to API
  const result = await submitOrder(order);
};
```

---

## Common Development Tasks

### Add New Component

1. Create component directory: `src/components/NewFeature/`
2. Create `NewFeature.tsx` with React component
3. Create `NewFeature.module.css` for styles
4. Export from `src/components/index.ts` (create if needed)
5. Use in parent component

### Add New Store

1. Create `src/stores/newStore.ts`
2. Define state interface + Zustand store
3. Export hook: `export const useNewStore = create(...)`
4. Use in components: `const { state, action } = useNewStore()`

### Add New API Endpoint

1. Add method to `src/services/api.ts`
2. Define request/response types in `src/types/index.ts`
3. Handle errors + token refresh
4. Use in component via store action

### Handle Real-Time Updates

1. Emit event from WebSocket in `src/services/websocket.ts`
2. Listen in store: `socket.on('eventName', (data) => ...)`
3. Update store state
4. Component subscribes via hook or Zustand selector

---

## Performance Tips

### 1. Code Splitting

```typescript
// Lazy-load analytics page (big bundle)
const Analytics = React.lazy(() => import('./pages/Analytics'));

<Suspense fallback={<Loading />}>
  <Analytics />
</Suspense>
```

### 2. Memoization

```typescript
// Prevent unnecessary re-renders
const PriceDisplay = React.memo(({ price }: { price: number }) => (
  <span>{price.toFixed(2)}</span>
));
```

### 3. Zustand Selectors

```typescript
// Only subscribe to needed state (not full state)
const price = useMarketStore((state) => state.prices[assetId]?.currentPrice);

// NOT this (re-renders on any market state change):
const allMarketData = useMarketStore();
```

### 4. Chart Optimization

```typescript
// For real-time charts, don't re-render entire chart
// Update only the current candle/data point
const chartRef = useRef<ChartInstance>(null);

useEffect(() => {
  if (chartRef.current) {
    chartRef.current.data.datasets[0].data.push(newPrice);
    chartRef.current.update('none'); // No animation
  }
}, [newPrice]);
```

---

## Debugging

### Enable Debug Mode

```bash
# In .env.local
VITE_DEBUG_MODE=true

# In browser console
localStorage.setItem('DEBUG_TRADING_DASHBOARD', 'true');
```

### Common Issues

**WebSocket connection fails**:
- Check `VITE_WS_URL` env variable
- Verify backend is running
- Check CORS headers in WebSocket response
- Verify JWT token is valid

**Orders not submitting**:
- Check validation errors in browser console
- Verify account balance (sufficient funds)
- Check API response for business logic errors
- Verify access token is not expired

**Price updates not appearing**:
- Check WebSocket connection status (DevTools → Network → WS)
- Verify subscription to assets
- Check market store updates in React DevTools
- Verify component is subscribed to store

**Build is too large**:
```bash
# Analyze bundle
npm run build -- --analyze

# Look for large dependencies
# Consider: code splitting, tree-shaking, minification
```

---

## Deployment

### Build

```bash
npm run build
# Output: dist/ folder (static files ready to serve)
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Env variables via Vercel dashboard or CLI
vercel env add VITE_API_BASE_URL
vercel env add VITE_WS_URL
```

### Deploy to Netlify

```bash
npm run build

# Upload dist/ folder to Netlify
# Or use Netlify CLI:
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

### Environment Variables for Production

```bash
VITE_API_BASE_URL=https://api.yourdomain.com/api/v1
VITE_WS_URL=wss://api.yourdomain.com/ws
VITE_DEBUG_MODE=false
VITE_MOCK_DATA=false
```

---

## Next Steps

1. **Setup backend**: Implement Node.js REST + WebSocket API
2. **Mock data**: Create mock market data service for development
3. **Authentication**: Integrate JWT with backend login
4. **Real-time**: Connect to actual market data provider
5. **Testing**: Write unit + integration tests
6. **Polish**: Performance optimization, accessibility, styling
7. **Deploy**: Push to production environment

---

**Ready to start developing!** 🚀

Questions? Check `/contracts/REST-API.md` and `/contracts/WebSocket-API.md` for detailed API specs.
