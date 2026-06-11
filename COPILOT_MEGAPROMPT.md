# NetWorth — Full-Stack Build Megaprompt
## VSCode Copilot Context File — Read this before writing any code

---

> **How to use this file:**
> Paste the contents of this file into a GitHub Copilot Chat window (or any AI coding assistant) as context before asking it to write code. Keep it open in a split editor tab. Reference it by saying: "Follow the architecture and standards in COPILOT_MEGAPROMPT.md."

---

## 1. What We Are Building

**NetWorth** is a professional relationship-intelligence app. Think of it as a smart CRM for your career network — it helps users remember people, prepare for events, and nurture their most important professional relationships.

### Core Value Propositions
- **Smart Memory** — anchor notes + AI conversation starters so you never blank on who someone is
- **Pre-Game Mode** — flashcard review of attendees before walking into an event
- **Priority Tiers** — VIP / Key / Standard contacts with field/industry tagging
- **Social Graph** — mutual connections, warm introductions, who-knows-who
- **Nudges** — smart reminders when relationships are cooling off or a promise is due
- **Scan** — business card OCR + QR contact exchange

### Target Platforms
- **Web App** (primary) — responsive desktop + tablet, React SPA
- **Mobile** (stretch) — React Native using the same backend

---

## 2. Tech Stack — Final Choices (Do Not Deviate)

### Frontend
| Layer | Choice | Reason |
|---|---|---|
| Framework | React 18 + Vite | Fast HMR, excellent ecosystem |
| Language | TypeScript (strict mode) | Catches bugs at compile time |
| Routing | React Router v6 | Declarative, nested routes |
| State | Zustand | Lightweight, no boilerplate, devtools-ready |
| Data Fetching | TanStack Query v5 | Cache, background refresh, optimistic updates |
| Forms | React Hook Form + Zod | Schema-validated, minimal re-renders |
| Styling | CSS Modules + CSS custom properties | Scoped styles, design-token driven |
| Icons | Lucide React | Consistent, tree-shakeable |
| Animations | Framer Motion | Production-quality transitions |
| Testing | Vitest + React Testing Library | Co-located with Vite |

### Backend
| Layer | Choice | Reason |
|---|---|---|
| Runtime | Node.js 20 LTS | LTS stability, native fetch |
| Framework | Fastify v4 | 2× faster than Express, schema-first |
| Language | TypeScript (strict mode) | Shared types with frontend (monorepo) |
| ORM | Prisma | Type-safe DB access, migrations |
| Database | PostgreSQL 16 | ACID, full-text search, JSONB |
| Cache | Redis (Upstash free tier) | Sessions, rate limiting, queues |
| Auth | JWT (access) + refresh token rotation | Stateless, revocable |
| File Storage | Cloudinary | Business card image upload/OCR |
| Email | Resend | Transactional, developer-first |
| AI / Smart Features | OpenAI API (GPT-4o-mini) | Conversation starters, contact enrichment |
| Background Jobs | BullMQ (Redis-backed) | Nudge emails, enrichment queue |
| Validation | Zod (shared with frontend) | Single source of truth for schemas |

### Infrastructure
| Layer | Choice |
|---|---|
| Monorepo | pnpm workspaces (`packages/web`, `packages/api`, `packages/shared`) |
| Frontend Deploy | Vercel |
| Backend Deploy | Railway (or Render free tier to start) |
| DB Hosting | Supabase (PostgreSQL, free tier generous) |
| Redis | Upstash (serverless Redis, free tier) |
| CI/CD | GitHub Actions |
| Secrets | `.env` locally, Vercel/Railway environment variables in prod |

---

## 3. Monorepo Structure

```
networth/
├── packages/
│   ├── shared/                  # Shared TypeScript types + Zod schemas
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── contact.ts
│   │   │   │   ├── event.ts
│   │   │   │   ├── user.ts
│   │   │   │   └── index.ts
│   │   │   └── schemas/
│   │   │       ├── contact.schema.ts
│   │   │       ├── event.schema.ts
│   │   │       └── auth.schema.ts
│   │   └── package.json
│   │
│   ├── api/                     # Fastify backend
│   │   ├── src/
│   │   │   ├── plugins/
│   │   │   │   ├── auth.ts        # JWT plugin
│   │   │   │   ├── cors.ts
│   │   │   │   ├── rateLimit.ts
│   │   │   │   └── prisma.ts
│   │   │   ├── routes/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── register.ts
│   │   │   │   │   ├── login.ts
│   │   │   │   │   ├── refresh.ts
│   │   │   │   │   └── logout.ts
│   │   │   │   ├── contacts/
│   │   │   │   │   ├── index.ts   # GET /contacts list
│   │   │   │   │   ├── [id].ts    # GET/PATCH/DELETE single
│   │   │   │   │   ├── scan.ts    # POST /contacts/scan (OCR)
│   │   │   │   │   └── enrich.ts  # POST /contacts/:id/enrich (AI)
│   │   │   │   ├── events/
│   │   │   │   ├── network/
│   │   │   │   ├── activity/
│   │   │   │   ├── nudges/
│   │   │   │   └── ai/
│   │   │   ├── jobs/
│   │   │   │   ├── nudge.job.ts
│   │   │   │   └── enrich.job.ts
│   │   │   ├── lib/
│   │   │   │   ├── prisma.ts
│   │   │   │   ├── redis.ts
│   │   │   │   ├── openai.ts
│   │   │   │   ├── cloudinary.ts
│   │   │   │   └── email.ts
│   │   │   └── server.ts
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── .env.example
│   │   └── package.json
│   │
│   └── web/                     # React + Vite frontend
│       ├── src/
│       │   ├── assets/          # fonts, static images
│       │   ├── components/      # shared/reusable UI
│       │   │   ├── ui/          # primitives (Button, Card, Badge, etc.)
│       │   │   ├── layout/      # Sidebar, TopBar, PageShell
│       │   │   └── shared/      # AvatarGroup, PriorityBadge, etc.
│       │   ├── features/        # feature-sliced architecture
│       │   │   ├── auth/
│       │   │   ├── contacts/
│       │   │   ├── events/
│       │   │   ├── network/
│       │   │   ├── pregame/
│       │   │   ├── activity/
│       │   │   └── ai/
│       │   ├── hooks/           # reusable hooks
│       │   ├── lib/             # api client, utils
│       │   ├── stores/          # Zustand stores
│       │   ├── styles/          # design tokens, globals
│       │   ├── pages/           # route-level page components
│       │   ├── App.tsx
│       │   └── main.tsx
│       ├── index.html
│       ├── vite.config.ts
│       ├── tsconfig.json
│       └── package.json
│
├── .github/
│   └── workflows/
│       ├── ci.yml               # lint + test on PR
│       └── deploy.yml           # deploy on main merge
├── pnpm-workspace.yaml
├── package.json
└── .env                         # root .env (never commit)
```

---

## 4. Database Schema (Prisma)

```prisma
// packages/api/prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── Auth & Users ─────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  passwordHash  String
  name          String
  avatarUrl     String?
  headline      String?   // "Product Designer at Stripe"
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  contacts      Contact[]
  events        Event[]
  refreshTokens RefreshToken[]
  activityFeed  ActivityItem[]

  @@index([email])
}

model RefreshToken {
  id          String   @id @default(cuid())
  token       String   @unique
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt   DateTime
  createdAt   DateTime @default(now())
  revokedAt   DateTime?
  userAgent   String?
  ipAddress   String?

  @@index([token])
  @@index([userId])
}

// ─── Contacts ────────────────────────────────────────────────

model Contact {
  id              String          @id @default(cuid())
  userId          String
  user            User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Identity
  name            String
  email           String?
  phone           String?
  avatarUrl       String?
  company         String?
  role            String?
  linkedinUrl     String?
  website         String?

  // Classification
  priority        Priority        @default(STANDARD)
  field           ContactField    @default(OTHER)

  // Memory
  anchorNote      String?         // the personal hook ("We bonded over jazz")
  notes           String?         // freeform notes
  tags            String[]        // user-defined tags

  // Smart
  warmthScore     Int             @default(50)  // 0–100, decays over time
  lastContactedAt DateTime?
  reminderDate    DateTime?
  reminderNote    String?         // "Promised to intro to Maya"
  conversationStarters String[]  // AI-generated, refreshed periodically

  // Scan / source
  source          ContactSource   @default(MANUAL)
  cardImageUrl    String?         // original business card photo

  // Social graph
  mutualIds       String[]        // other contact IDs (denormalized for speed)

  // Timestamps
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt

  // Relations
  eventAttendees  EventAttendee[]
  activityItems   ActivityItem[]
  introsSent      Intro[]         @relation("IntroSender")
  introsReceived  Intro[]         @relation("IntroTarget")

  @@index([userId])
  @@index([userId, priority])
  @@index([userId, warmthScore])
}

enum Priority {
  VIP
  KEY
  STANDARD
}

enum ContactField {
  DESIGN
  ENGINEERING
  PRODUCT
  INVESTMENT
  STARTUP
  MARKETING
  OPERATIONS
  LEGAL
  FINANCE
  RESEARCH
  OTHER
}

enum ContactSource {
  MANUAL
  BUSINESS_CARD_SCAN
  QR_CODE
  IMPORT_CSV
  LINKEDIN_IMPORT
}

// ─── Events ───────────────────────────────────────────────────

model Event {
  id          String        @id @default(cuid())
  userId      String
  user        User          @relation(fields: [userId], references: [id], onDelete: Cascade)

  title       String
  description String?
  category    EventCategory @default(NETWORKING)
  date        DateTime
  location    String?
  venue       String?
  imageUrl    String?
  url         String?       // external event link

  attendees   EventAttendee[]
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  @@index([userId])
  @@index([userId, date])
}

enum EventCategory {
  CONFERENCE
  MEETUP
  WORKSHOP
  DINNER
  NETWORKING
  INTERVIEW
  COFFEE
  ONLINE
  OTHER
}

model EventAttendee {
  id          String   @id @default(cuid())
  eventId     String
  event       Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  contactId   String
  contact     Contact  @relation(fields: [contactId], references: [id], onDelete: Cascade)
  pregameNote String?  // custom note for this event context
  met         Boolean  @default(false)
  createdAt   DateTime @default(now())

  @@unique([eventId, contactId])
  @@index([eventId])
  @@index([contactId])
}

// ─── Social / Intros ──────────────────────────────────────────

model Intro {
  id             String      @id @default(cuid())
  requesterId    String      // the user asking for the intro
  senderId       String      // the contact who knows both parties
  targetId       String      // the contact being introduced to
  sender         Contact     @relation("IntroSender", fields: [senderId], references: [id])
  target         Contact     @relation("IntroTarget", fields: [targetId], references: [id])
  message        String?
  status         IntroStatus @default(PENDING)
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt

  @@index([requesterId])
}

enum IntroStatus {
  PENDING
  SENT
  DECLINED
}

// ─── Activity Feed ────────────────────────────────────────────

model ActivityItem {
  id          String       @id @default(cuid())
  userId      String
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  contactId   String?
  contact     Contact?     @relation(fields: [contactId], references: [id], onDelete: SetNull)
  type        ActivityType
  data        Json         // flexible payload per type
  createdAt   DateTime     @default(now())

  @@index([userId, createdAt])
}

enum ActivityType {
  CONTACT_ADDED
  CONTACT_JOB_CHANGE     // auto-enriched
  EVENT_JOINED
  INTRO_SENT
  INTRO_RECEIVED
  NUDGE_TRIGGERED
  NOTE_ADDED
  CARD_SCANNED
}
```

---

## 5. API Routes — Full Specification

All routes are prefixed `/api/v1`. All protected routes require `Authorization: Bearer <access_token>`.

### Auth
```
POST   /auth/register            body: { name, email, password }
POST   /auth/login               body: { email, password }
POST   /auth/refresh             body: { refreshToken }
POST   /auth/logout              body: { refreshToken }
DELETE /auth/sessions            revoke ALL sessions (logout everywhere)
```

### Contacts
```
GET    /contacts                 ?page&limit&priority&field&search&sort
POST   /contacts                 body: CreateContactSchema
GET    /contacts/:id
PATCH  /contacts/:id             body: Partial<CreateContactSchema>
DELETE /contacts/:id
POST   /contacts/scan            multipart: { image } → returns parsed card fields
POST   /contacts/:id/enrich      triggers AI enrichment job
POST   /contacts/:id/refresh-starters  regenerates AI conversation starters
GET    /contacts/cooling         returns contacts with warmthScore < 35, sorted
GET    /contacts/suggestions     returns daily reconnect suggestions (3–5 contacts)
```

### Events
```
GET    /events                   ?page&limit&category&upcoming&past
POST   /events                   body: CreateEventSchema
GET    /events/:id
PATCH  /events/:id
DELETE /events/:id
GET    /events/:id/attendees
POST   /events/:id/attendees     body: { contactIds: string[] }
DELETE /events/:id/attendees/:contactId
GET    /events/:id/pregame       returns attendees + anchor notes + starters
```

### Network / Social
```
GET    /network/mutuals/:contactId        contacts who know this contact
POST   /network/intro                     body: { senderId, targetId, message }
GET    /network/circles                   returns contact groups by field
GET    /network/who-knows-who/:id         graph of connections
```

### Activity
```
GET    /activity                 ?page&limit&contactId
```

### Nudges
```
GET    /nudges                   returns pending nudges for this user
PATCH  /nudges/:id/dismiss
PATCH  /nudges/:id/snooze        body: { days: number }
```

### AI
```
POST   /ai/starters              body: { contactId } → returns 3 starters
POST   /ai/pregame-brief         body: { eventId } → returns event brief
```

---

## 6. Security — Non-Negotiable Requirements

Every single one of these MUST be implemented before shipping. No exceptions.

### 6.1 Authentication
```typescript
// Access token: short-lived (15 minutes)
// Refresh token: long-lived (30 days), stored in DB, rotated on use
// On rotation: old token is revoked, new one issued
// On suspicious reuse of a revoked token: revoke ALL sessions for that user
// In the browser: keep access tokens in memory only; store refresh tokens in Secure, HttpOnly, SameSite cookies

// Token payload (keep minimal — no sensitive data in JWT)
interface JWTPayload {
  sub: string;    // userId
  iat: number;
  exp: number;
  jti: string;    // unique token ID (for blacklisting)
}
```

**Rules:**
- Passwords hashed with `bcrypt` at cost factor **12**
- Refresh tokens stored as SHA-256 hash in DB (never raw)
- Access tokens signed with `RS256` (asymmetric), NOT `HS256`
- Private key loaded from env, never hardcoded
- Token rotation on every refresh — reuse of old refresh token → full session revoke

### 6.2 Input Validation
```typescript
// ALL inputs — route params, query strings, request bodies — must pass Zod validation
// before touching the database. Use Fastify's built-in schema validation + Zod coercion.

// Example: contact creation
export const createContactSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+?[\d\s\-().]{7,20}$/).optional(),
  priority: z.enum(['VIP', 'KEY', 'STANDARD']).default('STANDARD'),
  anchorNote: z.string().max(500).optional(),
  // ... etc
});
```

### 6.3 Rate Limiting
```typescript
// Use @fastify/rate-limit backed by Redis

const rateLimits = {
  'POST /auth/login':    { max: 5,   timeWindow: '15 minutes' },
  'POST /auth/register': { max: 3,   timeWindow: '1 hour' },
  'POST /contacts/scan': { max: 20,  timeWindow: '1 hour' },
  'POST /ai/*':          { max: 30,  timeWindow: '1 hour' },
  'global':              { max: 200, timeWindow: '1 minute' },
};

// After 5 failed logins from same IP: exponential backoff (lockout)
// Always return the same message for login failures (no user enumeration)
```

### 6.4 SQL Injection Prevention
```typescript
// Prisma parameterizes ALL queries by default — NEVER use prisma.$queryRawUnsafe()
// If you absolutely must use raw SQL: prisma.$queryRaw(Prisma.sql`...`) with tagged templates only
// NEVER interpolate user input into SQL strings
```

### 6.5 XSS Prevention
```typescript
// Frontend: React's JSX auto-escapes — NEVER use dangerouslySetInnerHTML
// Backend: ALL text output must be HTML-escaped (use DOMPurify on client if rendering HTML)
// CSP header (set in Fastify):
const cspPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://res.cloudinary.com",
  "connect-src 'self' https://api.openai.com",
].join('; ');
```

### 6.6 Security Headers (Fastify plugin)
```typescript
// Register @fastify/helmet with these settings:
app.register(helmet, {
  contentSecurityPolicy: { directives: { /* see 6.5 */ } },
  hsts: { maxAge: 31536000, includeSubDomains: true },
  frameguard: { action: 'deny' },
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  permittedCrossDomainPolicies: false,
  hidePoweredBy: true,
});
```

### 6.7 CORS
```typescript
app.register(cors, {
  origin: [process.env.FRONTEND_URL],  // NEVER use '*' in production
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
});
```

### 6.8 Authorization — Row-Level Security
```typescript
// EVERY query MUST filter by the authenticated userId
// Wrap all DB queries in a helper that injects the user context

// BAD — never do this:
const contact = await prisma.contact.findUnique({ where: { id } });

// GOOD — always do this:
const contact = await prisma.contact.findFirst({
  where: { id, userId: req.user.id }  // user can only see their own data
});
if (!contact) throw new NotFoundError('Contact not found');
```

### 6.9 File Upload Security
```typescript
// Business card scan: validate BEFORE uploading to Cloudinary
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Use 'magic byte' validation (not just MIME type header, which is spoofable):
import { fileTypeFromBuffer } from 'file-type';
const detected = await fileTypeFromBuffer(buffer);
if (!detected || !ALLOWED_MIME_TYPES.includes(detected.mime)) {
  throw new ValidationError('Invalid file type');
}
```

### 6.10 Environment Variables — Required
```bash
# packages/api/.env.example

# Database
DATABASE_URL="postgresql://user:pass@host:5432/networth"

# Redis
REDIS_URL="redis://..."

# Auth — generate with: openssl genrsa -out private.pem 2048
JWT_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n..."
JWT_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n..."
JWT_REFRESH_SECRET="<64-char random hex string>"  # openssl rand -hex 32

# External APIs
OPENAI_API_KEY="sk-..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
RESEND_API_KEY="re_..."

# App
NODE_ENV="development"
PORT=3001
FRONTEND_URL="http://localhost:5173"
COOKIE_SECRET="<64-char random string>"  # openssl rand -hex 32
```

### 6.11 Session Transport and CSRF Protection
```typescript
// Browser auth must use Secure, HttpOnly, SameSite cookies for refresh tokens.
// Never store access tokens in localStorage or sessionStorage.
// Access tokens stay in memory and are reissued through refresh flow.
// If any authenticated request uses cookies, require CSRF protection or strict Origin/Referer checks.
// Logout must revoke the server-side refresh token and clear client cookies.
```

### 6.12 Logging and Audit Trail
```typescript
// Use structured JSON logs only.
// Never log passwords, raw tokens, card images, prompt bodies containing PII, or full email addresses unless required.
// Include requestId, userId, route, statusCode, and latency for every request.
// Write audit records for sensitive actions: login, logout, refresh, password change, contact delete, export, and admin operations.
// Keep error logs useful but redacted by default in production.
```

### 6.13 Reliability, Backups, and Recovery
```typescript
// Database migrations are forward-only and reviewed before deploy.
// Nightly encrypted database backups are mandatory, and restore tests must be performed on a schedule.
// Background jobs must be idempotent, retry-safe, and designed to survive process restarts.
// Expose /healthz and /readyz endpoints for uptime checks and deployment gating.
// Hard failures should fail closed, not open.
```

### 6.14 Dependency and Secret Hygiene
```typescript
// Lockfile must be committed and installs must be deterministic.
// Run dependency audit and secret scanning in CI.
// Pin critical infrastructure dependencies intentionally; update them on a schedule.
// Never commit .env files, private keys, API keys, database dumps, or generated credentials.
```

---

## 7. Error Handling Strategy

### 7.1 Backend — Typed Error Classes
```typescript
// packages/api/src/lib/errors.ts

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) { super(message); this.name = 'AppError'; }
}

export class AuthError       extends AppError { constructor(msg = 'Unauthorized')   { super(401, 'UNAUTHORIZED', msg); } }
export class ForbiddenError  extends AppError { constructor(msg = 'Forbidden')       { super(403, 'FORBIDDEN', msg); } }
export class NotFoundError   extends AppError { constructor(msg = 'Not found')       { super(404, 'NOT_FOUND', msg); } }
export class ValidationError extends AppError { constructor(msg: string, d?: unknown){ super(422, 'VALIDATION_ERROR', msg, d); } }
export class ConflictError   extends AppError { constructor(msg: string)             { super(409, 'CONFLICT', msg); } }
export class RateLimitError  extends AppError { constructor()                        { super(429, 'RATE_LIMITED', 'Too many requests'); } }

// Global error handler — catches everything and formats as JSON
app.setErrorHandler((error, request, reply) => {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      success: false,
      code: error.code,
      message: error.message,
      ...(process.env.NODE_ENV !== 'production' && { details: error.details }),
    });
  }

  // Prisma errors
  if (error.code === 'P2002') {
    return reply.status(409).send({ success: false, code: 'CONFLICT', message: 'Already exists' });
  }

  // Unknown error — log but don't expose internals
  request.log.error(error);
  return reply.status(500).send({ success: false, code: 'INTERNAL_ERROR', message: 'Something went wrong' });
});
```

### 7.2 Frontend — Error Boundaries + Query Error Handling
```typescript
// Every page wrapped in an ErrorBoundary
// TanStack Query handles loading/error states automatically
// Show toast notifications for mutations (success + error)

// packages/web/src/lib/api.ts
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        await refreshTokens();       // attempt token refresh
        return api(original);        // retry original request
      } catch {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
```

### 7.3 Form Validation — Zod + React Hook Form
```typescript
// ALWAYS validate on both client AND server — never trust client validation alone
// Client validation = UX; Server validation = security

const { register, handleSubmit, formState: { errors } } = useForm<CreateContactInput>({
  resolver: zodResolver(createContactSchema),  // same Zod schema as backend
});
```

---

## 8. Frontend Architecture

### 8.1 Feature Slice Structure
Each feature folder (`features/contacts`, `features/events`, etc.) contains:
```
features/contacts/
├── api/          # TanStack Query hooks (useContacts, useContact, useCreateContact)
├── components/   # feature-specific components (ContactRow, PriorityBadge, ScanModal)
├── pages/        # route-level page components
├── store/        # Zustand slice for local UI state (selected contact, filters, drawer)
├── schemas/      # Zod schemas (re-exported from shared package)
└── index.ts      # public API — only export what other features need
```

### 8.2 Zustand Store Design
```typescript
// packages/web/src/stores/auth.store.ts
interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setToken: (token: string) => void;
}

// packages/web/src/stores/ui.store.ts
interface UIStore {
  sidebarOpen: boolean;
  activeDrawer: string | null;   // contactId
  scanModalOpen: boolean;
  pregameEventId: string | null;
  theme: 'light' | 'dark';
  direction: 'A' | 'B' | 'C';  // design direction tweaks
  setSidebar: (open: boolean) => void;
  openDrawer: (contactId: string) => void;
  closeDrawer: () => void;
  openScan: () => void;
  closeScan: () => void;
  openPregame: (eventId: string) => void;
  closePregame: () => void;
}

// Persist only non-sensitive auth state; keep access tokens in memory and refresh tokens in HttpOnly cookies.
// Persist UI theme/direction to localStorage
```

### 8.3 Design Token System (CSS Custom Properties)
```css
/* packages/web/src/styles/tokens.css */
:root {
  /* Brand palette — DO NOT change these */
  --teal-50: oklch(96% .04 200);
  --teal-500: oklch(58% .14 200);
  --teal-600: oklch(50% .16 200);
  --coral-50: oklch(96% .04 22);
  --coral-500: oklch(63% .16 22);
  --amber-500: oklch(74% .17 62);

  /* Semantic tokens — what components use */
  --color-accent:    var(--teal-500);
  --color-accent-bg: var(--teal-50);
  --color-warm:      var(--coral-500);
  --color-warm-bg:   var(--coral-50);

  /* Surface */
  --bg:       oklch(98% .01 80);
  --bg-card:  oklch(100% 0 0);
  --bg-muted: oklch(96% .01 80);
  --line:     oklch(90% .01 80);
  --text:     oklch(20% .02 80);
  --text-sub: oklch(50% .02 80);
  --text-muted: oklch(65% .01 80);

  /* Typography */
  --font-sans:   'Plus Jakarta Sans', system-ui, sans-serif;
  --font-serif:  'DM Serif Display', Georgia, serif;
  --font-mono:   'JetBrains Mono', monospace;

  /* Spacing scale */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 20px; --space-6: 24px;
  --space-8: 32px; --space-10: 40px; --space-12: 48px;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 18px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* Shadow */
  --shadow-sm: 0 1px 3px rgba(28,22,12,.08);
  --shadow-md: 0 4px 16px rgba(28,22,12,.10);
  --shadow-lg: 0 12px 40px rgba(28,22,12,.14);
}

[data-theme="dark"] {
  --bg:       oklch(14% .02 240);
  --bg-card:  oklch(18% .02 240);
  --bg-muted: oklch(20% .02 240);
  --line:     oklch(28% .02 240);
  --text:     oklch(95% .01 80);
  --text-sub: oklch(70% .01 80);
  --text-muted: oklch(52% .01 80);
}
```

### 8.4 Component Conventions
```typescript
// All components follow this pattern:
// 1. Props interface at top with JSDoc
// 2. No any types — ever
// 3. Named exports only (no default for components, helps with tree-shaking)
// 4. CSS Modules for styles
// 5. Forward refs where the component is a DOM element wrapper

interface ContactRowProps {
  contact: Contact;
  /** Called when user clicks the row to open detail drawer */
  onOpen: (id: string) => void;
  /** Called when user clicks "Quick reconnect" */
  onReconnect?: (id: string) => void;
}

export function ContactRow({ contact, onOpen, onReconnect }: ContactRowProps) {
  // ...
}
```

---

## 9. Key Feature Implementations

### 9.1 Warmth Score Algorithm
```typescript
// packages/api/src/lib/warmth.ts
// Score decays over time; refreshed on any interaction

export function computeWarmthScore(lastContactedAt: Date | null): number {
  if (!lastContactedAt) return 20;
  const daysSince = (Date.now() - lastContactedAt.getTime()) / 86_400_000;
  if (daysSince < 7)   return 95;
  if (daysSince < 14)  return 85;
  if (daysSince < 30)  return 70;
  if (daysSince < 60)  return 50;
  if (daysSince < 90)  return 35;
  if (daysSince < 180) return 20;
  return 10;
}

// Run nightly via BullMQ job:
// UPDATE contacts SET "warmthScore" = computed_warmth WHERE "userId" = $1
```

### 9.2 AI Conversation Starters
```typescript
// packages/api/src/lib/openai.ts

export async function generateConversationStarters(contact: Contact): Promise<string[]> {
  const prompt = `
You are a professional networking assistant. Generate 3 specific, natural conversation starters for someone about to meet this contact.
Make them warm, genuine, and based on the details provided.

Contact:
- Name: ${contact.name}
- Role: ${contact.role} at ${contact.company}
- Anchor note (personal hook): "${contact.anchorNote}"
- Last note: "${contact.notes?.slice(0, 200)}"

Rules:
- Each starter must be 1 sentence
- Reference specific details, not generic openers
- One should reference their work, one should reference the anchor note, one should be forward-looking
- Sound human, not salesy

Respond with a JSON array of 3 strings only.
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 250,
  });

  const data = JSON.parse(response.choices[0].message.content!);
  return data.starters ?? data; // handle both { starters: [] } and bare []
}
```

### 9.3 Business Card OCR
```typescript
// packages/api/src/routes/contacts/scan.ts

export async function scanBusinessCard(imageBuffer: Buffer): Promise<Partial<Contact>> {
  // 1. Upload to Cloudinary (stores original)
  const uploaded = await cloudinary.uploader.upload(imageBuffer, { folder: 'cards' });

  // 2. Send to OpenAI Vision
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{
      role: 'user',
      content: [{
        type: 'text',
        text: 'Extract contact info from this business card as JSON with keys: name, email, phone, company, role, linkedinUrl, website. Use null for missing fields.',
      }, {
        type: 'image_url',
        image_url: { url: uploaded.secure_url, detail: 'high' },
      }],
    }],
    response_format: { type: 'json_object' },
    max_tokens: 300,
  });

  const extracted = JSON.parse(response.choices[0].message.content!);
  return { ...extracted, cardImageUrl: uploaded.secure_url, source: 'BUSINESS_CARD_SCAN' };
}
```

### 9.4 Nudge Job
```typescript
// packages/api/src/jobs/nudge.job.ts
// Runs nightly at 09:00 in user's timezone

export async function processNudges() {
  // Find contacts cooling off (VIP < 40, KEY < 30)
  const cooling = await prisma.contact.findMany({
    where: {
      OR: [
        { priority: 'VIP',  warmthScore: { lt: 40 } },
        { priority: 'KEY',  warmthScore: { lt: 30 } },
      ],
    },
    include: { user: true },
  });

  // Find overdue reminders
  const overdue = await prisma.contact.findMany({
    where: {
      reminderDate: { lte: new Date() },
      reminderNote: { not: null },
    },
    include: { user: true },
  });

  // Send nudge emails via Resend
  // Log to ActivityItem table
}
```

---

## 10. Frontend Routing Structure

```typescript
// packages/web/src/App.tsx

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,             // provides auth context
    children: [
      { path: 'login',    element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      {
        element: <ProtectedRoute />,     // redirects to /login if not authed
        children: [
          {
            element: <AppLayout />,      // sidebar + topbar shell
            children: [
              { index: true,             element: <DashboardPage /> },
              { path: 'network',         element: <NetworkPage /> },
              { path: 'network/:id',     element: <NetworkPage /> },   // opens drawer
              { path: 'events',          element: <EventsPage /> },
              { path: 'events/:id',      element: <EventDetailPage /> },
              { path: 'events/:id/pregame', element: <PregamePage /> },
              { path: 'activity',        element: <ActivityPage /> },
              { path: 'circles',         element: <CirclesPage /> },
              { path: 'settings',        element: <SettingsPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
```

---

## 11. Testing Strategy

### 11.1 Backend Tests
```typescript
// Use Vitest + Supertest + Prisma test DB

// Every route handler MUST have tests for:
// 1. Happy path (200/201)
// 2. Unauthenticated (401)
// 3. Wrong user (404, not 403 — don't reveal existence)
// 4. Invalid input (422)
// 5. Not found (404)

// Example:
describe('GET /contacts/:id', () => {
  it('returns 200 for own contact', async () => { /* ... */ });
  it('returns 401 without token', async () => { /* ... */ });
  it('returns 404 for another user\'s contact', async () => { /* ... */ });
  it('returns 404 for non-existent id', async () => { /* ... */ });
});
```

### 11.2 Frontend Tests
```typescript
// Test user-facing behavior, not implementation details

// components: React Testing Library
// interactions: userEvent
// API calls: Mock Service Worker (MSW)

// What to test:
// - Form validation shows the right error messages
// - Clicking a contact row opens the drawer
// - Scan modal flow (upload → review → confirm)
// - Priority badge renders correct color per tier
// - Warmth indicator renders correct color band
```

### 11.3 Coverage Minimums
| Layer | Minimum |
|---|---|
| Auth routes | 100% |
| Other API routes | 80% |
| Core UI components | 70% |
| Utility functions | 90% |

---

## 12. CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main]

jobs:
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install --frozen-lockfile
      - run: pnpm -r typecheck
      - run: pnpm -r lint

  test-api:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_PASSWORD: test, POSTGRES_DB: networth_test }
      redis:
        image: redis:7
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter api test:ci
        env: { DATABASE_URL: "postgresql://postgres:test@localhost/networth_test" }

  test-web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter web test:ci
```

---

## 13. Commands Reference

```bash
# Root
pnpm install              # install all packages
pnpm dev                  # start api + web dev servers concurrently
pnpm build                # build everything
pnpm test                 # run all tests
pnpm typecheck            # check types across all packages

# API only (cd packages/api)
pnpm dev                  # start Fastify dev server (ts-node-dev)
pnpm db:migrate           # run pending Prisma migrations
pnpm db:studio            # open Prisma Studio (DB browser)
pnpm db:seed              # seed DB with dev data
pnpm db:reset             # drop + recreate + migrate + seed
pnpm test                 # run Vitest tests

# Web only (cd packages/web)
pnpm dev                  # start Vite dev server
pnpm build                # production build
pnpm preview              # preview production build
pnpm test                 # run Vitest + RTL tests
pnpm storybook            # open Storybook (if added)
```

---

## 14. Getting Started — First 30 Minutes

Follow these steps in order. Don't skip steps.

```bash
# 1. Create monorepo root
mkdir networth && cd networth
corepack enable           # enables pnpm via corepack
pnpm init

# 2. Create workspace config
echo "packages:\n  - 'packages/*'" > pnpm-workspace.yaml

# 3. Create packages
mkdir -p packages/shared packages/api packages/web

# 4. Init each package
cd packages/api  && pnpm init && cd ../..
cd packages/web  && pnpm init && cd ../..
cd packages/shared && pnpm init && cd ../..

# 5. Install root dev tools
pnpm add -D -w typescript eslint prettier husky lint-staged concurrently

# 6. Set up API
cd packages/api
pnpm add fastify @fastify/jwt @fastify/cors @fastify/helmet @fastify/rate-limit @fastify/multipart
pnpm add @prisma/client bcrypt jsonwebtoken zod ioredis bullmq openai cloudinary resend
pnpm add -D prisma typescript ts-node-dev @types/bcrypt @types/node vitest supertest

# 7. Init Prisma
npx prisma init           # creates prisma/schema.prisma + .env

# 8. Set up Web
cd ../web
pnpm add react react-dom react-router-dom @tanstack/react-query zustand react-hook-form zod @hookform/resolvers axios framer-motion lucide-react
pnpm add -D vite @vitejs/plugin-react typescript @types/react @types/react-dom vitest @testing-library/react @testing-library/user-event

# 9. Set up shared
cd ../shared
pnpm add zod
pnpm add -D typescript

# 10. Back to root — start coding
cd ../..
pnpm dev
```

---

## 15. Copilot Instructions — When Writing Code

When GitHub Copilot writes code for this project, it MUST:

1. **Always use TypeScript** — no `.js` files in `packages/api` or `packages/web`
2. **Always validate inputs with Zod** — especially in route handlers before DB queries
3. **Always filter by `userId`** — every Prisma query that touches user-owned data
4. **Never log sensitive data** — no passwords, tokens, or PII in logs
5. **Never use `any`** — use `unknown` and narrow with type guards
6. **Always handle async errors** — wrap route handlers in try/catch or use Fastify's async error handling
7. **Never hardcode secrets** — always use `process.env.*`
8. **Always return consistent API shapes** — `{ success: true, data: ... }` or `{ success: false, code: ..., message: ... }`
9. **Always use the shared Zod schemas** from `packages/shared` — do not redefine them
10. **Write tests alongside features** — a route handler and its test file are the same PR

---

*This document is the source of truth for all architectural decisions. If Copilot suggests something that contradicts this document, follow this document.*
