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
- [ ] Run initial migration
- [ ] Verify all relations and indexes

### 0.3 Core Infrastructure
- [ ] Implement Prisma client singleton (`lib/db/client.ts`)
- [ ] Implement encryption utilities (`lib/encryption/index.ts`)
- [ ] Implement error classes (`lib/utils/errors.ts`)
- [ ] Implement logger (`lib/utils/logger.ts`)
- [ ] Implement validation schemas (`lib/utils/validation.ts`)
- [ ] Set up BullMQ queue infrastructure (`lib/jobs/queue.ts`)

### 0.4 UI Foundation
- [ ] Set up Radix UI primitives
- [ ] Build base UI components (Button, Input, Card, Badge, etc.)
- [ ] Implement theme provider with dark mode default
- [ ] Create root layout with font loading

---

## Phase 1: Auth & User System

> Email/password signup, login, JWT sessions

### 1.1 Password Utilities
- [ ] Implement bcrypt hashing (`lib/auth/password.ts`)
- [ ] Implement password strength validation

### 1.2 Session Management
- [ ] Implement JWT creation/verification (`lib/auth/session.ts`)
- [ ] Implement httpOnly cookie management
- [ ] Implement session refresh logic

### 1.3 Auth API Routes
- [ ] `POST /api/auth/register` — Create user + hash password
- [ ] `POST /api/auth/login` — Verify password + issue JWT
- [ ] `POST /api/auth/logout` — Clear session cookie
- [ ] `GET /api/auth/session` — Return current user from JWT

### 1.4 Auth Middleware
- [ ] Implement route protection middleware (`lib/auth/middleware.ts`)
- [ ] Protect all `(dashboard)` routes
- [ ] Redirect authenticated users away from auth pages

### 1.5 Auth UI
- [ ] Build signup form component
- [ ] Build login form component
- [ ] Build auth layout (centered, minimal)
- [ ] Implement client-side auth state (`hooks/use-auth.ts`)

### 1.6 User Settings
- [ ] `GET/PUT /api/settings` — Read/update user settings
- [ ] Settings page UI (theme, timezone, default account)
- [ ] Theme toggle component

---

## Phase 2: Email Account Connection

> OAuth flows to connect Gmail & Outlook accounts

### 2.1 Gmail OAuth
- [ ] Implement Gmail OAuth URL generation (`lib/email/gmail/client.ts`)
- [ ] `GET /api/auth/oauth/gmail` — Redirect to Google consent screen
- [ ] `GET /api/auth/oauth/callback` — Handle callback, store tokens
- [ ] Implement token refresh logic
- [ ] Encrypt tokens before storage

### 2.2 Outlook OAuth
- [ ] Implement Outlook OAuth URL generation (`lib/email/outlook/client.ts`)
- [ ] `GET /api/auth/oauth/outlook` — Redirect to Microsoft consent screen
- [ ] Handle callback + store tokens
- [ ] Implement token refresh logic

### 2.3 Account Management
- [ ] `GET /api/accounts` — List connected email accounts
- [ ] `DELETE /api/accounts/[id]` — Disconnect an account
- [ ] Account settings UI with connect/disconnect buttons
- [ ] OAuth buttons component

### 2.4 Account Switcher
- [ ] Build account switcher component
- [ ] Store active account in client state
- [ ] All email queries scoped to active account

---

## Phase 3: Email Sync Engine

> Background sync of emails from connected providers

### 3.1 Gmail Sync
- [ ] Implement Gmail message list fetching (`lib/email/gmail/sync.ts`)
- [ ] Implement Gmail message detail fetching
- [ ] Implement thread grouping
- [ ] Parse email headers (from, to, cc, subject, date)
- [ ] Extract body text and HTML
- [ ] Track sync cursor (historyId)

### 3.2 Outlook Sync
- [ ] Implement Graph API message fetching (`lib/email/outlook/sync.ts`)
- [ ] Implement conversation threading
- [ ] Parse message details
- [ ] Track sync cursor (deltaLink)

### 3.3 Email Normalization
- [ ] Implement provider-agnostic email model (`lib/email/common/normalize.ts`)
- [ ] Map Gmail format → normalized format
- [ ] Map Outlook format → normalized format
- [ ] Provider factory for selecting correct implementation

### 3.4 Sync Job
- [ ] Implement email sync job processor (`lib/jobs/processors/email-sync.ts`)
- [ ] Initial sync: fetch last 1,000 emails
- [ ] Incremental sync: fetch only new/changed
- [ ] Upsert threads and emails to database
- [ ] Handle pagination for large mailboxes
- [ ] Handle token expiry/refresh during sync

### 3.5 Sync Scheduling
- [ ] Implement poll scheduler (`lib/sync/scheduler.ts`)
- [ ] Register recurring sync jobs per active account
- [ ] Configurable poll interval (default 5 min)

### 3.6 Sync Worker
- [ ] Create sync worker process (`workers/sync-worker.ts`)
- [ ] Implement error handling and retry logic
- [ ] Update `lastSyncAt` on completion

---

## Phase 4: Core Email UI

> Inbox display, thread view, email rendering

### 4.1 Dashboard Layout
- [ ] Build sidebar component (navigation: Inbox, Tasks, Following, Summary)
- [ ] Build header component (search bar, account switcher, user menu)
- [ ] Implement dashboard layout with sidebar + main content
- [ ] Responsive considerations (collapse sidebar on smaller screens)

### 4.2 Email List
- [ ] Build email list component
- [ ] Build email list item (sender, subject, snippet, time, read/unread)
- [ ] Implement infinite scroll / pagination
- [ ] Implement read/unread visual states
- [ ] Implement email selection (checkbox)
- [ ] Implement bulk actions bar (mark read, archive, etc.)

### 4.3 Thread View
- [ ] Build thread view component (full conversation)
- [ ] Build individual message component
- [ ] Render HTML email content safely (sanitized)
- [ ] Show email headers (from, to, cc, date)
- [ ] Show attachments list
- [ ] Thread actions bar (reply, forward, archive, classify)

### 4.4 Search
- [ ] Build search bar component
- [ ] `GET /api/emails?q=...` — Full-text search
- [ ] Search results display
- [ ] Search across threads and messages

### 4.5 Data Fetching
- [ ] Implement `use-emails` hook (TanStack Query)
- [ ] Implement `use-threads` hook
- [ ] Implement email store (Zustand) for selection state

---

## Phase 5: AI Classification

> Classify email threads into tasks/following/summary

### 5.1 LLM Provider Layer
- [ ] Implement base provider interface (`lib/ai/providers/base.ts`)
- [ ] Implement OpenAI adapter (`lib/ai/providers/openai.ts`)
- [ ] Implement Anthropic adapter (`lib/ai/providers/anthropic.ts`)
- [ ] Implement Google AI adapter (`lib/ai/providers/google.ts`)
- [ ] Implement provider factory (`lib/ai/providers/factory.ts`)

### 5.2 LLM Configuration UI
- [ ] `GET/PUT /api/settings/llm` — Read/update LLM config
- [ ] AI settings page: provider selector, API key input
- [ ] Encrypt API key on save
- [ ] Test connection button

### 5.3 Classification Engine
- [ ] Design classification prompts (`lib/ai/classification/prompts.ts`)
- [ ] Implement classifier (`lib/ai/classification/classifier.ts`)
  - Input: thread messages + metadata
  - Output: category, confidence, reasoning, suggested action
- [ ] Handle edge cases (empty threads, very long threads)

### 5.4 Classification Job
- [ ] Implement classify job processor (`lib/jobs/processors/classify.ts`)
- [ ] Batch classification for efficiency
- [ ] Store results in ThreadClassification table
- [ ] Skip already-classified threads (unless updated)

### 5.5 Classification UI
- [ ] Build classification badge component
- [ ] Build tasks page (filtered view of task-classified threads)
- [ ] Build following page
- [ ] Build summary page
- [ ] Show suggested action on each task item
- [ ] Implement "mark as complete" for tasks
- [ ] Implement `use-classification` hook

---

## Phase 6: AI Profile Building

> Analyze sent emails to learn user's tone and style

### 6.1 Profile Builder
- [ ] Implement email analyzer (`lib/ai/profile/analyzer.ts`)
  - Extract tone markers from sent emails
  - Identify common phrases and patterns
  - Analyze formality level, sentence structure
- [ ] Implement profile builder orchestrator (`lib/ai/profile/builder.ts`)
  - Coordinate analysis of last 1,000 sent emails
  - Batch processing to manage LLM costs
  - Aggregate results into structured profile

### 6.2 Profile Job
- [ ] Implement profile build processor (`lib/jobs/processors/profile-build.ts`)
- [ ] Trigger after initial email account sync completes
- [ ] Progressive building (process in batches of 50-100)
- [ ] Store structured profile in AiProfile table

### 6.3 Profile API & UI
- [ ] `GET /api/ai/profile` — View current profile
- [ ] Profile preview in AI settings page
- [ ] "Rebuild Profile" button
- [ ] Profile status indicator (building, ready, stale)

---

## Phase 7: AI Draft Generation

> Generate reply drafts matching user's tone

### 7.1 Draft Engine
- [ ] Design drafting prompts (`lib/ai/drafting/prompts.ts`)
  - Include: thread context, user profile, classification
  - Output: draft reply text
- [ ] Implement drafter (`lib/ai/drafting/drafter.ts`)
  - Load thread context
  - Load user's AI profile
  - Generate draft matching tone
  - Support re-generation with user feedback

### 7.2 Draft API
- [ ] `POST /api/ai/draft` — Generate draft for a thread
  - Input: threadId, optional instructions
  - Output: draft text, confidence
- [ ] Support streaming response for long drafts

### 7.3 Draft UI
- [ ] Build AI draft panel component
- [ ] "Generate Draft" button on task threads
- [ ] Draft preview with edit capability
- [ ] "Regenerate" with optional instructions
- [ ] "Use Draft" to populate compose editor
- [ ] Implement `use-ai-draft` hook

---

## Phase 8: Email Composition & Sending

> Compose and send emails from connected accounts

### 8.1 Gmail Send
- [ ] Implement Gmail send (`lib/email/gmail/send.ts`)
- [ ] Support: to, cc, bcc, subject, body (HTML), attachments
- [ ] Handle reply threading (In-Reply-To, References headers)

### 8.2 Outlook Send
- [ ] Implement Outlook send (`lib/email/outlook/send.ts`)
- [ ] Same capabilities as Gmail send
- [ ] Handle reply threading

### 8.3 Send API
- [ ] `POST /api/emails/send` — Send email from user's account
  - Input: accountId, to, cc, bcc, subject, body, attachments, replyToThreadId
  - Validates account ownership
  - Sends via correct provider

### 8.4 Compose UI
- [ ] Build compose editor (rich text)
- [ ] Build recipient input (autocomplete from contacts)
- [ ] Build attachment picker
- [ ] Compose page (new email)
- [ ] Reply/forward from thread view
- [ ] Integrate AI draft panel into compose flow

---

## Phase 9: File Storage Integration

> Connect Google Drive / OneDrive, index folder structure

### 9.1 Google Drive Connection
- [ ] Implement Google Drive OAuth flow
- [ ] `POST /api/files/connect` — Connect Google Drive
- [ ] Implement Drive API client (`lib/files/google-drive/client.ts`)
- [ ] Implement folder indexer (`lib/files/google-drive/indexer.ts`)

### 9.2 OneDrive Connection
- [ ] Implement OneDrive OAuth flow
- [ ] Connect OneDrive via API
- [ ] Implement OneDrive API client (`lib/files/onedrive/client.ts`)
- [ ] Implement folder indexer (`lib/files/onedrive/indexer.ts`)

### 9.3 File Manifest
- [ ] Implement file indexing job (`lib/jobs/processors/file-index.ts`)
- [ ] Crawl folder structure recursively
- [ ] Store metadata in FileManifest table (name, path, type, size)
- [ ] Incremental re-indexing (detect changes)

### 9.4 File Search
- [ ] Implement cross-provider file search (`lib/files/common/search.ts`)
- [ ] Search by name, path, file type
- [ ] `GET /api/files/search?q=...` — Search file manifest
- [ ] `GET /api/files/manifest` — Browse folder structure

### 9.5 File UI
- [ ] File connection settings page
- [ ] Connect/disconnect buttons for Drive and OneDrive
- [ ] File browser (tree view of manifest)
- [ ] Search within files UI

---

## Phase 10: File-Aware Drafting

> AI drafts that can reference and attach files

### 10.1 File-Aware Draft Engine
- [ ] Extend drafting prompts to include file manifest context
- [ ] AI identifies when files are referenced in thread
- [ ] AI searches manifest for relevant files
- [ ] Draft includes file references and suggested attachments

### 10.2 Attachment Flow
- [ ] On-demand file fetch from Drive/OneDrive
- [ ] Attach fetched files to outgoing email
- [ ] Attachment picker integration with file manifest search

### 10.3 UI Integration
- [ ] Show suggested attachments in draft panel
- [ ] One-click attach from file search
- [ ] Preview attached files before sending

---

## Phase 11: Delegation System

> Delegate tasks to direct reports with AI matching

### 11.1 Direct Reports Management
- [ ] `GET/POST /api/direct-reports` — CRUD direct reports
- [ ] `PUT/DELETE /api/direct-reports/[id]`
- [ ] Direct reports settings page UI
- [ ] Fields: name, email, role, description (for AI matching)

### 11.2 AI Delegation Matching
- [ ] Design delegation matching prompts (`lib/ai/delegation/prompts.ts`)
- [ ] Implement matcher (`lib/ai/delegation/matcher.ts`)
  - Input: task thread, list of direct reports with profiles
  - Output: best match, confidence, reasoning, draft message
- [ ] `POST /api/ai/suggest-delegate` — Get delegation suggestion

### 11.3 Delegation Workflow
- [ ] `POST /api/delegation` — Create delegation (pending)
- [ ] `POST /api/delegation/[id]/approve` — Approve + send email
- [ ] `GET /api/delegation` — List delegations with status
- [ ] Track delegation status: pending → approved → sent → completed

### 11.4 Delegation UI
- [ ] "Delegate" action on task items
- [ ] Delegate dialog: shows AI suggestion, allows edit
- [ ] Approve button sends email from user's account
- [ ] Delegation history list
- [ ] Delegation status badges
- [ ] Implement `use-delegation` hook

---

## Phase 12: Marketing Site

> Landing page, features, pricing

### 12.1 Marketing Layout
- [ ] Build marketing navbar (logo, nav links, CTA button)
- [ ] Build marketing footer
- [ ] Marketing layout wrapper

### 12.2 Homepage
- [ ] Hero section (headline, subtext, CTA)
- [ ] Features overview section
- [ ] Social proof / testimonials placeholder
- [ ] Final CTA section

### 12.3 Features Page
- [ ] Detailed feature descriptions with visuals
- [ ] AI classification explanation
- [ ] Delegation workflow explanation
- [ ] File integration explanation

### 12.4 Pricing Page
- [ ] Pricing tiers (placeholder for now)
- [ ] Feature comparison table
- [ ] CTA buttons

---

## Phase 13: Polish & Production Readiness

> Error handling, loading states, edge cases, deployment

### 13.1 Error Handling
- [ ] Global error boundary
- [ ] API error responses (consistent format)
- [ ] Toast notifications for errors
- [ ] Graceful degradation when AI is unavailable

### 13.2 Loading States
- [ ] Skeleton loaders for all list views
- [ ] Loading spinners for AI operations
- [ ] Optimistic UI updates where appropriate

### 13.3 Edge Cases
- [ ] Empty states for all views (no emails, no accounts, etc.)
- [ ] Handle expired OAuth tokens gracefully
- [ ] Handle LLM rate limits
- [ ] Handle large email threads (truncation strategy)

### 13.4 Performance
- [ ] Database query optimization
- [ ] React component memoization
- [ ] Image optimization
- [ ] Bundle size analysis

### 13.5 Deployment
- [ ] Production Dockerfile
- [ ] Vercel configuration
- [ ] Environment variable documentation
- [ ] Database migration strategy
- [ ] Redis hosting (Upstash or similar)

### 13.6 Monitoring
- [ ] Structured logging throughout
- [ ] Job queue monitoring dashboard
- [ ] Error tracking integration
- [ ] Sync status monitoring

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
