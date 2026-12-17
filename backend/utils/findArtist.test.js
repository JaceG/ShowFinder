// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const findArtist = require('./findArtist');

const find = (names, query) =>
	findArtist(
		names.map((name) => ({ name })),
		query
	)?.name;

test('accepts an artist named in the show', () => {
	assert.equal(find(['Helen 55'], 'Helen 55, Sana, and foureyes'), 'Helen 55');
	assert.equal(find(['DJ mEL'], 'DJ Mel'), 'DJ mEL');
	assert.equal(find(['Beyoncé'], 'BEYONCE - World Tour'), 'Beyoncé');
	assert.equal(find(['Other', 'Ryan Castro'], 'Ryan Castro'), 'Ryan Castro');
});

test('rejects a guess', () => {
	assert.equal(find(['Burl Ives'], "Horsin' Around the Xmas Tree"), undefined);
	assert.equal(find(['House Of Pain'], 'House of Heavy in Miami'), undefined);
	assert.equal(find(['Eric Mar'], 'Eric Marienthal'), undefined);
	assert.equal(find(['!!!'], 'Anything'), undefined);
	assert.equal(findArtist(undefined, 'Anything'), undefined);
});
