const express = require('express');
const router = express.Router();
const { planTrip, getDestinations } = require('../controllers/trip.controller');

// POST /api/trips/plan — Generate optimized itinerary
router.post('/plan', planTrip);

// GET /api/trips/destinations — List supported destinations
router.get('/destinations', getDestinations);

module.exports = router;
