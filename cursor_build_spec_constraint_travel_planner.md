# Constraint-Based Travel Planner — Cursor Build Spec

## Project Overview
Build a **Constraint-Based Travel Planner** web application that creates optimized travel itineraries based on:
- **Budget**
- **Duration**
- **Preferences**

The system should generate a practical day-by-day travel plan while respecting hard constraints such as total cost and available time, and also provide smart suggestions for routes and stays.

---

## Core Problem Statement
Users often know:
- how much money they can spend,
- how many days they have,
- what kind of trip they want,

but they struggle to manually plan:
- which places to visit,
- in what order,
- where to stay,
- how to stay within budget,
- how to avoid wasting time in travel.

This project solves that by combining:
1. **Constraint-based optimization**
2. **AI-generated itinerary explanations**
3. **Smart route and stay suggestions**

---

## Product Goal
Create an intelligent trip-planning platform that:
- accepts user constraints,
- filters possible travel options,
- optimizes an itinerary,
- explains the plan in natural language,
- suggests better routes, hotel options, and timing.

---

## Recommended Tech Stack
Use this stack unless a better implementation detail is needed:

### Frontend
- **React.js** with **Vite**
- **Tailwind CSS**
- **Axios**
- **React Router**
- Optional: shadcn/ui for components

### Backend
- **Node.js**
- **Express.js**

### Database
- **MongoDB** with **Mongoose**

### AI / Optimization
- Rule engine + scoring based constraint optimizer first
- Optional AI integration for itinerary narration:
  - OpenAI API or Gemini API
- Do **not** make the app depend completely on LLM output for correctness.
- First produce a structured optimized plan, then use AI to explain/summarize it.

---

## Main User Flow
1. User opens app
2. User enters:
   - source city
   - destination city or region
   - total budget
   - trip duration in days
   - travel preferences
   - travel style
   - number of travelers
3. User submits request
4. Backend:
   - validates inputs
   - fetches candidate attractions / stays / transport options
   - runs constraint-based optimizer
   - builds itinerary
   - optionally generates AI summary
5. Frontend displays:
   - optimized itinerary
   - day-wise plan
   - estimated cost breakdown
   - route suggestions
   - stay suggestions
   - warnings if some constraints are tight

---

## Must-Have Features
### 1. Constraint-Based Optimization
The system must optimize using:
- **Budget constraint**
- **Time/duration constraint**
- preference alignment

Examples:
- reject plans exceeding total budget
- reduce travel hops if duration is short
- prioritize low-cost stays for tight budgets
- prioritize top-rated attractions matching preferences

### 2. AI-Generated Travel Plans
Once the optimized structured itinerary is created, use AI to:
- convert it into a clean natural-language itinerary
- provide why each choice was selected
- give trip tips

Example:
> “Day 1 focuses on nearby attractions to reduce transport cost and fatigue. A budget hotel close to the city center is selected to minimize commute time.”

### 3. Smart Suggestions for Routes and Stays
System should suggest:
- efficient route order
- best area to stay
- budget vs premium hotel options
- transport recommendations

---

## Inputs
The planner must at least support:

### Required Inputs
- **Budget**
- **Duration**
- **Preferences**

### Also Add These Inputs
- Source city
- Destination
- Number of travelers
- Travel style:
  - budget
  - balanced
  - luxury
- Interests:
  - adventure
  - food
  - culture
  - nature
  - shopping
  - relaxation
  - nightlife
- Accommodation preference:
  - hostel
  - hotel
  - resort
  - apartment
- Transport preference:
  - cheapest
  - fastest
  - balanced

---

## Output
The app should produce:
- optimized itinerary
- total estimated cost
- daily cost split
- route sequence
- suggested stays
- trip summary
- warnings / trade-offs

Example output sections:
1. Trip overview
2. Budget breakdown
3. Day-by-day itinerary
4. Stay recommendations
5. Route optimization notes
6. AI explanation
7. Alternative suggestions

---

## Optimization Logic
Build a practical scoring + filtering engine.

### Hard Constraints
These must not be violated:
- total estimated cost <= budget
- total days <= duration
- avoid impossible scheduling overlaps

### Soft Constraints
These influence ranking:
- preference match score
- travel time efficiency
- attraction popularity
- hotel rating
- proximity between points
- user travel style match

### Suggested Planning Algorithm
Implement in phases:

#### Phase 1: Candidate Filtering
Filter attractions, hotels, and routes based on:
- budget suitability
- destination
- timing availability
- category match

#### Phase 2: Scoring
Assign a score to each candidate based on:
- preference match
- cost efficiency
- travel efficiency
- rating/popularity

#### Phase 3: Itinerary Assembly
Build a day-by-day plan:
- cluster nearby attractions on same day
- insert meals/rest buffers
- assign stay
- keep travel realistic

#### Phase 4: Validation
Check:
- budget overflow
- time overflow
- too many attractions per day
- route inefficiency

#### Phase 5: AI Explanation
Convert structured itinerary into readable travel plan.

---

## Suggested Data Models

### User Trip Request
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
  "transportPreference": "balanced"
}
```

### Attraction
```json
{
  "name": "Baga Beach",
  "category": ["beach", "nightlife"],
  "entryCost": 0,
  "avgVisitHours": 3,
  "locationArea": "North Goa",
  "rating": 4.5,
  "bestTime": "evening"
}
```

### Stay
```json
{
  "name": "Sea View Hotel",
  "type": "hotel",
  "area": "North Goa",
  "pricePerNight": 2200,
  "rating": 4.2
}
```

### Transport
```json
{
  "from": "Airport",
  "to": "Baga Beach",
  "mode": "cab",
  "cost": 800,
  "timeMinutes": 50
}
```

---

## Pages to Build

### 1. Landing Page
- hero section
- project intro
- CTA to start planning

### 2. Planner Form Page
- form for trip inputs
- validation
- preference selection chips
- budget slider if useful

### 3. Results Page
- itinerary card
- budget breakdown
- day-wise timeline
- hotel/stay suggestions
- route suggestion cards
- AI summary panel

### 4. Saved Trips Page (optional)
- list previous trip plans
- reopen and compare

---

## Backend API Design

### POST /api/trips/plan
Accept trip constraints and return optimized itinerary.

#### Request body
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
  "transportPreference": "balanced"
}
```

#### Response body
```json
{
  "success": true,
  "data": {
    "totalEstimatedCost": 23800,
    "budgetRemaining": 1200,
    "staySuggestion": {
      "name": "Sea View Hotel",
      "area": "North Goa",
      "pricePerNight": 2200
    },
    "days": [
      {
        "day": 1,
        "activities": [
          "Check-in",
          "Lunch nearby",
          "Baga Beach",
          "Evening market"
        ],
        "estimatedCost": 5200
      }
    ],
    "aiSummary": "Your trip is optimized for a balanced experience within your budget."
  }
}
```

### GET /api/places/:destination
Return attractions for a destination

### GET /api/stays/:destination
Return stay options

### GET /api/routes
Return transport/route estimates

---

## Folder Structure
```bash
constraint-travel-planner/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── hooks/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── services/
│   │   ├── optimizer.service.js
│   │   ├── aiPlanner.service.js
│   │   └── costEstimator.service.js
│   ├── utils/
│   ├── data/
│   ├── app.js
│   └── server.js
│
├── README.md
└── docs/
```

---

## Important Engineering Notes for Cursor
Please follow these rules while building:

1. Start with a working MVP first.
2. Use **mock dataset** initially for attractions, stays, and routes.
3. Keep optimization deterministic and testable.
4. AI text generation should be optional fallback enhancement, not core logic.
5. Maintain clean separation:
   - frontend UI
   - backend API
   - optimization logic
   - AI explanation layer
6. Add meaningful comments in complex optimizer logic.
7. Use reusable components.
8. Make UI clean and modern.
9. Add empty/loading/error states.
10. Make result cards visually strong for demo/project presentation.

---

## MVP Scope
Build these first:
- planner form
- backend route for planning
- mock data for one or two destinations
- optimization engine
- results page
- itinerary output

Then add:
- AI summary
- saved trips
- alternative itinerary suggestions
- compare plans

---

## Sample Optimization Rules
Use these practical rules:
- If budget is low, prefer free/low-cost attractions first
- If duration is short, reduce number of locations per day
- If preference includes food, include food streets / famous cafes
- If preference includes adventure, prioritize adventure spots
- If hotel cost is too high, suggest alternative area
- If commute is long, cluster nearby attractions
- If route is inefficient, reorder activities

---

## UI Suggestions
Keep design modern:
- travel theme
- cards
- soft gradients
- day timeline layout
- budget progress bar
- badges for preferences
- route map placeholder section

---

## Nice-to-Have Features
- alternative itinerary generation
- downloadable PDF plan
- favorite/saved trips
- map integration
- weather-aware suggestion layer
- local food recommendations
- budget breakdown charts

---

## Validation Rules
- budget must be positive
- duration must be at least 1 day
- preferences cannot be empty
- destination required
- travelers minimum 1

---

## Deliverables Cursor Should Generate
1. Fullstack project scaffold
2. Frontend pages and components
3. Backend APIs
4. Mock database/data files
5. Optimization service
6. AI summary integration placeholder
7. README with setup instructions

---

## README Expectations
Cursor should create a README that includes:
- project overview
- features
- tech stack
- setup steps
- environment variables
- API endpoints
- future improvements

---

## Suggested Environment Variables
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
OPENAI_API_KEY=your_openai_api_key
GEMINI_API_KEY=your_gemini_api_key
```

---

## Final Build Instruction to Cursor
Build this as a polished **MERN-style intelligent travel planning application** with clean folder structure, reusable components, mock data, and a working optimization engine. Prioritize functionality, clarity, demo readiness, and clean UI. Start with an MVP that fully works end-to-end before adding advanced AI enhancements.
