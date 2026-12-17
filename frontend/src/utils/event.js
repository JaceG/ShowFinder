// Readers for Ticketmaster events, shared by all four designs.

export const GENRES = [
	['all', 'All genres'],
	['rock', 'Rock'],
	['pop', 'Pop'],
	['jazz', 'Jazz'],
	['classical', 'Classical'],
	['r&b', 'R&B'],
	['blues', 'Blues'],
];

// Ticketmaster files shows it can't place under these.
const NOT_GENRES = ['Undefined', 'Other', 'Miscellaneous'];

export const genreName = (event) => {
	const name = event.classifications?.[0]?.genre?.name;
	return NOT_GENRES.includes(name) ? undefined : name;
};

// The headliner, or the show's own name when Ticketmaster lists no artist.
export const artistName = (event) =>
	event._embedded?.attractions?.[0]?.name || event.name;

export const venueOf = (event) => event._embedded?.venues?.[0];

export const venueLine = (event) =>
	[venueOf(event)?.name, venueOf(event)?.city?.name]
		.filter(Boolean)
		.join(', ');

// new Date('2026-12-17') is midnight UTC, which is the day before in the US.
export const parseDay = (localDate) => new Date(`${localDate}T00:00:00`);

export const formatDay = (event) =>
	parseDay(event.dates.start.localDate).toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
	});

// Minutes after midnight, or null when the time hasn't been announced.
export const startMinutes = (event) => {
	const time = event.dates.start.localTime;
	if (!time) return null;
	const [hours, minutes] = time.split(':').map(Number);
	return hours * 60 + minutes;
};

// Minutes after midnight as "7:30 PM".
export const formatClock = (total) => {
	const hour = Math.floor(total / 60);
	const minutes = String(total % 60).padStart(2, '0');
	return `${hour % 12 || 12}:${minutes} ${hour < 12 ? 'AM' : 'PM'}`;
};

export const formatTime = (event) => {
	const start = startMinutes(event);
	return start === null ? 'Time to be announced' : formatClock(start);
};

export const daysUntil = (event, now = new Date()) =>
	Math.round(
		(parseDay(event.dates.start.localDate) -
			new Date(now.getFullYear(), now.getMonth(), now.getDate())) /
			86400000
	);

// "Thu, Dec 17 at 7:00 PM", or "Tonight at 7:00 PM" with relative on.
export const formatWhen = (event, { relative = false, now } = {}) => {
	const days = daysUntil(event, now);
	const start = startMinutes(event);
	let day = formatDay(event);
	if (relative && days === 0) day = start >= 17 * 60 ? 'Tonight' : 'Today';
	else if (relative && days > 0 && days < 7)
		day = parseDay(event.dates.start.localDate).toLocaleDateString('en-US', {
			weekday: 'long',
		});
	return start === null
		? `${day}, time to be announced`
		: `${day} at ${formatTime(event)}`;
};

const dollars = (amount) =>
	amount === 0
		? 'Free'
		: `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;

export const priceFrom = (event) => {
	const min = event.priceRanges?.[0]?.min;
	return min ? dollars(min) : null;
};

export const formatPrice = (event) => {
	const { min, max } = event.priceRanges?.[0] || {};
	if (min == null) return null;
	return max == null || max === min
		? dollars(min)
		: `${dollars(min)} to ${dollars(max)}`;
};

// The smallest photo at least `width` wide, or else the largest there is.
// Ticketmaster's "fallback" images are generic genre stock, so they count as no photo.
export const photoUrl = (event, width) => {
	const photos = (event.images || [])
		.filter((image) => !image.fallback)
		.sort((a, b) => (a.width || 0) - (b.width || 0));
	return (photos.find((image) => image.width >= width) || photos.at(-1))?.url;
};

export const byDate = (a, b) =>
	parseDay(a.dates.start.localDate) - parseDay(b.dates.start.localDate) ||
	(startMinutes(a) ?? 1440) - (startMinutes(b) ?? 1440);

// Puts overlapping shows side by side. `events` must be in start order.
export const assignLanes = (events, blockMinutes) => {
	const laneEnds = [];
	return events.map((event) => {
		const start = startMinutes(event);
		let lane = laneEnds.findIndex((end) => end <= start);
		if (lane === -1) lane = laneEnds.length;
		laneEnds[lane] = start + blockMinutes;
		return { event, start, lane };
	});
};

const countLines = (words, charsPerLine) => {
	let lines = 1;
	let used = 0;
	for (const word of words) {
		if (used && used + 1 + word.length > charsPerLine) {
			lines += 1;
			used = word.length;
		} else used += (used ? 1 : 0) + word.length;
	}
	return lines;
};

// Largest type size at which `name` fits a width x height box (same unit for all).
// shortcut: uses an average character width per typeface, measure text if names ever clip
export const fitSize = (name, { charWidth, lineHeight, width, height }) => {
	const words = name.split(/\s+/);
	const longest = Math.max(...words.map((word) => word.length));
	for (let size = height / lineHeight; size > 6; size -= 0.5) {
		const charsPerLine = width / (size * charWidth);
		if (
			longest <= charsPerLine &&
			countLines(words, charsPerLine) * size * lineHeight <= height
		)
			return size;
	}
	return 6;
};
