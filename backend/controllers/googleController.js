const axios = require('axios');
const config = require('../config/config');
const { showStart, openAt } = require('../utils/openingHours');

const searchYouTube = async (req, res) => {
	try {
		const { q } = req.query;

		if (!q) {
			return res.status(400).json({ error: 'Search query is required' });
		}

		if (!config.google.apiKey) {
			console.error('Google API key is missing');
			return res
				.status(500)
				.json({ error: 'Google API key is not configured' });
		}

		console.log('Searching YouTube for:', q);

		const response = await axios.get(
			'https://www.googleapis.com/youtube/v3/search',
			{
				params: {
					part: 'snippet',
					maxResults: 3,
					q: `${q} live performance`,
					type: 'video',
					key: config.google.apiKey,
				},
			}
		);

		console.log('YouTube API response status:', response.status);

		const videos = response.data.items.map((item) => ({
			id: item.id.videoId,
			title: item.snippet.title,
			thumbnail: item.snippet.thumbnails.high.url,
		}));

		console.log('Found videos:', videos.length);
		res.json({ videos });
	} catch (error) {
		console.error(
			'YouTube API Error:',
			error.response?.data || error.message
		);
		res.status(500).json({
			error: 'Failed to fetch YouTube videos',
			details: error.response?.data || error.message,
		});
	}
};

const PRICES = {
	PRICE_LEVEL_INEXPENSIVE: '$',
	PRICE_LEVEL_MODERATE: '$$',
	PRICE_LEVEL_EXPENSIVE: '$$$',
	PRICE_LEVEL_VERY_EXPENSIVE: '$$$$',
};

// Each request is billed by the priciest field here, so add to it with care.
const PLACE_FIELDS = [
	'id',
	'displayName',
	'businessStatus',
	'primaryType',
	'primaryTypeDisplayName',
	'types',
	'shortFormattedAddress',
	'googleMapsUri',
	'rating',
	'userRatingCount',
	'priceLevel',
	'regularOpeningHours.periods',
]
	.map((field) => `places.${field}`)
	.join(',');

// Restaurants near a venue, split into those open two hours before the show
// and those still open three hours after it starts. Google's terms don't let
// us store these results, so nothing is cached.
const nearbyRestaurants = async (req, res) => {
	const { lat, lon, date, time } = req.query;
	const latitude = parseFloat(lat);
	const longitude = parseFloat(lon);
	if (
		!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) ||
		!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
		!/^\d{2}:\d{2}/.test(time)
	) {
		return res.status(400).json({
			error: 'A location, date and time are required',
		});
	}

	try {
		const response = await axios.post(
			'https://places.googleapis.com/v1/places:searchNearby',
			{
				includedTypes: ['restaurant'],
				// Google tags these as restaurants too when they serve food.
				excludedPrimaryTypes: [
					'hotel',
					'store',
					'convenience_store',
					'gas_station',
				],
				locationRestriction: {
					circle: { center: { latitude, longitude }, radius: 800 },
				},
			},
			{
				headers: {
					'X-Goog-Api-Key': config.apis.google,
					'X-Goog-FieldMask': PLACE_FIELDS,
				},
			}
		);

		const places = (response.data.places || []).filter(
			(place) => place.businessStatus === 'OPERATIONAL'
		);
		const openDuring = (list, when) =>
			list.flatMap((place) => {
				const open = openAt(place.regularOpeningHours?.periods, when);
				if (!open) return [];
				return {
					id: place.id,
					name: place.displayName?.text,
					rating: place.rating,
					ratingCount: place.userRatingCount,
					price: PRICES[place.priceLevel],
					cuisine:
						place.primaryType === 'restaurant'
							? undefined
							: place.primaryTypeDisplayName?.text,
					address: place.shortFormattedAddress,
					url: place.googleMapsUri,
					closes: open.closes,
				};
			});

		// Fast food is fine after a show, but not much of a date beforehand.
		const sitDown = places.filter(
			(place) => !place.types?.includes('fast_food_restaurant')
		);
		const start = showStart(date, time);
		res.json({
			before: openDuring(sitDown, start - 120),
			after: openDuring(places, start + 180),
		});
	} catch (error) {
		console.error(
			'Google Places API Error:',
			error.response?.data || error.message
		);
		res.status(502).json({ error: 'Failed to fetch restaurants' });
	}
};

module.exports = {
	searchYouTube,
	nearbyRestaurants,
};
