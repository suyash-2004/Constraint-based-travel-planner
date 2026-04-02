// ============================================================
// constants.js — Global constants for the optimization engine
// ============================================================

const SUPPORTED_DESTINATIONS = ['goa', 'jaipur', 'manali', 'kerala', 'mumbai'];

// Budget allocation ratios by travel style
const BUDGET_ALLOCATION = {
  budget: {
    accommodation: 0.25,
    food: 0.25,
    transport: 0.30,
    activities: 0.15,
    misc: 0.05,
    foodPerPersonPerDay: 400,
  },
  balanced: {
    accommodation: 0.32,
    food: 0.25,
    transport: 0.25,
    activities: 0.13,
    misc: 0.05,
    foodPerPersonPerDay: 700,
  },
  luxury: {
    accommodation: 0.45,
    food: 0.25,
    transport: 0.15,
    activities: 0.12,
    misc: 0.03,
    foodPerPersonPerDay: 1400,
  },
};

// Preferred stay types by travel style
const PREFERRED_STAY_TYPES = {
  budget: ['hostel'],
  balanced: ['hotel', 'apartment'],
  luxury: ['resort', 'hotel'],
};

// Scoring weights for the optimization engine
const SCORE_WEIGHTS = {
  preferenceMatch: 0.35,
  costEfficiency: 0.20,
  routeEfficiency: 0.20,
  popularity: 0.15,
  accommodationFit: 0.10,
};

// Activities per day by duration and style
const MAX_ACTIVITIES_PER_DAY = {
  short: { budget: 3, balanced: 3, luxury: 2 },   // 1-3 days
  medium: { budget: 4, balanced: 3, luxury: 3 },  // 4-6 days
  long: { budget: 4, balanced: 3, luxury: 2 },    // 7+ days
};

// Preference category mapping (user-facing → data categories)
const PREFERENCE_MAP = {
  adventure: ['adventure', 'trekking', 'water_sports', 'snow'],
  beaches: ['beach', 'water_sports'],
  food: ['food'],
  culture: ['culture', 'heritage', 'history', 'art', 'entertainment'],
  nature: ['nature', 'wildlife', 'photography'],
  shopping: ['shopping'],
  relaxation: ['relaxation', 'wellness', 'spa'],
  nightlife: ['nightlife'],
};

module.exports = {
  SUPPORTED_DESTINATIONS,
  BUDGET_ALLOCATION,
  PREFERRED_STAY_TYPES,
  SCORE_WEIGHTS,
  MAX_ACTIVITIES_PER_DAY,
  PREFERENCE_MAP,
};
