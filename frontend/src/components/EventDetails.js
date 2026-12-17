import { useState, useEffect } from 'react';
import {
	Container,
	Typography,
	Box,
	Card,
	CardMedia,
	Grid,
	Button,
	CircularProgress,
	Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import YouTubeIcon from '@mui/icons-material/YouTube';
import WeatherWidget from './WeatherWidget';
import VenueMap from './VenueMap';
import NearbyRestaurants from './NearbyRestaurants';
import SpotifyTracks from './SpotifyTracks';
import SpotifyArtistInfo from './SpotifyArtistInfo';
import { searchYouTubeVideos } from '../api/googleApi';
import { searchSpotifyArtist } from '../api/spotifyApi';
import { useTheme } from '../context/ThemeContext';
import {
	formatPrice,
	formatWhen,
	genreName,
	headliner,
	photoUrl,
	venueLine,
} from '../utils/event';
import { Halftone } from './designs/PosterWall';
import { TicketButton } from './ShowParts';

function EventDetails({ event, onBack }) {
	const { design } = useTheme();
	const artist = headliner(event);
	// Spotify checks its match against the name, so the show's own name is safe there.
	const spotifyQuery = artist || event.name;
	const [videos, setVideos] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [spotifyArtistId, setSpotifyArtistId] = useState(null);

	// Opens in place of the list, so start at the top rather than where the list was.
	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	useEffect(() => {
		const fetchVideos = async () => {
			try {
				const videos = await searchYouTubeVideos(artist);
				setVideos(videos);
			} catch (err) {
				setError(err.message || 'Failed to load videos');
			} finally {
				setLoading(false);
			}
		};

		// A show's name alone brings up unrelated videos.
		if (artist) fetchVideos();
	}, [artist]);

	useEffect(() => {
		const fetchSpotifyArtist = async () => {
			try {
				const artistId = await searchSpotifyArtist(spotifyQuery);
				if (artistId) {
					setSpotifyArtistId(artistId);
				}
			} catch (err) {
				console.error('Error fetching Spotify artist:', err);
				// Don't set error state as this is optional
			}
		};

		fetchSpotifyArtist();
	}, [spotifyQuery]);

	const photo = photoUrl(event, 1000);

	return (
		<Container maxWidth='lg' sx={{ py: { xs: 2, md: 4 } }}>
			<Button
				onClick={onBack}
				startIcon={<ArrowBackIcon />}
				sx={{ mb: 2, ml: -1, color: 'text.primary' }}>
				Back
			</Button>

			<Grid container spacing={{ xs: 3, md: 5 }} sx={{ mb: 5 }}>
				{photo && (
					<Grid item xs={12} md={7}>
						{design === 'posters' ? (
							<Halftone
								src={photo}
								genre={genreName(event)}
								sx={{ aspectRatio: '3 / 2' }}
							/>
						) : (
							<Box
								component='img'
								src={photo}
								alt=''
								sx={{
									display: 'block',
									width: '100%',
									aspectRatio: '3 / 2',
									objectFit: 'cover',
									borderRadius: 1,
								}}
							/>
						)}
					</Grid>
				)}
				<Grid item xs={12} md={photo ? 5 : 12} sx={{ alignSelf: 'center' }}>
					<Typography
						variant='h1'
						sx={{
							fontSize: { xs: 40, md: 56 },
							lineHeight: 1.05,
							mb: 2.5,
							overflowWrap: 'anywhere',
						}}>
						{event.name}
					</Typography>
					<Typography sx={{ fontSize: 20, fontWeight: 600 }}>
						{formatWhen(event)}
					</Typography>
					<Typography sx={{ fontSize: 18 }}>{venueLine(event)}</Typography>
					{formatPrice(event) && (
						<Typography sx={{ fontSize: 18 }} color='text.secondary'>
							{formatPrice(event)}
						</Typography>
					)}
					<TicketButton
						event={event}
						sx={{ mt: 3, px: 4, py: 1.75, fontSize: 18 }}
					/>
				</Grid>
			</Grid>

			<Grid container spacing={3}>
				<Grid item xs={12} md={6}>
					{/* Spotify Artist Info */}
					{spotifyArtistId && (
						<SpotifyArtistInfo artistId={spotifyArtistId} />
					)}

					{/* Weather Widget */}
					{event._embedded?.venues?.[0] && (
						<WeatherWidget
							venue={event._embedded.venues[0]}
							eventDate={event.dates.start.localDate}
						/>
					)}

					{/* Venue Map */}
					{event._embedded?.venues?.[0] && (
						<VenueMap venue={event._embedded.venues[0]} />
					)}

					<NearbyRestaurants event={event} />
				</Grid>

				<Grid item xs={12} md={6}>
					{/* Spotify Tracks */}
					<SpotifyTracks artistName={spotifyQuery} />

					{/* YouTube Videos */}
					{artist && (
						<>
							<Typography
								variant='h6'
								gutterBottom
								sx={{ display: 'flex', alignItems: 'center' }}>
								<YouTubeIcon sx={{ mr: 1 }} />
								Related Videos
							</Typography>

							{loading && <CircularProgress />}

							{error && (
								<Alert severity='error' sx={{ mb: 2 }}>
									{error}
								</Alert>
							)}

							{!loading && !error && videos.length === 0 && (
								<Alert severity='info'>No videos found</Alert>
							)}

							{videos.map((video) => (
								<Card key={video.id} sx={{ mb: 2 }}>
									<CardMedia
										component='iframe'
										height='215'
										src={`https://www.youtube.com/embed/${video.id}`}
										title={video.title}
										sx={{ border: 0 }}
									/>
								</Card>
							))}
						</>
					)}
				</Grid>
			</Grid>
		</Container>
	);
}

export default EventDetails;
