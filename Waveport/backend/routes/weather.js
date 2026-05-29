// weather.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Mock weather data (integrate OpenWeatherMap API in production)
router.get('/', async (req, res) => {
  const { lat = 13.3409, lon = 74.7421 } = req.query; // Udupi default
  try {
    const weatherData = {
      location: 'Arabian Sea - Udupi Coast',
      temperature: 28 + Math.random() * 5,
      humidity: 75 + Math.random() * 10,
      windSpeed: 15 + Math.random() * 20,
      windDirection: 'SW',
      waveHeight: 1.2 + Math.random() * 0.8,
      seaCondition: ['Calm', 'Moderate', 'Rough'][Math.floor(Math.random() * 2)],
      visibility: '8-10 km',
      pressure: 1010 + Math.random() * 10,
      forecast: [
        { day: 'Today', condition: 'Partly Cloudy', high: 32, low: 26, rain: 20 },
        { day: 'Tomorrow', condition: 'Sunny', high: 34, low: 27, rain: 5 },
        { day: 'Day 3', condition: 'Cloudy', high: 30, low: 25, rain: 40 },
        { day: 'Day 4', condition: 'Rain', high: 28, low: 24, rain: 80 },
        { day: 'Day 5', condition: 'Sunny', high: 33, low: 27, rain: 10 }
      ],
      alerts: [],
      safeForFishing: true,
      lastUpdated: new Date()
    };

    if (weatherData.windSpeed > 30 || weatherData.waveHeight > 2.5) {
      weatherData.alerts.push({ type: 'warning', message: 'High winds and rough seas. Avoid fishing.' });
      weatherData.safeForFishing = false;
    }

    res.json({ success: true, weather: weatherData });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Weather data unavailable.' });
  }
});

router.post('/subscribe', protect, async (req, res) => {
  const User = require('../models/User');
  await User.findByIdAndUpdate(req.user._id, { subscribedAlerts: true, weatherAlerts: true });
  res.json({ success: true, message: 'Subscribed to weather alerts!' });
});

module.exports = router;
