import {
	artistName,
	assignLanes,
	byDate,
	fitSize,
	formatPrice,
	formatWhen,
	genreName,
	photoUrl,
} from './event';

const show = (localDate, localTime, extra) => ({
	dates: { start: { localDate, localTime } },
	...extra,
});
const now = new Date(2026, 11, 17, 10);

test('formats dates in local time', () => {
	const tonight = show('2026-12-17', '19:00:00');
	expect(formatWhen(tonight)).toBe('Thu, Dec 17 at 7:00 PM');
	expect(formatWhen(tonight, { relative: true, now })).toBe(
		'Tonight at 7:00 PM'
	);
	expect(
		formatWhen(show('2026-12-18', '00:30:00'), { relative: true, now })
	).toBe('Friday at 12:30 AM');
	expect(formatWhen(show('2026-12-17'), { relative: true, now })).toBe(
		'Today, time to be announced'
	);
});

test('formats prices', () => {
	const price = (min, max) => formatPrice({ priceRanges: [{ min, max }] });
	expect(price(48, 125)).toBe('$48 to $125');
	expect(price(65, 65)).toBe('$65');
	expect(price(12.5, 20)).toBe('$12.50 to $20');
	expect(price(0, 0)).toBe('Free');
	expect(formatPrice({})).toBeNull();
});

test('picks a real photo of a sensible size', () => {
	const images = [
		{ url: 'big', width: 2048 },
		{ url: 'small', width: 100 },
		{ url: 'mid', width: 1024 },
	];
	expect(photoUrl({ images }, 640)).toBe('mid');
	expect(photoUrl({ images }, 4000)).toBe('big');
	expect(
		photoUrl({ images: [{ url: 'stock', width: 900, fallback: true }] }, 640)
	).toBeUndefined();
	expect(photoUrl({}, 640)).toBeUndefined();
});

test('sorts by day, then time, with unannounced times last', () => {
	const events = [
		show('2026-12-18', '19:00:00'),
		show('2026-12-17'),
		show('2026-12-17', '20:00:00'),
	];
	expect([...events].sort(byDate)).toEqual([events[2], events[1], events[0]]);
});

test('overlapping shows get their own lane and lanes are reused', () => {
	const events = ['19:00:00', '19:30:00', '21:00:00'].map((time) =>
		show('2026-12-17', time)
	);
	expect(assignLanes(events, 85).map(({ lane }) => lane)).toEqual([0, 1, 0]);
});

test('type shrinks until the name fits', () => {
	const box = { charWidth: 0.5, lineHeight: 1, width: 90, height: 36 };
	expect(fitSize('Night Ferry', box)).toBe(18);
	expect(fitSize('Internationalization', box)).toBeLessThanOrEqual(9);
	expect(fitSize('a '.repeat(400).trim(), box)).toBe(6);
});

test('reads the genre and headliner', () => {
	const genre = (name) =>
		genreName({ classifications: [{ genre: { name } }] });
	expect(genre('Jazz')).toBe('Jazz');
	expect(genre('Undefined')).toBeUndefined();
	const event = { name: 'A Tour', _embedded: { attractions: [{ name: 'A' }] } };
	expect(artistName(event)).toBe('A');
	expect(artistName({ name: 'A Tour' })).toBe('A Tour');
});
