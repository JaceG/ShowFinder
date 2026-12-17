// Lowercase words only, so "Beyoncé!" and "beyonce" compare equal.
const words = (text) =>
	` ${text
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim()} `;

// Spotify always returns its closest guess, so only accept an artist whose
// whole name is in what was searched for.
const findArtist = (artists = [], query) =>
	artists.find(
		({ name }) => words(name).trim() && words(query).includes(words(name))
	);

module.exports = findArtist;
