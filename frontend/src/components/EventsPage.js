import { useState, useEffect } from 'react';
import {
	searchEvents,
	saveEvent,
	getSavedEvents,
	unsaveEvent,
} from '../api/ticketmasterApi';
import EventDetails from './EventDetails';
import { DESIGN_PARTS } from './designs';
import { useTheme } from '../context/ThemeContext';
import { byDate, genreName } from '../utils/event';

function EventsPage() {
	const [city, setCity] = useState('');
	const [searched, setSearched] = useState('');
	const [events, setEvents] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [sortBy, setSortBy] = useState('date');
	const [genreFilter, setGenreFilter] = useState('all');
	const [selectedEvent, setSelectedEvent] = useState(null);
	const [savedEventIds, setSavedEventIds] = useState(new Set());
	const { design } = useTheme();

	useEffect(() => {
		const loadSavedEvents = async () => {
			try {
				const savedEvents = await getSavedEvents();
				setSavedEventIds(
					new Set(savedEvents.map((event) => event.eventId))
				);
			} catch (error) {
				console.error('Error loading saved events:', error);
			}
		};

		if (localStorage.getItem('token')) {
			loadSavedEvents();
		}
	}, []);

	const handleSearch = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError(null);

		try {
			const data = await searchEvents(city);
			setEvents(data.events || []);
			setSearched(city.trim());
		} catch {
			setError(
				'Couldn’t load shows. Check your connection, then search again.'
			);
		} finally {
			setLoading(false);
		}
	};

	const handleSaveToggle = async (event) => {
		if (!localStorage.getItem('token')) {
			alert('Please log in to save events');
			return;
		}

		try {
			if (savedEventIds.has(event.id)) {
				await unsaveEvent(event.id);
				setSavedEventIds((prev) => {
					const newSet = new Set(prev);
					newSet.delete(event.id);
					return newSet;
				});
			} else {
				await saveEvent(event);
				setSavedEventIds((prev) => new Set([...prev, event.id]));
			}
		} catch (error) {
			console.error('Failed to toggle event save:', error);
			alert(error.message || 'Failed to save/unsave event');
		}
	};

	const filteredEvents = events
		.filter(
			(event) =>
				genreFilter === 'all' ||
				genreName(event)?.toLowerCase() === genreFilter
		)
		.sort((a, b) =>
			sortBy === 'name' ? a.name.localeCompare(b.name) : byDate(a, b)
		);

	if (selectedEvent) {
		return (
			<EventDetails
				event={selectedEvent}
				onBack={() => setSelectedEvent(null)}
			/>
		);
	}

	const { Page } = DESIGN_PARTS[design];

	return (
		<Page
			events={filteredEvents}
			searched={searched}
			cardProps={(event) => ({
				event,
				saved: savedEventIds.has(event.id),
				onSaveToggle: handleSaveToggle,
				onMoreDetails: setSelectedEvent,
			})}
			city={city}
			setCity={setCity}
			genreFilter={genreFilter}
			setGenreFilter={setGenreFilter}
			sortBy={sortBy}
			setSortBy={setSortBy}
			loading={loading}
			error={error}
			handleSearch={handleSearch}
		/>
	);
}

export default EventsPage;
