# WebSocket API Contracts: Trading Dashboard

**Version**: 1.0  
**Date**: 17 décembre 2025  
**Status**: Specification

**WebSocket URL**: `wss://api.yourdomain.com/ws`

---

## Overview

WebSocket connection provides real-time updates for market data, order status changes, and price alerts.

**Connection Pattern**:
- Query parameter: `?token=<JWT_accessToken>`
- Automatic reconnection with exponential backoff (1s, 2s, 4s, 8s, max 30s)
- Server ping every 30 seconds; client must pong within 5s or disconnection
- Message format: JSON with `type` and `data` fields

---

## Connection Lifecycle

### Client → Server: Connect

**Message**:
```typescript
// Implicit on WebSocket connection with token parameter
// No explicit message needed; server receives token in URL
```

**Server → Client: Connection Acknowledged**:
```typescript
{
  type: 'connected',
  data: {
    sessionId: string;
    userId: string;
    timestamp: string;  // ISO 8601
  }
}
```

---

### Server → Client: Disconnect Notification

**Message**:
```typescript
{
  type: 'disconnect',
  data: {
    reason: 'token_expired' | 'idle_timeout' | 'server_shutdown' | 'token_invalid';
    message: string;
    reconnectIn?: number;  // Milliseconds (if server will restart)
  }
}
```

**Action**: Client should refresh token and reconnect; or redirect to login if token invalid.

---

### Server → Client: Connection Error

**Message**:
```typescript
{
  type: 'error',
  data: {
    code: 'unauthorized' | 'invalid_token' | 'token_expired';
    message: string;
  }
}
```

---

## Real-Time Price Updates (FR-001)

### Server → Client: Price Update

**Frequency**: Whenever asset price changes (typically batched every 100-500ms)

**Message**:
```typescript
{
  type: 'priceUpdate',
  data: {
    assetId: string;
    ticker: string;
    currentPrice: number;
    priceChange24h: number;    // Dollar change from 24h ago
    percentChange24h: number;  // Percentage change from 24h ago
    high: number;              // Day high
    low: number;               // Day low
    volume: number;            // Trading volume today
    timestamp: string;         // ISO 8601; when price was recorded
  }
}
```

**Example**:
```json
{
  "type": "priceUpdate",
  "data": {
    "assetId": "asset_123",
    "ticker": "AAPL",
    "currentPrice": 185.42,
    "priceChange24h": 2.15,
    "percentChange24h": 1.17,
    "high": 186.50,
    "low": 183.10,
    "volume": 52000000,
    "timestamp": "2025-12-17T14:30:45.123Z"
  }
}
```

**Subscription**:
```typescript
// Client → Server: Subscribe to specific assets
{
  type: 'subscribe',
  data: {
    assets: ['asset_123', 'asset_456']  // Asset IDs to watch
  }
}
```

**Server → Client: Subscription Confirmed**:
```typescript
{
  type: 'subscribed',
  data: {
    assets: ['asset_123', 'asset_456']
  }
}
```

**FR Coverage**: FR-001 (Real-time price data, < 1 second latency)

---

## Order Status Updates (FR-013)

### Server → Client: Order Update

**Trigger**: Order status changes (pending → filled, etc.)

**Message**:
```typescript
{
  type: 'orderUpdate',
  data: {
    orderId: string;
    assetId: string;
    ticker: string;
    type: 'buy' | 'sell';
    quantity: number;
    status: 'pending' | 'filled' | 'partially_filled' | 'cancelled' | 'rejected';
    executedQuantity: number;
    executionPrice?: number;              // When partially or fully filled
    totalExecutedValue?: number;          // executedQuantity * executionPrice
    remainingQuantity: number;            // quantity - executedQuantity
    timestamp: string;                    // When order was updated
    errorMessage?: string;                // If rejected/cancelled
    reasonCode?: 'insufficient_funds' | 'market_closed' | 'invalid_price' | 'user_cancelled';
  }
}
```

**Example - Order Filled**:
```json
{
  "type": "orderUpdate",
  "data": {
    "orderId": "order_789",
    "assetId": "asset_123",
    "ticker": "AAPL",
    "type": "buy",
    "quantity": 100,
    "status": "filled",
    "executedQuantity": 100,
    "executionPrice": 185.42,
    "totalExecutedValue": 18542.00,
    "remainingQuantity": 0,
    "timestamp": "2025-12-17T14:31:20.456Z"
  }
}
```

**Example - Order Rejected**:
```json
{
  "type": "orderUpdate",
  "data": {
    "orderId": "order_790",
    "assetId": "asset_456",
    "ticker": "MSFT",
    "type": "sell",
    "quantity": 50,
    "status": "rejected",
    "executedQuantity": 0,
    "remainingQuantity": 50,
    "timestamp": "2025-12-17T14:32:10.789Z",
    "errorMessage": "Insufficient shares in account",
    "reasonCode": "insufficient_funds"
  }
}
```

**FR Coverage**: FR-002 (Order execution), FR-013 (Real-time order status), FR-004 (Order history)

---

## Price Alert Triggers (FR-008)

### Server → Client: Alert Triggered

**Trigger**: Asset price crosses alert threshold

**Message**:
```typescript
{
  type: 'alertTriggered',
  data: {
    alertId: string;
    assetId: string;
    ticker: string;
    threshold: number;
    condition: 'above' | 'below';
    currentPrice: number;
    priceChange: number;                  // Change since threshold set
    percentageChange: number;
    timestamp: string;                    // When threshold was crossed
  }
}
```

**Example**:
```json
{
  "type": "alertTriggered",
  "data": {
    "alertId": "alert_555",
    "assetId": "asset_789",
    "ticker": "GOOGL",
    "threshold": 150.00,
    "condition": "above",
    "currentPrice": 150.25,
    "priceChange": 5.50,
    "percentageChange": 3.79,
    "timestamp": "2025-12-17T15:00:30.123Z"
  }
}
```

**User Action**: Client should show notification (in-app toast) + optional email notification

**FR Coverage**: FR-007 (Set alerts), FR-008 (Alert notifications)

---

## Portfolio Updates (FR-005, FR-006)

### Server → Client: Portfolio Update

**Trigger**: When positions change (after order fill) or prices update significantly

**Message**:
```typescript
{
  type: 'portfolioUpdate',
  data: {
    totalPortfolioValue: number;
    totalGainLoss: number;
    percentageReturn: number;
    updatedPositions: [
      {
        positionId: string;
        assetId: string;
        ticker: string;
        quantity: number;
        entryPrice: number;
        currentPrice: number;
        unrealizedPnL: number;
        percentageReturn: number;
        lastUpdated: string;
      }
    ];
    timestamp: string;
  }
}
```

**Frequency**: Every 1 second (batched with price updates) or when positions change

**FR Coverage**: FR-005 (Portfolio summary), FR-006 (Position details)

---

## Connection Health Checks

### Server → Client: Ping

**Frequency**: Every 30 seconds

**Message**:
```typescript
{
  type: 'ping',
  data: {
    timestamp: string;
  }
}
```

### Client → Server: Pong

**Required Response**: Within 5 seconds or server disconnects

**Message**:
```typescript
{
  type: 'pong',
  data: {
    timestamp: string;  // Echo server's timestamp
  }
}
```

---

## Error Handling

### Server → Client: Error Message

**Message**:
```typescript
{
  type: 'error',
  data: {
    code: 'unauthorized' | 'subscription_failed' | 'message_invalid' | 'server_error';
    message: string;
    errorId?: string;  // For debugging
  }
}
```

**Example**:
```json
{
  "type": "error",
  "data": {
    "code": "unauthorized",
    "message": "Token expired",
    "errorId": "err_123456"
  }
}
```

---

## Network Resilience (Edge Case)

### Reconnection Logic (Client-Side)

```typescript
// Exponential backoff: 1s, 2s, 4s, 8s, 16s, 30s (max)
reconnectAttempts = 0;
maxReconnectAttempts = Infinity;  // Keep trying forever
baseDelay = 1000;                 // 1 second

onDisconnect() {
  delay = Math.min(baseDelay * (2 ** reconnectAttempts), 30000);
  reconnectAttempts++;
  setTimeout(() => reconnect(), delay);
}

// On successful reconnect
onConnect() {
  reconnectAttempts = 0;
  resubscribeToAssets();
}
```

### Offline Fallback (Client-Side)

```typescript
// While WebSocket disconnected:
1. Display cached price data with "offline" badge
2. Prevent order submissions (show "offline" state)
3. Queue alert checks (basic client-side validation)
4. On reconnect: Sync queued changes + refresh data
```

**FR Coverage**: Edge case - network disconnection handling

---

## Message Size & Performance

### Typical Message Sizes

| Message Type | Size (bytes) | Frequency |
|--------------|------------|-----------|
| priceUpdate | ~180 | 1-100 Hz (batched every 100-500ms) |
| orderUpdate | ~220 | On status change (variable) |
| alertTriggered | ~160 | On threshold cross (variable) |
| portfolioUpdate | ~500 | 1 Hz (with prices) |
| ping/pong | ~50 | Every 30s |

### Network Optimization

- **Batching**: 5-10 price updates sent in single JSON array per batch
- **Compression**: gzip WebSocket frames (if client supports)
- **Delta updates**: Only send changed fields (implementation detail)

---

## Security

### Token Validation

- Server validates JWT token in URL parameter before allowing any messages
- Token expiry: 15 minutes (same as REST API)
- Client must disconnect and reconnect with new token before expiry
- If token expires mid-session: Server sends `disconnect` message with `token_expired` reason

### Message Validation

- All incoming messages must have `type` and `data` fields
- Invalid messages rejected with `error` response
- No subscriptions without authentication

### Cross-Origin

- WebSocket origin must match whitelist (same domain as REST API)
- CORS headers verified on handshake

---

## Subscription Management

### Subscribe to Assets (Optional Enhancement)

**Client → Server**:
```typescript
{
  type: 'subscribe',
  data: {
    assets: ['asset_123', 'asset_456', 'asset_789']
  }
}
```

**Server → Client**:
```typescript
{
  type: 'subscribed',
  data: {
    assets: ['asset_123', 'asset_456', 'asset_789'],
    timestamp: string;
  }
}
```

**Unsubscribe**:
```typescript
{
  type: 'unsubscribe',
  data: {
    assets: ['asset_123']  // Remove from subscription
  }
}
```

**FR Coverage**: Performance optimization (only receive prices for watched assets)

---

## Debugging & Logging

### Server-Side Logging

All WebSocket events should log:
- Connection/disconnection with sessionId
- Token validation failures
- Message errors with errorId
- Unusual patterns (high subscription count, rapid reconnects)

### Client-Side Logging

```typescript
// Recommended client-side logging
ws.on('connect', () => console.log('WS connected'))
ws.on('disconnect', (reason) => console.warn('WS disconnected:', reason))
ws.on('error', (error) => console.error('WS error:', error))

// Debug mode (development only)
if (process.env.DEBUG_WS) {
  ws.on('*', (event, data) => console.debug(`[WS] ${event}:`, data))
}
```

---

## Summary of FR Coverage

| Functional Requirement | WebSocket Events |
|------------------------|------------------|
| FR-001 (Real-time prices) | `priceUpdate` |
| FR-002 (Execute orders) | `orderUpdate` (confirmation) |
| FR-004 (Trading history) | `orderUpdate` (fills) |
| FR-005 (Portfolio summary) | `portfolioUpdate` |
| FR-006 (Position details) | `portfolioUpdate` |
| FR-007 (Set alerts) | - (REST endpoint) |
| FR-008 (Alert notifications) | `alertTriggered` |
| FR-013 (Order status) | `orderUpdate` |

---

**Last Updated**: 17 décembre 2025
