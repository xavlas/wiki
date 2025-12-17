# Feature Specification: Online Trading Dashboard

**Feature Branch**: `001-trading-dashboard`  
**Created**: 17 décembre 2025  
**Status**: Draft  
**Input**: User description: "créer un dashboard pour faire du trading en ligne"

---

## Clarifications

### Session 17-12-2025

- **Q: Backend Technology** → **A: Node.js + Express (TypeScript)** - Enables full-stack TypeScript consistency, aligns with existing cart-service in repo, provides proven ecosystem for trading APIs with real-time support
- **Q: Market Data Source** → **A: Mock data for MVP + IEX Cloud for production** - Enables fast frontend development independent of external API setup; IEX Cloud is industry-standard for stock market data with comprehensive coverage
- **Q: Dashboard Layout** → **A: Tabbed interface (Dashboard, Orders, Portfolio, Analytics, Alerts as separate tabs)** - Clean separation of features; reduces cognitive load; allows independent feature updates; each tab maintains its own context and scrolling state

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Real-Time Market Data (Priority: P1)

A trader needs to see current prices, market trends, and portfolio performance at a glance when they open the dashboard. This is the core functionality that enables all trading decisions.

**Why this priority**: Without real-time market data visibility, traders cannot make informed trading decisions. This is the foundational feature.

**Independent Test**: Can be fully tested by logging in and verifying that current prices, charts, and market indicators are displayed and updated in real-time, delivering immediate market awareness.

**Acceptance Scenarios**:

1. **Given** a user is logged in, **When** they access the dashboard, **Then** they see current prices for their watched assets updated in real-time
2. **Given** the dashboard is open, **When** market data updates, **Then** the display reflects price changes within 1 second
3. **Given** a user is viewing the dashboard, **When** they look at their portfolio section, **Then** they see their current holdings with current market values
4. **Given** market volatility occurs, **When** a watched asset price changes significantly (threshold-based), **Then** a visual indicator highlights the change

---

### User Story 2 - Execute Buy/Sell Orders (Priority: P1)

A trader needs to quickly execute buy and sell orders directly from the dashboard with confirmation and order status tracking.

**Why this priority**: Order execution is a critical feature for an active trading platform. Without this, the dashboard is only informational.

**Independent Test**: Can be fully tested by executing a buy or sell order, confirming the order details, and verifying the order appears in the order history with correct status, delivering complete trading capability.

**Acceptance Scenarios**:

1. **Given** a user is viewing a market asset, **When** they click "Buy" or "Sell", **Then** an order form appears with quantity, price, and order type options
2. **Given** an order form is open, **When** the user enters order details and confirms, **Then** the order is submitted and receives an order ID
3. **Given** an order is submitted, **When** the order is processing, **Then** the user sees a pending status indicator
4. **Given** an order is executed, **When** the trade completes, **Then** the user sees a success confirmation with execution price and timestamp
5. **Given** a user attempts to place an order with insufficient funds, **When** they submit the order, **Then** they receive a clear error message and the order is rejected

---

### User Story 3 - Monitor Portfolio Performance (Priority: P1)

A trader needs to track their portfolio's performance metrics (gains/losses, return percentages, asset allocation) to understand their trading results.

**Why this priority**: Performance tracking is essential for traders to evaluate their trading strategy and make decisions about portfolio adjustments.

**Independent Test**: Can be fully tested by viewing portfolio summary with gains/losses, allocation breakdown, and performance history, delivering complete portfolio visibility.

**Acceptance Scenarios**:

1. **Given** a user has open positions, **When** they view the portfolio section, **Then** they see total portfolio value, total gain/loss, and percentage return
2. **Given** a user is viewing portfolio details, **When** they look at individual positions, **Then** each position shows entry price, current price, quantity, and P&L
3. **Given** time passes, **When** a user checks the dashboard, **Then** they see updated performance metrics reflecting current market prices
4. **Given** a user closes a position, **When** they view portfolio history, **Then** they see the closed position with realized P&L in their trading history

---

### User Story 4 - Set Price Alerts (Priority: P2)

A trader wants to be notified when an asset reaches a specific price point so they can act quickly without constantly monitoring the screen.

**Why this priority**: Price alerts automate monitoring and enable traders to respond to opportunities or risks promptly without manual checking.

**Independent Test**: Can be fully tested by setting a price alert on an asset, verifying the alert triggers when price is reached, and confirming notification delivery, delivering automated market monitoring.

**Acceptance Scenarios**:

1. **Given** a user is viewing an asset, **When** they set an alert threshold, **Then** the alert is created and appears in their active alerts list
2. **Given** an alert is set, **When** the asset price reaches the threshold, **Then** the user receives a notification (in-app and/or email)
3. **Given** an alert has triggered, **When** the user views the notification, **Then** they can quickly navigate to the asset to place an order

---

### User Story 5 - View Trading History and Analytics (Priority: P2)

A trader wants to review their past trades, performance over time, and detailed analytics to analyze their trading decisions.

**Why this priority**: Historical analysis helps traders improve strategy and understand patterns in their trading performance.

**Independent Test**: Can be fully tested by viewing a complete trading history with filters and analytics charts showing performance trends over time, delivering trading insights.

**Acceptance Scenarios**:

1. **Given** a user has completed trades, **When** they open the trading history section, **Then** they see a list of all past trades with date, asset, price, quantity, and result
2. **Given** a user is viewing trading history, **When** they apply filters (date range, asset type), **Then** the list is filtered accordingly
3. **Given** a user is on the analytics view, **When** they view performance charts, **Then** they see profit/loss trends, win rate, and other performance metrics

---

### Edge Cases

- What happens when the market is closed? System displays last known prices with a "market closed" indicator
- How does the system handle network disconnection? Display cached data and show reconnection status indicator; sync when connection restored
- What happens when a user tries to place an order with zero balance? System prevents order submission and displays insufficient funds message
- How does the system handle extreme price movements or flash crashes? Display data accurately without filtering; let user decide on action
- What happens when an alert condition is met after market close? Alert triggers immediately when market reopens or at configured time
- How does the system handle duplicate rapid orders? Second order within 500ms is rejected with "duplicate order" message

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display real-time price data for all tradable assets with updates at least every 1 second
- **FR-002**: System MUST allow users to execute buy and sell orders with customizable order types (market, limit)
- **FR-003**: System MUST validate order parameters (sufficient funds, valid quantity, valid price) before order execution
- **FR-004**: System MUST maintain a complete trading history with all order details (timestamp, asset, price, quantity, status)
- **FR-005**: System MUST display portfolio summary showing total value, total P&L, and percentage return
- **FR-006**: System MUST display individual position details including entry price, current price, quantity, and unrealized P&L
- **FR-007**: System MUST allow users to set price alerts for specific assets and price thresholds
- **FR-008**: System MUST notify users when price alerts are triggered (in-app notification minimum; email optional)
- **FR-009**: System MUST calculate and display performance metrics (win rate, average trade size, best/worst trade)
- **FR-010**: System MUST support filtering of trading history by date range, asset type, and trade status
- **FR-011**: System MUST authenticate users and ensure only authorized access to their personal trading data
- **FR-012**: System MUST persist all user data (orders, alerts, preferences) reliably
- **FR-013**: System MUST display order status updates (pending, filled, partially filled, cancelled, rejected) in real-time
- **FR-014**: System MUST allow users to cancel open orders (if order type supports cancellation)
- **FR-015**: System MUST display current cash balance and available buying power

### Key Entities

- **User**: Represents a trader with authentication credentials, preferences, and account settings
- **Account**: Contains user's cash balance, portfolio holdings, and account status
- **Asset**: Represents a tradable security (stock, cryptocurrency, etc.) with ticker, name, current price, and market data
- **Position**: Represents a current holding (quantity, entry price, current value, unrealized P&L)
- **Order**: Represents a buy/sell request with status, execution details, and timestamps
- **PriceAlert**: User-defined notification trigger when asset reaches specific price threshold
- **Trade**: Completed historical record of a buy/sell execution with realized P&L
- **Portfolio**: Aggregation of all user positions showing allocation and performance

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can place a market order from dashboard and see execution confirmation within 2 seconds
- **SC-002**: Real-time price data updates are delivered with latency under 1 second for 95% of updates
- **SC-003**: Traders can view their portfolio performance metrics (P&L, allocation) within 1 click
- **SC-004**: Price alerts trigger notifications within 5 seconds of threshold being met
- **SC-005**: System supports at least 1000 concurrent active traders without performance degradation
- **SC-006**: 95% of traders successfully place their first order within 3 minutes of opening the dashboard
- **SC-007**: Trading history and analytics are available for all historical trades (no data loss)
- **SC-008**: System maintains 99.9% uptime during market hours
- **SC-009**: Traders report satisfaction of at least 4/5 with dashboard responsiveness and ease of use
- **SC-010**: Page load time from login to dashboard display is under 3 seconds

## Assumptions

- Users have stable internet connections for real-time data updates
- Market data will be provided by a real-time data feed service
- Initial implementation focuses on individual trader accounts (not institutional)
- Standard trading hours assumptions (market hours notifications, market closed indicators)
- Users are familiar with basic trading concepts (buy, sell, orders)
- No margin trading or leverage features in initial version
- Cash settlement assumed (T+2 or similar not tracked in dashboard UI)
