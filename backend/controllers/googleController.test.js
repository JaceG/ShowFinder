// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const axios = require('axios');
const { showStart, openAt } = require('../utils/openingHours');
const { nearbyRestaurants } = require('./googleController');

const period = (openDay, openHour, closeDay, closeHour) => ({
	open: { day: openDay, hour: openHour, minute: 0 },
	close: { day: closeDay, hour: closeHour, minute: 0 },
});

test('reads opening hours around midnight and the end of the week', () => {
	const fridayLate = [period(5, 17, 6, 2)];
	const friday = (time) => showStart('2026-12-18', time);
	assert.deepEqual(openAt(fridayLate, friday('18:00:00')), { closes: 120 });
	assert.deepEqual(openAt(fridayLate, friday('23:30') + 60), { closes: 120 });
	assert.equal(openAt(fridayLate, friday('16:59')), null);
	assert.equal(openAt(fridayLate, friday('23:00') + 180), null);

	// Saturday night into Sunday wraps from day 6 to day 0.
	const saturdayLate = [period(6, 17, 0, 3)];
	const saturday = showStart('2026-12-19', '22:00');
	assert.deepEqual(openAt(saturdayLate, saturday + 180), { closes: 180 });
	assert.equal(openAt(saturdayLate, saturday + 360), null);

	const always = [{ open: { day: 0, hour: 0, minute: 0 } }];
	assert.deepEqual(openAt(always, saturday), { closes: null });
	assert.equal(openAt(undefined, saturday), null);
});

const place = (id, extra) => ({
	id,
	displayName: { text: id },
	businessStatus: 'OPERATIONAL',
	...extra,
});

const call = async (t, query, reply) => {
	t.mock.method(console, 'error', () => {});
	const post = t.mock.method(axios, 'post', reply);
	const res = {
		code: 200,
		status(code) {
			this.code = code;
			return this;
		},
		json(body) {
			this.body = body;
		},
	};
	await nearbyRestaurants({ query }, res);
	return { res, post };
};

const friday8pm = {
	lat: '25.77',
	lon: '-80.19',
	date: '2026-12-18',
	time: '20:00:00',
};

test('splits places into before and after the show', async (t) => {
	const { res } = await call(t, friday8pm, async () => ({
		data: {
			places: [
				place('Dinner only', {
					rating: 4.6,
					userRatingCount: 1203,
					priceLevel: 'PRICE_LEVEL_EXPENSIVE',
					primaryTypeDisplayName: { text: 'Italian restaurant' },
					shortFormattedAddress: '1 Main St, Miami',
					googleMapsUri: 'https://maps.google.com/?cid=1',
					regularOpeningHours: { periods: [period(5, 17, 5, 22)] },
				}),
				place('Late', {
					regularOpeningHours: { periods: [period(5, 17, 6, 2)] },
				}),
				place('Burgers', {
					// As Google lists Burger King: only `types` says fast food.
					primaryType: 'restaurant',
					primaryTypeDisplayName: { text: 'Restaurant' },
					types: ['fast_food_restaurant', 'restaurant'],
					regularOpeningHours: { periods: [period(5, 10, 6, 4)] },
				}),
				place('Gone', { businessStatus: 'CLOSED_PERMANENTLY' }),
				place('No hours'),
			],
		},
	}));
	const names = (list) => list.map(({ name }) => name);
	assert.deepEqual(names(res.body.before), ['Dinner only', 'Late']);
	assert.deepEqual(names(res.body.after), ['Late', 'Burgers']);
	assert.equal(res.body.after[0].closes, 120);
	assert.equal(res.body.after[1].cuisine, undefined);
	assert.deepEqual(res.body.before[0], {
		id: 'Dinner only',
		name: 'Dinner only',
		rating: 4.6,
		ratingCount: 1203,
		price: '$$$',
		cuisine: 'Italian restaurant',
		address: '1 Main St, Miami',
		url: 'https://maps.google.com/?cid=1',
		closes: 1320,
	});
});

test('handles bad input, no results and a failed lookup', async (t) => {
	const bad = await call(t, { ...friday8pm, lat: 'abc' }, async () => ({}));
	assert.equal(bad.res.code, 400);
	assert.equal(bad.post.mock.callCount(), 0);

	const none = await call(t, friday8pm, async () => ({ data: {} }));
	assert.deepEqual(none.res.body, { before: [], after: [] });

	const failed = await call(t, friday8pm, async () => {
		throw new Error('API key expired');
	});
	assert.equal(failed.res.code, 502);
});
