// ============================================================
// trip.controller.js — Handles /api/trips/plan and /api/trips/save
// ============================================================

const { validateTripRequest } = require('../validators/trip.validator');
const { optimizeTrip } = require('../services/optimizer.service');
const { generateAISummary } = require('../services/aiPlanner.service');

/**
 * POST /api/trips/plan
 * Main endpoint: validate → optimize → AI summary → respond
 */
async function planTrip(req, res) {
  try {
    // Step 1: Validate
    const validation = validateTripRequest(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const inputs = validation.sanitized;
    console.log(`\n[Plan] ${inputs.source} → ${inputs.destination} | ${inputs.duration}d | ₹${inputs.budget} | ${inputs.travelers} traveler(s)`);

    // Step 2: Run optimizer
    const itinerary = await optimizeTrip(inputs);

    // Attach budget from inputs so AI service always has it (optimizer doesn't echo it back)
    itinerary.budget = inputs.budget;

    // Step 3: Generate AI summary using HuggingFace
    const { isHFConfigured } = require('../services/aiPlanner.service');
    console.log(`[Plan] AI summary: ${isHFConfigured() ? 'HuggingFace LLM ✓' : 'fallback (no API key)'}`);
    const aiSummary = await generateAISummary(itinerary);

    // Step 4: Compose final response
    const result = {
      ...itinerary,
      aiSummary,
      request: inputs,
    };

    console.log(`[Plan] ✓ Generated itinerary — ₹${itinerary.totalEstimatedCost} / ₹${itinerary.budget || inputs.budget} budget`);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error('[Plan Error]', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate itinerary. Please try again.',
    });
  }
}

/**
 * GET /api/trips/destinations
 * Returns list of supported destinations
 */
function getDestinations(req, res) {
  const { SUPPORTED_DESTINATIONS } = require('../utils/constants');
  const destinationDetails = [
    { id: 'goa', name: 'Goa', state: 'Goa', description: 'Sun, beaches, and legendary nightlife', emoji: '🏖️', avgDailyBudget: 2500 },
    { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', description: 'The Pink City of palaces and desert vibes', emoji: '🏰', avgDailyBudget: 2000 },
    { id: 'manali', name: 'Manali', state: 'Himachal Pradesh', description: 'Snow-capped adventures in the Himalayas', emoji: '🏔️', avgDailyBudget: 2200 },
    { id: 'kerala', name: 'Kerala', state: 'Kerala', description: 'Backwaters, tea gardens, and Ayurvedic bliss', emoji: '🌿', avgDailyBudget: 2800 },
    { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', description: 'The city of dreams — never sleeps', emoji: '🌆', avgDailyBudget: 3000 },
  ];

  return res.json({
    success: true,
    data: destinationDetails,
  });
}

module.exports = { planTrip, getDestinations };
