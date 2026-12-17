import React, { useEffect, useState } from 'react';
import { getSavedEvents, unsaveEvent } from '../api/ticketmasterApi';
import { Container, Typography } from '@mui/material';
import EventDetails from './EventDetails';
import { DESIGN_PARTS } from './designs';
import { useTheme } from '../context/ThemeContext';

function SavedEvents() {
	const [savedEvents, setSavedEvents] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [selectedEvent, setSelectedEvent] = useState(null);
	const { design } = useTheme();

	const loadSavedEvents = async () => {
		try {
			const data = await getSavedEvents();
			setSavedEvents(data || []);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadSavedEvents();
	}, []);

	const handleSaveToggle = async (event) => {
		try {
			await unsaveEvent(event.id);
			setSavedEvents((prev) =>
				prev.filter((e) => e.eventId !== event.id)
			);
		} catch (error) {
			console.error('Error unsaving event:', error);
		}
	};

	if (loading)
		return (
			<Container maxWidth='lg' sx={{ py: 4 }}>
				<Typography>Loading...</Typography>
			</Container>
		);

	if (error)
		return (
			<Container maxWidth='lg' sx={{ py: 4 }}>
				<Typography color='error'>{error}</Typography>
			</Container>
		);

	if (selectedEvent)
		return (
			<EventDetails
				event={selectedEvent}
				onBack={() => setSelectedEvent(null)}
			/>
		);

	const { Card, CardGrid } = DESIGN_PARTS[design];

	return (
		<Container maxWidth='lg' sx={{ py: 4 }}>
			<Typography
				variant='h1'
				sx={{ fontSize: { xs: 36, md: 48 }, mb: 4 }}>
				Saved shows
			</Typography>
			{savedEvents.length > 0 ? (
				<CardGrid>
					{savedEvents.map((event) => (
						<Card
							key={event.eventId}
							event={{
								...event.eventData,
								id: event.eventId,
							}}
							saved={true}
							onSaveToggle={handleSaveToggle}
							onMoreDetails={setSelectedEvent}
						/>
					))}
				</CardGrid>
			) : (
				<Typography>
					No saved shows yet. Tap the heart on a show to keep it here.
				</Typography>
			)}
		</Container>
	);
}

export default SavedEvents;
