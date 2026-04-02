const express = require('express');
const router = express.Router();
const { getDestinations } = require('../controllers/trip.controller');

// GET /api/destinations — list all supported destinations
router.get('/', getDestinations);

module.exports = router;
