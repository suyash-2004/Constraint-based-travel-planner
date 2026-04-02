// ============================================================
// trip.validator.js — Input validation for trip planning
// ============================================================

const { SUPPORTED_DESTINATIONS } = require('../utils/constants');

function validateTripRequest(body) {
  const errors = [];
  const { source, destination, budget, duration, travelers, travelStyle, preferences, accommodationType, transportPreference } = body;

  // Required string fields
  if (!source || typeof source !== 'string' || source.trim().length < 2) {
    errors.push('Source city is required (minimum 2 characters).');
  }
  if (!destination || typeof destination !== 'string' || destination.trim().length < 2) {
    errors.push('Destination is required (minimum 2 characters).');
  }

  // Check if destination is supported
  if (destination && !SUPPORTED_DESTINATIONS.includes(destination.toLowerCase())) {
    errors.push(`Destination "${destination}" is not supported yet. Supported: ${SUPPORTED_DESTINATIONS.join(', ')}.`);
  }

  // Budget validation
  const parsedBudget = parseInt(budget);
  if (!budget || isNaN(parsedBudget) || parsedBudget < 1000) {
    errors.push('Budget must be at least ₹1,000.');
  }

  // Duration validation
  const parsedDuration = parseInt(duration);
  if (!duration || isNaN(parsedDuration) || parsedDuration < 1 || parsedDuration > 30) {
    errors.push('Duration must be between 1 and 30 days.');
  }

  // Travelers validation
  const parsedTravelers = parseInt(travelers);
  if (!travelers || isNaN(parsedTravelers) || parsedTravelers < 1 || parsedTravelers > 20) {
    errors.push('Number of travelers must be between 1 and 20.');
  }

  // Travel style
  const validStyles = ['budget', 'balanced', 'luxury'];
  if (!travelStyle || !validStyles.includes(travelStyle)) {
    errors.push(`Travel style must be one of: ${validStyles.join(', ')}.`);
  }

  // Preferences
  if (!preferences || !Array.isArray(preferences) || preferences.length === 0) {
    errors.push('At least one preference must be selected.');
  }

  // Accommodation type
  const validAccom = ['hostel', 'hotel', 'resort', 'apartment'];
  if (!accommodationType || !validAccom.includes(accommodationType)) {
    errors.push(`Accommodation type must be one of: ${validAccom.join(', ')}.`);
  }

  // Transport preference
  const validTransport = ['cheapest', 'fastest', 'balanced'];
  if (!transportPreference || !validTransport.includes(transportPreference)) {
    errors.push(`Transport preference must be one of: ${validTransport.join(', ')}.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: errors.length === 0 ? {
      source: source.trim(),
      destination: destination.trim(),
      budget: parsedBudget,
      duration: parsedDuration,
      travelers: parsedTravelers,
      travelStyle,
      preferences,
      accommodationType,
      transportPreference,
    } : null,
  };
}

module.exports = { validateTripRequest };
