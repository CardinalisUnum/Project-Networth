# NetWorth — Claude Code Handoff Brief
## Start here. Read this completely before writing any code.

---

## What You're Building

You are converting a **React prototype** (HTML files with mock data) into a **full-stack production application** with a live backend, authentication, database, and real API calls.

**The prototype is in `src/design/`** — it's fully functional design code with mock data. Your job is to:
1. Keep the design/UI 100% intact
2. Replace mock data with real API calls
3. Wire it to a Fastify backend + PostgreSQL database
4. Add authentication, error handling, and security

---

## Current State

### Frontend Structure
```
packages/web/src/
├── design/                          ← Your prototype code (DO NOT DELETE OR MODIFY)
│   ├── nw-home.jsx
│   ├── nw-network.jsx
│   ├── nw-events.jsx
│   ├── nw-pregame.jsx
│   ├── nw-profile.jsx
│   ├── nw-scan.jsx
│   ├── nw-ui.jsx
│   ├── nw-icons.jsx
│   ├── nw-styles.css
│   ├── nw-data.js                  ← Mock data (this gets swapped for API)
│   ├── nw-app.jsx                  ← Root component
│   └── NetWorth Desktop.html        ← Design reference (can be deleted)
│
├── App.tsx                          ← NEW: routing + layout
├── main.tsx
├── index.css
└── vite.config.ts
```

### Backend Structure (Not Started)
```
packages/api/
├── src/
│   ├── routes/
│   │   ├── auth/
│   │   ├── contacts/
│   │   ├── events/
│   │   └── ...
│   ├── plugins/
│   ├── lib/
│   └── server.ts
├── prisma/
│   ├── schema.prisma               ← Database schema
│   └── migrations/
├── .env.example
└── package.json
```

---

## Phase 1: Wire Frontend to API (What You Should Do Now)

### 1a. Create Data Fetching Layer

**Create `packages/web/src/lib/api.ts`:**
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1',
  withCredentials: true,
});

// Add auth token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh token on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post(
            `${api.defaults.baseURL}/auth/refresh`,
            { refreshToken },
          );
          localStorage.setItem('accessToken', data.accessToken);
          return api(error.config);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  },
);

export { api };
```

### 1b. Create TanStack Query Hooks

**Create `packages/web/src/features/contacts/api.ts`:**
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export function useContacts(filters?: any) {
  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: async () => {
      const { data } = await api.get('/contacts', { params: filters });
      return data;
    },
  });
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ['contacts', id],
    queryFn: async () => {
      const { data } = await api.get(`/contacts/${id}`);
      return data;
    },
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (contact: any) => {
      const { data } = await api.post('/contacts', contact);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useScanCard() {
  return useMutation({
    mutationFn: async (image: File) => {
      const formData = new FormData();
      formData.append('image', image);
      const { data } = await api.post('/contacts/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
}

// Repeat for events, activity, nudges, etc.
```

### 1c. Create Page Wrappers

**Create `packages/web/src/pages/DashboardPage.tsx`:**
```typescript
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Home } from '../design/nw-home';
import { api } from '../lib/api';

export function DashboardPage() {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      // For now: return a shape that matches what Home.jsx expects
      // Once backend is ready, call api.get('/dashboard/summary')
      const contacts = await api.get('/contacts').then(r => r.data);
      const events = await api.get('/events').then(r => r.data);
      return { contacts, events };
    },
  });

  if (isLoading) return <div>Loading...</div>;

  // Pass real data into your design component
  return <Home data={dashboardData} />;
}
```

**Repeat for `NetworkPage.tsx`, `EventsPage.tsx`, etc.**

### 1d. Create React Router

**Create `packages/web/src/App.tsx`:**
```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/query-client';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { NetworkPage } from './pages/NetworkPage';
import { EventsPage } from './pages/EventsPage';
import { ProtectedRoute } from './components/ProtectedRoute';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route index element={<DashboardPage />} />
            <Route path="network" element={<NetworkPage />} />
            <Route path="events" element={<EventsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

### 1e. Create Auth Context

**Create `packages/web/src/stores/auth.store.ts`:**
```typescript
import { create } from 'zustand';
import { api } from '../lib/api';

interface AuthStore {
  user: any | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('accessToken'),

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    set({ user: data.user, isAuthenticated: true });
  },

  register: async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    set({ user: data.user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: () => {
    const token = localStorage.getItem('accessToken');
    set({ isAuthenticated: !!token });
  },
}));
```

### 1f. Create ProtectedRoute

**Create `packages/web/src/components/ProtectedRoute.tsx`:**
```typescript
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';

export function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
}
```

---

## Phase 2: Build the Backend (What Copilot Should Do After This)

Reference `COPILOT_MEGAPROMPT.md` for:
- Fastify server setup
- Prisma schema
- Auth routes (register, login, refresh, logout)
- Contacts CRUD routes
- Events routes
- Scan/OCR route
- All security rules (bcrypt, JWT, rate limiting, etc.)

---

## Environment Variables

**Create `packages/web/.env.local`:**
```
VITE_API_URL=http://localhost:3001/api/v1
```

**Create `packages/api/.env`:**
```
DATABASE_URL="postgresql://user:pass@localhost:5432/networth"
REDIS_URL="redis://localhost:6379"
JWT_PRIVATE_KEY="..."
JWT_PUBLIC_KEY="..."
JWT_REFRESH_SECRET="..."
OPENAI_API_KEY="sk-..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
RESEND_API_KEY="re_..."
NODE_ENV="development"
PORT=3001
FRONTEND_URL="http://localhost:5173"
COOKIE_SECRET="..."
```

---

## Running It

### For Now (Prototype Mode)
```bash
cd packages/web
pnpm dev
# Open http://localhost:5173
```

Your design is fully functional with mock data. You can test the UI/UX completely.

### Once Backend is Ready
```bash
# Terminal 1: Backend
cd packages/api
pnpm dev          # Fastify runs on :3001

# Terminal 2: Frontend
cd packages/web
pnpm dev          # Vite runs on :5173
```

Both will auto-reload on file changes.

---

## Key Rules (Non-Negotiable)

1. **DO NOT modify design components** — they're perfect as-is
2. **DO NOT duplicate code** — create hooks + stores, reuse everywhere
3. **DO use TypeScript** — strict mode, `noImplicitAny: true`
4. **DO validate all inputs** — Zod on backend, form validation on frontend
5. **DO add error boundaries** — wrap pages in `<ErrorBoundary>`
6. **DO handle loading states** — show spinners, not blank screens
7. **DO cache aggressively** — TanStack Query + localStorage for auth tokens
8. **DO respect the user** — never log passwords, tokens, or PII
9. **DO test auth flows** — login, logout, token refresh, 401 recovery
10. **DO ask yourself:** "Would a senior engineer do it this way?"

---

## Success Criteria

When you're done with Phase 1:
- ✅ All routes exist (`/`, `/network`, `/events`, etc.)
- ✅ Design components render perfectly
- ✅ Navigation works (click a contact → opens drawer)
- ✅ Auth store is wired up
- ✅ API client is ready (interceptors working)
- ✅ No console errors or TypeScript errors
- ✅ Can refresh the page without losing login state

---

## What NOT to Do

- ❌ Don't modify `src/design/` files
- ❌ Don't hardcode API URLs (use env vars)
- ❌ Don't store sensitive data in localStorage (tokens ok, passwords never)
- ❌ Don't make API calls in render — use useQuery/useMutation
- ❌ Don't ignore TypeScript errors
- ❌ Don't skip error handling
- ❌ Don't mix UI state (Zustand) with server state (TanStack Query)

---

## Next Steps (After You're Done)

1. **Build the backend** — follow `COPILOT_MEGAPROMPT.md`
2. **Connect real API** — swap mock data for actual API calls
3. **Add tests** — Vitest + React Testing Library
4. **Deploy** — Vercel (frontend) + Railway (backend)
5. **Ship** 🚀

---

*This is your working brief. Keep it open while coding. Reference it constantly.*
