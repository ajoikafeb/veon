# Veon

> **A Trust-Based Social Engagement Marketplace powered by Base Blockchain.**

Veon is a next-generation engagement marketplace that connects **Customers** who want to grow their social media presence with **Workers** who complete engagement tasks in exchange for rewards.

Unlike traditional micro-task platforms, Veon is built around a **trust-first ecosystem**, combining decentralized payments, identity verification, reputation systems, and intelligent task management to create a fair, scalable, and transparent marketplace.

---

## Key Features

* **Blockchain-Powered Economy** — USDC payments on Base, internal Point system, secure escrow mechanism, transparent treasury management

* **Trust-Based Identity** — Wallet authentication, Google/Twitter/Discord integration, multi-level verification, anti multi-account protection

* **Advanced Campaign Management** — Reusable templates, multi-step workflows, bulk verification, campaign analytics

* **Worker Relationship Management** — Trusted Workers, Worker Groups, custom tags, reputation and trust score

* **Built-in Marketplace Economy** — Internal Point wallet, deposit and withdrawal, escrow-based rewards, automated transaction history

* **Security First** — Audit logs, role-based access control, fraud detection, wallet signature authentication

---

## Architecture

```mermaid
graph TB
    Client["Client"]
    API["NestJS API"]
    DB[("PostgreSQL")]
    Redis[("Redis")]
    Queue["BullMQ"]
    Blockchain["Base Network"]

    Client -->|"REST API"| API
    API --> DB
    API --> Redis
    API --> Queue
    API -->|"USDC Transfer"| Blockchain
```

---

## Core Flows

### Authentication

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend
    participant Google as Google OAuth
    participant Wallet as MetaMask

    User->>FE: Login with Google
    FE->>Google: Redirect OAuth
    Google-->>FE: Auth code
    FE->>BE: POST /auth/google/callback
    BE->>Google: Exchange token
    Google-->>BE: User info
    BE-->>FE: JWT cookie

    Note over User,Wallet: Optional: Connect Wallet

    User->>FE: Connect Wallet
    FE->>Wallet: Request connection
    Wallet-->>FE: Address + signature
    FE->>BE: POST /auth/wallet/verify
    BE->>BE: Verify SIWE signature
    BE-->>FE: Updated tier
```

### Deposit

```mermaid
sequenceDiagram
    actor Customer
    participant FE as Frontend
    participant BE as Backend
    participant Wallet as Customer Wallet
    participant Blockchain as Base Network

    Customer->>FE: Deposit USDC
    FE->>Wallet: Request transfer
    Wallet->>Blockchain: Transfer to Treasury
    Blockchain-->>BE: Transfer event
    BE->>BE: Validate transaction
    BE->>BE: Mint points (1 USDC = 100 pts)
    BE->>BE: Update balance
    BE-->>FE: Balance updated
```

### Campaign Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Published : Lock Points
    Published --> Active : Worker Claims
    Active --> Reviewing : All Submitted
    Reviewing --> Completed : All Reviewed
    Completed --> Closed : Refund Remaining
    Active --> Paused : Pause
    Paused --> Active : Resume
```

### Task and Submission

```mermaid
sequenceDiagram
    actor Worker
    participant FE as Frontend
    participant BE as Backend
    actor Customer

    Worker->>FE: Browse Tasks
    FE->>BE: GET /tasks/available
    BE-->>FE: Task list
    Worker->>FE: Claim Task
    FE->>BE: POST /tasks/:id/claim
    BE-->>FE: Task claimed

    Worker->>FE: Upload proof
    FE->>BE: POST /tasks/:id/submit
    BE->>BE: Validate + store files
    BE-->>FE: Submission created

    Customer->>FE: Review
    FE->>BE: POST /submissions/:id/approve
    BE->>BE: Release reward
    BE-->>FE: Approved
    FE-->>Worker: Reward received
```

### Withdraw

```mermaid
sequenceDiagram
    actor Worker
    participant FE as Frontend
    participant BE as Backend
    actor Admin
    participant Blockchain as Base Network

    Worker->>FE: Request Withdraw
    FE->>BE: POST /withdraw
    BE->>BE: Validate + lock balance
    BE->>BE: Create request
    BE-->>FE: Pending

    Admin->>FE: Review
    FE->>BE: Approve
    BE->>Blockchain: Transfer USDC
    Blockchain-->>BE: Confirmed
    BE-->>FE: Completed
    FE-->>Worker: USDC received
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | NestJS, PostgreSQL, Redis, BullMQ |
| Blockchain | Base, USDC, MetaMask, WalletConnect, viem, wagmi |

---

## Supported Platforms

Twitter / X, Instagram, TikTok, YouTube, Facebook

---

## Documentation

- [Software Requirements Specification (SRS)](docs/SRS.md)
