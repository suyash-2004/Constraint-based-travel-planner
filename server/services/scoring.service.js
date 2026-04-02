// ============================================================
// scoring.service.js — Scoring functions for the optimizer
// ============================================================

const { SCORE_WEIGHTS, PREFERENCE_MAP } = require('../utils/constants');

/**
 * Expand user-selected preferences to data-level categories
 */
function expandPreferences(preferences) {
  const expanded = new Set();
  preferences.forEach(pref => {
    const cats = PREFERENCE_MAP[pref] || [pref];
    cats.forEach(c => expanded.add(c));
  });
  return Array.from(expanded);
}

/**
 * Score an attraction based on user inputs
 * @returns {number} 0-1 score
 */
function scoreAttraction(attraction, { preferences, budget, duration, travelers, travelStyle }) {
  const expandedPrefs = expandPreferences(preferences);

  // 1. Preference match score (0-1)
  const matchedCategories = attraction.category.filter(cat => expandedPrefs.includes(cat));
  const preferenceScore = expandedPrefs.length > 0
    ? matchedCategories.length / Math.max(expandedPrefs.length, attraction.category.length)
    : 0.5;

  // 2. Cost efficiency score (0-1) — cheaper = more efficient
  const budgetPerPersonPerDay = budget / travelers / duration;
  const activityBudgetPerDay = budgetPerPersonPerDay * 0.15;
  const costScore = attraction.entryCost === 0
    ? 1
    : Math.max(0, 1 - (attraction.entryCost / (activityBudgetPerDay * travelers)));

  // 3. Route efficiency score — simplified (could be graph-based)
  const routeScore = 0.75;

  // 4. Popularity / rating score (0-1)
  const popularityScore = (attraction.rating - 3) / 2; // Maps 3-5 rating to 0-1

  // Weighted final score
  const finalScore =
    SCORE_WEIGHTS.preferenceMatch * preferenceScore +
    SCORE_WEIGHTS.costEfficiency * Math.min(costScore, 1) +
    SCORE_WEIGHTS.routeEfficiency * routeScore +
    SCORE_WEIGHTS.popularity * Math.min(popularityScore, 1);

  return Math.max(0, Math.min(1, finalScore));
}

/**
 * Score a stay option
 * @returns {number} 0-1 score
 */
function scoreStay(stay, { accommodationType, travelStyle, budget, duration, travelers }) {
  const { BUDGET_ALLOCATION, PREFERRED_STAY_TYPES } = require('../utils/constants');

  // Type match score
  const preferred = PREFERRED_STAY_TYPES[travelStyle] || ['hotel'];
  const typeMatchScore = stay.type === accommodationType ? 1.0
    : preferred.includes(stay.type) ? 0.7
    : 0.3;

  // Budget fit score
  const totalStayCost = stay.pricePerNight * duration;
  const stayBudget = budget * BUDGET_ALLOCATION[travelStyle].accommodation;
  const budgetFitScore = totalStayCost <= stayBudget ? 1.0
    : Math.max(0, 1 - ((totalStayCost - stayBudget) / stayBudget));

  // Rating score
  const ratingScore = (stay.rating - 3) / 2;

  return (
    0.4 * typeMatchScore +
    0.35 * budgetFitScore +
    0.25 * Math.min(ratingScore, 1)
  );
}

module.exports = { scoreAttraction, scoreStay, expandPreferences };
