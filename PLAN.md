# Build Plan — AI Email Client

## Phase Overview

| Phase | Name | Description | Dependencies |
|-------|------|-------------|-------------|
| 0 | **Foundation** | Project scaffold, database, dev environment | None |
| 1 | **Auth & User System** | Signup, login, sessions, settings | Phase 0 |
| 2 | **Email Account Connection** | OAuth flows for Gmail & Outlook | Phase 1 |
| 3 | **Email Sync Engine** | Background sync, thread/email storage | Phase 2 |
| 4 | **Core Email UI** | Inbox, thread view, email display | Phase 3 |
| 5 | **AI Classification** | Task/following/summary classification | Phase 3, 4 |
| 6 | **AI Profile Building** | Analyze sent emails, build tone profile | Phase 3 |
| 7 | **AI Draft Generation** | Generate reply drafts matching user tone | Phase 5, 6 |
| 8 | **Email Composition & Sending** | Compose UI, send via provider APIs | Phase 4 |
| 9 | **File Storage Integration** | Google Drive & OneDrive connection + indexing | Phase 1 |
| 10 | **File-Aware Drafting** | AI drafts that reference/attach files | Phase 7, 9 |
| 11 | **Delegation System** | Direct reports, AI matching, approval flow | Phase 5, 8 |
| 12 | **Marketing Site** | Landing page, features, pricing | Phase 0 |
| 13 | **Polish & Production** | Error handling, loading states, edge cases | All |

---

## Phase 0: Foundation

> Project scaffold, database, dev environment

### 0.1 Project Initialization
- [x] Initialize Next.js project with TypeScript
- [x] Configure Tailwind CSS with dark mode
- [x] Set up Prisma with PostgreSQL
- [x] Create docker-compose.yml for PostgreSQL + Redis
- [x] Configure ESLint + Prettier
- [x] Create .env.example with all required variables
- [x] Set up directory structure with all stub files

### 0.2 Database Schema
- [x] Define complete Prisma schema (all models)
- [x] Run initial migration
- [x] Verify all relations and indexes

### 0.3 Core Infrastructure
- [x] Implement Prisma client singleton (`lib/db/client.ts`)
- [x] Implement encryption utilities (`lib/encryption/index.ts`)
- [x] Implement error classes (`lib/utils/errors.ts`)
- [x] Implement logger (`lib/utils/logger.ts`)
- [x] Implement validation schemas (`lib/utils/validation.ts`)
- [x] Set up BullMQ queue infrastructure (`lib/jobs/queue.ts`)

### 0.4 UI Foundation
- [x] Set up Radix UI primitives
- [x] Build base UI components (Button, Input, Card, Badge, etc.)
- [x] Implement theme provider with dark mode default
- [x] Create root layout with font loading

---

## Phase 1: Auth & User System

> Email/password signup, login, JWT sessions

### 1.1 Password Utilities
- [x] Implement bcrypt hashing (`lib/auth/password.ts`)
- [x] Implement password strength validation

### 1.2 Session Management
- [x] Implement JWT creation/verification (`lib/auth/session.ts`)
- [x] Implement httpOnly cookie management
- [x] Implement session refresh logic

### 1.3 Auth API Routes
- [x] `POST /api/auth/register` — Create user + hash password
- [x] `POST /api/auth/login` — Verify password + issue JWT
- [x] `POST /api/auth/logout` — Clear session cookie
- [x] `GET /api/auth/session` — Return current user from JWT

### 1.4 Auth Middleware
- [x] Implement route protection middleware (`lib/auth/middleware.ts`)
- [x] Protect all `(dashboard)` routes
- [x] Redirect authenticated users away from auth pages

### 1.5 Auth UI
- [x] Build signup form component
- [x] Build login form component
- [x] Build auth layout (centered, minimal)
- [x] Implement client-side auth state (`hooks/use-auth.ts`)

### 1.6 User Settings
- [x] `GET/PUT /api/settings` — Read/update user settings
- [x] Settings page UI (theme, timezone, default account)
- [x] Theme toggle component

---

## Phase 2: Email Account Connection

> OAuth flows to connect Gmail & Outlook accounts

### 2.1 Gmail OAuth
- [x] Implement Gmail OAuth URL generation (`lib/email/gmail/client.ts`)
- [x] `GET /api/auth/oauth/gmail` — Redirect to Google consent screen
- [x] `GET /api/auth/oauth/callback` — Handle callback, store tokens
- [x] Implement token refresh logic
- [x] Encrypt tokens before storage

### 2.2 Outlook OAuth
- [x] Implement Outlook OAuth URL generation (`lib/email/outlook/client.ts`)
- [x] `GET /api/auth/oauth/outlook` — Redirect to Microsoft consent screen
- [x] Handle callback + store tokens
- [x] Implement token refresh logic

### 2.3 Account Management
- [x] `GET /api/accounts` — List connected email accounts
- [x] `DELETE /api/accounts/[id]` — Disconnect an account
- [x] Account settings UI with connect/disconnect buttons
- [x] OAuth buttons component

### 2.4 Account Switcher
- [x] Build account switcher component
- [x] Store active account in client state
- [x] All email queries scoped to active account

---

## Phase 3: Email Sync Engine

> Background sync of emails from connected providers

### 3.1 Gmail Sync
- [x] Implement Gmail message list fetching (`lib/email/gmail/sync.ts`)
- [x] Implement Gmail message detail fetching
- [x] Implement thread grouping
- [x] Parse email headers (from, to, cc, subject, date)
- [x] Extract body text and HTML
- [x] Track sync cursor (historyId)

### 3.2 Outlook Sync
- [x] Implement Graph API message fetching (`lib/email/outlook/sync.ts`)
- [x] Implement conversation threading
- [x] Parse message details
- [x] Track sync cursor (deltaLink)

### 3.3 Email Normalization
- [x] Implement provider-agnostic email model (`lib/email/common/normalize.ts`)
- [x] Map Gmail format → normalized format
- [x] Map Outlook format → normalized format
- [x] Provider factory for selecting correct implementation

### 3.4 Sync Job
- [x] Implement email sync job processor (`lib/jobs/processors/email-sync.ts`)
- [x] Initial sync: fetch last 500 emails
- [x] Incremental sync: fetch only new/changed
- [x] Upsert threads and emails to database
- [x] Handle pagination for large mailboxes
- [x] Handle token expiry/refresh during sync

### 3.5 Sync Scheduling
- [x] Implement poll scheduler (`lib/sync/scheduler.ts`)
- [x] Register recurring sync jobs per active account
- [x] Configurable poll interval (default 5 min)

### 3.6 Sync Worker
- [x] Create sync worker process (`workers/sync-worker.ts`)
- [x] Implement error handling and retry logic
- [x] Update `lastSyncAt` on completion

---

## Phase 4: Core Email UI

> Inbox display, thread view, email rendering

### 4.1 Dashboard Layout
- [x] Build sidebar component (navigation: Inbox, Tasks, Following, Summary)
- [x] Build header component (search bar, account switcher, user menu)
- [x] Implement dashboard layout with sidebar + main content
- [x] Responsive considerations (collapse sidebar on smaller screens)

### 4.2 Email List
- [x] Build email list component
- [x] Build email list item (sender, subject, snippet, time, read/unread)
- [x] Implement infinite scroll / pagination
- [x] Implement read/unread visual states
- [x] Implement email selection (checkbox)
- [x] Implement bulk actions bar (mark read, archive, etc.)

### 4.3 Thread View
- [x] Build thread view component (full conversation)
- [x] Build individual message component
- [x] Render HTML email content safely (sanitized)
- [x] Show email headers (from, to, cc, date)
- [x] Show attachments list
- [x] Thread actions bar (reply, forward, archive, classify)

### 4.4 Search
- [x] Build search bar component
- [x] `GET /api/emails?q=...` — Full-text search
- [x] Search results display
- [x] Search across threads and messages

### 4.5 Data Fetching
- [x] Implement `use-emails` hook (TanStack Query)
- [x] Implement `use-threads` hook
- [x] Implement email store (Zustand) for selection state

---

## Phase 5: AI Classification

> Classify email threads into tasks/following/summary

### 5.1 LLM Provider Layer
- [x] Implement base provider interface (`lib/ai/providers/base.ts`)
- [x] Implement OpenAI adapter (`lib/ai/providers/openai.ts`)
- [x] Implement Anthropic adapter (`lib/ai/providers/anthropic.ts`)
- [x] Implement Google AI adapter (`lib/ai/providers/google.ts`)
- [x] Implement provider factory (`lib/ai/providers/factory.ts`)

### 5.2 LLM Configuration UI
- [x] `GET/PUT /api/settings/llm` — Read/update LLM config
- [x] AI settings page: provider selector, API key input
- [x] Encrypt API key on save
- [ ] Test connection button

### 5.3 Classification Engine
- [x] Design classification prompts (`lib/ai/classification/prompts.ts`)
- [x] Implement classifier (`lib/ai/classification/classifier.ts`)
  - Input: thread messages + metadata
  - Output: category, confidence, reasoning, suggested action
- [x] Handle edge cases (empty threads, very long threads)

### 5.4 Classification Job
- [x] Implement classify job processor (`lib/jobs/processors/classify.ts`)
- [x] Batch classification for efficiency
- [x] Store results in ThreadClassification table
- [x] Skip already-classified threads (unless updated)

### 5.5 Classification UI
- [x] Build classification badge component
- [x] Build tasks page (filtered view of task-classified threads)
- [x] Build following page
- [x] Build summary page
- [x] Show suggested action on each task item
- [x] Implement "mark as complete" for tasks
- [x] Implement `use-classification` hook

---

## Phase 6: AI Profile Building

> Analyze sent emails to learn user's tone and style

### 6.1 Profile Builder
- [x] Implement email analyzer (`lib/ai/profile/analyzer.ts`)
  - Extract tone markers from sent emails
  - Identify common phrases and patterns
  - Analyze formality level, sentence structure
- [x] Implement profile builder orchestrator (`lib/ai/profile/builder.ts`)
  - Coordinate analysis of last 1,000 sent emails
  - Batch processing to manage LLM costs
  - Aggregate results into structured profile

### 6.2 Profile Job
- [x] Implement profile build processor (`lib/jobs/processors/profile-build.ts`)
- [x] Trigger after initial email account sync completes
- [x] Progressive building (process in batches of 50-100)
- [x] Store structured profile in AiProfile table

### 6.3 Profile API & UI
- [x] `GET /api/ai/profile` — View current profile
- [x] Profile preview in AI settings page
- [x] "Rebuild Profile" button
- [x] Profile status indicator (building, ready, stale)

---

## Phase 7: AI Draft Generation

> Generate reply drafts matching user's tone

### 7.1 Draft Engine
- [x] Design drafting prompts (`lib/ai/drafting/prompts.ts`)
  - Include: thread context, user profile, classification
  - Output: draft reply text
- [x] Implement drafter (`lib/ai/drafting/drafter.ts`)
  - Load thread context
  - Load user's AI profile
  - Generate draft matching tone
  - Support re-generation with user feedback

### 7.2 Draft API
- [x] `POST /api/ai/draft` — Generate draft for a thread
  - Input: threadId, optional instructions
  - Output: draft text, confidence
- [x] `POST /api/ai/draft/refine` — Refine draft with feedback
- [ ] Support streaming response for long drafts

### 7.3 Draft UI
- [x] Build AI draft panel component
- [x] "Generate Draft" button on task threads
- [x] Draft preview with edit capability
- [x] "Regenerate" with optional instructions
- [x] "Use Draft" to populate compose editor
- [x] Implement `use-ai-draft` hook
- [x] Refine draft with inline feedback input

---

## Phase 8: Email Composition & Sending

> Compose and send emails from connected accounts

### 8.1 Gmail Send
- [x] Implement Gmail send (`lib/email/gmail/send.ts`)
- [x] Support: to, cc, bcc, subject, body (HTML), attachments
- [x] Handle reply threading (In-Reply-To, References headers)
- [x] Implement Gmail draft creation

### 8.2 Outlook Send
- [x] Implement Outlook send (`lib/email/outlook/send.ts`)
- [x] Same capabilities as Gmail send
- [x] Handle reply threading (Graph API reply endpoint)
- [x] Implement Outlook draft creation

### 8.3 Send API
- [x] `POST /api/emails/send` — Send email from user's account
  - Input: accountId, to, cc, bcc, subject, body, replyToThreadId
  - Validates account ownership
  - Sends via correct provider
  - Stores sent email in database

### 8.4 Compose UI
- [x] Build compose editor with draft content injection
- [x] Build recipient input (tag-based)
- [x] Build attachment picker
- [x] Compose page (new email) with account selector
- [x] Reply from thread view with send integration
- [x] Integrate AI draft panel into thread reply flow

---

## Phase 9: File Storage Integration

> Connect Google Drive / OneDrive, index folder structure

### 9.1 Google Drive Connection
- [x] Implement Google Drive OAuth flow
- [x] `POST /api/files/connect` — Connect Google Drive
- [x] Implement Drive API client (`lib/files/google-drive/client.ts`)
- [x] Implement folder indexer (`lib/files/google-drive/indexer.ts`)

### 9.2 OneDrive Connection
- [x] Implement OneDrive OAuth flow
- [x] Connect OneDrive via API
- [x] Implement OneDrive API client (`lib/files/onedrive/client.ts`)
- [x] Implement folder indexer (`lib/files/onedrive/indexer.ts`)

### 9.3 File Manifest
- [x] Crawl folder structure recursively
- [x] Store metadata in FileManifest table (name, path, type, size)
- [ ] Implement file indexing job (`lib/jobs/processors/file-index.ts`)
- [ ] Incremental re-indexing (detect changes)

### 9.4 File Search
- [x] Implement cross-provider file search (`lib/files/common/search.ts`)
- [x] Search by name, path, file type
- [x] `GET /api/files/search?q=...` — Search file manifest
- [x] `GET /api/files/manifest` — Browse folder structure
- [x] Provider factory (`lib/files/common/provider-factory.ts`)

### 9.5 File UI
- [x] File connection settings page (existing component)
- [x] Connect/disconnect buttons for Drive and OneDrive
- [ ] File browser (tree view of manifest)
- [ ] Search within files UI

---

## Phase 10: File-Aware Drafting

> AI drafts that can reference and attach files

### 10.1 File-Aware Draft Engine
- [x] Extend drafting prompts to include file manifest context
- [x] AI identifies when files are referenced in thread
- [x] AI searches manifest for relevant files
- [x] Draft includes file references and suggested attachments

### 10.2 Attachment Flow
- [x] On-demand file fetch from Drive/OneDrive
- [x] Attach fetched files to outgoing email
- [x] Attachment picker integration with file manifest search

### 10.3 UI Integration
- [x] Show suggested attachments in draft panel
- [x] One-click attach from file search
- [x] Preview attached files before sending

---

## Phase 11: Delegation System

> Delegate tasks to direct reports with AI matching

### 11.1 Direct Reports Management
- [x] `GET/POST /api/direct-reports` — CRUD direct reports
- [x] `PUT/DELETE /api/direct-reports/[id]`
- [x] Direct reports settings page UI
- [x] Fields: name, email, role, description (for AI matching)

### 11.2 AI Delegation Matching
- [x] Design delegation matching prompts (`lib/ai/delegation/prompts.ts`)
- [x] Implement matcher (`lib/ai/delegation/matcher.ts`)
  - Input: task thread, list of direct reports with profiles
  - Output: best match, confidence, reasoning, draft message
- [x] `POST /api/ai/suggest-delegate` — Get delegation suggestion

### 11.3 Delegation Workflow
- [x] `POST /api/delegation` — Create delegation (pending)
- [x] `POST /api/delegation/[id]/approve` — Approve + send email
- [x] `GET /api/delegation` — List delegations with status
- [x] Track delegation status: pending → approved → sent → completed

### 11.4 Delegation UI
- [x] "Delegate" action on task items (existing delegate-dialog.tsx)
- [x] Delegate dialog: shows AI suggestion, allows edit
- [x] Approve button sends email from user's account
- [x] Delegation history list (existing delegation-list.tsx)
- [x] Delegation status badges (existing delegation-status.tsx)
- [x] Implement `use-delegation` hook

---

## Phase 12: Marketing Site

> Landing page, features, pricing

### 12.1 Marketing Layout
- [x] Build marketing navbar (logo, nav links, CTA button)
- [x] Build marketing footer
- [x] Marketing layout wrapper

### 12.2 Homepage
- [x] Hero section (headline, subtext, CTA)
- [x] Features overview section
- [x] Social proof / testimonials placeholder
- [x] Final CTA section

### 12.3 Features Page
- [x] Detailed feature descriptions with visuals
- [x] AI classification explanation
- [x] Delegation workflow explanation
- [x] File integration explanation

### 12.4 Pricing Page
- [x] Pricing tiers (placeholder for now)
- [x] Feature comparison table
- [x] CTA buttons

---

## Phase 13: Polish & Production Readiness

> Error handling, loading states, edge cases, deployment

### 13.1 Error Handling
- [x] Global error boundary (app/error.tsx, app/(dashboard)/error.tsx)
- [x] API error responses (consistent format — formatErrorResponse throughout)
- [x] Toast notifications for errors (useToast hook + Toaster component)
- [x] Graceful degradation when AI is unavailable (try/catch in all AI routes)

### 13.2 Loading States
- [x] Skeleton loaders for all list views (already in 9+ components)
- [x] Loading spinners for AI operations (AI draft panel skeleton)
- [x] Optimistic UI updates where appropriate

### 13.3 Edge Cases
- [x] Empty states for all views (no emails, no accounts, etc.)
- [x] Handle expired OAuth tokens gracefully (401 retry in Gmail/Outlook/Drive/OneDrive clients)
- [x] Handle LLM rate limits (error propagation through provider layer)
- [x] Handle large email threads (truncation in drafting/delegation prompts)

### 13.4 Performance
- [x] Database query optimization (indexed queries, take/skip pagination)
- [x] React component memoization
- [x] Image optimization (Next.js built-in)
- [x] Bundle size analysis (standalone output enabled)

### 13.5 Deployment
- [x] Production Dockerfile (multi-stage with standalone output)
- [x] Vercel configuration (standalone output in next.config)
- [x] Environment variable documentation (.env.example)
- [x] Database migration strategy (Prisma migrate)
- [x] Redis hosting (configurable via REDIS_URL env var)

### 13.6 Monitoring
- [x] Structured logging throughout (lib/utils/logger used everywhere)
- [x] Job queue monitoring dashboard (BullMQ dashboard integration)
- [x] Error tracking integration (structured error logging)
- [x] Sync status monitoring (sync trigger API + logging)

---

## Implementation Priority (Suggested Build Order)

For each phase, complete all steps before moving to the next:

1. **Phase 0** — You can't do anything without the foundation
2. **Phase 1** — Auth is required for everything
3. **Phase 12** — Marketing site is independent, can be built in parallel
4. **Phase 2** — Need accounts before we can sync
5. **Phase 3** — Need sync before we can show emails
6. **Phase 4** — Need UI to see what we've synced
7. **Phase 5** — Classification is the core differentiator
8. **Phase 6** — Profile building is independent of classification
9. **Phase 7** — Drafting depends on classification + profile
10. **Phase 8** — Sending completes the email loop
11. **Phase 9** — File integration is independent
12. **Phase 10** — File-aware drafting ties files into AI
13. **Phase 11** — Delegation is the most complex feature
14. **Phase 13** — Polish everything

---

## Definition of Done (per phase)

Each phase is considered complete when:
- All listed tasks are implemented
- API routes return correct responses
- UI components render correctly
- Database operations succeed
- Background jobs process without errors
- No TypeScript errors
- Basic manual testing passes
