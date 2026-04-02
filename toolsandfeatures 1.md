# Tools & Features — Constraint-Based Travel Partner (Wayfarer)

## Product Feature Map

```
Wayfarer
├── Core Features
│   ├── Constraint Input Engine
│   ├── AI Itinerary Generator
│   ├── Constraint Optimization Engine
│   └── Smart Suggestions System
├── Planning Tools
│   ├── Interactive Route Map
│   ├── Budget Tracker & Allocator
│   ├── Day Builder (Manual Override)
│   └── Alternative Comparator
├── Discovery Tools
│   ├── Preference Profiler
│   ├── Destination Explorer
│   └── Hidden Gem Recommender
└── Export & Sharing
    ├── PDF Itinerary Export
    ├── Shareable Link
    └── Calendar Sync
```

---

## Core Feature 1 — Constraint Input Engine

### Description
The entry point of Wayfarer. Transforms user-provided constraints into a machine-readable optimization model before any AI call is made.

### Inputs
| Field | Type | Validation |
|---|---|---|
| Budget | Number + Currency | Min ₹500/day; max ₹10L total |
| Duration | Date range or day count | 1–30 days |
| Origin | Location string | Must resolve to known city/airport |
| Travel Style | Multi-select tags | 1–5 tags required |
| Group Type | Single-select | Solo / Couple / Family / Group |
| Group Size | Number | 1–20 |
| Pace | Slider | Relaxed / Moderate / Packed |
| Accommodation | Multi-select | Hostel / Budget / Mid-range / Luxury / Homestay |
| Must Visit | Optional locations | Up to 5 |
| Must Avoid | Optional locations | Up to 5 |

### Smart Input Features
- **Budget Suggester**: Based on duration + group size, shows *"Typical budget for this trip: ₹18,000–₹25,000"*
- **Preference Inference**: If user selects "Heritage" + "Foodie", system pre-weights cities like Rajasthan, Tamil Nadu, Kolkata
- **Conflict Detection**: Warns if budget is incompatible with selected style (e.g., Luxury tag with ₹500/day budget)
- **Saved Profiles**: Returning users load previous preferences in one click

---

## Core Feature 2 — AI Itinerary Generator

### Description
The heart of Wayfarer. Uses Claude (claude-sonnet-4) to generate a complete, narrative-rich, day-by-day travel itinerary constrained by the user's inputs.

### What It Generates
- **Day-by-day plan** with timing, activities, and transitions
- **Accommodation recommendations** matched to budget tier and location
- **Transport legs** with mode, duration, and cost
- **Meal suggestions** with per-meal cost estimates
- **Activity blocks** with category, duration, entry cost, and AI rationale
- **Day narrative** — a 2–3 sentence editorial summary of each day
- **AI rationale per decision** — *"Chose Hampi over Badami because it's 40% cheaper and has more UNESCO sites per hour"*

### Generation Modes
| Mode | Description | Use Case |
|---|---|---|
| **Full Auto** | AI generates everything | First-time generation |
| **Skeleton Fill** | AI fills within user-defined stops | User has must-visit cities |
| **Day Extend** | AI adds one more day to existing plan | User wants to extend trip |
| **Budget Refit** | AI reworks plan within new budget | After constraint change |

### Streaming Behavior
- Day 1 card appears within 3–5 seconds
- Subsequent days stream progressively (1 per ~2 seconds)
- Map route draws in real-time as days appear
- User can read/interact with early days while later ones load

---

## Core Feature 3 — Constraint Optimization Engine

### Description
A dedicated constraint satisfaction solver that runs *before* the AI call to compute valid route skeletons and *after* each user adjustment to verify feasibility and score changes.

### Optimization Dimensions

| Dimension | What It Solves |
|---|---|
| **Budget Optimization** | Allocate budget across days/categories without over-spend |
| **Time Optimization** | Fit activities within daily active hours + transit time |
| **Route Optimization** | Minimize backtracking, optimize geographic clustering |
| **Preference Satisfaction** | Maximize style-preference match score across chosen stops |
| **Accommodation Matching** | Find stays within budget + quality tier per location |

### Constraint Scoring
Every proposed itinerary receives a **Constraint Health Score (0–100)**:

```
Score = 
  (Budget Utilization Score × 0.35) +
  (Time Feasibility Score × 0.25) +
  (Preference Match Score × 0.25) +
  (Route Efficiency Score × 0.15)
```

Scores are shown to users as a **Trip Health Dashboard** in the sidebar.

### Re-Optimization Triggers
- User changes budget (slider or input)
- User changes duration
- User applies a Smart Suggestion
- User manually swaps an accommodation or transport leg
- User adds/removes a Must-Visit location

### Constraint Relaxation Logic
When no valid itinerary exists:
1. First relax: Pace preference (allow packed schedule)
2. Second relax: Accommodation tier (drop one level)
3. Third relax: Activity category diversity (fewer unique types)
4. Fourth relax: Suggest budget increase with specific number

---

## Core Feature 4 — Smart Suggestions System

### Description
A continuously running analysis layer that identifies improvement opportunities in the current itinerary and surfaces them as actionable, one-click suggestions.

### Suggestion Types

#### 💰 Save Money
Examples:
- *"Take the 9PM sleeper train instead of morning flight on Day 3 — saves ₹2,800"*
- *"Swap Hotel Surya for Zostel (same area, ₹400 less/night, 4.1★ vs 3.9★)"*
- *"Combine Days 4–5 sightseeing into one day — saves ₹600 in entry fees"*

#### ⚡ Save Time
Examples:
- *"Reorder Day 2 and Day 3 — reduces total travel time by 3 hours"*
- *"Take direct bus instead of 2-transfer route on Day 1"*

#### ⭐ Upgrade Experience
Examples:
- *"Adding ₹800 unlocks a sunrise hot-air balloon ride in Hampi (highly rated)"*
- *"Upgrading accommodation on Day 3 adds ₹600 but gets you a river-view room"*

#### 🌿 Offbeat Picks
Examples:
- *"Skip the crowded fort — nearby Lonar Crater is 90% less crowded and free entry"*
- *"A 20-minute detour adds a weekly tribal market most tourists miss"*

### Suggestion Confidence Score
Each suggestion shows a confidence badge:
- **High (80–100%)**: Backed by verified pricing + route data
- **Medium (60–79%)**: Pricing estimated; route confirmed
- **Low (< 60%)**: Based on AI inference, verify before booking

---

## Planning Tool 1 — Interactive Route Map

### Features
- **Animated route path** drawn as a gold dotted line between stops
- **Stop pins** with day labels, cost chips, and hover previews
- **Toggle views**:
  - *Route View*: Sequential path between stops
  - *Cluster View*: Geographic grouping by region
  - *Distance Matrix*: Shows km/time between all stop pairs
- **Transport mode icons** on route segments (✈ 🚂 🚌 🚗)
- **Cost heatmap overlay**: Color-codes stops by relative spend
- **Zoom to day**: Clicking a day card zooms map to that day's area
- **Alternative routes**: Toggle to see the 2 next-best routes side by side

---

## Planning Tool 2 — Budget Tracker & Allocator

### Features
- **Donut chart** showing real-time budget breakdown
- **Category bars** (Accommodation / Transport / Food / Activities / Buffer)
- **Day-wise spend timeline** — horizontal bar chart, one bar per day
- **Spend alerts**: Gold warning at 85% utilization; red at 100%
- **What-if slider**: Drag total budget to see immediate impact on itinerary score
- **Buffer lock**: User can lock a buffer amount (e.g., ₹2,000) that AI never touches

---

## Planning Tool 3 — Day Builder (Manual Override)

### Features
- Drag-and-drop activity reordering within a day
- Swap accommodation: search and replace with filtered results
- Swap transport leg: see 3 alternatives with cost/time tradeoff
- Add custom activity: type in anything (AI fills duration + cost estimate)
- Delete activity: budget automatically recalculates
- **Lock a day**: Freeze a day's plan so re-optimization doesn't touch it
- **Day notes**: Add personal reminders (visa needed, call ahead, etc.)

---

## Planning Tool 4 — Alternative Comparator

### Features
- Side-by-side comparison of up to 3 itinerary variants
- Compare dimensions: Total cost / AI confidence score / Travel time / Preference match
- One-click to "Switch to this variant"
- Variant generation: *"Show me a cheaper version"* / *"Show me a faster version"* / *"Show me an offbeat version"*

---

## Discovery Tool 1 — Preference Profiler

### Features
- 5-question onboarding quiz (shown once, saved to profile)
- Inferred from quiz: preferred destination types, budget comfort zone, pace preference, must-have experiences
- Profile badge shown on all generations (*"Optimized for: Adventure + Budget"*)
- Editable at any time from settings

---

## Discovery Tool 2 — Destination Explorer

### Features
- "Where should I go?" mode — user gives only budget + duration, no destination
- AI recommends top-5 destination matches with rationale and match score
- Each recommendation shows: Cover photo, highlights, typical cost, best season, constraint fit score
- One-click to "Plan this trip"

---

## Discovery Tool 3 — Hidden Gem Recommender

### Features
- Surfaces non-obvious alternatives to popular tourist spots
- Example: *"Instead of Shimla in May, try Chopta — 60% less crowded, same budget, better views"*
- Powered by AI + crowd-sourced travel data weighted by recency
- User can toggle: *"Include hidden gems"* (on by default for offbeat preference tag)

---

## Export & Sharing — PDF Itinerary Export

### Features
- One-click PDF generation with full itinerary, map thumbnail, budget summary
- Two templates: **Travel Journal** (editorial, visual) / **Logistics Brief** (compact, data-dense)
- Includes booking links, QR codes, and emergency contacts section
- Download or email to self

---

## Export & Sharing — Shareable Link

### Features
- Generate a read-only public link for the itinerary
- Recipient can view, clone (with their own constraints), or suggest edits
- Optional: Password protect the share link
- Link expiry: 7 days (free) / Never (pro)

---

## Export & Sharing — Calendar Sync

### Features
- Export each day as calendar events (Google Calendar / Apple Calendar / Outlook)
- Each event includes: Location, activity name, cost, booking info, AI notes
- Transport legs added as separate events with check-in reminders
- Set reminders: 1 week before trip, 1 day before each leg

---

## Vibecoding-Specific Features (Antigravity + Cursor)

### Cursor AI Integration Points
- All component files include descriptive JSDoc comments for Cursor to understand context
- Zustand store slices documented with type annotations for AI-assisted refactoring
- Prompt templates stored in `/prompts` directory for easy Cursor editing
- `cursor.rules` file defines project conventions for consistent AI output

### Antigravity Live Preview Targets
- Input Wizard (`/input`) — isolated, testable without backend
- Itinerary Dashboard (`/itinerary/demo`) — seeded with mock data
- Component Storybook — all UI components explorable in isolation
- Constraint Solver sandbox — test solver logic with adjustable inputs

---

## Feature Availability Matrix

| Feature | Free | Pro (₹299/mo) |
|---|---|---|
| AI Itinerary Generation | 3/month | Unlimited |
| Smart Suggestions | Basic (3/itinerary) | Advanced (unlimited) |
| Re-optimization | 2 per itinerary | Unlimited |
| PDF Export | ✅ | ✅ |
| Shareable Link | 7-day expiry | Never expires |
| Calendar Sync | Google only | All platforms |
| Destination Explorer | ✅ | ✅ |
| Hidden Gem Recommender | ❌ | ✅ |
| Saved Itineraries | 3 | Unlimited |
| Alternative Comparator | 2 variants | 5 variants |
| Day Builder Manual Override | ✅ | ✅ |
