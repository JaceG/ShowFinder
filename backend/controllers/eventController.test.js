// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const Event = require('../models/Event');
const User = require('../models/User');
const { unsaveEvent } = require('./eventController');

test('unsaving a show only changes your own list', async (t) => {
	t.mock.method(console, 'log', () => {});
	const user = { savedEvents: ['show-1', 'show-2'], save: t.mock.fn() };
	t.mock.method(User, 'findById', async () => user);
	t.mock.method(Event, 'findOne', async () => ({ _id: 'show-1' }));
	const deleted = t.mock.method(Event, 'findOneAndDelete', async () => null);
	const res = { json: t.mock.fn() };
	const next = t.mock.fn();

	await unsaveEvent(
		{ params: { eventId: 'tm-1' }, user: { id: 'me' } },
		res,
		next
	);

	assert.deepEqual(user.savedEvents, ['show-2']);
	assert.equal(user.save.mock.callCount(), 1);
	assert.equal(res.json.mock.callCount(), 1);
	assert.equal(next.mock.callCount(), 0);
	// Everyone who saved the show shares its record.
	assert.equal(deleted.mock.callCount(), 0);
});
