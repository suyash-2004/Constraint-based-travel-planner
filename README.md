# 🚀 Celestial Voyager — Constraint-Based Travel Planner

An AI-powered full-stack travel planning application that generates optimized day-by-day itineraries based on your budget, duration, preferences, and travel style.

## ✨ Features

- **Constraint-based Optimizer**: 5-phase pipeline (filter → score → assemble → validate → summarize)
- **HuggingFace AI Summaries**: Mistral-7B generates natural-language trip narratives
- **Appwrite Database**: Save and retrieve trip plans
- **Stunning UI**: Celestial Voyager design system — glassmorphism, Space Grotesk typography, teal/purple palette
- **Rich Mock Data**: 5 destinations — Goa, Jaipur, Manali, Kerala, Mumbai

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS, React Router |
| State | Zustand |
| Backend | Node.js + Express |
| Database | Appwrite (saved trips) |
| AI | HuggingFace Inference API (Mistral-7B-Instruct) |

## 📁 Project Structure

```
constraint-travel-planner/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
├── frontend/        # Original design reference files
└── README.md
```

## 🚀 Quick Start

### 1. Install dependencies

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure environment variables

**server/.env** — fill in:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
HUGGINGFACE_API_KEY=hf_YOUR_KEY_HERE
APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
APPWRITE_PROJECT_ID=69ce00f300192c6b8939
APPWRITE_API_KEY=YOUR_APPWRITE_SERVER_API_KEY
APPWRITE_DATABASE_ID=YOUR_DATABASE_ID
APPWRITE_TRIP_REQUESTS_COLLECTION_ID=YOUR_COLLECTION_ID
APPWRITE_SAVED_TRIPS_COLLECTION_ID=YOUR_COLLECTION_ID
```

**client/.env** — fill in:
```env
VITE_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=69ce00f300192c6b8939
VITE_APPWRITE_DATABASE_ID=YOUR_DATABASE_ID
VITE_APPWRITE_SAVED_TRIPS_COLLECTION_ID=YOUR_COLLECTION_ID
VITE_APPWRITE_TRIP_REQUESTS_COLLECTION_ID=YOUR_COLLECTION_ID
VITE_APPWRITE_DESTINATIONS_COLLECTION_ID=YOUR_COLLECTION_ID
```

### 3. Run development servers

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

Open **http://localhost:5173**

## 🎯 API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/trips/plan` | Generate optimized itinerary |
| `GET` | `/api/destinations` | List supported destinations |
| `GET` | `/api/health` | Health check |

### POST /api/trips/plan

**Request:**
```json
{
  "source": "Bangalore",
  "destination": "goa",
  "budget": 25000,
  "duration": 4,
  "travelers": 2,
  "travelStyle": "balanced",
  "preferences": ["beaches", "food", "nightlife"],
  "accommodationType": "hotel",
  "transportPreference": "balanced"
}
```

## 🤖 HuggingFace Setup

1. Sign up at [huggingface.co](https://huggingface.co)
2. Go to **Settings → Access Tokens**
3. Create a token with **Inference** permissions
4. Add to `server/.env`: `HUGGINGFACE_API_KEY=hf_xxxx`

> The app works without the key — it uses a smart fallback summary generator.

## 🗃️ Appwrite Setup

1. Create a project at [cloud.appwrite.io](https://cloud.appwrite.io)
2. Create a database
3. Create collections with the schema from `appwrite_schema.md`
4. Generate a server API key in **Settings → API Keys**
5. Fill in all IDs in both `.env` files

## 🌍 Supported Destinations

| Destination | State | Highlights |
|---|---|---|
| Goa | Goa | Beaches, Nightlife, Portuguese Heritage |
| Jaipur | Rajasthan | Forts, Culture, Street Food |
| Manali | Himachal Pradesh | Snow, Adventure, Trekking |
| Kerala | Kerala | Backwaters, Tea Gardens, Ayurveda |
| Mumbai | Maharashtra | Urban Culture, Nightlife, Heritage |

## 🔮 Future Enhancements

- [ ] User authentication (Appwrite Auth)
- [ ] Save & compare multiple trips
- [ ] Mapbox route visualization
- [ ] PDF export
- [ ] Real travel API integrations (Amadeus, Google Places)
- [ ] Multi-city itineraries
- [ ] Weather-aware planning
