# Social Engagement Marketplace - MVP v1

Trust-based Social Engagement Marketplace connecting Customers and Workers with blockchain-backed payments.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js, TailwindCSS, TypeScript |
| Backend | NestJS, Prisma, PostgreSQL |
| Cache | Redis, BullMQ |
| Blockchain | Base Network, USDC |
| Auth | Google OAuth2, Wallet Signature |

## Project Structure

```
├── apps/
│   ├── api/          # NestJS Backend
│   │   ├── prisma/   # Schema, migrations, seed
│   │   └── src/
│   │       ├── auth/          # Google OAuth + JWT + Wallet
│   │       ├── users/         # User management
│   │       ├── wallet/        # Point economy & wallet
│   │       ├── campaigns/     # Campaign management
│   │       ├── templates/     # Task template engine
│   │       ├── tasks/         # Task claim, submit, review
│   │       ├── withdraw/      # Withdraw & escrow
│   │       ├── notifications/ # Notification system
│   │       ├── categories/    # Category management
│   │       ├── treasury/      # Treasury management
│   │       ├── settings/      # Global settings
│   │       ├── reputation/    # Worker reputation
│   │       ├── trusted-workers/ # Trusted worker lists
│   │       ├── worker-groups/   # Worker grouping
│   │       ├── audit/         # Audit logging
│   │       └── common/        # Guards, decorators, DTOs
│   └── web/          # Next.js Frontend (TBD)
├── packages/
│   └── shared/       # Shared types (TBD)
└── .env.example
```

## Quick Start

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 14
- Redis >= 6

### Setup

```bash
# Install dependencies
cd apps/api
npm install

# Setup database
cp .env.example .env
# Edit .env with your database credentials

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Start development server
npm run start:dev
```

### API Documentation

Once running, visit: `http://localhost:3001/api/docs`

## API Endpoints

### Auth
- `POST /api/v1/auth/google` - Exchange Google code for JWT
- `GET /api/v1/auth/google` - Redirect to Google OAuth
- `POST /api/v1/auth/wallet/connect` - Connect wallet (protected)
- `GET /api/v1/auth/me` - Get current user (protected)

### Users
- `GET /api/v1/users/me` - Get profile (protected)
- `PATCH /api/v1/users/me` - Update profile (protected)

### Wallet
- `GET /api/v1/wallet` - Get wallet balance (protected)
- `GET /api/v1/wallet/transactions` - Transaction history (protected)
- `POST /api/v1/wallet/deposit` - Deposit USDC (customer)
- `POST /api/v1/wallet/withdraw` - Request withdraw (worker)

### Campaigns
- `POST /api/v1/campaigns` - Create campaign (customer)
- `GET /api/v1/campaigns` - List campaigns (public)
- `GET /api/v1/campaigns/mine` - My campaigns (customer)
- `GET /api/v1/campaigns/available` - Available tasks (worker)
- `POST /api/v1/campaigns/:id/publish` - Publish campaign
- `POST /api/v1/campaigns/:id/pause` - Pause campaign
- `POST /api/v1/campaigns/:id/cancel` - Cancel campaign

### Templates
- `POST /api/v1/templates` - Create template (customer)
- `GET /api/v1/templates` - My templates
- `POST /api/v1/templates/:id/clone` - Clone template

### Tasks
- `POST /api/v1/tasks/claim` - Claim task (worker)
- `POST /api/v1/tasks/submit` - Submit proof (worker)
- `POST /api/v1/tasks/review` - Review proof (customer)
- `GET /api/v1/tasks/available` - Available tasks (worker)
- `GET /api/v1/tasks/my` - My tasks (worker)

### Withdraw
- `POST /api/v1/withdraw` - Request withdraw (worker)
- `GET /api/v1/withdraw/my` - My withdraws
- `PATCH /api/v1/withdraw/:id/process` - Process withdraw (owner)

### Notifications
- `GET /api/v1/notifications` - My notifications
- `GET /api/v1/notifications/unread-count` - Unread count
- `PATCH /api/v1/notifications/read-all` - Mark all read

## Economy

- **1 USDC = 100 Points**
- **Campaign Fee:** 10% (deducted from customer)
- **Withdraw Fee:** 1% (deducted from worker)
- Points are created (minted) only when USDC is deposited
- Points are destroyed (burned) only when withdrawing

## Identity Tiers

| Tier | Requirements | Benefits |
|------|-------------|----------|
| SUS | Wallet only | Limited campaigns, small claim limit |
| GOODMAN | Wallet + 1 social | All normal campaigns |
| VERIFIED | Wallet + Google + Twitter + Discord | All campaigns, priority claim, fast withdraw |

## Database Models (20+ tables)

Users, Wallets, WalletTransactions, Identity, SocialAccounts, Templates, Categories, Campaigns, CampaignTasks, Claims, Proofs, TrustedWorkers, WorkerGroups, WorkerGroupMembers, WorkerTags, Notifications, Withdraws, AuditLogs, Treasury, Settings
