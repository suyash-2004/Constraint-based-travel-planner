# Constraint-Based Travel Planner — Architecture Document

## 1. Architecture Overview
The Constraint-Based Travel Planner is a full-stack web application that takes user trip constraints and generates an optimized itinerary.

The architecture follows a layered design:

- **Presentation Layer** → React frontend
- **Application Layer** → Express API and controllers
- **Business Logic Layer** → Optimization engine, scoring engine, AI summary generator
- **Data Layer** → MongoDB + mock/static travel datasets
- **External Services Layer** → optional AI APIs, mapping APIs, hotel/travel APIs

This separation keeps the system modular, testable, and scalable.

---

## 2. High-Level Architecture Diagram

```text
+----------------------+
|      Frontend        |
|  React + Tailwind    |
| Planner UI / Results |
+----------+-----------+
           |
           | HTTP / JSON
           v
+----------------------+
|      Backend API     |
|   Node + Express     |
| Routes / Controllers |
+----------+-----------+
           |
           v
+-------------------------------+
|     Service / Logic Layer     |
| - Constraint Optimizer        |
| - Cost Estimator              |
| - Route Recommender           |
| - Stay Recommender            |
| - AI Summary Generator        |
+----------+----------+---------+
           |          |
           |          |
           v          v
+----------------+   +----------------------+
| MongoDB        |   | External APIs        |
| Trips / Users  |   | AI / Maps / Hotels   |
| Saved Plans    |   | Optional Integrations|
+----------------+   +----------------------+
```

---

## 3. Main Architectural Components

### A. Frontend Layer
Responsible for:
- collecting user input
- calling backend APIs
- showing itinerary results
- showing budget breakdown and day-wise plan
- handling loading, validation, and error states

#### Main frontend modules
- Landing page
- Planner form page
- Result page
- Saved trip page
- Reusable UI components

#### Suggested frontend components
- Navbar
- PlannerForm
- PreferenceSelector
- BudgetSlider
- DurationInput
- ItineraryCard
- DayPlanCard
- StaySuggestionCard
- CostBreakdownCard
- RouteSuggestionCard
- LoadingSpinner
- ErrorBanner

---

### B. Backend API Layer
Responsible for:
- receiving trip requests
- validating input
- coordinating service calls
- returning optimized itinerary response

#### Main backend modules
- routes
- controllers
- validators
- services
- models

#### Example responsibilities
- `trip.controller.js` → handles /plan API
- `optimizer.service.js` → core itinerary optimization
- `costEstimator.service.js` → calculates total cost
- `route.service.js` → suggests efficient route order
- `stay.service.js` → recommends stay
- `aiPlanner.service.js` → generates readable summary

---

### C. Optimization Engine
This is the core of the project.

It should:
1. read user constraints
2. fetch candidate attractions/stays/routes
3. filter invalid options
4. rank valid options
5. assemble itinerary
6. validate against budget and duration

#### Inputs
- budget
- duration
- preferences
- travel style
- accommodation type
- transport preference
- destination
- number of travelers

#### Outputs
- itinerary days
- selected stay
- estimated route
- cost breakdown
- alternative suggestions
- explanation metadata

---

## 4. Constraint Model

### Hard Constraints
These are strict and cannot be broken:
- total trip cost must not exceed budget
- plan duration must fit within total trip days
- activity timing must be feasible
- selected stay must be available/valid in destination

### Soft Constraints
These influence quality and ranking:
- preference alignment
- travel efficiency
- attraction rating
- accommodation quality
- crowding / travel fatigue heuristics
- number of activities per day
- transport preference match

---

## 5. Optimization Pipeline

### Step 1: Input Validation
Validate:
- budget > 0
- duration >= 1
- destination exists
- at least one preference selected
- travelers >= 1

### Step 2: Candidate Retrieval
Collect:
- attractions for destination
- stay options
- transport options / route estimates

Initially use:
- mock JSON datasets
Later support:
- external APIs

### Step 3: Filtering
Remove options that:
- are too expensive
- do not match categories
- are too far for short-duration trips
- do not fit time windows

### Step 4: Scoring
Create weighted score:
- preference score
- cost score
- route score
- rating score
- style match score

Example:
```text
finalScore =
0.35 * preferenceMatch +
0.20 * costEfficiency +
0.20 * routeEfficiency +
0.15 * popularity +
0.10 * accommodationFit
```

### Step 5: Itinerary Construction
- cluster nearby attractions
- distribute activities by day
- assign hotel/stay
- estimate local travel
- keep daily load realistic

### Step 6: Validation Pass
Check:
- total cost <= budget
- day count <= duration
- no overloaded day
- no unrealistic route sequences

### Step 7: AI Summary Layer
Generate:
- itinerary summary
- reasons for choices
- tips and recommendations

---

## 6. Suggested Backend Folder-Level Architecture

```text
server/
├── controllers/
│   └── trip.controller.js
├── routes/
│   └── trip.routes.js
├── models/
│   ├── Trip.js
│   ├── Destination.js
│   └── User.js
├── services/
│   ├── optimizer.service.js
│   ├── scoring.service.js
│   ├── costEstimator.service.js
│   ├── route.service.js
│   ├── stay.service.js
│   └── aiPlanner.service.js
├── validators/
│   └── trip.validator.js
├── data/
│   ├── attractions/
│   ├── stays/
│   └── routes/
├── utils/
│   ├── constants.js
│   └── helpers.js
├── app.js
└── server.js
```

---

## 7. Suggested Frontend Folder-Level Architecture

```text
client/
├── src/
│   ├── components/
│   │   ├── PlannerForm.jsx
│   │   ├── ItineraryCard.jsx
│   │   ├── DayPlanCard.jsx
│   │   ├── StaySuggestionCard.jsx
│   │   ├── CostBreakdownCard.jsx
│   │   └── RouteSuggestionCard.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── PlannerPage.jsx
│   │   ├── ResultsPage.jsx
│   │   └── SavedTripsPage.jsx
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   ├── formatters.js
│   │   └── constants.js
│   ├── hooks/
│   │   └── useTripPlanner.js
│   ├── App.jsx
│   └── main.jsx
```

---

## 8. Data Design

### Trip Request Schema
```json
{
  "source": "Bangalore",
  "destination": "Goa",
  "budget": 25000,
  "duration": 4,
  "travelers": 2,
  "travelStyle": "balanced",
  "preferences": ["beaches", "food", "nightlife"],
  "accommodationType": "hotel",
  "transportPreference": "balanced",
  "createdAt": "timestamp"
}
```

### Trip Result Schema
```json
{
  "tripId": "uuid_or_object_id",
  "totalEstimatedCost": 23800,
  "budgetRemaining": 1200,
  "selectedStay": {
    "name": "Sea View Hotel",
    "area": "North Goa",
    "pricePerNight": 2200
  },
  "routePlan": [],
  "days": [],
  "aiSummary": "Readable generated itinerary",
  "generatedAt": "timestamp"
}
```

### Attraction Schema
```json
{
  "name": "Baga Beach",
  "category": ["beach", "nightlife"],
  "entryCost": 0,
  "avgVisitHours": 3,
  "area": "North Goa",
  "rating": 4.5,
  "bestTime": "evening"
}
```

### Stay Schema
```json
{
  "name": "Sea View Hotel",
  "type": "hotel",
  "area": "North Goa",
  "pricePerNight": 2200,
  "rating": 4.2,
  "amenities": ["wifi", "breakfast"]
}
```

---

## 9. API Architecture

### POST `/api/trips/plan`
Purpose:
- generate optimized travel itinerary

### GET `/api/destinations`
Purpose:
- list supported destinations

### GET `/api/places/:destination`
Purpose:
- fetch places for destination

### GET `/api/stays/:destination`
Purpose:
- fetch stay options

### GET `/api/trips/:id`
Purpose:
- fetch saved trip plan

### POST `/api/trips/save`
Purpose:
- persist trip

---

## 10. Sequence Flow

```text
User submits trip form
        |
        v
Frontend sends POST /api/trips/plan
        |
        v
Backend validates request
        |
        v
Optimizer fetches destination data
        |
        v
Filtering + scoring + itinerary assembly
        |
        v
Cost estimation + validation
        |
        v
AI summary generation
        |
        v
Response returned to frontend
        |
        v
Frontend renders itinerary + costs + stays + routes
```

---

## 11. Non-Functional Design Goals

### Scalability
- keep optimizer as independent service
- support more destinations easily
- support future API integrations

### Maintainability
- clean layered structure
- isolated business logic
- reusable UI components

### Testability
- optimizer must be deterministic
- scoring functions should be unit-testable
- validators should be separately testable

### Usability
- simple form UX
- clear output cards
- understandable recommendations
- helpful warnings and trade-offs

---

## 12. Future Architecture Enhancements
Later the system can grow into:

### A. Real-Time API Integrations
- Google Maps / Mapbox
- hotel pricing APIs
- flight/train APIs
- weather APIs

### B. Advanced Optimization
- graph-based route optimization
- knapsack-style budget optimization
- itinerary alternatives
- multi-city planning

### C. AI Enhancements
- conversational planner chatbot
- explanation engine
- personalized recommendation memory
- trip plan regeneration with feedback

### D. User Features
- authentication
- save and compare trips
- export to PDF
- collaborative group planning

---

## 13. Risks and Mitigations

### Risk 1: LLM hallucination
**Mitigation:** Use AI only after structured itinerary is generated.

### Risk 2: Over-complex optimization early
**Mitigation:** Start with rule-based optimizer and scoring engine.

### Risk 3: Poor real-world data availability
**Mitigation:** Use curated mock datasets first.

### Risk 4: Budget estimation inaccuracies
**Mitigation:** Show estimated ranges and assumptions.

---

## 14. MVP Architecture Summary
For MVP, implement:
- React frontend
- Express backend
- mock travel datasets
- constraint optimizer
- itinerary response page
- optional AI summary

This is enough for a strong demo and project submission.

---

## 15. Final Architecture Principle
The system should always follow this order:

**Structured optimization first -> AI explanation second**

That ensures:
- reliability
- explainability
- testability
- good demo quality

This principle should guide the complete implementation.
