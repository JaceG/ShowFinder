import { useEffect, useState } from 'react';
import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	CircularProgress,
	Link,
	ToggleButton,
	ToggleButtonGroup,
	Typography,
} from '@mui/material';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import { getRestaurants } from '../api/googleApi';
import { formatClock, startMinutes, venueOf } from '../utils/event';

const SHOWN = 6;

const EMPTY = {
	before: 'No restaurants nearby are listed as open before the show.',
	after: 'No restaurants nearby are listed as open that late.',
};

// Works without our API key, so there's always somewhere to look.
const mapsSearchUrl = (venue) =>
	`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
		`restaurants near ${[venue.name, venue.city?.name]
			.filter(Boolean)
			.join(', ')}`
	)}`;

function Restaurant({ place }) {
	const { name, rating, ratingCount, price, cuisine, address, url, closes } =
		place;
	const about = [
		rating &&
			`${rating.toFixed(1)} stars (${(ratingCount || 0).toLocaleString()})`,
		price,
		cuisine,
	].filter(Boolean);

	return (
		<Box
			component='li'
			sx={{ py: 1.5, borderTop: 1, borderColor: 'divider' }}>
			<Link
				href={url}
				target='_blank'
				rel='noopener noreferrer'
				sx={{ fontSize: 18, fontWeight: 600 }}>
				{name}
			</Link>
			{about.length > 0 && <Typography>{about.join(', ')}</Typography>}
			<Typography variant='body2' color='text.secondary'>
				{address}
			</Typography>
			<Typography variant='body2' color='text.secondary'>
				{closes === null
					? 'Open 24 hours'
					: `Open until ${formatClock(closes)}`}
			</Typography>
		</Box>
	);
}

function NearbyRestaurants({ event }) {
	const venue = venueOf(event);
	const { latitude, longitude } = venue?.location || {};
	const { localDate, localTime } = event.dates.start;
	const hasTime = startMinutes(event) !== null;
	const canSearch = Boolean(latitude && longitude && hasTime);
	const [places, setPlaces] = useState(null);
	const [failed, setFailed] = useState(false);
	const [when, setWhen] = useState('before');

	useEffect(() => {
		if (!canSearch) return undefined;
		let current = true;
		setPlaces(null);
		setFailed(false);
		getRestaurants(latitude, longitude, localDate, localTime)
			.then((data) => current && setPlaces(data))
			.catch(() => current && setFailed(true));
		return () => {
			current = false;
		};
	}, [canSearch, latitude, longitude, localDate, localTime]);

	if (!venue) return null;
	const list = places?.[when].slice(0, SHOWN);

	return (
		<Card sx={{ mb: 2 }}>
			<CardContent>
				<Typography
					variant='h6'
					gutterBottom
					sx={{ display: 'flex', alignItems: 'center' }}>
					<RestaurantIcon sx={{ mr: 1 }} />
					Where to Eat
				</Typography>

				{canSearch && !failed && !places && <CircularProgress />}
				{failed && (
					<Alert severity='info'>
						Couldn’t load restaurants. You can still look on Google Maps.
					</Alert>
				)}
				{!hasTime && (
					<Typography>
						Suggestions appear here once the start time is announced.
					</Typography>
				)}

				{list && (
					<>
						<ToggleButtonGroup
							exclusive
							fullWidth
							color='primary'
							value={when}
							onChange={(e, value) => value && setWhen(value)}
							aria-label='When to eat'
							sx={{ my: 1 }}>
							<ToggleButton value='before'>Before the show</ToggleButton>
							<ToggleButton value='after'>After the show</ToggleButton>
						</ToggleButtonGroup>
						<Typography
							variant='body2'
							color='text.secondary'
							sx={{ mb: 1.5 }}>
							{when === 'before'
								? 'Open two hours before the start, within half a mile.'
								: 'Open three hours after the start, within half a mile.'}{' '}
							Holiday hours can differ.
						</Typography>
						{list.length > 0 ? (
							<>
								<Box component='ul' sx={{ listStyle: 'none', p: 0, m: 0 }}>
									{list.map((place) => (
										<Restaurant key={place.id} place={place} />
									))}
								</Box>
								{/* Google requires this credit, in this exact form */}
								<Typography
									translate='no'
									sx={{
										fontFamily: 'Roboto, Arial, sans-serif',
										fontSize: 14,
										fontWeight: 400,
										letterSpacing: 'normal',
										whiteSpace: 'nowrap',
										color: (theme) =>
											theme.palette.mode === 'dark' ? '#FFFFFF' : '#5E5E5E',
									}}>
									Google Maps
								</Typography>
							</>
						) : (
							<Typography>{EMPTY[when]}</Typography>
						)}
					</>
				)}

				<Button
					variant='outlined'
					href={mapsSearchUrl(venue)}
					target='_blank'
					rel='noopener noreferrer'
					sx={{ mt: 2 }}>
					See more on Google Maps
				</Button>
			</CardContent>
		</Card>
	);
}

export default NearbyRestaurants;
