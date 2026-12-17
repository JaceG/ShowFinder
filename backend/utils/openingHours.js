// Times are minutes into the week from Sunday midnight, in the venue's own
// time zone. Ticketmaster and Google both use local time, so nothing is converted.
const DAY = 24 * 60;
const WEEK = 7 * DAY;

const weekMinutes = ({ day, hour = 0, minute = 0 }) =>
	day * DAY + hour * 60 + minute;

// date is YYYY-MM-DD, time is HH:MM or HH:MM:SS
const showStart = (date, time) => {
	const [hour, minute] = time.split(':').map(Number);
	const day = new Date(`${date}T00:00:00Z`).getUTCDay();
	return weekMinutes({ day, hour, minute });
};

// null when closed, otherwise { closes } as minutes after midnight,
// with closes: null for places that never close.
const openAt = (periods = [], when) => {
	for (const { open, close } of periods) {
		if (!close) return { closes: null };
		const opens = weekMinutes(open);
		const length = (weekMinutes(close) - opens + WEEK) % WEEK;
		const sinceOpening = (when - opens + 2 * WEEK) % WEEK;
		if (sinceOpening < length) return { closes: weekMinutes(close) % DAY };
	}
	return null;
};

module.exports = { showStart, openAt };
