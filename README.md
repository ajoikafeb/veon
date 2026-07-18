# Veon

> **A Trust-Based Social Engagement Marketplace powered by Base Blockchain.**

Veon is a next-generation engagement marketplace that connects **Customers** who want to grow their social media presence with **Workers** who complete engagement tasks in exchange for rewards.

Unlike traditional micro-task platforms, Veon is built around a **trust-first ecosystem**, combining decentralized payments, identity verification, reputation systems, and intelligent task management to create a fair, scalable, and transparent marketplace.

---

## Key Features

* **Blockchain-Powered Economy**
  * USDC payments on Base
  * Internal Point System
  * Secure escrow mechanism
  * Transparent treasury management

* **Trust-Based Identity**
  * Wallet authentication
  * Google, Twitter/X, and Discord integration
  * Multi-level identity verification
  * Anti multi-account protection

* **Advanced Campaign Management**
  * Reusable campaign templates
  * Multi-step task workflows
  * Bulk verification
  * Campaign analytics

* **Worker Relationship Management**
  * Trusted Workers
  * Worker Groups
  * Custom Worker Tags
  * Reputation & Trust Score

* **Built-in Marketplace Economy**
  * Internal Point Wallet
  * Deposit & Withdrawal
  * Escrow-based reward distribution
  * Automated transaction history

* **Security First**
  * Audit logs
  * Role-based access control
  * Fraud detection
  * Wallet signature authentication

---

## Vision

To become the most trusted platform for social engagement campaigns by combining the transparency of blockchain with the flexibility of modern SaaS applications.

---

## Architecture

Veon is designed using a modular, domain-driven architecture to support long-term scalability.

Core domains include:

* Identity
* Campaign
* Template
* Submission
* Wallet
* Treasury
* Reputation
* Analytics
* Notification
* Audit
* Blockchain Integration

This architecture enables Veon to scale from thousands to millions of tasks without requiring major architectural changes.

---

## Supported Platforms (MVP)

* Twitter / X
* Instagram
* TikTok
* YouTube
* Facebook

Additional platforms will be introduced in future releases.

---

## Core Principles

* Trust over quantity
* Security by design
* Transparent economy
* Modular architecture
* API-first development
* Scalable infrastructure
* Developer-friendly codebase

---

## Technology Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui

### Backend

* NestJS
* PostgreSQL
* Redis
* BullMQ

### Blockchain

* Base
* USDC
* WalletConnect
* MetaMask
* viem
* wagmi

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

## Current Status

**Version:** `v0.1.0`

Veon is currently under active development. The first release focuses on delivering a secure and scalable foundation, including authentication, wallet integration, campaign management, task processing, escrow, and reputation systems.

---

## License

This project is currently proprietary and under active development. Licensing details will be announced in a future release.
