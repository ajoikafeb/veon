# Software Requirements Specification (SRS)

## Social Engagement Marketplace Platform

| Field | Value |
|---|---|
| **Version** | 1.0 (MVP) |
| **Date** | July 18, 2026 |
| **Status** | Draft |
| **Project Name** | social-engagement-marketplace |

---

## Table of Contents

1. [Vision](#1-vision)
2. [Product Goals](#2-product-goals)
3. [User Roles](#3-user-roles)
4. [Platform Architecture](#4-platform-architecture)
5. [Technology Stack](#5-technology-stack)
6. [Authentication](#6-authentication)
7. [Wallet System](#7-wallet-system)
8. [Point Economy](#8-point-economy)
9. [Campaign Engine](#9-campaign-engine)
10. [Template Builder](#10-template-builder)
11. [Supported Platforms](#11-supported-platforms-mvp)
12. [Task Structure](#12-task-structure)
13. [Worker Dashboard](#13-worker-dashboard)
14. [Customer Dashboard](#14-customer-dashboard)
15. [Owner Dashboard](#15-owner-dashboard)
16. [Submission Review](#16-submission-review)
17. [Trusted Worker](#17-trusted-worker)
18. [Worker Group](#18-worker-group)
19. [Worker Tag](#19-worker-tag)
20. [Reputation System](#20-reputation-system)
21. [Identity Tier](#21-identity-tier)
22. [Notification System](#22-notification-system)
23. [Analytics](#23-analytics)
24. [Revenue Model](#24-revenue-model)
25. [Blockchain Integration](#25-blockchain-integration)
26. [Security](#26-security)
27. [Anti-Fraud](#27-anti-fraud)
28. [Database Schema](#28-database-schema)
29. [API Specification](#29-api-specification)
30. [Non-Functional Requirements](#30-non-functional-requirements)
31. [Testing Strategy](#31-testing-strategy)
32. [Deployment](#32-deployment)
33. [CI/CD Pipeline](#33-cicd-pipeline)
34. [MVP Scope](#34-mvp-scope)
35. [Development Milestones](#35-development-milestones)
36. [Future Roadmap](#36-future-roadmap)
37. [Architecture Principles](#37-architecture-principles)
38. [Glossary](#38-glossary)
39. [File Upload](#39-file-upload)
40. [Caching Strategy](#40-caching-strategy)
41. [Data Retention Policy](#41-data-retention-policy)
42. [Monitoring & Alerting](#42-monitoring--alerting)
43. [Dispute Resolution](#43-dispute-resolution)
44. [Compliance](#45-compliance)

---

## 1. Vision

Membangun platform marketplace engagement media sosial yang mempertemukan **Customer** dan **Worker** melalui sistem **Trust-Based Marketplace** dengan pembayaran berbasis blockchain (Base + USDC).

Platform harus memenuhi kriteria berikut:

- **Aman** - Sistem keamanan berlapis dari autentikasi hingga transaksi blockchain
- **Cepat** - Response time < 300ms untuk 95% request
- **Scalable** - Mendukung 100.000+ worker dan 10.000+ campaign aktif
- **Mudah digunakan** - Interface intuitif untuk semua role
- **Transparan** - Seluruh transaksi tercatat dan dapat diaudit
- **Sulit disalahgunakan** - Sistem anti-fraud dan anti-mass-farming

---

## 2. Product Goals

### 2.1 Customer Goals

- Membuat campaign dengan mudah menggunakan Template Builder
- Menemukan worker berkualitas berdasarkan reputasi dan tier
- Review submission secara massal dengan bulk action
- Mengelola template campaign untuk reuse
- Mengelola trusted worker untuk campaign berulang
- Memantau performa campaign melalui analytics

### 2.2 Worker Goals

- Menemukan task yang sesuai dengan kemampuan dan tier
- Mengerjakan task dengan alur yang jelas
- Mendapat reward cepat setelah submission disetujui
- Membangun reputasi melalui completion rate yang tinggi
- Withdraw reward ke wallet kapan saja

### 2.3 Platform Goals

- Mengelola ekonomi point yang stabil dan adil
- Menjaga kualitas worker melalui sistem reputasi
- Menjaga kualitas customer melalui verifikasi
- Menghasilkan revenue melalui campaign fee (10%) dan withdraw fee (1%)
- Mencegah fraud dan abuse melalui sistem deteksi multi-layer

---

## 3. User Roles

### 3.1 Platform Owner

Hak akses penuh terhadap seluruh sistem.

**Mengelola:**

| Domain | Fungsi |
|---|---|
| User Management | CRUD user, ban/unban, tier override |
| Campaign Management | Override status, force close |
| Treasury | Monitor balance, manual adjustment |
| Wallet | Monitor semua transaksi |
| Point | Override point balance |
| Withdraw | Manual approve/reject, bulk processing |
| Settings | Platform configuration |
| Analytics | Revenue, user stats, campaign stats |
| Fraud | Review flagged accounts, manual action |
| Audit | View audit trail, export logs |

### 3.2 Customer

Pembuat campaign yang membayar untuk engagement.

**Mengelola:**

| Domain | Fungsi |
|---|---|
| Wallet | Deposit USDC, convert to Point |
| Template | Buat, edit, clone, archive template |
| Campaign | Buat, edit, publish, close campaign |
| Trusted Worker | Add, remove, favorite, note |
| Worker Group | Buat grup, assign worker, target campaign |
| Analytics | Campaign performance, approval rate |
| Notifications | Notifikasi campaign dan submission |

### 3.3 Worker

Pengguna yang menyelesaikan task untuk mendapat reward.

**Mengelola:**

| Domain | Fungsi |
|---|---|
| Profile | Edit profil, upload avatar |
| Wallet | View balance, withdraw |
| Identity | Connect social accounts, upgrade tier |
| Task | Browse, claim, submit proof |
| Submission | Track status, view history |
| Withdraw | Request withdraw, track status |
| Reputation | View score, history |
| Notifications | Notifikasi submission dan reward |

---

## 4. Platform Architecture

### 4.1 High-Level Architecture

```
                          CLIENT
                             │
                    ┌────────┴────────┐
                    │                 │
               Next.js Web      Future Mobile
                    │                 │
                    └────────┬────────┘
                             │
                        REST API (HTTPS)
                             │
                    ┌────────┴────────┐
                    │                 │
              NestJS Backend    Swagger Docs
                    │                 │
         ┌──────────┼──────────┐      │
         │          │          │      │
    PostgreSQL   Redis     BullMQ    │
    (Primary)    (Cache)   (Queue)   │
         │          │          │      │
         └──────────┼──────────┘      │
                    │                 │
              Blockchain Layer        │
                    │                 │
         ┌──────────┼──────────┐      │
         │          │          │      │
    Base RPC    Treasury    USDC     │
    (Alchemy)   Wallet    Contract   │
```

### 4.2 Backend Module Structure

```
src/
├── main.ts                          # Bootstrap, Swagger, CORS
├── app.module.ts                    # Root module
│
├── prisma/                          # Database layer
│   ├── prisma.module.ts
│   ├── prisma.service.ts
│   └── schema.prisma
│
├── auth/                            # Authentication
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── strategies/
│   │   ├── jwt.strategy.ts
│   │   └── google.strategy.ts
│   └── guards/
│       ├── jwt-auth.guard.ts
│       └── roles.guard.ts
│
├── users/                           # User management
│   ├── users.module.ts
│   ├── users.controller.ts
│   └── users.service.ts
│
├── wallet/                          # Wallet & Point
│   ├── wallet.module.ts
│   ├── wallet.controller.ts
│   ├── wallet.service.ts
│   └── wallet.listener.ts          # Blockchain event listener
│
├── campaigns/                       # Campaign engine
│   ├── campaigns.module.ts
│   ├── campaigns.controller.ts
│   ├── campaigns.service.ts
│   └── campaigns.scheduler.ts
│
├── templates/                       # Template builder
│   ├── templates.module.ts
│   ├── templates.controller.ts
│   └── templates.service.ts
│
├── tasks/                           # Task engine
│   ├── tasks.module.ts
│   ├── tasks.controller.ts
│   └── tasks.service.ts
│
├── withdraw/                        # Withdraw system
│   ├── withdraw.module.ts
│   ├── withdraw.controller.ts
│   ├── withdraw.service.ts
│   └── withdraw.processor.ts        # BullMQ processor
│
├── notifications/                   # Notification system
│   ├── notifications.module.ts
│   ├── notifications.controller.ts
│   ├── notifications.service.ts
│   └── notifications.gateway.ts     # WebSocket
│
├── categories/                      # Task categories
│   ├── categories.module.ts
│   ├── categories.controller.ts
│   └── categories.service.ts
│
├── treasury/                        # Treasury management
│   ├── treasury.module.ts
│   ├── treasury.controller.ts
│   └── treasury.service.ts
│
├── settings/                        # Platform settings
│   ├── settings.module.ts
│   ├── settings.controller.ts
│   └── settings.service.ts
│
├── reputation/                      # Reputation system
│   ├── reputation.module.ts
│   ├── reputation.controller.ts
│   └── reputation.service.ts
│
├── trusted-workers/                 # Trusted worker
│   ├── trusted-workers.module.ts
│   ├── trusted-workers.controller.ts
│   └── trusted-workers.service.ts
│
├── worker-groups/                   # Worker groups
│   ├── worker-groups.module.ts
│   ├── worker-groups.controller.ts
│   └── worker-groups.service.ts
│
└── audit/                           # Audit logging
    ├── audit.module.ts
    ├── audit.controller.ts
    └── audit.service.ts
```

---

## 5. Technology Stack

### 5.1 Backend

| Component | Technology | Version |
|---|---|---|
| Runtime | Node.js | LTS |
| Language | TypeScript | ^5.5.0 |
| Framework | NestJS | ^10.3.0 |
| ORM | Prisma | ^5.19.0 |
| Database | PostgreSQL | 15+ |
| Cache | Redis | 7+ |
| Queue | BullMQ | ^5.12.0 |
| Auth | Passport (JWT + Google) | ^0.7.0 |
| API Docs | Swagger (OpenAPI) | ^7.3.0 |
| Validation | class-validator + class-transformer | ^0.14.1 / ^0.5.1 |
| Blockchain | SIWE + viem | ^3.0.0 |
| Scheduler | @nestjs/schedule | ^4.0.0 |

### 5.2 Frontend

| Component | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| UI Library | shadcn/ui |
| Styling | TailwindCSS |
| State Management | TanStack Query |
| Forms | React Hook Form + Zod |
| Blockchain | wagmi + viem |
| Mode | Dark & Light |

### 5.3 Infrastructure

| Component | Technology |
|---|---|
| Package Manager | pnpm (monorepo) |
| Frontend Deploy | Vercel |
| Backend Deploy | Docker + Railway/Fly.io (dev) / AWS (prod) |
| Database | PostgreSQL (managed) |
| Cache | Redis Cloud |
| Blockchain RPC | Alchemy / QuickNode |
| CI/CD | GitHub Actions |

---

## 6. Authentication

### 6.1 Login Methods

| Method | Provider | MVP |
|---|---|---|
| Social Login | Google OAuth 2.0 | ✅ |
| Wallet Connect | MetaMask, Rabby, WalletConnect | ✅ |
| Email/Password | - | ❌ Future |

### 6.2 Authentication Flow

```
User
  │
  ▼
Login (Google OAuth)
  │
  ▼
JWT Issued
  │
  ▼
Connect Wallet (Optional)
  │
  ▼
Sign Message (SIWE)
  │
  ▼
Wallet Verified
  │
  ▼
Identity Tier Assigned
```

### 6.3 JWT Configuration

| Parameter | Value |
|---|---|
| Algorithm | HS256 |
| Expiry | 7 days |
| Refresh | Not MVP |
| Storage | HTTP-only Cookie + Header |

### 6.4 Route Protection

| Guard | Purpose |
|---|---|
| JwtAuthGuard | Verify JWT token |
| RolesGuard | Check user role (OWNER, CUSTOMER, WORKER) |
| TierGuard | Check identity tier for specific actions |

---

## 7. Wallet System

### 7.1 Blockchain Configuration

| Parameter | Value |
|---|---|
| Network | Base (L2) |
| Development | Base Sepolia (Testnet) |
| Production | Base Mainnet |
| Currency | USDC |
| RPC Provider | Alchemy / QuickNode |

### 7.2 Wallet Architecture

```
┌─────────────────────────────────────────┐
│              WALLET SYSTEM               │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────────┐    ┌─────────────┐    │
│  │  USDC Wallet │    │ Point Wallet│    │
│  │  (External)  │    │ (Internal)  │    │
│  └──────┬──────┘    └──────┬──────┘    │
│         │                  │            │
│         ▼                  ▼            │
│  ┌─────────────────────────────────┐   │
│  │         TREASURY                 │   │
│  │    (Custodial Hot Wallet)        │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

### 7.3 Wallet Balance Types

| Type | Description |
|---|---|
| Available | Saldo yang dapat digunakan/ditarik |
| Locked | Saldo yang terkunci dalam campaign |
| Pending Withdraw | Saldo yang sedang diproses withdraw |
| Lifetime Earned | Total seluruh yang pernah diterima |

### 7.4 Deposit Flow

```
Customer Wallet (MetaMask/Rabby)
        │
        ▼
Connect Wallet (wagmi)
        │
        ▼
Transfer USDC to Treasury
        │
        ▼
Blockchain Event Emitted
        │
        ▼
Backend Listener Detects
        │
        ▼
Validate Transaction
        │
        ▼
Mint Internal Points (1 USDC = 100 Points)
        │
        ▼
Update Wallet Balance
        │
        ▼
Create Audit Log
```

### 7.5 Treasury Management

| Function | Description |
|---|---|
| Deposit | Receive USDC dari customer |
| Withdraw | Transfer USDC ke worker |
| Fee Collection | Simpan campaign fee dan withdraw fee |
| Balance Monitoring | Track total USDC di treasury |
| Auto-Sweep | Transfer ke cold wallet jika > threshold |

---

## 8. Point Economy

### 8.1 Conversion Rate

| From | To | Rate |
|---|---|---|
| 1 USDC | Point | 100 Point |

### 8.2 Point Lifecycle

```
Deposit USDC
    │
    ▼
Mint Point ──────────────────────┐
    │                            │
    ▼                            │
Use in Campaign                  │
    │                            │
    ▼                            │
Burn Point ──────────────────────┘
```

### 8.3 Fee Structure

| Fee Type | Percentage | Bearer | Description |
|---|---|---|---|
| Campaign Fee | 10% | Customer | Dibayar saat buat campaign |
| Withdraw Fee | 1% | Worker | Dipotong saat withdraw |

### 8.4 Campaign Fee Example

```
Worker Reward:        100 Point
Campaign Fee (10%):   + 10 Point
────────────────────────────────
Customer Pays:        110 Point
Worker Receives:      100 Point
Platform Revenue:     10 Point
```

### 8.5 Withdraw Fee Example

```
Withdraw Amount:      100 USDC
Withdraw Fee (1%):    - 1 USDC
────────────────────────────────
Worker Receives:      99 USDC
Platform Revenue:     1 USDC
```

---

## 9. Campaign Engine

### 9.1 Campaign Lifecycle

```
┌─────────────┐
│   Draft     │
└──────┬──────┘
       │ Create
       ▼
┌─────────────┐
│  Template   │
│  Selected   │
└──────┬──────┘
       │ Configure
       ▼
┌─────────────┐
│   Ready     │
└──────┬──────┘
       │ Lock Points
       ▼
┌─────────────┐
│  Published  │◄──────────────┐
└──────┬──────┘               │
       │ Workers Claim        │
       ▼                      │
┌─────────────┐               │
│  Active     │───────────────┘
│  (Ongoing)  │  (New workers can claim)
└──────┬──────┘
       │ All tasks completed
       ▼
┌─────────────┐
│  Reviewing  │
└──────┬──────┘
       │ All reviewed
       ▼
┌─────────────┐
│  Completed  │
└──────┬──────┘
       │ Refund remaining (if any)
       ▼
┌─────────────┐
│   Closed    │
└─────────────┘
```

### 9.2 Campaign Structure

| Field | Type | Required | Description |
|---|---|---|---|
| id | UUID | Auto | Unique identifier |
| customerId | UUID | Auto | Owner campaign |
| templateId | UUID | Yes | Template yang digunakan |
| title | String | Yes | Judul campaign |
| description | Text | Yes | Deskripsi campaign |
| totalBudget | Integer | Yes | Total point yang dialokasikan |
| perTaskReward | Integer | Yes | Reward per worker |
| maxWorkers | Integer | Yes | Maksimum worker yang bisa claim |
| platform | Enum | Yes | Target platform media sosial |
| status | Enum | Auto | Status campaign |
| startDate | DateTime | Yes | Tanggal mulai |
| endDate | DateTime | Yes | Tanggal berakhir |
| createdAt | DateTime | Auto | Waktu pembuatan |
| updatedAt | DateTime | Auto | Waktu update terakhir |

### 9.3 Campaign Status

| Status | Description |
|---|---|
| DRAFT | Belum dipublikasikan |
| PUBLISHED | Aktif dan menerima worker |
| PAUSED | Dijeda sementara |
| COMPLETED | Semua task selesai |
| CLOSED | Ditutup manual |
| CANCELLED | Dibatalkan (refund point) |

### 9.4 Campaign Limits

| Parameter | Limit | Description |
|---|---|---|
| Max Active Campaigns | 10 | Per customer |
| Max Total Budget | 1,000,000 Point | Per campaign |
| Min Per Task Reward | 10 Point | Minimum reward per worker |
| Max Workers per Campaign | 10,000 | Maximum participants |
| Campaign Duration Max | 90 hari | Maksimum durasi campaign |
| Campaign Duration Min | 1 hari | Minimum durasi campaign |
| Max Steps per Template | 20 | Dalam satu template |

### 9.5 Campaign Expiry

| Scenario | Action |
|---|---|
| Campaign berakhir | Status → COMPLETED |
| Ada task CLAIMED | Tunggu hingga selesai atau timeout |
| Ada task SUBMITTED | Auto-approve jika > 72 jam |
| Sisa point | Refund ke customer |
| Semua task selesai | Status → COMPLETED |

---

## 10. Template Builder

### 10.1 Template Structure

| Field | Type | Required | Description |
|---|---|---|---|
| id | UUID | Auto | Unique identifier |
| customerId | UUID | Auto | Owner template |
| name | String | Yes | Nama template |
| platform | Enum | Yes | Target platform |
| description | Text | No | Deskripsi template |
| isPublic | Boolean | Default false | Shareable ke user lain |
| isArchived | Boolean | Default false | Archived status |
| version | Integer | Auto | Version number |
| steps | JSON | Yes | Array of steps |

### 10.2 Step Structure

```json
{
  "order": 1,
  "title": "Like the post",
  "description": "Like the specified post on Instagram",
  "requirement": {
    "type": "URL",
    "placeholder": "https://instagram.com/p/..."
  },
  "proof": {
    "type": "SCREENSHOT",
    "description": "Screenshot showing the like"
  },
  "restriction": {
    "minFollowers": 0,
    "maxFollowers": null,
    "minAccountAge": null,
    "country": null
  }
}
```

### 10.3 Template Operations (MVP)

| Operation | Description |
|---|---|
| Create | Buat template baru |
| Edit | Modifikasi template |
| Clone | Duplikat template |
| Save | Simpan perubahan |
| Archive | Sembunyikan template |

### 10.4 Future Template Operations

| Operation | Description |
|---|---|
| Drag-and-Drop | Visual workflow builder |
| Versioning | Full version history |
| Public Marketplace | Share & sell templates |
| Import/Export | JSON-based template transfer |

---

## 11. Supported Platforms (MVP)

| Platform | Platform ID | Task Types |
|---|---|---|
| Twitter/X | TWITTER | Like, Retweet, Reply, Quote, Follow |
| Instagram | INSTAGRAM | Like, Comment, Follow, Story View |
| TikTok | TIKTOK | Like, Comment, Follow, Watch |
| Facebook | FACEBOOK | Like, Comment, Share, Follow |
| YouTube | YOUTUBE | Like, Comment, Subscribe, Watch |

### 11.1 Platform Integration

Untuk MVP, validasi proof dilakukan secara manual oleh customer.

Validasi otomatis (screenshot verification, API integration) akan diimplementasi di fase berikutnya.

---

## 12. Task Structure

### 12.1 Task Hierarchy

```
Platform (Instagram, Twitter, etc.)
    │
    ▼
Category (Growth, Engagement, Content)
    │
    ▼
Action (Like, Follow, Comment)
    │
    ▼
Requirement (Criteria & Restrictions)
    │
    ▼
Proof (Evidence of completion)
    │
    ▼
Submission (Worker's submission)
```

### 12.2 Task Model

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique identifier |
| campaignId | UUID | Parent campaign |
| workerId | UUID | Assigned worker (nullable) |
| templateStepId | UUID | Reference to template step |
| status | Enum | Task status |
| claimedAt | DateTime | When worker claimed |
| submittedAt | DateTime | When proof submitted |
| reviewedAt | DateTime | When reviewed |
| deadline | DateTime | Completion deadline |

### 12.3 Task Status

| Status | Description |
|---|---|
| AVAILABLE | Belum di-claim |
| CLAIMED | Sudah di-claim, belum dikerjakan |
| SUBMITTED | Proof sudah dikirim |
| APPROVED | Proof diterima, reward diberikan |
| REJECTED | Proof ditolak, task kembali ke queue |
| TIMEOUT | Melewati deadline |

### 12.4 Task Timing

| Parameter | Value | Description |
|---|---|---|
| Claim Duration | 48 jam | Waktu untuk menyelesaikan task setelah claim |
| Submit Window | 24 jam | Waktu untuk submit proof setelah mulai |
| Review Window | 72 jam | Waktu customer untuk review submission |
| Auto-Complete | 7 hari | Task otomatis selesai jika tidak direview |
| Cooldown After Reject | 24 jam | Waktu tunggu sebelum claim task baru |

### 12.5 Task Limits

| Parameter | Sus | Goodman | Verified |
|---|---|---|---|
| Max Concurrent Claims | 3 | 5 | 10 |
| Max Daily Claims | 10 | 20 | 50 |
| Max Submissions/Day | 20 | 50 | 100 |
| Min Time Between Claims | 5 menit | 3 menit | 1 menit |

---

## 13. Worker Dashboard

### 13.1 Menu Structure

```
Worker Dashboard
├── Home
│   ├── Stats Summary
│   ├── Active Tasks
│   └── Recent Activity
│
├── Available Tasks
│   ├── Filter by Platform
│   ├── Filter by Reward
│   ├── Filter by Tier Requirement
│   └── Claim Task
│
├── Active Tasks
│   ├── In Progress
│   ├── Submitted
│   └── View Details & Submit Proof
│
├── Submission History
│   ├── Approved
│   ├── Rejected
│   └── Pending Review
│
├── Wallet
│   ├── Balance Overview
│   ├── Transaction History
│   └── Deposit
│
├── Withdraw
│   ├── Request Withdraw
│   ├── Minimum: 10 USDC (1000 Point)
│   ├── Fee: 1%
│   └── Withdraw History
│
├── Notifications
│   ├── Submission Updates
│   ├── Wallet Updates
│   └── Campaign Updates
│
└── Profile
    ├── Edit Profile
    ├── Connect Social Accounts
    ├── View Tier
    └── View Reputation
```

### 13.2 Worker Stats Display

| Metric | Description |
|---|---|
| Total Completed | Jumlah task selesai |
| Completion Rate | Persentase task berhasil |
| Current Reputation | Skor reputasi saat ini |
| Identity Tier | Tier saat ini |
| Total Earned | Total reward diterima |
| Available Balance | Saldo yang bisa ditarik |

---

## 14. Customer Dashboard

### 14.1 Menu Structure

```
Customer Dashboard
├── Dashboard
│   ├── Campaign Overview
│   ├── Budget Summary
│   └── Recent Activity
│
├── Campaigns
│   ├── Active Campaigns
│   ├── Draft Campaigns
│   ├── Completed Campaigns
│   ├── Create Campaign
│   └── Campaign Details
│       ├── Progress
│       ├── Submissions
│       ├── Bulk Review
│       └── Analytics
│
├── Templates
│   ├── My Templates
│   ├── Create Template
│   ├── Edit Template
│   ├── Clone Template
│   └── Archive Template
│
├── Trusted Workers
│   ├── List
│   ├── Add/Remove
│   ├── Favorite
│   └── Notes
│
├── Worker Group (Future)
│   ├── Create Group
│   ├── Manage Members
│   └── Target Campaign
│
├── Analytics
│   ├── Campaign Performance
│   ├── Approval Rate
│   ├── Worker Quality
│   └── Point Usage
│
├── Wallet
│   ├── Balance Overview
│   ├── Deposit USDC
│   ├── Convert to Point
│   └── Transaction History
│
└── Notifications
    ├── Campaign Updates
    ├── Submission Reviews
    └── Wallet Updates
```

---

## 15. Owner Dashboard

### 15.1 Menu Structure

```
Owner Dashboard
├── Dashboard
│   ├── Revenue Overview
│   ├── Active Users
│   ├── Campaign Stats
│   └── System Health
│
├── Revenue
│   ├── Campaign Fees
│   ├── Withdraw Fees
│   ├── Revenue Trend
│   └── Export
│
├── Treasury
│   ├── USDC Balance
│   ├── Point Supply
│   ├── Transactions
│   └── Adjust Balance
│
├── Users
│   ├── All Users
│   ├── Customers
│   ├── Workers
│   ├── Search & Filter
│   ├── View Profile
│   └── Ban/Unban
│
├── Campaigns
│   ├── All Campaigns
│   ├── Active
│   ├── Flagged
│   └── Override Status
│
├── Withdraw
│   ├── Pending Requests
│   ├── Approved
│   ├── Rejected
│   ├── Bulk Approve
│   └── Manual Process
│
├── Fraud
│   ├── Flagged Accounts
│   ├── Duplicate Detection
│   ├── Suspicious Activity
│   └── Manual Action
│
├── Analytics
│   ├── Platform Metrics
│   ├── User Growth
│   ├── Campaign Stats
│   ├── Revenue Charts
│   └── Point Supply
│
└── Settings
    ├── Platform Fee Config
    ├── Point Conversion Rate
    ├── Minimum Withdraw
    ├── Tier Thresholds
    └── Feature Flags
```

---

## 16. Submission Review

### 16.1 Review Interface

| Element | Description |
|---|---|
| Submission List | Daftar semua submission |
| Filter Panel | Filter berbagai kriteria |
| Bulk Action | Approve/Reject multiple |
| Detail View | Lihat bukti submission |
| Worker Info | Info worker yang submit |

### 16.2 Filter Options

| Filter | Type | Description |
|---|---|---|
| Status | Enum | Pending, Approved, Rejected |
| Tier | Enum | Sus, Goodman, Verified |
| Reputation | Range | Min-Max reputation score |
| Country | String | Worker's country |
| Trusted Worker | Boolean | Hanya trusted worker |
| Search | String | Worker name/email |
| Submission Date | Date Range | Kapan submission dilakukan |

### 16.3 Bulk Action

| Action | Description |
|---|---|
| Approve Selected | Setujui semua yang dipilih |
| Reject Selected | Tolak semua yang dipilih |
| Mark Pending | Kembalikan ke pending |

### 16.4 Auto-Approval Rules (Future)

| Rule | Criteria | Action |
|---|---|---|
| Trusted Worker | Ada di trusted list | Auto approve |
| Verified Tier | Tier = Verified | Auto approve |
| High Reputation | Reputation > 80 | Auto approve |
| Combined | Trusted + Verified + Rep > 90 | Auto approve + priority |

---

## 17. Trusted Worker

### 17.1 Trusted Worker Management

| Operation | Description |
|---|---|
| Add | Tambah worker ke trusted list |
| Remove | Hapus dari trusted list |
| Favorite | Tandai sebagai favorite |
| Note | Tambah catatan tentang worker |
| Filter | Filter campaign berdasarkan trusted list |

### 17.2 Trusted Worker Data

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique identifier |
| customerId | UUID | Owner trusted list |
| workerId | UUID | Trusted worker |
| isFavorite | Boolean | Favorite status |
| note | Text | Catatan customer |
| addedAt | DateTime | Kapan ditambahkan |
| tier | Enum | Tier worker saat ini |
| reputation | Float | Reputasi saat ini |

### 17.3 Benefits of Being Trusted

- Prioritas dalam review submission
- Auto-approval (future)
- Visibility lebih tinggi di campaign
- Notifikasi khusus dari customer

---

## 18. Worker Group

### 18.1 MVP Status

**DITUNDA** - Fitur ini tidak termasuk dalam MVP.

### 18.2 Future Implementation

| Feature | Description |
|---|---|
| Create Group | Buat grup dengan nama custom |
| Add/Remove | Kelola anggota grup |
| Campaign Targeting | Target campaign ke grup spesifik |
| Group Examples | VIP, Indonesia, Crypto, Fast, YouTube Expert |

---

## 19. Worker Tag

### 19.1 MVP Status

**DITUNDA** - Fitur ini tidak termasuk dalam MVP.

### 19.2 Future Implementation

| Tag | Description |
|---|---|
| VIP | Worker prioritas tinggi |
| Fast | Worker yang cepat menyelesaikan |
| Good Comment | Worker dengan komentar berkualitas |
| High Quality | Worker dengan submission berkualitas |

---

## 20. Reputation System

### 20.1 Reputation Calculation

```
Reputation Score = f(Completion Rate, Reject Rate, Timeout Rate, Total Tasks, Trust Score)
```

### 20.2 Reputation Factors

| Factor | Weight | Description |
|---|---|---|
| Completion Rate | 35% | Persentase task yang berhasil diselesaikan |
| Reject Rate | 25% | Persentase submission yang ditolak (negatif) |
| Timeout Rate | 20% | Persentase task yang melewati deadline (negatif) |
| Total Tasks | 10% | Volume task (logarithmic scale) |
| Trust Score | 10% | Berdasarkan trusted worker status |

### 20.3 Reputation Ranges

| Range | Label | Description |
|---|---|---|
| 90-100 | Excellent | Worker top tier |
| 70-89 | Good | Worker reliable |
| 50-69 | Average | Worker standard |
| 30-49 | Below Average | Perlu perbaikan |
| 0-29 | Poor | Berisiko tinggi |

### 20.4 Identity Tier vs Reputation

| Aspect | Identity Tier | Reputation |
|---|---|---|
| Basis | Connected accounts | Performance |
| Changes | Manual (connect/disconnect) | Automatic (calculated) |
| Purpose | Trust verification | Quality measurement |
| Impact | Campaign eligibility | Priority & visibility |

---

## 21. Identity Tier

### 21.1 Tier Levels

| Tier | Requirements | Description |
|---|---|---|
| **Sus** | Wallet only | Default setelah register |
| **Goodman** | Wallet + Google | Dasar terverifikasi |
| **Verified** | Wallet + Google + Twitter + Discord | Full terverifikasi |

### 21.2 Tier Upgrade Flow

```
Register
    │
    ▼
Connect Wallet
    │
    ▼
[Tier: Sus]
    │
    ▼
Connect Google
    │
    ▼
[Tier: Goodman]
    │
    ▼
Connect Twitter + Discord
    │
    ▼
[Tier: Verified]
```

### 21.3 Tier Benefits

| Benefit | Sus | Goodman | Verified |
|---|---|---|---|
| Basic task access | ✅ | ✅ | ✅ |
| Premium task access | ❌ | ✅ | ✅ |
| Higher claim limit | ❌ | ❌ | ✅ |
| Withdraw priority | Low | Medium | High |
| Trust score multiplier | 0.8x | 1.0x | 1.2x |
| Customer filtering | ❌ | ✅ | ✅ |
| Auto-approval eligible | ❌ | ❌ | ✅ |

### 21.4 Tier Impact on Campaigns

- Customer dapat filter worker berdasarkan tier
- Campaign dapat mensyaratkan tier minimum
- Higher tier = lebih banyak task yang tersedia
- Higher tier = prioritas dalam submission review

---

## 22. Notification System

### 22.1 Notification Types

| Type | Target | Trigger |
|---|---|---|
| Campaign Published | Workers | Campaign baru dipublikasikan |
| Task Claimed | Customer | Worker claim task |
| Submission Created | Customer | Worker submit proof |
| Submission Approved | Worker | Review approve |
| Submission Rejected | Worker | Review reject |
| Campaign Completed | Customer | Semua task selesai |
| Withdraw Requested | Owner | Worker request withdraw |
| Withdraw Approved | Worker | Withdraw disetujui |
| Withdraw Rejected | Worker | Withdraw ditolak |
| Wallet Updated | User | Balance berubah |
| Trusted Added | Worker | Ditambahkan ke trusted list |

### 22.2 Notification Channels

| Channel | MVP | Description |
|---|---|---|
| In-App | ✅ | Notification bell di dashboard |
| Email | ❌ | Future |
| Push | ❌ | Future |
| WebSocket | ✅ | Real-time update |

### 22.3 Notification Storage

```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "SUBMISSION_APPROVED",
  "title": "Submission Approved",
  "message": "Your submission for 'Like Instagram Post' has been approved",
  "data": {
    "campaignId": "uuid",
    "submissionId": "uuid",
    "reward": 100
  },
  "isRead": false,
  "createdAt": "2026-07-18T00:00:00Z"
}
```

---

## 23. Analytics

### 23.1 Customer Analytics

| Metric | Description |
|---|---|
| Campaign Performance | Status semua campaign |
| Approval Rate | Persentase submission yang disetujui |
| Worker Quality | Rata-rata reputasi worker |
| Point Usage | Total point digunakan vs alokasi |
| Completion Time | Rata-rata waktu penyelesaian |
| Top Workers | Worker dengan performa terbaik |

### 23.2 Worker Analytics

| Metric | Description |
|---|---|
| Completion Rate | Persentase task berhasil |
| Total Income | Total reward yang diterima |
| Reputation Trend | Perubahan reputasi dari waktu ke waktu |
| Withdraw History | Riwayat withdraw |
| Platform Distribution | Distribusi task per platform |
| Average Task Time | Rata-rata waktu per task |

### 23.3 Owner Analytics

| Metric | Description |
|---|---|
| Revenue | Total revenue dari fees |
| Active Users | User aktif per periode |
| Treasury Balance | Total USDC di treasury |
| Point Supply | Total point beredar |
| Campaign Statistics | Total, aktif, selesai |
| User Growth | Pertumbuhan user |
| Fraud Incidents | Kasus fraud terdeteksi |
| Withdraw Queue | Antrian withdraw pending |

---

## 24. Revenue Model

### 24.1 Primary Revenue Streams (MVP)

| Stream | Rate | Bearer | Description |
|---|---|---|---|
| Campaign Fee | 10% | Customer | Fee per campaign creation |
| Withdraw Fee | 1% | Worker | Fee per withdraw |

### 24.2 Revenue Projections

```
Rumus:
Revenue = (Total Campaign Points × 10%) + (Total Withdraw × 1%)

Contoh:
100 campaign × 1000 point = 100,000 point
Campaign Fee = 10,000 point

50 withdraw × 50 USDC = 2,500 USDC
Withdraw Fee = 25 USDC
```

### 24.3 Future Revenue Streams

| Stream | Phase | Description |
|---|---|---|
| Premium Customer | Phase 2 | Fitur analytics lanjutan |
| Premium Worker | Phase 2 | Badge & visibility |
| Campaign Boost | Phase 2 | Promosi campaign |
| Featured Campaign | Phase 2 | Premium placement |
| Priority Review | Phase 2 | Fast-track review |
| Advanced Analytics | Phase 3 | Data & insights |
| Enterprise Plan | Phase 3 | Custom solutions |
| API Access | Phase 3 | Developer access |

### 24.4 Business Model

**Freemium** - Platform gratis digunakan, revenue dari fees.

---

## 25. Blockchain Integration

### 25.1 Smart Contract Scope

| Function | MVP | Description |
|---|---|---|
| Deposit Event | ✅ | Log USDC deposit |
| Treasury Interaction | ✅ | Receive/send USDC |
| Withdraw Event | ✅ | Log USDC withdrawal |
| Audit Trail | ✅ | On-chain verification |
| Escrow | ❌ Future | Lock funds untuk campaign |
| Auto-Release | ❌ Future | Auto-release setelah verifikasi |

### 25.2 Backend as Source of Truth

> **Prinsip Utama**: Business logic selalu berada di backend. Smart contract hanya menangani pembayaran dan audit trail. Backend memutuskan kapan, berapa, dan ke mana transfer dilakukan.

### 25.3 Blockchain Event Listener

```typescript
// Pseudo-code
async function handleDepositEvent(event) {
  const { from, amount, txHash } = event;
  
  // Validate on-chain
  const isValid = await validateTransaction(txHash);
  if (!isValid) return;
  
  // Find user by wallet address
  const user = await prisma.user.findUnique({
    where: { walletAddress: from }
  });
  
  // Mint points
  const points = amount * POINT_CONVERSION_RATE;
  await walletService.mintPoints(user.id, points);
  
  // Create audit log
  await auditService.log({
    action: 'DEPOSIT',
    userId: user.id,
    amount,
    points,
    txHash
  });
}
```

### 25.4 RPC Configuration

| Environment | Network | RPC URL |
|---|---|---|
| Development | Base Sepolia | https://sepolia.base.org |
| Production | Base Mainnet | https://mainnet.base.org |

---

## 26. Security

### 26.1 Authentication Security

| Measure | Implementation |
|---|---|
| JWT | HTTP-only cookie + Bearer token |
| OAuth | Google OAuth 2.0 |
| Wallet | SIWE (Sign-In with Ethereum) |
| Password | Not applicable (social login only) |

### 26.2 Authorization

| Level | Description |
|---|---|
| Role-Based (RBAC) | OWNER, CUSTOMER, WORKER |
| Tier-Based | Sus, Goodman, Verified |
| Resource-Based | Owner only can edit own resources |

### 26.3 API Security

| Measure | Implementation |
|---|---|
| Rate Limiting | Per-user, per-endpoint |
| Input Validation | class-validator + whitelist |
| CORS | Configured per environment |
| Helmet | Security headers |
| HTTPS | Enforced in production |

### 26.4 Rate Limiting Configuration

| Scope | Limit | Window | Description |
|---|---|---|---|
| Global | 1000 req | 1 minute | Per IP address |
| Auth Endpoints | 10 req | 1 minute | Login, register |
| API General | 100 req | 1 minute | Per authenticated user |
| Write Operations | 30 req | 1 minute | POST, PATCH, DELETE |
| File Upload | 10 req | 1 minute | Proof submission |
| Blockchain Ops | 5 req | 1 minute | Deposit, withdraw |

### 26.5 Rate Limit Response

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later.",
    "retryAfter": 45
  }
}
```

| HTTP Header | Description |
|---|---|
| X-RateLimit-Limit | Maximum requests per window |
| X-RateLimit-Remaining | Requests remaining |
| X-RateLimit-Reset | Time when window resets |
| Retry-After | Seconds to wait (on 429) |

### 26.6 Data Security

| Measure | Implementation |
|---|---|
| Encryption | TLS in transit, AES at rest |
| Sensitive Data | Never log passwords/keys |
| Wallet Keys | Never stored in database |
| Audit Trail | All critical actions logged |

### 26.7 Infrastructure Security

| Measure | Implementation |
|---|---|
| Environment Variables | Separate per environment |
| Secrets Management | Never commit to git |
| Database Access | IP whitelist |
| Redis Access | Password protected |

---

## 27. Anti-Fraud

### 27.1 MVP Detection Methods

| Method | Description |
|---|---|
| Wallet Uniqueness | 1 wallet = 1 account |
| Twitter Uniqueness | 1 Twitter = 1 worker account |
| Google Uniqueness | 1 Google = 1 account |
| IP Monitoring | Detect suspicious IP patterns |
| Device Fingerprint | Track device characteristics |
| Velocity Detection | Detect abnormal activity speed |
| Manual Review | Owner review flagged accounts |
| Trust Score | Score-based risk assessment |

### 27.2 Technologies Considered

| Technology | Purpose | Priority |
|---|---|---|
| FingerprintJS | Device fingerprint | High |
| Cloudflare Turnstile | Bot detection | High |
| reCAPTCHA Enterprise | Advanced bot detection | Medium |
| MaxMind | GeoIP detection | Low |
| Cloudflare WAF | Web application firewall | Medium |

### 27.3 Fraud Signals

| Signal | Weight | Action |
|---|---|---|
| Multiple accounts same IP | High | Flag for review |
| Duplicate wallet address | Critical | Auto-ban |
| Abnormal submission speed | Medium | Flag for review |
| Suspicious proof patterns | Medium | Flag for review |
| Low reputation + high volume | High | Flag for review |

### 27.4 Fraud Actions

| Action | Description |
|---|---|
| Flag | Tandai untuk review manual |
| Warn | Kirim peringatan ke user |
| Restrict | Batasi akses sementara |
| Ban | Blokir akun permanently |
| Refund | Kembalikan point ke customer |

---

## 28. Database Schema

### 28.1 Entity Relationship Overview

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Users     │────<│   Identity   │     │    Roles     │
└──────┬───────┘     └──────────────┘     └──────┬───────┘
       │                                         │
       ├─────────────────────────────────────────┘
       │
       ├────<┌──────────────┐
       │      │    Wallet    │
       │      └──────┬───────┘
       │             │
       │             ├────<┌──────────────────┐
       │             │     │ WalletTransaction │
       │             │     └──────────────────┘
       │             │
       │             ├────<┌──────────────┐
       │             │     │   Treasury   │
       │             │     └──────────────┘
       │
       ├────<┌──────────────┐     ┌──────────────┐
       │      │  Campaigns   │────<│ CampaignStep │
       │      └──────┬───────┘     └──────────────┘
       │             │
       │             ├────<┌──────────────┐
       │             │     │    Tasks     │
       │             │     └──────┬───────┘
       │             │            │
       │             │            ├────<┌──────────────┐
       │             │            │     │  Submissions  │
       │             │            │     └──────┬───────┘
       │             │            │            │
       │             │            │            ├────<┌──────────────┐
       │             │            │            │     │    Proofs    │
       │             │            │            │     └──────────────┘
       │             │
       │             ├────<┌──────────────┐
       │             │     │  Templates   │
       │             │     └──────────────┘
       │             │
       │             ├────<┌──────────────┐
       │             │     │    Withdraw   │
       │             │     └──────────────┘
       │
       ├────<┌──────────────┐
       │      │ Notifications│
       │      └──────────────┘
       │
       ├────<┌──────────────┐
       │      │ TrustedWorker│
       │      └──────────────┘
       │
       ├────<┌──────────────┐
       │      │ WorkerGroup  │
       │      └──────────────┘
       │
       ├────<┌──────────────┐
       │      │  AuditLog    │
       │      └──────────────┘
       │
       └────<┌──────────────┐
              │  Reputation  │
              └──────────────┘
```

### 28.2 Database Modules

| Module | Description |
|---|---|
| Users | User accounts & profiles |
| Roles | Role definitions (OWNER, CUSTOMER, WORKER) |
| Identity | Connected social accounts & tier |
| Wallet | Point balance per user |
| WalletTransaction | All point transactions |
| Treasury | USDC balance & transactions |
| Campaign | Campaign definitions |
| CampaignTemplate | Template definitions |
| CampaignStep | Steps within templates |
| Task | Individual tasks |
| Submission | Worker submissions |
| Proof | Submission evidence |
| WorkerGroup | Group definitions (Future) |
| WorkerTag | Worker tags (Future) |
| TrustedWorker | Trusted worker relationships |
| Notification | User notifications |
| Withdraw | Withdraw requests |
| Analytics | Aggregated statistics |
| AuditLog | System audit trail |
| Settings | Platform configuration |

### 28.3 Core Tables

#### Users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  name VARCHAR(255),
  avatar_url TEXT,
  wallet_address VARCHAR(42) UNIQUE,
  role VARCHAR(20) NOT NULL DEFAULT 'WORKER',
  is_banned BOOLEAN DEFAULT FALSE,
  ban_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Identity

```sql
CREATE TABLE identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  provider VARCHAR(50) NOT NULL,
  provider_id VARCHAR(255) NOT NULL,
  tier VARCHAR(20) DEFAULT 'SUS',
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, provider)
);
```

#### Wallet

```sql
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) UNIQUE,
  available INTEGER DEFAULT 0,
  locked INTEGER DEFAULT 0,
  pending_withdraw INTEGER DEFAULT 0,
  lifetime_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Campaigns

```sql
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES users(id),
  template_id UUID,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  total_budget INTEGER NOT NULL,
  per_task_reward INTEGER NOT NULL,
  max_workers INTEGER NOT NULL,
  platform VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'DRAFT',
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Tasks

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id),
  worker_id UUID REFERENCES users(id),
  step_id UUID,
  status VARCHAR(20) DEFAULT 'AVAILABLE',
  claimed_at TIMESTAMP,
  submitted_at TIMESTAMP,
  reviewed_at TIMESTAMP,
  deadline TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 29. API Specification

### 29.1 Base Configuration

| Parameter | Value |
|---|---|
| Base URL | `/api/v1` |
| Documentation | `/api/docs` |
| Format | JSON |
| Auth | Bearer JWT Token |

### 29.2 API Versioning Strategy

| Aspect | Strategy |
|---|---|
| Versioning Style | URI-based (`/api/v1/`, `/api/v2/`) |
| Breaking Changes | New version required |
| Deprecation Notice | 6 bulan sebelum sunset |
| Backward Compatibility | Minor versions maintain compat |

### 29.3 Versioning Rules

| Change Type | Version Impact | Example |
|---|---|---|
| New endpoint | No version change | `/api/v1/campaigns/:id/boost` |
| Optional new field | No version change | Add `boostedAt` to response |
| New required field | Major version | `/api/v2/campaigns` |
| Remove field | Major version | Remove `legacyField` |
| Change field type | Major version | `amount: string` → `amount: number` |
| Change endpoint behavior | Major version | Different response structure |

### 29.4 Deprecation Policy

```
Announce Deprecation
        │
        ▼
Set Sunset Header
Sunset: Sat, 01 Jan 2027 00:00:00 GMT
        │
        ▼
Log Usage of Deprecated Endpoint
        │
        ▼
Notify Users (Dashboard + Email)
        │
        ▼
After Sunset Date
        │
        ▼
Return 410 Gone
```

### 29.2 API Endpoints Overview

#### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | /auth/google | Google OAuth login |
| GET | /auth/google/callback | Google OAuth callback |
| POST | /auth/wallet/connect | Connect wallet |
| POST | /auth/wallet/verify | Verify wallet signature |
| GET | /auth/me | Get current user |
| POST | /auth/logout | Logout |

#### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | /users/me | Get profile |
| PATCH | /users/me | Update profile |
| GET | /users/:id | Get user by ID (admin) |
| GET | /users | List users (admin) |

#### Wallet

| Method | Endpoint | Description |
|---|---|---|
| GET | /wallet | Get wallet balance |
| GET | /wallet/transactions | List transactions |
| POST | /wallet/deposit | Initiate deposit |
| POST | /wallet/deposit/confirm | Confirm deposit |

#### Campaigns

| Method | Endpoint | Description |
|---|---|---|
| POST | /campaigns | Create campaign |
| GET | /campaigns | List campaigns |
| GET | /campaigns/:id | Get campaign detail |
| PATCH | /campaigns/:id | Update campaign |
| DELETE | /campaigns/:id | Delete campaign |
| POST | /campaigns/:id/publish | Publish campaign |
| POST | /campaigns/:id/close | Close campaign |

#### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | /tasks/available | List available tasks |
| POST | /tasks/:id/claim | Claim task |
| POST | /tasks/:id/submit | Submit proof |
| GET | /tasks/my | List my tasks |

#### Submissions

| Method | Endpoint | Description |
|---|---|---|
| GET | /submissions | List submissions |
| GET | /submissions/:id | Get submission detail |
| POST | /submissions/:id/approve | Approve submission |
| POST | /submissions/:id/reject | Reject submission |
| POST | /submissions/bulk-approve | Bulk approve |
| POST | /submissions/bulk-reject | Bulk reject |

#### Templates

| Method | Endpoint | Description |
|---|---|---|
| POST | /templates | Create template |
| GET | /templates | List templates |
| GET | /templates/:id | Get template detail |
| PATCH | /templates/:id | Update template |
| DELETE | /templates/:id | Delete template |
| POST | /templates/:id/clone | Clone template |

#### Withdraw

| Method | Endpoint | Description |
|---|---|---|
| POST | /withdraw | Request withdraw |
| GET | /withdraw | List withdraw requests |
| GET | /withdraw/:id | Get withdraw detail |
| PATCH | /withdraw/:id/approve | Approve withdraw (admin) |
| PATCH | /withdraw/:id/reject | Reject withdraw (admin) |

#### Notifications

| Method | Endpoint | Description |
|---|---|---|
| GET | /notifications | List notifications |
| PATCH | /notifications/:id/read | Mark as read |
| PATCH | /notifications/read-all | Mark all as read |

#### Trusted Workers

| Method | Endpoint | Description |
|---|---|---|
| GET | /trusted-workers | List trusted workers |
| POST | /trusted-workers | Add trusted worker |
| DELETE | /trusted-workers/:id | Remove trusted worker |
| PATCH | /trusted-workers/:id | Update (favorite, note) |

---

## 30. Non-Functional Requirements

### 30.1 Performance

| Metric | Target | Measurement |
|---|---|---|
| API Response Time | < 300ms | 95th percentile |
| Page Load Time | < 2s | First Contentful Paint |
| Time to Interactive | < 3s | Full interactivity |
| Database Query | < 50ms | Average query time |

### 30.2 Scalability

| Metric | Target |
|---|---|
| Concurrent Workers | 100,000+ |
| Active Campaigns | 10,000+ |
| Daily Submissions | 1,000,000+ |
| Database Size | 100GB+ |
| API Requests/sec | 10,000+ |

### 30.3 Availability

| Metric | Target |
|---|---|
| Uptime | 99.9% |
| Planned Downtime | < 4 hours/month |
| Recovery Time | < 1 hour |
| Recovery Point | < 5 minutes |

### 30.4 Data Integrity

| Requirement | Implementation |
|---|---|
| ACID Compliance | PostgreSQL transactions |
| Audit Trail | All critical actions logged |
| Point Transactions | Atomic operations only |
| Wallet Balance | Never negative (with locks) |

### 30.5 Responsiveness

| Requirement | Description |
|---|---|
| Desktop | 1280px and above |
| Tablet | 768px - 1279px |
| Mobile | 320px - 767px |

---

## 31. Testing Strategy

### 31.1 Coverage Targets

| Test Type | Target Coverage |
|---|---|
| Unit Tests | ~80% |
| Integration Tests | ~70% |
| E2E Tests | All critical flows |

### 31.2 Unit Tests

| Scope | Description |
|---|---|
| Services | Business logic testing |
| Utilities | Helper function testing |
| Validators | Custom validator testing |
| Calculations | Reputation, points, fees |

### 31.3 Integration Tests

| Scope | Description |
|---|---|
| API Endpoints | Request/Response testing |
| Database | CRUD operations |
| Wallet | Deposit/Withdraw flow |
| Queue | BullMQ job processing |
| Auth | JWT validation |

### 31.4 End-to-End Tests

| Flow | Tools |
|---|---|
| Login | Playwright |
| Connect Wallet | Playwright + Mock Wallet |
| Deposit | Playwright + Mock Blockchain |
| Create Campaign | Playwright |
| Claim Task | Playwright |
| Submit Proof | Playwright |
| Review Submission | Playwright |
| Withdraw | Playwright + Mock Blockchain |

### 31.5 Test Configuration

| Tool | Purpose |
|---|---|
| Jest | Unit & Integration tests |
| Playwright | E2E tests |
| Supertest | API testing |
| Prisma Client | Database mocking |

---

## 32. Deployment

### 32.1 Environment Architecture

```
┌─────────────────────────────────────────────────┐
│                  DEVELOPMENT                     │
├─────────────────────────────────────────────────┤
│ Frontend: localhost:3000                         │
│ Backend: localhost:3001                          │
│ Database: localhost:5432                         │
│ Redis: localhost:6379                            │
│ Blockchain: Base Sepolia                         │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│                  PRODUCTION                       │
├─────────────────────────────────────────────────┤
│ Frontend: Vercel (social-engagement.vercel.app)  │
│ Backend: Railway/Fly.io → AWS                    │
│ Database: Managed PostgreSQL                     │
│ Redis: Redis Cloud                               │
│ Blockchain: Base Mainnet                         │
└─────────────────────────────────────────────────┘
```

### 32.2 Deployment Stack

| Component | Development | Production |
|---|---|---|
| Frontend | Local | Vercel |
| Backend | Local | Docker → AWS |
| Database | Local PostgreSQL | Managed PostgreSQL |
| Cache | Local Redis | Redis Cloud |
| Blockchain RPC | Alchemy Sepolia | Alchemy Mainnet |
| CDN | - | Cloudflare |
| DNS | - | Cloudflare |

### 32.3 Docker Configuration

```dockerfile
# Dockerfile (Backend)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3001
CMD ["node", "dist/main"]
```

---

## 33. CI/CD Pipeline

### 33.1 Pipeline Stages

```
GitHub Push/PR
       │
       ▼
┌─────────────────┐
│    Lint         │
│  (ESLint)       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Unit Test      │
│  (Jest)         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Integration    │
│  Test           │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Build          │
│  (TypeScript)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Deploy         │
│  Preview (PR)   │
│  Production (MR)│
└─────────────────┘
```

### 33.2 Pipeline Configuration

| Stage | Tool | Action |
|---|---|---|
| Lint | ESLint | Check code style |
| Unit Test | Jest | Run unit tests |
| Integration Test | Jest | Run integration tests |
| Build | NestJS/Next.js | Compile TypeScript |
| Deploy Preview | Vercel/Railway | PR preview |
| Deploy Production | Vercel/Railway | Production deploy |

### 33.3 Branch Strategy

| Branch | Purpose |
|---|---|
| main | Production code |
| develop | Development branch |
| feature/* | Feature branches |
| fix/* | Bug fix branches |
| release/* | Release preparation |

---

## 34. MVP Scope

### 34.1 Wajib (Phase 1)

| Module | Features |
|---|---|
| Authentication | Google OAuth, Wallet Connect, JWT |
| Identity | Tier system, Social connection |
| Wallet | Deposit, Balance, Transactions |
| Point | Convert, Track, History |
| Campaign | Create, Publish, Close |
| Template | Create, Edit, Clone, Save |
| Task | Claim, Submit, Track |
| Submission | Submit proof, Track status |
| Review | Approve, Reject, Bulk action |
| Trusted Worker | Add, Remove, Favorite, Note |
| Withdraw | Request, Manual approve |
| Dashboard | Worker, Customer, Owner |
| Notification | In-app, WebSocket |
| Audit | Log critical actions |

### 34.2 Bisa Ditunda

| Module | Features |
|---|---|
| Worker Group | Create group, Target campaign |
| Worker Tag | Custom tags |
| Campaign Schedule | Delayed publish |
| Daily Budget | Budget limits |
| Advanced Analytics | Complex reports |
| Leaderboard | Ranking system |
| Achievement | Badges & milestones |
| AI Recommendation | Smart matching |
| Public API | Developer access |
| Mobile App | Native app |

---

## 35. Development Milestones

### Sprint 1 (Week 1-2)

| Task | Priority |
|---|---|
| Project Setup | High |
| Database Schema (Prisma) | High |
| Authentication (Google + Wallet) | High |
| Identity Tier System | High |
| Wallet (Basic) | High |
| Point System | High |
| Dashboard Layout | High |

### Sprint 2 (Week 3-4)

| Task | Priority |
|---|---|
| Template Builder v1 | High |
| Campaign Engine | High |
| Task Engine | High |
| Submission System | High |
| Basic Review | High |

### Sprint 3 (Week 5-6)

| Task | Priority |
|---|---|
| Bulk Review | High |
| Trusted Worker | High |
| Reputation System | High |
| Worker Dashboard | High |
| Customer Dashboard | High |

### Sprint 4 (Week 7-8)

| Task | Priority |
|---|---|
| Blockchain Integration | High |
| Deposit Flow | High |
| Withdraw Flow | High |
| Treasury Management | High |
| Owner Dashboard | High |

### Sprint 5 (Week 9-10)

| Task | Priority |
|---|---|
| Analytics | Medium |
| Notifications | High |
| Admin Panel | High |
| Fraud Detection (Basic) | Medium |
| Testing & Bug Fixes | High |

---

## 36. Future Roadmap

### Phase 2 (Post-MVP)

| Feature | Description |
|---|---|
| Smart Recommendation | AI-powered task matching |
| Auto Approval Rules | Configurable auto-approve |
| Campaign Scheduling | Schedule publish time |
| Daily Budget | Budget limits per day |
| Worker Queue | Priority queue system |
| Worker Group | Group management |
| Worker Tag | Custom worker tags |
| Leaderboard | Ranking system |
| Achievement System | Badges & milestones |

### Phase 3 (Scale)

| Feature | Description |
|---|---|
| AI Fraud Detection | Machine learning fraud |
| Public API | Developer access |
| Mobile App | iOS & Android |
| Webhook | Event notifications |
| Public Template Marketplace | Template sharing |
| Enterprise Plan | Custom solutions |
| Multi-language | i18n support |
| Advanced Analytics | Data insights |

---

## 37. Architecture Principles

### 37.1 Core Principles

1. **Backend sebagai source of truth** - Smart contract hanya menangani pembayaran dan audit
2. **Escrow wajib** untuk semua campaign
3. **Point adalah mata uang internal** - Hanya dibuat saat deposit, dibakar saat withdraw
4. **Manual review** untuk proses berisiko tinggi (withdraw) di MVP
5. **Modular architecture** - Fitur baru tanpa ubah fondasi

### 37.2 Design Patterns

| Pattern | Usage |
|---|---|
| Repository | Database access |
| Service | Business logic |
| Controller | API handlers |
| Module | Feature encapsulation |
| Guard | Authorization |
| Interceptor | Cross-cutting concerns |
| Pipe | Input validation |

### 37.3 Code Standards

| Standard | Tool |
|---|---|
| Linting | ESLint |
| Formatting | Prettier |
| Naming | camelCase (JS), snake_case (DB) |
| Errors | NestJS Exceptions |
| Logging | Console + Custom logger |

---

## 38. Glossary

| Term | Definition |
|---|---|
| **Customer** | Pengguna yang membuat campaign dan membayar untuk engagement |
| **Worker** | Pengguna yang menyelesaikan task untuk mendapat reward |
| **Campaign** | Proyek engagement yang dibuat oleh customer |
| **Template** | Blueprint untuk membuat campaign |
| **Task** | Pekerjaan spesifik dalam campaign |
| **Submission** | Bukti penyelesaian task dari worker |
| **Point** | Mata uang internal platform |
| **USDC** | Stablecoin yang digunakan untuk deposit/withdraw |
| **Tier** | Level identitas (Sus, Goodman, Verified) |
| **Reputation** | Skor kualitas worker berdasarkan performa |
| **Trusted Worker** | Worker yang dipercaya oleh customer |
| **Treasury** | Wallet platform yang menyimpan USDC |
| **Escrow** | Sistem kunci point saat campaign aktif |

---

## 39. File Upload

### 39.1 Proof Upload Specifications

| Parameter | Value | Description |
|---|---|---|
| Max File Size | 5 MB | Per file |
| Max Files per Submission | 3 | Screenshots bukti |
| Allowed Formats | JPG, PNG, WEBP | Image only |
| Min Resolution | 480px | Minimum width |
| Max Resolution | 4096px | Maximum width |

### 39.2 Storage Configuration

| Environment | Provider | Description |
|---|---|---|
| Development | Local Storage | `./uploads/` directory |
| Production | Cloudflare R2 | S3-compatible, cost-effective |
| Backup | AWS S3 | Redundancy |

### 39.3 Upload Flow

```
Worker Selects File
        │
        ▼
Client-Side Validation
- File size < 5MB
- Format check
- Image preview
        │
        ▼
Request Presigned URL
        │
        ▼
Upload Direct to Storage
        │
        ▼
Return File URL
        │
        ▼
Associate with Submission
        │
        ▼
Virus Scan (Async)
```

### 39.4 File Naming Convention

```
{userId}/{campaignId}/{submissionId}/{timestamp}-{random}.{ext}

Example:
user-123/campaign-456/submission-789/1689705600-a1b2c3.jpg
```

### 39.5 Access Control

| Access | Method | Description |
|---|---|---|
| Upload | Presigned URL | Worker upload proof |
| Read | Authenticated URL | Customer review submission |
| Delete | Backend only | Cleanup expired files |
| Public | Never | Files tidak public |

---

## 40. Caching Strategy

### 40.1 Cache Layers

```
┌─────────────────────────────────────────┐
│            CLIENT CACHE                  │
│         (TanStack Query)                 │
│    TTL: 5 menit - 1 jam                 │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│            CDN CACHE                     │
│         (Cloudflare)                     │
│    TTL: 5 menit - 24 jam                │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│           REDIS CACHE                    │
│         (Application)                    │
│    TTL: 1 menit - 1 jam                 │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│          DATABASE                        │
│       (PostgreSQL)                       │
│         Source of Truth                  │
└─────────────────────────────────────────┘
```

### 40.2 Cache Policies

| Data Type | TTL | Invalidation | Strategy |
|---|---|---|---|
| User Profile | 15 menit | On update | Cache-aside |
| User Wallet | 1 menit | On transaction | Cache-aside |
| Campaign List | 5 menit | On publish/update | Cache-aside |
| Campaign Detail | 2 menit | On any change | Cache-aside |
| Task Available | 30 detik | On claim | Write-through |
| Reputation Score | 1 jam | On calculation | Cache-aside |
| Platform Settings | 1 jam | On config change | Cache-aside |
| Leaderboard | 5 menit | On score change | Write-through |
| Categories | 24 jam | On admin change | Cache-aside |

### 40.3 Cache Invalidation

| Trigger | Method | Description |
|---|---|---|
| Data Update | Key invalidation | Hapus spesifik key |
| Transaction | Wallet flush | Flush user wallet cache |
| Admin Change | Pattern flush | Flush semua cache type |
| TTL Expired | Auto | Redis auto-delete |
| Deployment | Full flush | Flush semua cache |

### 40.4 Cache Key Naming

```
{module}:{identifier}:{field}

Contoh:
user:123:profile
user:123:wallet
campaign:456:detail
campaign:456:tasks
reputation:789:score
settings:platform:all
```

---

## 41. Data Retention Policy

### 41.1 Retention Schedule

| Data Type | Retention | Action | Description |
|---|---|---|---|
| User Accounts | Selamanya | Soft delete | Aktif selama ada transaksi |
| User Profiles | 3 tahun | Archive | Setelah inactive |
| Wallet Transactions | 5 tahun | Archive | Historical record |
| Campaign Data | 3 tahun | Archive | Setelah completed |
| Task & Submission | 2 tahun | Archive | Historical record |
| Proof Files | 1 tahun | Delete | Setelah campaign selesai |
| Notifications | 90 hari | Delete | Notifikasi lama |
| Audit Logs | 7 tahun | Archive | Compliance requirement |
| Session Data | 30 hari | Delete | JWT sessions |
| Cache Data | 1 jam | Auto-delete | Redis TTL |

### 41.2 Archive Strategy

| Tier | Storage | Access | Cost |
|---|---|---|---|
| Hot | PostgreSQL | Real-time | High |
| Warm | S3 Standard | On-demand | Medium |
| Cold | S3 Glacier | Request-based | Low |

### 41.3 Deletion Policy

| Data Type | Method | Irreversible |
|---|---|---|
| User Account | Soft delete + 30 hari | Ya (setelah grace period) |
| Proof Files | Immediate delete | Ya |
| Notifications | Auto-purge | Ya |
| Audit Logs | Tidak bisa dihapus | N/A |

---

## 42. Monitoring & Alerting

### 42.1 Metrics to Monitor

| Category | Metric | Threshold | Severity |
|---|---|---|---|
| **API** | Response Time | > 500ms | Warning |
| **API** | Response Time | > 1000ms | Critical |
| **API** | Error Rate | > 1% | Warning |
| **API** | Error Rate | > 5% | Critical |
| **API** | Request Rate | > 1000 req/s | Info |
| **Database** | Connection Pool | > 80% | Warning |
| **Database** | Query Time | > 100ms | Warning |
| **Database** | Slow Queries | > 10/day | Warning |
| **Redis** | Memory Usage | > 80% | Warning |
| **Redis** | Hit Rate | < 80% | Warning |
| **Queue** | Job Wait Time | > 5 menit | Warning |
| **Queue** | Failed Jobs | > 10/jam | Critical |
| **Blockchain** | RPC Response | > 5000ms | Warning |
| **Blockchain** | Failed Tx | > 0 | Critical |
| **System** | CPU Usage | > 80% | Warning |
| **System** | Memory Usage | > 80% | Warning |
| **System** | Disk Usage | > 85% | Warning |

### 42.2 Alert Channels

| Channel | Severity | Response Time |
|---|---|---|
| Slack/Ping | Critical | Immediate |
| Email | Warning | < 1 jam |
| Dashboard | Info | On review |
| PagerDuty | Critical | Immediate |

### 42.3 Health Check Endpoints

| Endpoint | Method | Description |
|---|---|---|
| /health | GET | Basic health check |
| /health/ready | GET | Readiness probe |
| /health/live | GET | Liveness probe |
| /health/detailed | GET | Full system status (admin) |

### 42.4 Dashboard Metrics

| Dashboard | Metrics |
|---|---|
| System Overview | Uptime, Response Time, Error Rate |
| API Performance | Request/Response, Latency P95/P99 |
| Database | Queries/s, Connection Pool, Slow Queries |
| Business | Active Users, Campaigns, Revenue |
| Blockchain | Tx Success Rate, Gas Used |

---

## 43. Backup Strategy

### 43.1 Backup Schedule

| Data Type | Frequency | Retention | Method |
|---|---|---|---|
| PostgreSQL | Setiap 6 jam | 30 hari | pg_dump |
| PostgreSQL | Daily | 1 tahun | Full backup |
| PostgreSQL | Weekly | Selamanya | Archive |
| Redis | Daily | 7 hari | RDB snapshot |
| Files (R2) | Daily | 30 hari | Versioning |
| Config | Setiap change | Selamanya | Git |

### 43.2 Recovery Procedures

| Scenario | RTO | RPO | Procedure |
|---|---|---|---|
| Database Corruption | < 1 jam | < 6 jam | Restore from backup |
| Server Failure | < 30 menit | 0 | Auto-failover |
| Data Center Outage | < 4 jam | < 6 jam | Cross-region restore |
| Accidental Deletion | < 2 jam | < 6 jam | Point-in-time recovery |

### 43.3 Backup Storage

| Location | Provider | Redundancy |
|---|---|---|
| Primary | Same region | 3x replication |
| Secondary | Different region | 2x replication |
| Archive | S3 Glacier | Durability 99.999999999% |

---

## 44. Dispute Resolution

### 44.1 Dispute Types

| Type | Description | Resolution |
|---|---|---|
| Submission Rejected | Worker claim submission ditolak | Review oleh admin |
| Task Not Completed | Worker claim selesai tapi tidak ada bukti | Investigate |
| Payment Missing | Worker claim sudah submit tapi tidak ada reward | Check system |
| Duplicate Submission | Worker submit bukti yang sama | Reject + warning |
| Low Quality | Customer claim worker submit kualitas rendah | Subjective review |

### 44.2 Dispute Flow

```
Worker/System Create Dispute
        │
        ▼
Auto-Assign to Admin
        │
        ▼
Admin Review Evidence
        │
        ▼
Decision
        │
    ┌───┴───┐
    │       │
Approve  Reject
    │       │
    ▼       ▼
Refund   No Action
+ Warning
```

### 44.3 SLA

| Step | Timeframe |
|---|---|
| Dispute Acknowledged | < 24 jam |
| Admin Review | < 48 jam |
| Resolution | < 72 jam |
| Appeal | < 7 hari |

### 44.4 Penalties

| Offense | Action |
|---|---|
| First | Warning |
| Second | 7 hari suspension |
| Third | 30 hari suspension |
| Fourth | Permanent ban |

---

## 45. Compliance

### 45.1 GDPR Compliance (Future)

| Requirement | Implementation |
|---|---|
| Right to Access | User dapat download data |
| Right to Erasure | Account deletion request |
| Data Portability | Export ke JSON |
| Consent | Clear consent di registration |
| Privacy Policy | Required page |
| Data Processing | Minimal data collection |

### 45.2 Data Privacy

| Data Type | Classification | Protection |
|---|---|---|
| Email | PII | Encrypted, not shared |
| Wallet Address | PII | Encrypted, limited access |
| IP Address | PII | Logged, anonymized after 90 hari |
| Device Fingerprint | Sensitive | Encrypted, 30 hari retention |
| Payment Data | Financial | Never stored (blockchain only) |
| Social Accounts | Public | User-controlled visibility |

### 45.3 Audit Requirements

| Requirement | Implementation |
|---|---|
| Financial Audit | All point transactions logged |
| User Activity | Login, actions logged |
| Admin Actions | All admin actions logged |
| System Changes | Config changes logged |
| Export Capability | CSV/JSON export |

### 45.4 Age Requirement

| Requirement | Value |
|---|---|
| Minimum Age | 18 tahun |
| Verification | Terms acceptance |
| Enforcement | Manual review |

---

## Appendix A: Environment Variables

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/social_engagement?schema=public"

# Redis
REDIS_HOST="localhost"
REDIS_PORT="6379"

# JWT
JWT_SECRET="change-this-to-a-strong-secret"
JWT_EXPIRES_IN="7d"

# Google OAuth
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GOOGLE_CALLBACK_URL="http://localhost:3001/auth/google/callback"

# Frontend
FRONTEND_URL="http://localhost:3000"

# Blockchain (Mock)
USDC_MOCK_MODE="true"
BASE_RPC_URL="https://sepolia.base.org"
USDC_CONTRACT_ADDRESS="0x036CbD53842c5426634c4923a99F3f7F1290F144"

# Platform Settings
PLATFORM_FEE_CAMPAIGN="10"
PLATFORM_FEE_WITHDRAW="1"
POINT_CONVERSION_RATE="100"
```

---

## Appendix B: API Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Example"
  },
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

### Paginated Response

```json
{
  "success": true,
  "data": {
    "items": [],
    "meta": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10
    }
  }
}
```

### Error Codes Reference

#### Authentication Errors (AUTH_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| AUTH_001 | 401 | Invalid JWT token |
| AUTH_002 | 401 | JWT token expired |
| AUTH_003 | 401 | Unauthorized access |
| AUTH_004 | 400 | Invalid Google OAuth code |
| AUTH_005 | 400 | Invalid wallet signature |
| AUTH_006 | 409 | Email already registered |
| AUTH_007 | 409 | Wallet address already connected |
| AUTH_008 | 400 | Missing required scope |

#### User Errors (USER_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| USER_001 | 404 | User not found |
| USER_002 | 400 | Invalid profile data |
| USER_003 | 403 | Account is banned |
| USER_004 | 403 | Insufficient tier level |
| USER_005 | 409 | Duplicate social account |

#### Wallet Errors (WALLET_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| WALLET_001 | 404 | Wallet not found |
| WALLET_002 | 400 | Insufficient balance |
| WALLET_003 | 400 | Amount below minimum |
| WALLET_004 | 409 | Insufficient funds for campaign |
| WALLET_005 | 400 | Invalid wallet address |
| WALLET_006 | 400 | Transaction already confirmed |

#### Campaign Errors (CAMP_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| CAMP_001 | 404 | Campaign not found |
| CAMP_002 | 400 | Invalid campaign status |
| CAMP_003 | 403 | Not campaign owner |
| CAMP_004 | 400 | Budget exceeds limit |
| CAMP_005 | 400 | Campaign already published |
| CAMP_006 | 400 | No available tasks |
| CAMP_007 | 400 | Campaign expired |

#### Task Errors (TASK_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| TASK_001 | 404 | Task not found |
| TASK_002 | 400 | Task already claimed |
| TASK_003 | 400 | Task deadline exceeded |
| TASK_004 | 403 | Not assigned to this task |
| TASK_005 | 400 | Claim limit exceeded |
| TASK_006 | 400 | Cooldown period active |

#### Submission Errors (SUB_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| SUB_001 | 404 | Submission not found |
| SUB_002 | 400 | No proof attached |
| SUB_003 | 400 | Invalid file format |
| SUB_004 | 400 | File size exceeded |
| SUB_005 | 400 | Max files exceeded |
| SUB_006 | 403 | Not submission owner |

#### Withdraw Errors (WD_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| WD_001 | 400 | Below minimum withdraw |
| WD_002 | 400 | Insufficient balance |
| WD_003 | 409 | Withdraw already pending |
| WD_004 | 400 | Invalid wallet address |
| WD_005 | 403 | Withdraw rejected |

#### Template Errors (TPL_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| TPL_001 | 404 | Template not found |
| TPL_002 | 400 | Invalid step structure |
| TPL_003 | 403 | Not template owner |
| TPL_004 | 400 | Template in use |

#### Validation Errors (VALID_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| VALID_001 | 400 | Required field missing |
| VALID_002 | 400 | Invalid field format |
| VALID_003 | 400 | Field value out of range |
| VALID_004 | 400 | Invalid enum value |
| VALID_005 | 400 | String too long |

#### System Errors (SYS_xxx)

| Code | HTTP Status | Description |
|---|---|---|
| SYS_001 | 500 | Internal server error |
| SYS_002 | 503 | Service unavailable |
| SYS_003 | 500 | Database error |
| SYS_004 | 500 | Queue processing error |
| SYS_005 | 502 | Blockchain RPC error |
| SYS_006 | 429 | Rate limit exceeded |

---

**End of Document**

*This document serves as the primary blueprint for the Social Engagement Marketplace Platform. All frontend, backend, database, and blockchain implementations must adhere to this specification to ensure architectural consistency and maintainability.*
