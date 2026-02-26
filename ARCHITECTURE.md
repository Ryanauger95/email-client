# Architecture Document — AI Email Client

## Overview

An AI-powered email client that connects to Gmail and Outlook, reads emails to build a user profile, classifies threads into actionable categories, auto-drafts replies matching the user's tone, and integrates with cloud file storage (Google Drive / OneDrive) for intelligent file-aware responses. Think Superhuman meets AI.

---

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Framework** | Next.js 14+ (App Router) | Server components, API routes, middleware, Vercel-ready |
| **Language** | TypeScript (strict) | Type safety across the entire stack |
| **Database** | PostgreSQL | Relational integrity for email/thread/user relationships |
| **ORM** | Prisma | Type-safe queries, migrations, excellent DX |
| **Auth** | Custom (bcrypt + JWT sessions) | Email/password for login, OAuth only for email provider connections |
| **Background Jobs** | BullMQ + Redis | Reliable job queue for email sync, AI processing, file indexing |
| **LLM Integration** | Abstracted provider pattern | Swappable — user configures API keys for OpenAI, Anthropic, Google, etc. |
| **Email APIs** | Gmail API + Microsoft Graph API | Direct API access for sync and send |
| **File APIs** | Google Drive API + OneDrive API | Folder indexing and file search |
| **UI** | Tailwind CSS + Radix UI primitives | Accessible, composable, dark-mode-first |
| **State** | TanStack Query (React Query) + Zustand | Server cache + lightweight client state |
| **Testing** | Vitest + React Testing Library | Fast, modern test runner |
| **Containerization** | Docker Compose (local dev) | PostgreSQL + Redis for development |

---

## Core Architectural Decisions

### 1. App Router (not Pages Router)

App Router provides React Server Components, nested layouts, and streaming — all critical for an email client where you need fast initial loads and progressive data fetching. Route groups (`(marketing)`, `(auth)`, `(dashboard)`) cleanly separate concerns without affecting URL structure.

### 2. Auth: Email/Password + OAuth for Providers

Authentication is split into two concerns:
- **User authentication**: Email/password with bcrypt hashing and JWT sessions stored as httpOnly cookies.
- **Email provider connections**: OAuth2 flows to Gmail and Outlook that store access/refresh tokens per account. These are NOT used for user login — only for email access.

This means a user signs up with email/password, then connects one or more email accounts via OAuth.

### 3. Multi-Account Support

A single user can connect multiple email accounts (e.g., personal Gmail + work Outlook). Each `EmailAccount` is independently synced and managed. The dashboard has an account switcher. Threads and classifications are scoped per account.

### 4. AI Provider Abstraction

The LLM layer uses an adapter pattern:
```
BaseLLMProvider (abstract)
├── OpenAIProvider
├── AnthropicProvider
└── GoogleProvider
```

Users configure their preferred provider and API key in settings. The key is encrypted at rest. All AI operations (classification, drafting, profile building, delegation matching) go through the factory, which instantiates the user's configured provider.

### 5. Email Classification: Tasks / Following / Summary

Every synced email thread is classified by AI into one of three categories:
- **Task**: Requires action from the user (reply, decision, etc.)
- **Following**: User is CC'd or in a thread but doesn't need to act
- **Summary**: Automated emails, newsletters, pitches, notifications

Classification happens as a background job after sync. Each classification includes:
- Category + confidence score
- Reasoning (for transparency)
- Suggested action (reply draft or delegate)

### 6. AI Profile Building

After a user connects an email account, a background job reads the last 1,000 sent emails to build a profile:
- **Tone analysis**: Formal vs. casual, directness, politeness patterns
- **Writing patterns**: Average sentence length, paragraph structure, greeting/closing styles
- **Common phrases**: Frequently used expressions
- **Vocabulary**: Domain-specific terms, jargon

This profile is used to generate drafts that sound like the user.

### 7. Background Job Architecture

All heavy processing runs in background jobs via BullMQ:

| Job Type | Trigger | Purpose |
|----------|---------|---------|
| `email_sync` | Poll interval (configurable) | Sync new emails from providers |
| `classify` | After sync completes | Classify new/updated threads |
| `profile_build` | After initial account connection | Analyze sent emails for profile |
| `file_index` | After file storage connection | Index folder structure for search |

Jobs are tracked in a `JobRecord` table for observability. Workers run as separate processes.

### 8. File Integration Strategy

Cloud file storage integration works in two phases:
1. **Indexing**: Background job crawls folder structure, building a `FileManifest` — metadata only (name, path, type, size, modified date). No file content is downloaded.
2. **Search**: When AI needs a file (e.g., user's accountant asks for tax docs), it searches the manifest by name/path/type, then fetches the actual file on-demand for attachment.

### 9. Delegation System

Delegation flow:
1. AI classifies a thread as a "task"
2. AI suggests delegation based on matching the task to a direct report's profile
3. User reviews the suggested delegate and draft message
4. User approves → email is sent from user's account to the delegate
5. Delegation is tracked (pending → approved → sent → completed)

Direct reports are manually managed in settings with name, email, role, and a text description that AI uses for matching.

### 10. Encryption

All sensitive data (OAuth tokens, LLM API keys) is encrypted at rest using AES-256-GCM. The encryption key is derived from an environment variable, not stored in the database.

### 11. Email Sync Strategy

- **Initial sync**: Last 1,000 emails per account
- **Ongoing sync**: Polling at configurable intervals (default: 5 minutes)
- **Sync state**: Provider-specific cursor/token stored per account to enable incremental sync
- **Future**: Can be upgraded to push notifications (Gmail push, Outlook webhooks)

---

## Directory Structure

```
email-manager-server/
├── ARCHITECTURE.md                      # This document
├── PLAN.md                              # Phased build plan
├── .env.example                         # Environment variables template
├── .gitignore
├── docker-compose.yml                   # Local PostgreSQL + Redis
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
│
├── prisma/
│   └── schema.prisma                    # Complete database schema
│
├── public/                              # Static assets
│
├── src/
│   ├── app/                             # Next.js App Router
│   │   ├── layout.tsx                   # Root layout (fonts, theme provider)
│   │   ├── page.tsx                     # Marketing homepage
│   │   ├── globals.css                  # Tailwind base + custom styles
│   │   │
│   │   ├── (marketing)/                 # Marketing pages (no auth required)
│   │   │   ├── layout.tsx               # Marketing layout (navbar + footer)
│   │   │   ├── pricing/page.tsx
│   │   │   └── features/page.tsx
│   │   │
│   │   ├── (auth)/                      # Auth pages
│   │   │   ├── layout.tsx               # Centered auth layout
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── callback/page.tsx        # OAuth callback handler
│   │   │
│   │   ├── (dashboard)/                 # Main email client (auth required)
│   │   │   ├── layout.tsx               # Dashboard layout (sidebar + header)
│   │   │   ├── inbox/page.tsx           # All emails view
│   │   │   ├── tasks/page.tsx           # Tasks classification view
│   │   │   ├── following/page.tsx       # Following classification view
│   │   │   ├── summary/page.tsx         # Summary classification view
│   │   │   ├── compose/page.tsx         # Compose new email
│   │   │   ├── thread/[id]/page.tsx     # Thread detail view
│   │   │   └── settings/
│   │   │       ├── page.tsx             # General settings
│   │   │       ├── accounts/page.tsx    # Email account management
│   │   │       ├── ai/page.tsx          # AI/LLM configuration
│   │   │       ├── delegation/page.tsx  # Direct reports management
│   │   │       └── files/page.tsx       # File storage connections
│   │   │
│   │   └── api/                         # API routes
│   │       ├── auth/
│   │       │   ├── register/route.ts
│   │       │   ├── login/route.ts
│   │       │   ├── logout/route.ts
│   │       │   ├── session/route.ts
│   │       │   └── oauth/
│   │       │       ├── gmail/route.ts
│   │       │       ├── outlook/route.ts
│   │       │       └── callback/route.ts
│   │       ├── emails/
│   │       │   ├── route.ts
│   │       │   ├── [id]/route.ts
│   │       │   └── send/route.ts
│   │       ├── threads/
│   │       │   ├── route.ts
│   │       │   ├── [id]/route.ts
│   │       │   └── [id]/classify/route.ts
│   │       ├── ai/
│   │       │   ├── classify/route.ts
│   │       │   ├── draft/route.ts
│   │       │   ├── profile/route.ts
│   │       │   └── suggest-delegate/route.ts
│   │       ├── settings/
│   │       │   ├── route.ts
│   │       │   └── llm/route.ts
│   │       ├── delegation/
│   │       │   ├── route.ts
│   │       │   ├── [id]/route.ts
│   │       │   └── [id]/approve/route.ts
│   │       ├── files/
│   │       │   ├── connect/route.ts
│   │       │   ├── search/route.ts
│   │       │   └── manifest/route.ts
│   │       ├── accounts/
│   │       │   ├── route.ts
│   │       │   └── [id]/route.ts
│   │       ├── direct-reports/
│   │       │   ├── route.ts
│   │       │   └── [id]/route.ts
│   │       └── sync/
│   │           └── trigger/route.ts
│   │
│   ├── components/
│   │   ├── ui/                          # Base UI primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── index.ts
│   │   ├── marketing/                   # Marketing page components
│   │   │   ├── hero.tsx
│   │   │   ├── features-section.tsx
│   │   │   ├── pricing-section.tsx
│   │   │   ├── footer.tsx
│   │   │   └── navbar.tsx
│   │   ├── auth/                        # Auth form components
│   │   │   ├── login-form.tsx
│   │   │   ├── signup-form.tsx
│   │   │   └── oauth-buttons.tsx
│   │   ├── email/                       # Email display components
│   │   │   ├── email-list.tsx
│   │   │   ├── email-list-item.tsx
│   │   │   ├── email-detail.tsx
│   │   │   └── email-header.tsx
│   │   ├── compose/                     # Email composition
│   │   │   ├── compose-editor.tsx
│   │   │   ├── recipient-input.tsx
│   │   │   ├── attachment-picker.tsx
│   │   │   └── ai-draft-panel.tsx
│   │   ├── thread/                      # Thread view components
│   │   │   ├── thread-view.tsx
│   │   │   ├── thread-message.tsx
│   │   │   └── thread-actions.tsx
│   │   ├── classification/              # Classification views
│   │   │   ├── task-list.tsx
│   │   │   ├── task-item.tsx
│   │   │   ├── following-list.tsx
│   │   │   ├── following-item.tsx
│   │   │   ├── summary-list.tsx
│   │   │   ├── summary-item.tsx
│   │   │   └── classification-badge.tsx
│   │   ├── delegation/                  # Delegation UI
│   │   │   ├── delegate-dialog.tsx
│   │   │   ├── delegation-list.tsx
│   │   │   └── delegation-status.tsx
│   │   ├── settings/                    # Settings panels
│   │   │   ├── account-settings.tsx
│   │   │   ├── ai-settings.tsx
│   │   │   ├── delegation-settings.tsx
│   │   │   ├── file-connection-settings.tsx
│   │   │   └── theme-toggle.tsx
│   │   └── layout/                      # Layout components
│   │       ├── sidebar.tsx
│   │       ├── header.tsx
│   │       ├── search-bar.tsx
│   │       └── account-switcher.tsx
│   │
│   ├── lib/                             # Core business logic
│   │   ├── db/
│   │   │   ├── client.ts               # Prisma client singleton
│   │   │   └── index.ts
│   │   ├── auth/
│   │   │   ├── config.ts               # Auth configuration
│   │   │   ├── session.ts              # JWT session management
│   │   │   ├── password.ts             # bcrypt password hashing
│   │   │   └── middleware.ts           # Route protection middleware
│   │   ├── email/
│   │   │   ├── gmail/
│   │   │   │   ├── client.ts           # Gmail API client wrapper
│   │   │   │   ├── sync.ts            # Gmail-specific sync logic
│   │   │   │   ├── send.ts            # Send via Gmail API
│   │   │   │   └── types.ts
│   │   │   ├── outlook/
│   │   │   │   ├── client.ts           # Microsoft Graph API client
│   │   │   │   ├── sync.ts            # Outlook-specific sync logic
│   │   │   │   ├── send.ts            # Send via Graph API
│   │   │   │   └── types.ts
│   │   │   └── common/
│   │   │       ├── types.ts            # Shared email types
│   │   │       ├── normalize.ts        # Normalize provider data
│   │   │       └── provider-factory.ts # Instantiate correct provider
│   │   ├── ai/
│   │   │   ├── providers/
│   │   │   │   ├── base.ts            # Abstract LLM provider interface
│   │   │   │   ├── openai.ts          # OpenAI adapter
│   │   │   │   ├── anthropic.ts       # Anthropic adapter
│   │   │   │   ├── google.ts          # Google AI adapter
│   │   │   │   └── factory.ts         # Provider factory
│   │   │   ├── classification/
│   │   │   │   ├── classifier.ts      # Classification engine
│   │   │   │   ├── prompts.ts         # Classification prompt templates
│   │   │   │   └── types.ts
│   │   │   ├── profile/
│   │   │   │   ├── builder.ts         # Profile building orchestrator
│   │   │   │   ├── analyzer.ts        # Email content analyzer
│   │   │   │   └── types.ts
│   │   │   ├── drafting/
│   │   │   │   ├── drafter.ts         # Draft generation engine
│   │   │   │   ├── prompts.ts         # Drafting prompt templates
│   │   │   │   └── types.ts
│   │   │   └── delegation/
│   │   │       ├── matcher.ts         # Task-to-delegate matcher
│   │   │       ├── prompts.ts         # Delegation prompt templates
│   │   │       └── types.ts
│   │   ├── files/
│   │   │   ├── google-drive/
│   │   │   │   ├── client.ts          # Google Drive API client
│   │   │   │   ├── indexer.ts         # Folder structure indexer
│   │   │   │   └── types.ts
│   │   │   ├── onedrive/
│   │   │   │   ├── client.ts          # OneDrive API client
│   │   │   │   ├── indexer.ts         # Folder structure indexer
│   │   │   │   └── types.ts
│   │   │   └── common/
│   │   │       ├── types.ts           # Shared file types
│   │   │       ├── search.ts          # Cross-provider file search
│   │   │       └── provider-factory.ts
│   │   ├── sync/
│   │   │   ├── engine.ts              # Sync orchestration
│   │   │   ├── scheduler.ts           # Poll scheduling logic
│   │   │   └── types.ts
│   │   ├── jobs/
│   │   │   ├── queue.ts               # BullMQ queue setup
│   │   │   ├── processors/
│   │   │   │   ├── email-sync.ts      # Email sync job processor
│   │   │   │   ├── classify.ts        # Classification job processor
│   │   │   │   ├── profile-build.ts   # Profile building processor
│   │   │   │   └── file-index.ts      # File indexing processor
│   │   │   └── types.ts
│   │   ├── encryption/
│   │   │   └── index.ts               # AES-256-GCM encrypt/decrypt
│   │   └── utils/
│   │       ├── errors.ts              # Custom error classes
│   │       ├── logger.ts              # Structured logging
│   │       └── validation.ts          # Zod schemas for input validation
│   │
│   ├── hooks/                          # React hooks
│   │   ├── use-emails.ts
│   │   ├── use-threads.ts
│   │   ├── use-classification.ts
│   │   ├── use-ai-draft.ts
│   │   ├── use-delegation.ts
│   │   ├── use-auth.ts
│   │   ├── use-accounts.ts
│   │   └── use-theme.ts
│   │
│   ├── stores/                         # Zustand stores
│   │   ├── email-store.ts             # Email/thread selection state
│   │   └── ui-store.ts               # Sidebar, modals, toast state
│   │
│   ├── types/                          # Shared TypeScript types
│   │   ├── index.ts
│   │   ├── email.ts
│   │   ├── ai.ts
│   │   ├── auth.ts
│   │   ├── delegation.ts
│   │   └── files.ts
│   │
│   └── config/                         # App configuration
│       ├── constants.ts               # App-wide constants
│       └── navigation.ts             # Sidebar navigation config
│
├── workers/                            # Background job workers
│   ├── index.ts                       # Worker entry point
│   ├── sync-worker.ts
│   ├── classify-worker.ts
│   ├── profile-worker.ts
│   └── file-index-worker.ts
│
└── tests/                              # Test files
    ├── setup.ts
    ├── lib/
    ├── api/
    └── components/
```

---

## Data Model

### Entity Relationship Overview

```
User
├── UserSettings (1:1)
├── AiProfile (1:1)
├── LlmConfiguration (1:1)
├── EmailAccount[] (1:many)
│   ├── EmailThread[] (1:many)
│   │   ├── Email[] (1:many)
│   │   │   └── EmailAttachment[] (1:many)
│   │   ├── ThreadClassification (1:1)
│   │   └── Delegation[] (1:many)
│   └── SyncState (embedded in EmailAccount)
├── DirectReport[] (1:many)
│   └── Delegation[] (1:many)
├── FileConnection[] (1:many)
│   └── FileManifest[] (1:many)
└── Delegation[] (1:many)
```

### Key Relationships

- A **User** has many **EmailAccounts** (multi-account support)
- An **EmailAccount** has many **EmailThreads**, each containing **Emails**
- Each **EmailThread** has exactly one **ThreadClassification** (task/following/summary)
- A **User** has many **DirectReports** for delegation
- A **Delegation** links a thread → a direct report, with approval workflow
- A **User** has many **FileConnections** (Google Drive, OneDrive), each with a **FileManifest**
- A **User** has one **AiProfile** built from their sent emails
- A **User** has one **LlmConfiguration** with their API key

### Database Schema

See `prisma/schema.prisma` for the complete schema definition.

---

## System Flows

### Flow 1: User Signup → Email Connection → First Sync

```
1. User signs up with email/password
2. Redirected to dashboard (empty state)
3. User clicks "Connect Email Account"
4. OAuth flow → Gmail or Outlook
5. Access/refresh tokens stored (encrypted)
6. Background job: sync last 1,000 emails
7. Background job: classify all synced threads
8. Background job: build AI profile from sent emails
9. Dashboard populates with classified emails
```

### Flow 2: Ongoing Email Sync

```
1. Scheduler triggers sync job (every 5 min)
2. For each active account:
   a. Use stored sync cursor for incremental fetch
   b. Fetch new/updated messages
   c. Upsert threads and emails
   d. Queue classification for new/updated threads
3. Classification job runs:
   a. Load thread context (all messages)
   b. Send to LLM with classification prompt
   c. Store classification result
   d. If "task": generate suggested reply draft
```

### Flow 3: AI Draft Generation

```
1. User views a task thread
2. User clicks "Draft Reply"
3. System loads:
   a. Full thread context
   b. User's AI profile
   c. File manifest (for file-aware replies)
4. LLM generates draft matching user's tone
5. If files are referenced, search manifest and suggest attachments
6. User edits draft → sends from their account
```

### Flow 4: Delegation

```
1. Thread classified as "task"
2. AI suggests delegation based on:
   a. Task content analysis
   b. Direct report profiles (role, description)
3. AI selects best match + generates delegation email
4. User reviews: delegate name, draft message
5. User approves → email sent from user's account
6. Delegation tracked: pending → approved → sent
```

### Flow 5: File-Aware Replies

```
1. Incoming email: "Can you send me the Q4 report?"
2. Classification: "task" with suggested action "reply"
3. AI analyzes request → searches FileManifest
4. Finds: "Finance/Reports/Q4-2025-Report.pdf"
5. Draft includes: "Here's the Q4 report" + attachment reference
6. User approves → file fetched from Drive → attached → sent
```

---

## Security Considerations

1. **Passwords**: bcrypt with salt rounds of 12
2. **Sessions**: JWT in httpOnly, secure, sameSite cookies
3. **OAuth tokens**: AES-256-GCM encrypted at rest
4. **LLM API keys**: AES-256-GCM encrypted at rest
5. **CSRF protection**: Built into Next.js API routes
6. **Input validation**: Zod schemas on all API inputs
7. **Rate limiting**: On auth endpoints (future)
8. **Email sending**: Always requires user approval (never auto-send)

---

## Scalability Considerations

1. **Database indexes**: On all foreign keys, frequently queried columns, and sort columns
2. **Connection pooling**: Prisma connection pool for PostgreSQL
3. **Job queue**: BullMQ with Redis provides reliable, scalable background processing
4. **Incremental sync**: Cursor-based to minimize API calls
5. **File manifest**: Metadata-only indexing avoids storage costs
6. **Provider abstraction**: New email providers or LLMs can be added without touching core logic
7. **Monorepo**: Single deployable unit for now, can be split later

---

## Environment Variables

```
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/email_client

# Redis
REDIS_URL=redis://localhost:6379

# Auth
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-32-byte-hex-key

# Gmail OAuth
GMAIL_CLIENT_ID=
GMAIL_CLIENT_SECRET=
GMAIL_REDIRECT_URI=http://localhost:3000/api/auth/oauth/callback

# Outlook OAuth
OUTLOOK_CLIENT_ID=
OUTLOOK_CLIENT_SECRET=
OUTLOOK_REDIRECT_URI=http://localhost:3000/api/auth/oauth/callback

# Google Drive OAuth
GOOGLE_DRIVE_CLIENT_ID=
GOOGLE_DRIVE_CLIENT_SECRET=

# OneDrive OAuth
ONEDRIVE_CLIENT_ID=
ONEDRIVE_CLIENT_SECRET=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```
