// ============================================================
// optimizer.service.js — Core 5-phase optimization engine
// ============================================================

const attractionsData = require('../data/attractions.json');
const staysData = require('../data/stays.json');
const routesData = require('../data/routes.json');
const { scoreAttraction, scoreStay, expandPreferences } = require('./scoring.service');
const {
  BUDGET_ALLOCATION,
  PREFERRED_STAY_TYPES,
  MAX_ACTIVITIES_PER_DAY,
  PREFERENCE_MAP,
} = require('../utils/constants');

// ── Phase 1: Candidate Filtering ────────────────────────────
function filterAttractions(allAttractions, { preferences, budget, duration, travelers }) {
  const expandedPrefs = expandPreferences(preferences);
  const budgetPerPersonPerDay = budget / travelers / duration;

  return allAttractions.filter(attraction => {
    // Must match at least one preference category
    const hasPreferenceMatch = attraction.category.some(cat => expandedPrefs.includes(cat));
    // Entry cost must be affordable (not more than 20% of per-person daily budget)
    const isAffordable = attraction.entryCost <= budgetPerPersonPerDay * travelers * 0.25;
    return hasPreferenceMatch && isAffordable;
  });
}

function filterStays(allStays, { accommodationType, travelStyle, budget, duration, travelers }) {
  const stayBudget = budget * BUDGET_ALLOCATION[travelStyle].accommodation;
  const rooms = travelers <= 2 ? 1 : Math.ceil(travelers / 2);

  return allStays.filter(stay => {
    const totalStayCost = stay.pricePerNight * duration * rooms;
    // Filter out stays that blow more than 80% over budget allocation
    return totalStayCost <= stayBudget * 1.8;
  });
}

// ── Phase 2: Scoring ─────────────────────────────────────────
function scoreCandidates(attractions, stays, inputs) {
  const scoredAttractions = attractions.map(attr => ({
    ...attr,
    score: scoreAttraction(attr, inputs),
  })).sort((a, b) => b.score - a.score);

  const scoredStays = stays.map(stay => ({
    ...stay,
    score: scoreStay(stay, inputs),
  })).sort((a, b) => b.score - a.score);

  return { scoredAttractions, scoredStays };
}

// ── Phase 3: Itinerary Assembly ──────────────────────────────
function assembleItinerary(scoredAttractions, scoredStay, transportOption, inputs) {
  const { duration, travelStyle, travelers } = inputs;

  // Determine activities per day
  const lengthBucket = duration <= 3 ? 'short' : duration <= 6 ? 'medium' : 'long';
  const activitiesPerDay = MAX_ACTIVITIES_PER_DAY[lengthBucket][travelStyle];
  const foodPerDay = BUDGET_ALLOCATION[travelStyle].foodPerPersonPerDay * travelers;

  const days = [];
  let activityIndex = 0;

  const timeSlots = {
    morning: '09:00 AM',
    afternoon: '01:00 PM',
    evening: '05:00 PM',
    anytime: '11:00 AM',
  };

  for (let d = 1; d <= duration; d++) {
    const isFirstDay = d === 1;
    const isLastDay = d === duration;

    // Fewer activities on travel days
    const dayActivitiesCount = (isFirstDay || isLastDay) ? Math.max(1, activitiesPerDay - 1) : activitiesPerDay;
    const dayActivities = scoredAttractions.slice(activityIndex, activityIndex + dayActivitiesCount);
    activityIndex += dayActivitiesCount;

    const activitiesCost = dayActivities.reduce((sum, a) => sum + (a.entryCost * travelers), 0);

    let dayCost = activitiesCost + foodPerDay;
    if (isFirstDay) dayCost += transportOption.cost * travelers;
    // Return transport charged on last day
    let dayNote = null;
    if (isFirstDay) dayNote = `Arrival day — travel from source city included.`;
    if (isLastDay) dayNote = `Departure day — easier schedule for travel back.`;

    days.push({
      day: d,
      theme: getDayTheme(dayActivities),
      activities: dayActivities.map(a => ({
        id: a.id,
        name: a.name,
        description: a.description,
        category: a.category,
        time: timeSlots[a.bestTime] || timeSlots.anytime,
        duration: `${a.avgVisitHours}h`,
        estimatedCost: a.entryCost * travelers,
        area: a.area,
        rating: a.rating,
      })),
      estimatedDayCost: Math.round(dayCost),
      note: dayNote,
    });
  }

  return days;
}

function getDayTheme(activities) {
  if (!activities.length) return 'Rest Day';
  const categories = activities.flatMap(a => a.category);
  const counts = {};
  categories.forEach(c => counts[c] = (counts[c] || 0) + 1);
  const primaryCat = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  const themeMap = {
    beach: 'Coastal Exploration', nightlife: 'Nightlife & Culture', heritage: 'Heritage & History',
    culture: 'Cultural Immersion', nature: 'Nature & Wildlife', adventure: 'Adventure Day',
    food: 'Food & Flavours', shopping: 'Shopping Spree', relaxation: 'Rest & Rejuvenation',
    trekking: 'Trekking Adventure', water_sports: 'Water Sports Day', snow: 'Snow Adventure',
  };
  return themeMap[primaryCat] || 'Discovery Day';
}

// ── Phase 4: Validation ──────────────────────────────────────
function validateItinerary(days, selectedStay, transportOption, inputs) {
  const { budget, duration, travelers } = inputs;
  const rooms = travelers <= 2 ? 1 : Math.ceil(travelers / 2);

  const accommodationCost = selectedStay.pricePerNight * duration * rooms;
  const transportCost = transportOption.cost * travelers * 2; // round trip
  const activitiesCost = days.reduce((sum, d) => sum + d.activities.reduce((s, a) => s + a.estimatedCost, 0), 0);
  const foodCost = days.reduce((sum, d) => sum + BUDGET_ALLOCATION[inputs.travelStyle].foodPerPersonPerDay * travelers, 0);
  const miscCost = travelers * 500;

  const totalEstimatedCost = accommodationCost + transportCost + activitiesCost + foodCost + miscCost;
  const budgetRemaining = budget - totalEstimatedCost;

  const warnings = [];
  if (budgetRemaining < 0) {
    warnings.push(`⚠️ Estimated cost (₹${totalEstimatedCost.toLocaleString('en-IN')}) slightly exceeds budget. Consider choosing a cheaper accommodation or reducing activities.`);
  }
  if (budgetRemaining > 0 && budgetRemaining < budget * 0.1) {
    warnings.push(`💡 You're cutting it close — only ₹${budgetRemaining.toLocaleString('en-IN')} remaining. Keep an extra buffer for unexpected expenses.`);
  }
  if (duration >= 7) {
    warnings.push(`📅 Long trip detected. We've optimized for 2-3 activities per day to avoid fatigue.`);
  }

  const costBreakdown = {
    accommodation: { amount: Math.round(accommodationCost), label: 'Accommodation', percentage: Math.round(accommodationCost / totalEstimatedCost * 100) },
    transport: { amount: Math.round(transportCost), label: 'Transport', percentage: Math.round(transportCost / totalEstimatedCost * 100) },
    activities: { amount: Math.round(activitiesCost), label: 'Activities & Entry', percentage: Math.round(activitiesCost / totalEstimatedCost * 100) },
    food: { amount: Math.round(foodCost), label: 'Food & Dining', percentage: Math.round(foodCost / totalEstimatedCost * 100) },
    misc: { amount: Math.round(miscCost), label: 'Miscellaneous', percentage: Math.round(miscCost / totalEstimatedCost * 100) },
  };

  return {
    totalEstimatedCost: Math.round(totalEstimatedCost),
    budgetRemaining: Math.round(budgetRemaining),
    costBreakdown,
    warnings,
    isWithinBudget: budgetRemaining >= 0,
  };
}

// ── Main Orchestrator ────────────────────────────────────────
async function optimizeTrip(inputs) {
  const { source, destination, budget, duration, travelers, travelStyle, preferences, accommodationType, transportPreference } = inputs;

  const destKey = destination.toLowerCase();
  const sourceKey = source.toLowerCase();

  // Load data
  const allAttractions = attractionsData[destKey] || [];
  const allStays = staysData[destKey] || [];

  if (!allAttractions.length) throw new Error(`No data available for destination: ${destination}`);

  // Phase 1: Filter
  const filteredAttractions = filterAttractions(allAttractions, inputs);
  const filteredStays = filterStays(allStays, inputs);

  if (!filteredAttractions.length) {
    throw new Error('No attractions found matching your preferences and budget. Try broader preferences.');
  }

  // Phase 2: Score
  const { scoredAttractions, scoredStays } = scoreCandidates(filteredAttractions, filteredStays.length ? filteredStays : allStays, inputs);

  // Select best stay
  const selectedStay = scoredStays[0];

  // Choose transport option
  const routeKey = `${sourceKey}-${destKey}`;
  const reverseRouteKey = `${destKey}-${sourceKey}`;
  const availableRoutes = routesData.routes[routeKey] || routesData.routes[reverseRouteKey] || [];

  let transportOption;
  if (availableRoutes.length === 0) {
    transportOption = { mode: 'flight', cost: 4000, timeMinutes: 90, description: `Estimated flight/transport from ${source} to ${destination}` };
  } else {
    const sorted = availableRoutes.sort((a, b) => {
      if (transportPreference === 'cheapest') return a.cost - b.cost;
      if (transportPreference === 'fastest') return a.timeMinutes - b.timeMinutes;
      // balanced: sort by composite score
      return (a.cost * 0.5 + a.timeMinutes * 5) - (b.cost * 0.5 + b.timeMinutes * 5);
    });
    transportOption = sorted[0];
  }

  // Phase 3: Assemble
  const days = assembleItinerary(scoredAttractions, selectedStay, transportOption, inputs);

  // Phase 4: Validate
  const validation = validateItinerary(days, selectedStay, transportOption, inputs);

  // Route plan
  const rooms = travelers <= 2 ? 1 : Math.ceil(travelers / 2);
  const routePlan = [
    {
      from: source,
      to: destination,
      mode: transportOption.mode,
      cost: transportOption.cost * travelers,
      duration: `${Math.floor(transportOption.timeMinutes / 60)}h ${transportOption.timeMinutes % 60}m`,
      description: transportOption.description,
    },
    {
      from: destination,
      to: source,
      mode: transportOption.mode,
      cost: transportOption.cost * travelers,
      duration: `${Math.floor(transportOption.timeMinutes / 60)}h ${transportOption.timeMinutes % 60}m`,
      description: `Return: ${transportOption.description}`,
    },
  ];

  // Alternative suggestions
  const alternatives = scoredAttractions
    .filter(a => !days.flatMap(d => d.activities).find(act => act.id === a.id))
    .slice(0, 3)
    .map(a => ({ name: a.name, description: a.description, entryCost: a.entryCost * travelers, rating: a.rating }));

  return {
    destination,
    source,
    duration,
    travelers,
    travelStyle,
    days,
    selectedStay: {
      ...selectedStay,
      totalCost: selectedStay.pricePerNight * duration * rooms,
    },
    routePlan,
    ...validation,
    alternativeSuggestions: alternatives,
    transportOption,
    generatedAt: new Date().toISOString(),
  };
}

module.exports = { optimizeTrip };
