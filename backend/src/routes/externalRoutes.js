import express from 'express';
import {
  getHotels,
  getActivities,
  getRestaurants,
  getWeather,
  getCurrencyExchange
} from '../controllers/externalController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/hotels', protect, getHotels);
router.get('/activities', protect, getActivities);
router.get('/restaurants', protect, getRestaurants);
router.get('/weather', protect, getWeather);
router.get('/currency', protect, getCurrencyExchange);

export default router;
