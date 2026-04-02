# Design Architecture — Constraint-Based Travel Partner (Wayfarer)

## System Overview

Wayfarer is designed as a **constraint-first, AI-assisted travel optimization system**. The architecture separates concerns into four distinct layers: Constraint Resolution, AI Generation, Data Enrichment, and Presentation — each with well-defined interfaces.

---

## High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Next.js)                      │
│   ┌──────────┐  ┌──────────────┐  ┌─────────────────┐  │
│   │  Input   │  │  Itinerary   │  │   Suggestions   │  │
│   │  Wizard  │  │  Dashboard   │  │   Panel         │  │
│   └────┬─────┘  └──────┬───────┘  └────────┬────────┘  │
│        │               │                    │           │
│        └───────────────┼────────────────────┘           │
│                        │ tRPC                           │
└────────────────────────┼────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                   API LAYER (Next.js)                    │
│  ┌─────────────────────────────────────────────────┐    │
│  │              tRPC Router                        │    │
│  │  /itinerary.generate  /itinerary.reoptimize     │    │
│  │  /suggestions.get     /preferences.save         │    │
│  └──────────────────────┬──────────────────────────┘    │
└─────────────────────────┼───────────────────────────────┘
                          │
          ┌───────────────┼────────────────┐
          │               │                │
┌─────────▼──────┐ ┌──────▼──────┐ ┌──────▼──────────┐
│  CONSTRAINT    │ │  AI ENGINE  │ │  ENRICHMENT     │
│  SOLVER        │ │  (Claude)   │ │  PIPELINE       │
│  (TypeScript + │ │             │ │  (External APIs)│
│   OR-Tools)    │ │             │ │                 │
└─────────┬──────┘ └──────┬──────┘ └──────┬──────────┘
          └───────────────┼────────────────┘
                          │
          ┌───────────────▼──────────────────┐
          │           DATA LAYER             │
          │  PostgreSQL │ Redis │ Supabase   │
          └──────────────────────────────────┘
```

---

## Layer 1 — Constraint Resolution Engine

### Purpose
Transform raw user inputs (budget, duration, preferences) into a structured constraint model that guides both the AI and the route optimizer.

### Constraint Model Schema

```typescript
interface TravelConstraints {
  // Hard Constraints (must satisfy)
  budget: {
    total: number;
    currency: string;
    breakdown: {
      accommodation: number;   // % or fixed
      transport: number;
      food: number;
      activities: number;
      buffer: number;
    };
  };
  duration: {
    totalDays: number;
    startDate: Date;
    endDate: Date;
    dailyHours: number;        // active hours per day
  };
  origin: Location;
  
  // Soft Constraints (optimize toward)
  preferences: {
    travelStyle: TravelStyle[];      // Adventure, Heritage, Beach...
    pacePreference: 'relaxed' | 'moderate' | 'packed';
    accommodationType: AccomType[];
    transportPreference: TransportMode[];
    groupType: 'solo' | 'couple' | 'family' | 'group';
    groupSize: number;
  };
  
  // Exclusion Constraints
  mustVisit: Location[];
  mustAvoid: Location[];
  avoidTransport: TransportMode[];
}
```

### Constraint Solver Pipeline

```
Input Constraints
      ↓
  Validation Layer (Zod)
      ↓
  Normalization (currency conversion, timezone alignment)
      ↓
  Feasibility Check (is this trip physically/financially possible?)
      ↓
  Budget Allocation (distribute budget across categories)
      ↓
  Time-Window Assignment (allocate hours per day per activity type)
      ↓
  Route Skeleton (sequence of destinations satisfying distance + time)
      ↓
  Constraint Satisfaction Score (0–100 per proposed route)
      ↓
  Top-3 Route Candidates → AI Generation Layer
```

### Feasibility Rules

| Rule | Condition | Action |
|---|---|---|
| Budget floor | Budget < ₹500/day | Alert user, suggest duration cut |
| Time floor | Duration < 1 day | Reject, request minimum 1 day |
| Route feasibility | Origin → Dest > budget transport | Flag, suggest alternatives |
| Over-constraint | No valid route found | Relax soft constraints, notify user |

---

## Layer 2 — AI Generation Engine

### Purpose
Take the top constraint-valid route skeleton and generate a rich, personalized, human-readable itinerary with AI-authored descriptions and rationale.

### Prompt Architecture

```
System Prompt:
  - Role: Expert Indian travel planner with constraint optimization expertise
  - Output format: Structured JSON itinerary
  - Budget awareness: Always cite costs; stay within allocation
  - Rationale requirement: Each decision must include a 1-sentence AI rationale

Context Block (injected per request):
  - Validated constraint model (JSON)
  - Top-3 route candidates from solver
  - Weather data per destination
  - Pricing data (transport, accommodation averages)
  - User's past travel preferences (if returning user)

User Message:
  - "Generate an optimized {N}-day itinerary from {origin} with budget ₹{X}"

Output:
  - Structured ItineraryJSON (parsed and validated before rendering)
```

### Itinerary JSON Schema

```typescript
interface GeneratedItinerary {
  id: string;
  meta: {
    totalCost: number;
    budgetUtilization: number;    // percentage
    constraintScore: number;      // 0–100
    aiConfidence: number;         // 0–100
  };
  days: DayPlan[];
  suggestions: SmartSuggestion[];
  alternativeRoutes: RouteAlternative[];
}

interface DayPlan {
  dayNumber: number;
  date: string;
  location: Location;
  weather: WeatherData;
  activities: Activity[];
  accommodation: Stay;
  transport: Transport;           // transport FROM previous day
  dailyCost: number;
  aiNarrative: string;           // 2-3 sentence day summary
}

interface SmartSuggestion {
  type: 'save_money' | 'save_time' | 'upgrade' | 'offbeat';
  title: string;
  impact: string;                 // "Saves ₹1,200 on Day 3"
  confidence: number;
  action: ConstraintAdjustment;   // what changes if applied
}
```

### Streaming Strategy

- Use Vercel AI SDK `streamText` for progressive itinerary delivery
- Parse streaming JSON incrementally — render day cards as each `DayPlan` object completes
- Show skeleton loaders for unresolved days
- Allow user to "Accept partial itinerary" and request remaining days separately

---

## Layer 3 — Data Enrichment Pipeline

### Purpose
Augment the AI-generated itinerary skeleton with real-world pricing, availability, photos, and external data.

### Enrichment Steps (parallel execution)

```
Itinerary JSON
      ↓
  ┌───────────────────────────────────────────────────┐
  │           Parallel Enrichment Workers             │
  │                                                   │
  │  [Weather]    [Photos]    [Pricing]   [Booking]  │
  │  OpenWeather  Unsplash    Amadeus/    Booking.com │
  │               Google      RailYatri              │
  │               Places                             │
  └───────────────────────────────────────────────────┘
      ↓
  Merge & Validate (cost consistency check)
      ↓
  Cache to Redis (24hr TTL per itinerary hash)
      ↓
  Enriched Itinerary → Frontend
```

### Caching Strategy

| Data Type | Cache TTL | Cache Key |
|---|---|---|
| AI Itinerary | 24 hours | `hash(constraints)` |
| Flight Prices | 30 minutes | `route + date` |
| Hotel Prices | 1 hour | `location + dates + type` |
| Weather | 3 hours | `location + date` |
| Place Details | 7 days | `place_id` |

---

## Layer 4 — Presentation Architecture

### Component Tree

```
<App>
  <ConstraintInputWizard>
    <BudgetSlider />
    <DurationPicker />
    <PreferenceTagCloud />
    <LocationAutocomplete />
  </ConstraintInputWizard>

  <AILoadingScreen>
    <RouteDrawAnimation />
    <ConstraintProgressTracker />
  </AILoadingScreen>

  <ItineraryDashboard>
    <LeftSidebar>
      <BudgetDonutChart />
      <ConstraintHealthPanel />
      <SmartSuggestionsPanel />
    </LeftSidebar>
    
    <ItineraryFeed>
      <DayCard /> × N
      <TransportCard /> × N-1
    </ItineraryFeed>
    
    <MapPanel>
      <MapboxMap />
      <RouteOverlay />
      <StopPins />
    </MapPanel>
  </ItineraryDashboard>

  <ConstraintAdjustmentDrawer />
  <SuggestionDetailModal />
</App>
```

### State Architecture (Zustand)

```typescript
interface WayfarerStore {
  // Input State
  constraints: TravelConstraints | null;
  setConstraints: (c: TravelConstraints) => void;

  // Generation State
  generationStatus: 'idle' | 'solving' | 'generating' | 'enriching' | 'done' | 'error';
  
  // Itinerary State
  itinerary: GeneratedItinerary | null;
  activeDay: number;
  setActiveDay: (day: number) => void;
  
  // UI State
  mapView: 'route' | 'cluster' | 'matrix';
  sidebarOpen: boolean;
  drawerOpen: boolean;
  
  // Actions
  generateItinerary: () => Promise<void>;
  reoptimize: (adjustments: ConstraintAdjustment) => Promise<void>;
  applySuggestion: (suggestion: SmartSuggestion) => Promise<void>;
}
```

---

## Data Flow — Complete Request Lifecycle

```
1. User fills constraints → Zod validation → Store update

2. "Generate" click →
   a. tRPC mutation: itinerary.generate(constraints)
   b. Server: Constraint Solver runs → top-3 routes
   c. Server: Claude API called with structured prompt
   d. Server: Streaming response begins
   e. Client: React Suspense renders skeleton → fills as stream arrives

3. Post-generation →
   a. Enrichment workers called (parallel)
   b. Redis cache written
   c. Full itinerary merged and delivered
   d. Map rendered with route overlay

4. Re-optimization →
   a. User adjusts constraint in drawer
   b. Diff computed (only changed constraints re-solved)
   c. Affected days re-generated (not full itinerary)
   d. Animated transition to updated cards
```

---

## Security Architecture

| Concern | Mitigation |
|---|---|
| API key exposure | All external API calls server-side only |
| Rate limiting | Upstash Redis rate limiter on /generate endpoint |
| Prompt injection | Input sanitization + system prompt hardening |
| Cost overrun | Per-user daily Claude token limits |
| Data privacy | No itinerary stored without user consent |

---

## Scalability Considerations

- **Stateless API layer** — horizontal scaling via Vercel serverless
- **Constraint solver** — CPU-bound; isolated Python microservice with auto-scaling
- **AI calls** — queued via BullMQ for burst protection (Redis-backed)
- **Database** — Neon serverless PostgreSQL auto-scales compute
- **CDN** — Static assets and map tiles served via Vercel Edge Network
