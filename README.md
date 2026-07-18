# Veon

Trust-based Social Engagement Marketplace — mempertemukan **Customer** dan **Worker** dengan pembayaran berbasis blockchain (Base + USDC).

---

## Overview

Veon adalah platform marketplace engagement media sosial. Customer membuat campaign untuk mendapatkan engagement (like, follow, comment, dll) dari worker yang terverifikasi. Worker menyelesaikan task dan mendapat reward dalam bentuk Point yang dapat di-convert ke USDC.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js, React, TypeScript, TailwindCSS, shadcn/ui |
| **Backend** | NestJS, TypeScript, Prisma, PostgreSQL |
| **Cache/Queue** | Redis, BullMQ |
| **Auth** | Google OAuth 2.0, SIWE (Sign-In with Ethereum), JWT |
| **Blockchain** | Base (L2), USDC, viem, wagmi |
| **API Docs** | Swagger (OpenAPI) |
| **Package Manager** | pnpm (monorepo) |

---

## Architecture

```mermaid
graph TB
    Client["🌐 Client<br/>(Next.js Web)"]
    API["⚡ NestJS API<br/>:3001"]
    Swagger["📄 Swagger Docs<br/>/api/docs"]
    DB[("🐘 PostgreSQL")]
    Redis[("🔴 Redis")]
    Queue["📬 BullMQ Queue"]
    Blockchain["⛓️ Base Network"]

    Client -->|REST API| API
    Client -.->|API Docs| Swagger
    API --> DB
    API --> Redis
    API --> Queue
    API -->|USDC Transfer| Blockchain

    subgraph Backend Modules
        Auth["🔐 Auth"]
        Wallet["💰 Wallet"]
        Campaign["📢 Campaign"]
        Task["📋 Task"]
        Withdraw["💸 Withdraw"]
    end

    API --- Auth
    API --- Wallet
    API --- Campaign
    API --- Task
    API --- Withdraw
```

---

## Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend
    participant Google as Google OAuth
    participant Wallet as MetaMask/Rabby

    User->>FE: Click Login with Google
    FE->>Google: Redirect to Google OAuth
    Google-->>FE: Return auth code
    FE->>BE: POST /auth/google/callback {code}
    BE->>Google: Exchange code for token
    Google-->>BE: Return user info
    BE->>BE: Create/Find user
    BE-->>FE: Set JWT cookie + user data

    Note over User,Wallet: Optional: Connect Wallet

    User->>FE: Click Connect Wallet
    FE->>Wallet: Request connection
    Wallet-->>FE: Return wallet address
    FE->>Wallet: Request signature (SIWE)
    Wallet-->>FE: Return signature
    FE->>BE: POST /auth/wallet/verify {address, signature}
    BE->>BE: Verify SIWE signature
    BE->>BE: Assign identity tier
    BE-->>FE: Updated user + tier
```

---

## Deposit Flow

```mermaid
sequenceDiagram
    actor Customer
    participant FE as Frontend
    participant BE as Backend
    participant Wallet as Customer Wallet
    participant Blockchain as Base Network
    participant Treasury as Treasury Wallet

    Customer->>FE: Click Deposit
    FE->>Wallet: Request USDC transfer
    Wallet->>Blockchain: Transfer USDC to Treasury
    Blockchain-->>BE: Emit Transfer Event
    BE->>BE: Validate transaction on-chain
    BE->>BE: Calculate points (1 USDC = 100 Points)
    BE->>BE: Mint internal points
    BE->>BE: Update wallet balance
    BE->>BE: Create audit log
    BE-->>FE: Balance updated
    FE-->>Customer: Points added ✓
```

---

## Campaign Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Published : Lock Points & Publish
    Published --> Active : Worker Claims Task
    Active --> Published : New Worker Claims
    Active --> Reviewing : All Tasks Submitted
    Reviewing --> Completed : All Reviewed
    Completed --> Closed : Refund Remaining
    Draft --> Cancelled : Cancel
    Published --> Cancelled : Cancel (Refund All)
    Active --> Paused : Pause
    Paused --> Active : Resume

    note right of Draft: Customer creates campaign\nusing template
    note right of Published: Points locked in escrow
    note right of Active: Workers claim & submit
    note right of Reviewing: Customer reviews proofs
    note right of Completed: Remaining points refunded
```

---

## Task & Submission Flow

```mermaid
sequenceDiagram
    actor Worker
    participant FE as Frontend
    participant BE as Backend
    actor Customer

    Worker->>FE: Browse Available Tasks
    FE->>BE: GET /tasks/available
    BE-->>FE: Return task list
    Worker->>FE: Select & Claim Task
    FE->>BE: POST /tasks/:id/claim
    BE->>BE: Validate tier, limits, cooldown
    BE->>BE: Lock task for worker
    BE-->>FE: Task claimed

    Worker->>FE: Upload proof screenshots
    FE->>BE: POST /tasks/:id/submit {files}
    BE->>BE: Validate files (5MB, jpg/png/webp)
    BE->>BE: Store in Cloudflare R2
    BE->>BE: Create submission
    BE-->>FE: Submission created

    Note over Customer: Customer reviews

    Customer->>FE: Review submission
    FE->>BE: POST /submissions/:id/approve
    BE->>BE: Release reward to worker wallet
    BE->>BE: Update worker reputation
    BE-->>FE: Submission approved
    FE-->>Worker: Reward received ✓
```

---

## Withdraw Flow

```mermaid
sequenceDiagram
    actor Worker
    participant FE as Frontend
    participant BE as Backend
    participant Queue as BullMQ
    actor Admin
    participant Blockchain as Base Network

    Worker->>FE: Request Withdraw (min 10 USDC)
    FE->>BE: POST /withdraw {amount, walletAddress}
    BE->>BE: Validate balance & minimum
    BE->>BE: Calculate fee (1%)
    BE->>BE: Lock point balance
    BE->>BE: Create withdraw request
    BE->>Queue: Add to processing queue
    BE-->>FE: Withdraw pending

    Queue->>Admin: Notify new withdraw request
    Admin->>FE: Review withdraw
    FE->>BE: PATCH /withdraw/:id/approve
    BE->>Queue: Process USDC transfer
    Queue->>Blockchain: Transfer USDC to worker wallet
    Blockchain-->>Queue: Transaction confirmed
    Queue->>BE: Update withdraw status
    BE-->>FE: Withdraw completed
    FE-->>Worker: USDC received ✓
```

---

## Package Structure

```
veon/
├── apps/
│   ├── api/                    # NestJS Backend
│   │   ├── src/
│   │   │   ├── auth/           # Authentication
│   │   │   ├── users/          # User management
│   │   │   ├── wallet/         # Wallet & Point system
│   │   │   ├── campaigns/      # Campaign engine
│   │   │   ├── templates/      # Template builder
│   │   │   ├── tasks/          # Task engine
│   │   │   ├── withdraw/       # Withdraw system
│   │   │   ├── notifications/  # Notification system
│   │   │   ├── categories/     # Task categories
│   │   │   ├── treasury/       # Treasury management
│   │   │   ├── settings/       # Platform settings
│   │   │   ├── reputation/     # Reputation system
│   │   │   ├── trusted-workers/# Trusted worker
│   │   │   ├── worker-groups/  # Worker groups
│   │   │   └── audit/          # Audit logging
│   │   └── prisma/             # Database schema
│   │
│   └── web/                    # Next.js Frontend
│       └── src/
│           ├── app/            # App Router pages
│           ├── components/     # UI components
│           ├── hooks/          # Custom hooks
│           ├── lib/            # Utilities
│           └── stores/         # State management
│
└── packages/
    └── shared/                 # Shared utilities
```

---

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 15+
- Redis 7+

### Setup

```bash
# Clone
git clone https://github.com/ajoikafeb/veon.git
cd veon

# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your config

# Setup database
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# Start development
pnpm dev          # Backend (port 3001)
pnpm dev:web      # Frontend (port 3000)
```

### Available Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Start backend in dev mode |
| `pnpm dev:web` | Start frontend in dev mode |
| `pnpm build` | Build all packages |
| `pnpm lint` | Lint all packages |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:seed` | Seed database |
| `pnpm db:reset` | Reset database |

---

## API Documentation

Once running, visit [http://localhost:3001/api/docs](http://localhost:3001/api/docs) for Swagger docs.

---

## Documentation

- [Software Requirements Specification (SRS)](docs/SRS.md)

---

## License

Private - All rights reserved.
