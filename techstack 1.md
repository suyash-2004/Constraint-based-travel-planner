# Tech Stack — Constraint-Based Travel Partner (Wayfarer)

## Overview

Wayfarer is a full-stack AI-powered travel planning application built for rapid vibecoding in **Antigravity** and **Cursor**. The stack prioritizes developer velocity, AI-native architecture, and real-time constraint resolution with production-grade scalability.

---

## Frontend

### Core Framework
| Technology | Version | Purpose |
|---|---|---|
| **React** | 18+ | Component-based UI |
| **Next.js** | 14+ (App Router) | SSR, routing, API routes |
| **TypeScript** | 5+ | Type safety throughout |

### Styling & UI
| Technology | Purpose |
|---|---|
| **Tailwind CSS** | Utility-first styling, rapid layout |
| **Framer Motion** | Page transitions, micro-animations, route draw animations |
| **Radix UI** | Accessible headless primitives (sliders, modals, tabs) |
| **shadcn/ui** | Pre-built accessible components on top of Radix |
| **Lucide React** | Icon system |

### Data Visualization & Maps
| Technology | Purpose |
|---|---|
| **Mapbox GL JS** | Interactive maps, route rendering, custom gold dotted paths |
| **Recharts** | Budget donut charts, constraint health bars |
| **D3.js** | Custom SVG animations for loading screen route draw |

### State Management
| Technology | Purpose |
|---|---|
| **Zustand** | Global client state (itinerary, constraints, preferences) |
| **TanStack Query (React Query)** | Server state, caching, background refetch |
| **React Hook Form + Zod** | Input form management and validation |

---

## Backend

### Runtime & Framework
| Technology | Purpose |
|---|---|
| **Node.js** | Runtime |
| **Next.js API Routes / Route Handlers** | Serverless API endpoints |
| **tRPC** | End-to-end type-safe API layer between frontend and backend |

### AI & LLM Layer
| Technology | Purpose |
|---|---|
| **Anthropic Claude API (claude-sonnet-4)** | Core itinerary generation, smart suggestions, rationale text |
| **Vercel AI SDK** | Streaming AI responses, `useChat` / `useCompletion` hooks |
| **LangChain.js** | Prompt chaining, tool use orchestration, memory management |

### Constraint Optimization Engine
| Technology | Purpose |
|---|---|
| **Custom Constraint Solver (TypeScript)** | Budget allocation, time-window fitting, route optimization |
| **OR-Tools (via Python microservice)** | Heavy constraint satisfaction problems (CSP) for complex itineraries |
| **GraphHopper / OSRM** | Route distance and duration computation |

### Data & APIs
| Technology | Purpose |
|---|---|
| **PostgreSQL (Neon)** | Primary database — users, saved itineraries, preferences |
| **Prisma ORM** | Type-safe DB queries |
| **Redis (Upstash)** | Caching AI responses, rate limiting, session store |
| **Supabase Storage** | User-uploaded documents, itinerary exports |

### External APIs
| API | Purpose |
|---|---|
| **Google Places API** | Location search, place details, ratings |
| **Skyscanner / Amadeus API** | Flight search and pricing |
| **MakeMyTrip / RailYatri API** | Indian train and bus data |
| **Booking.com / Hotels.com API** | Accommodation search and pricing |
| **OpenWeatherMap API** | Weather per destination per day |
| **Currency Exchange API (Fixer.io)** | Multi-currency budget normalization |
| **Unsplash API** | Destination photography |

---

## Infrastructure & DevOps

| Technology | Purpose |
|---|---|
| **Vercel** | Frontend hosting, serverless functions, Edge Network |
| **Railway / Render** | Python microservice hosting (OR-Tools constraint solver) |
| **Neon** | Serverless PostgreSQL |
| **Upstash** | Serverless Redis |
| **GitHub Actions** | CI/CD pipeline |
| **Sentry** | Error monitoring and performance tracking |
| **PostHog** | Product analytics, funnel tracking |

---

## Developer Tooling (Antigravity + Cursor Optimized)

| Tool | Purpose |
|---|---|
| **Cursor** | AI-assisted coding — component generation, refactoring, debug |
| **Antigravity** | Vibecoding runtime — rapid UI prototyping and live preview |
| **ESLint + Prettier** | Code quality and formatting |
| **Husky + lint-staged** | Pre-commit hooks |
| **Storybook** | Component development and documentation |
| **Playwright** | E2E testing |
| **Vitest** | Unit and integration testing |

---

## AI Prompting Architecture

```
User Inputs (Budget + Duration + Preferences)
         ↓
  Constraint Parser (Zod validation + normalization)
         ↓
  Constraint Solver (TypeScript CSP engine)
         ↓
  Claude Prompt Builder (structured JSON context)
         ↓
  Claude API (claude-sonnet-4) — streaming response
         ↓
  Response Parser (extract structured itinerary JSON)
         ↓
  Enrichment Pipeline (weather, photos, pricing APIs)
         ↓
  Frontend Rendering (React + Zustand state)
```

---

## Key Architectural Decisions

### Why Next.js App Router?
- Co-location of API and UI code speeds up vibecoding sessions
- Server Components reduce client bundle size for data-heavy itinerary pages
- Streaming UI with React Suspense shows progressive itinerary loading

### Why tRPC?
- Full type safety from DB to UI without manual schema sync
- Works perfectly in Cursor's AI-assisted refactoring (types propagate automatically)

### Why a separate Python microservice for OR-Tools?
- OR-Tools (Google's constraint solver) is significantly more powerful than JS implementations for multi-day, multi-constraint route optimization
- Isolated service can be independently scaled during peak planning loads

### Why Zustand over Redux?
- Minimal boilerplate = faster vibecoding velocity
- Simple API works well with Cursor AI code generation

---

## Environment Variables

```bash
# AI
ANTHROPIC_API_KEY=

# Maps
NEXT_PUBLIC_MAPBOX_TOKEN=
GOOGLE_PLACES_API_KEY=

# Database
DATABASE_URL=           # Neon PostgreSQL
REDIS_URL=             # Upstash Redis

# Travel APIs
AMADEUS_API_KEY=
AMADEUS_API_SECRET=
OPENWEATHER_API_KEY=
BOOKING_API_KEY=

# Storage
SUPABASE_URL=
SUPABASE_ANON_KEY=

# Analytics
NEXT_PUBLIC_POSTHOG_KEY=
SENTRY_DSN=
```

---

## Performance Targets

| Metric | Target |
|---|---|
| First Contentful Paint | < 1.2s |
| Itinerary generation (AI) | < 15s (streamed) |
| Constraint re-optimization | < 3s |
| Map load | < 2s |
| Lighthouse Score | > 90 |
