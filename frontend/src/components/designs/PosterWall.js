import { Box, Button, InputBase, Typography } from '@mui/material';
import { SORTS } from '../SearchForm';
import {
	FilterSelect,
	SaveButton,
	SearchStatus,
	ShowName,
	TicketButton,
	showCount,
} from '../ShowParts';
import {
	GENRES,
	fitSize,
	formatDay,
	formatPrice,
	formatTime,
	genreName,
	photoUrl,
	venueOf,
} from '../../utils/event';

// Each genre is printed in its own two inks and its own typeface.
// `overlay` runs the name across the photo; the rest print it above.
// `flipped` means the stock is the darker of the two inks.
const PRINTS = {
	'r&b': { stock: '#F2A81D', ink: '#5A1230', font: 'Shrikhand', charWidth: 0.58, overlay: '#F2A81D' },
	jazz: { stock: '#8FD0C3', ink: '#1C2E5E', font: 'Abril Fatface', charWidth: 0.5 },
	classical: { stock: '#FFFFFF', ink: '#A81C28', font: 'Gloock', charWidth: 0.5 },
	rock: { stock: '#FF5A3C', ink: '#17153B', font: 'League Gothic', charWidth: 0.3, overlay: '#FFE9D6' },
	pop: { stock: '#FFE14A', ink: '#A90A5A', font: 'Bagel Fat One', charWidth: 0.56 },
	blues: { stock: '#2746B5', ink: '#FFF1CF', font: 'Alfa Slab One', charWidth: 0.64, flipped: true },
};

// Ticketmaster has far more genres than six prints.
const SAME_PRINT = {
	'hip-hop/rap': 'r&b',
	latin: 'r&b',
	reggae: 'jazz',
	world: 'jazz',
	'new age': 'classical',
	alternative: 'rock',
	metal: 'rock',
	'dance/electronic': 'pop',
};

const printFor = (genre = '') =>
	PRINTS[genre.toLowerCase()] ||
	PRINTS[SAME_PRINT[genre.toLowerCase()]] ||
	PRINTS.blues;

// Turns any photo into a two-ink halftone, live, with CSS only:
// photo + dot screen at half strength, then heavy contrast, then the two inks blended over.
export function Halftone({ src, genre, sx }) {
	const { stock, ink, flipped } = printFor(genre);
	const [dark, light] = flipped ? [stock, ink] : [ink, stock];
	const fill = { position: 'absolute', inset: 0 };

	return (
		<Box
			sx={{
				position: 'relative',
				isolation: 'isolate',
				overflow: 'hidden',
				bgcolor: light,
				'&::after': {
					...fill,
					content: '""',
					bgcolor: dark,
					mixBlendMode: 'lighten',
				},
				...sx,
			}}>
			<Box
				sx={{
					...fill,
					overflow: 'hidden',
					mixBlendMode: 'multiply',
					filter: 'grayscale(1) contrast(7)',
					'&::after': {
						content: '""',
						position: 'absolute',
						inset: '-50%',
						transform: 'rotate(35deg)',
						background:
							'radial-gradient(circle, #000, #fff) 0 0 / 4px 4px',
						opacity: 0.5,
					},
				}}>
				<Box
					component='img'
					src={src}
					alt=''
					loading='lazy'
					sx={{
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						filter: 'brightness(1.3)',
					}}
				/>
			</Box>
		</Box>
	);
}

export function PosterCard({ event, saved, onSaveToggle, onMoreDetails }) {
	const genre = genreName(event);
	const { stock, ink, font, charWidth, overlay } = printFor(genre);
	const photo = photoUrl(event, 640);
	const overPhoto = photo && overlay;
	const lineHeight = 0.95;
	// Sizes are in cqw, so a poster scales as one piece at any column width.
	const size = fitSize(event.name, {
		charWidth,
		lineHeight,
		width: 89,
		height: photo ? 36 : 66,
	});

	const name = (
		<ShowName
			event={event}
			onMoreDetails={onMoreDetails}
			sx={{
				fontFamily: `"${font}", sans-serif`,
				fontSize: `${size}cqw`,
				fontWeight: 400,
				lineHeight,
				...(overPhoto
					? {
							position: 'absolute',
							inset: 'auto 0 0',
							p: '22cqw 5cqw 5cqw',
							color: overlay,
							background: `linear-gradient(transparent, ${ink} 60%)`,
					  }
					: { p: '4.5cqw 5cqw 4cqw' }),
			}}
		/>
	);

	return (
		<Box
			component='article'
			sx={{
				position: 'relative',
				height: '100%',
				containerType: 'inline-size',
				bgcolor: stock,
				color: ink,
				display: 'flex',
				flexDirection: 'column',
			}}>
			<Box
				sx={{
					position: 'relative',
					height: '121cqw',
					display: 'flex',
					flexDirection: 'column',
				}}>
				{!overPhoto && name}
				{photo ? (
					<Halftone src={photo} genre={genre} sx={{ flex: 1, minHeight: 0 }} />
				) : (
					<Box
						sx={{
							flex: 1,
							minHeight: 0,
							bgcolor: ink,
							mask: 'url(/logo512.png) center / contain no-repeat',
						}}
					/>
				)}
				{overPhoto && name}
			</Box>
			<Box
				sx={{
					flex: 1,
					display: 'flex',
					alignItems: 'flex-end',
					justifyContent: 'space-between',
					gap: 1,
					p: '16px 5cqw 20px',
					fontSize: 17,
					fontWeight: 500,
					lineHeight: 1.25,
				}}>
				<Box sx={{ minWidth: 0 }}>
					<Box sx={{ fontSize: 'min(20px, 4.9cqw)', fontWeight: 700 }}>
						{formatDay(event)}, {formatTime(event)}
					</Box>
					<div>{venueOf(event)?.name}</div>
					<div>{formatPrice(event)}</div>
				</Box>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
					<SaveButton
						event={event}
						saved={saved}
						onSaveToggle={onSaveToggle}
					/>
					<TicketButton
						event={event}
						sx={{
							bgcolor: ink,
							color: stock,
							fontSize: 17,
							fontWeight: 700,
							px: 2,
							'&:hover': { bgcolor: ink, textDecoration: 'underline' },
						}}>
						Tickets
					</TicketButton>
				</Box>
			</Box>
		</Box>
	);
}

export function PosterGrid({ children }) {
	return (
		<Box
			sx={{
				display: 'grid',
				gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
				gap: { xs: 2.5, md: 3 },
			}}>
			{children}
		</Box>
	);
}

export function PosterPage({
	events,
	searched,
	cardProps,
	city,
	setCity,
	genreFilter,
	setGenreFilter,
	sortBy,
	setSortBy,
	loading,
	error,
	handleSearch,
}) {
	// The city fills the header, whatever its length.
	const citySize = fitSize(city.trim().replace(/\s/g, '_') || 'City', {
		charWidth: 0.42,
		lineHeight: 1,
		width: 98,
		height: 56,
	});

	return (
		<>
			<Box
				component='form'
				onSubmit={handleSearch}
				sx={{
					bgcolor: 'nav',
					px: { xs: 2.5, md: 6 },
					pb: { xs: 3, md: 5 },
					display: 'grid',
					gridTemplateColumns: {
						xs: 'minmax(0, 1fr)',
						md: 'minmax(0, 1.7fr) minmax(0, 1fr)',
					},
					gap: { xs: 2, md: 8 },
					alignItems: 'end',
				}}>
				<Box sx={{ containerType: 'inline-size' }}>
					<InputBase
						value={city}
						onChange={(e) => setCity(e.target.value)}
						onFocus={(e) => e.target.select()}
						placeholder='City'
						required
						fullWidth
						inputProps={{ 'aria-label': 'City', autoComplete: 'off' }}
						sx={{
							fontFamily: '"League Gothic", sans-serif',
							fontSize: `${citySize}cqw`,
							lineHeight: 1,
							color: 'text.primary',
							borderBottom: '4px solid',
							borderColor: 'rgba(23, 21, 59, 0.3)',
							'&.Mui-focused': { borderColor: 'text.primary' },
							'& input': { p: 0, height: '1.1em' },
							'& input::placeholder': { opacity: 0.45 },
						}}
					/>
				</Box>
				<Box>
					<Typography
						sx={{ fontSize: { xs: 19, md: 24 }, fontWeight: 500, mb: 2.5 }}>
						{events.length > 0
							? `${showCount(events, searched)}. Type over the city to look somewhere else.`
							: 'Type a city to see its posters.'}
					</Typography>
					<Box
						role='group'
						aria-label='Genre'
						sx={{
							display: 'flex',
							flexWrap: { md: 'wrap' },
							overflowX: { xs: 'auto', md: 'visible' },
							gap: 1,
							mx: { xs: -2.5, md: 0 },
							px: { xs: 2.5, md: 0 },
							py: 0.5,
							mb: 2.5,
						}}>
						{GENRES.map(([id, label]) => (
							<Button
								key={id}
								onClick={() => setGenreFilter(id)}
								aria-pressed={genreFilter === id}
								sx={{
									flexShrink: 0,
									gap: 1,
									px: 1.5,
									fontSize: 17,
									bgcolor: genreFilter === id ? 'primary.main' : '#FFFFFF',
									color: genreFilter === id ? '#FFFFFF' : 'text.primary',
									'&:hover': {
										bgcolor: genreFilter === id ? 'primary.main' : '#FFF3BF',
									},
								}}>
								{PRINTS[id] && (
									<Box
										sx={{
											width: 18,
											height: 18,
											bgcolor: PRINTS[id].stock,
											border: '1px solid #17153B',
										}}
									/>
								)}
								{label}
							</Button>
						))}
					</Box>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
						<Button
							type='submit'
							variant='contained'
							disabled={loading}
							sx={{ fontSize: 19, fontWeight: 700, px: 3, py: 1.5 }}>
							{loading ? 'Searching…' : 'Search'}
						</Button>
						<FilterSelect
							label='Sort by'
							value={sortBy}
							onChange={setSortBy}
							options={SORTS.map(([id, label]) => [
								id,
								`Sort by ${label.toLowerCase()}`,
							])}
							sx={{ fontSize: 18, fontWeight: 600 }}
						/>
					</Box>
				</Box>
			</Box>
			<Box sx={{ p: { xs: 2.5, md: 6 }, pt: { md: 5 } }}>
				{(searched || loading || error) && (
					<SearchStatus
						events={events}
						searched={searched}
						loading={loading}
						error={error}
						sx={{ mb: 3, fontWeight: 500 }}
					/>
				)}
				<PosterGrid>
					{events.map((event) => (
						<PosterCard key={event.id} {...cardProps(event)} />
					))}
				</PosterGrid>
			</Box>
		</>
	);
}
