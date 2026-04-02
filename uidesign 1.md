# UI Design — Constraint-Based Travel Partner

## App Name
**Wayfarer** — *Your intelligent travel co-pilot*

---

## Design Philosophy

**Aesthetic Direction: Editorial Cartography**

Inspired by vintage expedition maps, modern travel journalism, and constraint-solving dashboards. The UI feels like a beautifully printed travel magazine that thinks — structured grids, rich ink-like typography, warm parchment-meets-dark-slate color palette, and dynamic route visualizations drawn like hand-traced paths.

Every screen balances **data density** with **visual calm** — the AI is working hard under the hood; the UI should feel effortless.

---

## Color Palette

| Token | Value | Usage |
|---|---|---|
| `--color-base` | `#0F1117` | Primary background (dark slate) |
| `--color-surface` | `#1A1D27` | Card and panel backgrounds |
| `--color-surface-alt` | `#22253A` | Elevated surfaces, modals |
| `--color-accent` | `#E8C97A` | Gold — highlights, CTAs, route lines |
| `--color-accent-warm` | `#F4A45A` | Secondary accent — tags, alerts |
| `--color-text-primary` | `#F0EDE4` | Warm white — headings, key text |
| `--color-text-secondary` | `#9A9DB5` | Muted — labels, captions |
| `--color-border` | `#2C3050` | Subtle dividers |
| `--color-success` | `#6FCF9B` | Budget under limit, on-track |
| `--color-warning` | `#F2C14E` | Near-limit indicators |
| `--color-error` | `#E07C7C` | Over-budget, conflict alerts |

---

## Typography

| Role | Font | Weight | Notes |
|---|---|---|---|
| Display / App Name | **Playfair Display** | 700 | Serif, editorial gravitas |
| Section Headings | **Syne** | 600–700 | Geometric, modern |
| Body / Labels | **DM Sans** | 400–500 | Clean, readable |
| Monospace (budget/data) | **JetBrains Mono** | 400 | Crisp data readout |
| Itinerary Day Labels | **Cormorant Garamond** | 500 italic | Elegant date stamps |

---

## Layout System

- **Base grid**: 8px spacing scale
- **Max content width**: 1280px
- **Sidebar width**: 340px (collapsible)
- **Card border radius**: 12px (primary), 6px (chips/tags)
- **Breakpoints**: Mobile (< 768px), Tablet (768–1024px), Desktop (> 1024px)

---

## Screen Flows

### 1. Onboarding / Input Screen

**Layout**: Full-screen split — left panel (40%) is a looping cinematic map background with animated route traces; right panel (60%) is the constraint input form.

**Components**:
- **Budget Slider** with live currency formatting (₹ / $ / € switchable)
  - Visual budget meter showing allocation zones (accommodation / food / transport / activities)
- **Duration Picker** — horizontal calendar strip with drag-select for date ranges
- **Preference Tag Cloud** — tappable pill tags (Adventure, Beach, Heritage, Foodie, Budget, Luxury, Family, Solo, Off-beat, Religious, Wildlife, Urban)
- **Starting Location** — smart autocomplete with recent history
- **Traveller Count** — segmented control (Solo / Couple / Group) + counter
- **Generate Button** — large, gold-accented CTA with subtle shimmer animation on hover

**Micro-interactions**:
- Budget slider emits a soft "coin" haptic pattern (mobile)
- Tag selection ripples with a soft ink-spread animation
- Form completion progress shown as a thin gold line at the top of the panel

---

### 2. AI Thinking / Loading Screen

**Layout**: Full-screen centered

**Components**:
- Animated map with route being drawn in real-time (SVG path animation)
- Rotating constraint cards floating in orbit: *"Checking budget..."*, *"Optimizing routes..."*, *"Finding stays..."*
- Progress bar segmented into: Constraints → Routes → Stays → Activities → Final Review
- Estimated wait: *"Usually takes 8–12 seconds"*

---

### 3. Itinerary Output Screen — Main Dashboard

**Layout**: 3-column desktop layout

#### Left Panel — Trip Summary Sidebar (340px)
- **Budget Donut Chart** — real-time breakdown (accommodation / transport / food / activities / buffer)
- **Constraint Health Indicators**:
  - Budget: ✅ ₹24,500 / ₹30,000
  - Time: ✅ 5 days, 4 nights
  - Distance: ✅ 620 km total
- **Smart Suggestions Panel** — scrollable cards with AI tips
  - *"Switching Day 3 transport from flight to overnight train saves ₹3,200"*
  - *"Hotel swap in Mysore cuts ₹800 without losing rating"*
- **Re-optimize Button** — re-runs constraint solver with modified priorities

#### Center Column — Day-by-Day Itinerary (fluid)
- Each **Day Card** contains:
  - Day number + date (Cormorant Garamond italic)
  - Location header with weather widget
  - Timeline of activities (vertical connector line with dot markers)
  - Each activity block shows: icon, name, time, cost chip, rating stars
  - Expandable detail drawer: description, booking link, AI rationale (*"Chosen because it fits ₹500 activity budget and 2-hour time slot"*)
- **Between-Day Transport Cards**:
  - Mode icon (train/bus/flight/cab)
  - Duration + cost
  - Alternative options toggle (show 2 cheaper/faster alternatives)

#### Right Panel — Map View (340px, collapsible)
- Interactive map with route drawn as a gold dotted line
- Pins for each stop with cost labels
- Hover-expand: shows day card preview
- Toggle: Route View / Cluster View / Distance Matrix

---

### 4. Constraint Adjustment Panel (Modal/Drawer)

Triggered via "Re-optimize" or any budget chip tap.

**Layout**: Right-side drawer (480px wide, slides in)

**Components**:
- Budget slider + input field (editable)
- Priority toggles: *Fastest Route / Cheapest Route / Best Rated*
- Must-include / Must-avoid location inputs
- Accommodation type (Budget / Mid-range / Premium / Hostel / Homestay)
- Pace slider: Relaxed ←→ Packed
- **Apply & Re-optimize** button — triggers re-run with new constraints

**Feedback**: Changed constraints glow gold momentarily; affected day cards flash to indicate recalculation.

---

### 5. Smart Suggestions Panel

Standalone view (accessible from bottom nav on mobile).

**Components**:
- Suggestion cards with:
  - Category icon (💰 Save Money / ⚡ Save Time / ⭐ Upgrade / 🌿 Offbeat)
  - Title + one-line impact summary
  - Before/After comparison widget
  - **Apply** button → instant itinerary update
- Filter chips: All / Budget / Route / Stay / Activity
- Confidence badge (AI confidence %, e.g., *"87% confident this saves time"*)

---

### 6. Mobile Layout

- **Bottom tab bar**: Plan / Itinerary / Map / Suggestions / Profile
- Input screen: full-screen step-by-step wizard (one constraint per screen)
- Itinerary: vertical card scroll with sticky day headers
- Map: full-screen with bottom sheet day preview
- Gestures: swipe left/right on day cards to reorder

---

## Component Library Summary

| Component | Variants |
|---|---|
| Budget Meter | Donut / Bar / Linear |
| Day Card | Expanded / Collapsed / Skeleton |
| Transport Card | Flight / Train / Bus / Cab |
| Activity Block | Standard / Featured / AI-suggested |
| Constraint Chip | Normal / Warning / Over-limit |
| Suggestion Card | Save / Upgrade / Offbeat / Alert |
| Map Pin | Active / Visited / Skipped |
| AI Confidence Badge | Low / Medium / High |

---

## Accessibility

- WCAG 2.1 AA contrast ratios maintained across all text/background combinations
- All interactive elements keyboard navigable
- ARIA labels on all data visualizations
- Motion reduced mode: disables all non-essential animations
- Screen reader support for itinerary timeline

---

## Design Tokens (Export Format)

Compatible with **Figma Variables**, **Tailwind CSS config**, and **CSS custom properties** for use in both Antigravity and Cursor-based development workflows.
