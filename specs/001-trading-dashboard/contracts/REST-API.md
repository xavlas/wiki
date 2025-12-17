# REST API Contracts: Trading Dashboard

**Version**: 1.0  
**Date**: 17 décembre 2025  
**Status**: Specification

**Base URL**: `https://api.yourdomain.com/api/v1`

---

## Authentication Endpoints

### POST /auth/login

Authenticate user and receive access + refresh tokens.

**Request**:
```typescript
{
  email: string;      // User email
  password: string;   // User password
}
```

**Response (200 OK)**:
```typescript
{
  accessToken: string;     // JWT token (15min expiry)
  refreshToken: string;    // Refresh token (7 days expiry)
  user: {
    id: string;
    email: string;
    username: string;
  };
}
```

**Error (401 Unauthorized)**:
```typescript
{
  error: "Invalid email or password"
}
```

**FR Coverage**: FR-011 (Authentication)

---

### POST /auth/refresh

Refresh expired access token using refresh token.

**Request**:
```typescript
{
  refreshToken: string;  // Current refresh token
}
```

**Response (200 OK)**:
```typescript
{
  accessToken: string;   // New JWT token
}
```

**Error (401 Unauthorized)**:
```typescript
{
  error: "Invalid or expired refresh token"
}
```

---

### POST /auth/logout

Invalidate tokens (server-side session cleanup).

**Request**:
```typescript
{
  refreshToken: string;  // Token to invalidate
}
```

**Response (200 OK)**:
```typescript
{
  success: true;
  message: "Logged out successfully"
}
```

---

## Portfolio Endpoints

### GET /portfolio

Fetch user's account summary and current positions.

**Query Parameters**: None

**Response (200 OK)**:
```typescript
{
  account: {
    userId: string;
    balance: number;              // Cash balance
    buyingPower: number;          // Available for trading
    totalPortfolioValue: number;  // Holdings + cash
    accountStatus: 'active' | 'frozen' | 'closed';
  };
  positions: [
    {
      id: string;
      assetId: string;
      ticker: string;
      quantity: number;
      entryPrice: number;
      currentPrice: number;
      unrealizedPnL: number;      // (currentPrice - entryPrice) * quantity
      percentageReturn: number;   // (unrealizedPnL / (entryPrice * quantity)) * 100
      lastUpdated: string;        // ISO 8601 timestamp
    }
  ];
}
```

**FR Coverage**: FR-005 (Portfolio summary), FR-006 (Position details), FR-015 (Cash balance)

---

### GET /portfolio/performance

Fetch portfolio performance metrics and historical data.

**Query Parameters**:
- `startDate` (optional): ISO 8601 date string (default: 30 days ago)
- `endDate` (optional): ISO 8601 date string (default: today)

**Response (200 OK)**:
```typescript
{
  totalGainLoss: number;       // Sum of realized + unrealized P&L
  percentageReturn: number;    // (totalGainLoss / initialValue) * 100
  realizedGainLoss: number;    // From closed positions (FR-009)
  unrealizedGainLoss: number;  // From open positions
  bestTrade: {
    tradeId: string;
    realizedPnL: number;
    percentageReturn: number;
    date: string;
  };
  worstTrade: {
    tradeId: string;
    realizedPnL: number;
    percentageReturn: number;
    date: string;
  };
  winRate: number;             // Percentage of trades with positive P&L
  averageTradeSize: number;    // Average dollar value per trade
  tradesCount: number;         // Total trades in period
  dailyPerformance: [
    {
      date: string;            // YYYY-MM-DD
      gainLoss: number;
      percentageReturn: number;
    }
  ];
}
```

**FR Coverage**: FR-009 (Performance metrics)

---

### GET /portfolio/allocation

Fetch asset allocation breakdown.

**Response (200 OK)**:
```typescript
{
  allocation: [
    {
      assetId: string;
      ticker: string;
      value: number;           // Current position value
      percentage: number;      // % of total portfolio
    }
  ];
  cash: number;                // Cash percentage
  totalValue: number;          // Total portfolio value
}
```

---

## Order Endpoints

### POST /orders

Create new buy/sell order.

**Request** (FR-002):
```typescript
{
  assetId: string;
  type: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  quantity: number;            // Positive integer
  price?: number;              // Required for limit orders; ignored for market
}
```

**Response (201 Created)**:
```typescript
{
  orderId: string;
  assetId: string;
  type: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  quantity: number;
  price: number;               // For market: execution price; for limit: limit price
  status: 'pending' | 'filled' | 'partially_filled';
  executedQuantity: number;    // Initially 0 for pending
  createdAt: string;           // ISO 8601 timestamp
  updatedAt: string;
}
```

**Error (400 Bad Request)** - FR-003 (Validation):
```typescript
{
  error: "Insufficient funds" | "Invalid quantity" | "Invalid price" | "Asset not found"
}
```

**Error (429 Too Many Requests)** - Edge case (duplicate order):
```typescript
{
  error: "Duplicate order detected (within 500ms)"
}
```

**FR Coverage**: FR-002 (Order execution), FR-003 (Validation)

---

### GET /orders

List user's orders with pagination.

**Query Parameters**:
- `status` (optional): 'pending' | 'filled' | 'partially_filled' | 'cancelled' | 'rejected'
- `limit` (optional, default: 20): Number of records per page
- `offset` (optional, default: 0): Pagination offset
- `sortBy` (optional): 'createdAt' | 'status' (default: createdAt DESC)

**Response (200 OK)**:
```typescript
{
  orders: [
    {
      orderId: string;
      assetId: string;
      ticker: string;
      type: 'buy' | 'sell';
      orderType: 'market' | 'limit';
      quantity: number;
      price: number;
      status: 'pending' | 'filled' | 'partially_filled' | 'cancelled' | 'rejected';
      executedQuantity: number;
      createdAt: string;
      updatedAt: string;
      errorMessage?: string;  // If rejected
    }
  ];
  total: number;              // Total matching orders
  limit: number;
  offset: number;
}
```

**FR Coverage**: FR-004 (Trading history), FR-013 (Order status)

---

### GET /orders/:orderId

Get single order details.

**Response (200 OK)**: Same as single order object from GET /orders

**Error (404 Not Found)**:
```typescript
{
  error: "Order not found"
}
```

---

### DELETE /orders/:orderId

Cancel a pending or partially filled order.

**Response (200 OK)**:
```typescript
{
  success: true;
  orderId: string;
  status: 'cancelled';
  message: "Order cancelled successfully"
}
```

**Error (400 Bad Request)**:
```typescript
{
  error: "Cannot cancel filled or rejected order"
}
```

**FR Coverage**: FR-014 (Cancel orders)

---

## Trade History Endpoints

### GET /trades

Fetch completed trades (historical record).

**Query Parameters** (FR-010):
- `startDate` (optional): ISO 8601 date string
- `endDate` (optional): ISO 8601 date string
- `assetId` (optional): Filter by specific asset
- `type` (optional): 'buy' | 'sell'
- `limit` (optional, default: 50): Records per page
- `offset` (optional, default: 0): Pagination offset

**Response (200 OK)**:
```typescript
{
  trades: [
    {
      tradeId: string;
      assetId: string;
      ticker: string;
      type: 'buy' | 'sell';
      quantity: number;
      executionPrice: number;
      totalCost: number;       // quantity * executionPrice
      realizedPnL?: number;    // For sell trades only
      executedAt: string;      // ISO 8601 timestamp
    }
  ];
  total: number;               // Total matching trades
  limit: number;
  offset: number;
}
```

**FR Coverage**: FR-004 (Trading history), FR-010 (History filtering)

---

### GET /trades/:tradeId

Get single trade details.

**Response (200 OK)**: Same as single trade object from GET /trades

---

## Asset Endpoints

### GET /assets

List all tradable assets with current prices.

**Query Parameters**:
- `limit` (optional, default: 100): Records per page
- `offset` (optional, default: 0): Pagination offset
- `search` (optional): Filter by ticker or name

**Response (200 OK)**:
```typescript
{
  assets: [
    {
      assetId: string;
      ticker: string;
      name: string;
      currentPrice: number;
      priceChange24h: number;      // Dollar change
      percentChange24h: number;    // Percentage change
      lastUpdated: string;         // ISO 8601 timestamp
      marketStatus: 'open' | 'closed';
    }
  ];
  total: number;
}
```

**FR Coverage**: FR-001 (Real-time prices)

---

### GET /assets/:assetId

Get single asset details with extended information.

**Response (200 OK)**:
```typescript
{
  assetId: string;
  ticker: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  percentChange24h: number;
  high52Week: number;
  low52Week: number;
  marketCap?: number;          // If available
  volume24h?: number;          // If available
  lastUpdated: string;
}
```

---

## Price Alert Endpoints

### POST /alerts

Create price alert.

**Request** (FR-007):
```typescript
{
  assetId: string;
  threshold: number;                // Alert trigger price
  condition: 'above' | 'below';     // Trigger when price crosses threshold
}
```

**Response (201 Created)**:
```typescript
{
  alertId: string;
  assetId: string;
  threshold: number;
  condition: 'above' | 'below';
  isActive: boolean;               // true on creation
  createdAt: string;
}
```

**FR Coverage**: FR-007 (Alert creation)

---

### GET /alerts

List user's active alerts.

**Response (200 OK)**:
```typescript
{
  alerts: [
    {
      alertId: string;
      assetId: string;
      ticker: string;
      currentPrice: number;
      threshold: number;
      condition: 'above' | 'below';
      isActive: boolean;
      createdAt: string;
      triggeredAt?: string;    // If triggered
    }
  ];
}
```

---

### DELETE /alerts/:alertId

Delete/disable an alert.

**Response (200 OK)**:
```typescript
{
  success: true;
  alertId: string;
  message: "Alert deleted successfully"
}
```

**FR Coverage**: FR-007, FR-008 (Alert management)

---

## Error Handling

### Standard Error Response

**Format**:
```typescript
{
  error: string;               // Error message
  code?: string;               // Error code for client handling
  details?: Record<string, string>; // Additional details
  timestamp: string;           // ISO 8601 timestamp
}
```

### Common HTTP Status Codes

- `200 OK`: Successful GET/POST
- `201 Created`: Resource created
- `204 No Content`: Successful DELETE
- `400 Bad Request`: Invalid input (FR-003 validation failures)
- `401 Unauthorized`: Authentication failed
- `403 Forbidden`: Authorized but insufficient permissions
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded (edge case handling)
- `500 Internal Server Error`: Server error
- `503 Service Unavailable`: Temporary service down

---

## Authentication

### Header Format

All authenticated requests (except login) must include:

```
Authorization: Bearer <accessToken>
```

### Token Expiry & Refresh

- Access token: 15 minutes expiry
- Refresh token: 7 days expiry
- Client should refresh proactively before expiry
- If token invalid: Refresh using refresh token
- If refresh fails: Redirect to login

---

## Rate Limiting

- **Authenticated users**: 100 requests per minute
- **Login endpoint**: 5 requests per minute (per IP)
- Headers returned:
  - `X-RateLimit-Limit`: Total limit
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Unix timestamp of reset

---

## Versioning

API uses version prefix: `/api/v1/`

Future versions (v2, v3) will be available at `/api/v2/`, etc.

Current version: **1.0**
