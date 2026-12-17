import { useEffect, useMemo, useRef, useState } from 'react';
import {
	Box,
	Button,
	IconButton,
	InputBase,
	Typography,
	useMediaQuery,
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
	FilterSelect,
	SaveButton,
	SearchStatus,
	ShowName,
	TicketButton,
} from '../ShowParts';
import { directionsUrl } from '../VenueMap';
import { getWeatherForecast } from '../../api/weatherApi';
import {
	GENRES,
	assignLanes,
	byDate,
	daysUntil,
	formatPrice,
	formatTime,
	formatWhen,
	genreName,
	parseDay,
	photoUrl,
	priceFrom,
	startMinutes,
	venueOf,
} from '../../utils/event';

const COLORS = {
	'r&b': '#FFB27A',
	'hip-hop/rap': '#FFB27A',
	latin: '#FFB27A',
	jazz: '#FFD65C',
	world: '#FFD65C',
	classical: '#AAD4F8',
	rock: '#FF9484',
	alternative: '#FF9484',
	metal: '#FF9484',
	pop: '#F6AEDB',
	'dance/electronic': '#F6AEDB',
};

const PX_PER_MINUTE = 2.5;
const BLOCK_HEIGHT = 212;
const LANE_WIDTH = 236;
const NIGHTS_PER_PAGE = 4;
const LANES_PER_PAGE = 5;

export function TimesCard({
	event,
	saved,
	onSaveToggle,
	onMoreDetails,
	selected,
	showDay = true,
	sx,
}) {
	const photo = photoUrl(event, 160);

	return (
		<Box
			component='article'
			sx={{
				position: 'relative',
				boxSizing: 'border-box',
				height: BLOCK_HEIGHT,
				overflow: 'hidden',
				display: 'flex',
				flexDirection: 'column',
				p: 1.75,
				borderRadius: 1,
				color: 'text.primary',
				bgcolor: COLORS[genreName(event)?.toLowerCase()] || '#B3BFF8',
				boxShadow: selected ? 'inset 0 0 0 3px #12362B' : 'none',
				...sx,
			}}>
			<Box
				sx={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					fontWeight: 600,
				}}>
				{showDay ? formatWhen(event) : formatTime(event)}
				<SaveButton
					event={event}
					saved={saved}
					onSaveToggle={onSaveToggle}
					sx={{ m: -1 }}
				/>
			</Box>
			<ShowName
				event={event}
				onMoreDetails={onMoreDetails}
				lines={2}
				sx={{
					mt: 0.5,
					mb: 0.5,
					fontSize: 23,
					fontWeight: 700,
					lineHeight: 1.08,
					letterSpacing: '-0.015em',
					flexShrink: 0,
				}}
			/>
			<Typography noWrap sx={{ fontSize: 15, flexShrink: 0 }}>
				{venueOf(event)?.name}
			</Typography>
			<Box
				sx={{
					mt: 'auto',
					display: 'flex',
					alignItems: 'flex-end',
					justifyContent: 'space-between',
					gap: 1,
					minHeight: 0,
					fontSize: 15,
					fontWeight: 600,
				}}>
				<span>{formatPrice(event)}</span>
				{photo && (
					<Box
						component='img'
						src={photo}
						alt=''
						loading='lazy'
						sx={{
							width: 86,
							height: 86,
							minHeight: 0,
							maxHeight: '100%',
							objectFit: 'cover',
							borderRadius: 0.6,
						}}
					/>
				)}
			</Box>
		</Box>
	);
}

const countLanes = (events) =>
	Math.max(
		...assignLanes(events, BLOCK_HEIGHT / PX_PER_MINUTE).map(
			({ lane }) => lane
		)
	) + 1;

// Fills each page with nights until it's as wide as the screen can show,
// so a packed night gets a page to itself instead of hiding the next one.
const paginate = (nights) => {
	const pages = [];
	let lanes = 0;
	for (const night of nights) {
		const needed = countLanes(night[1]);
		const page = pages.at(-1);
		if (
			page &&
			page.length < NIGHTS_PER_PAGE &&
			lanes + needed <= LANES_PER_PAGE
		) {
			page.push(night);
			lanes += needed;
		} else {
			pages.push([night]);
			lanes = needed;
		}
	}
	return pages;
};

const nightLabel = (date, options) =>
	parseDay(date).toLocaleDateString('en-US', options);

function Schedule({ nights, cardProps, selectedId, onSelect, hideHeadings }) {
	const starts = nights.flatMap(([, events]) => events.map(startMinutes));
	const firstHour = Math.floor(Math.min(...starts) / 60);
	const lastStart = Math.max(...starts);
	const top = (minutes) => 8 + (minutes - firstHour * 60) * PX_PER_MINUTE;
	const height = top(lastStart) + BLOCK_HEIGHT + 8;
	const hours = [];
	for (let hour = firstHour; hour * 60 <= lastStart + 60; hour += 1)
		hours.push(hour);

	const columns = nights.map(([date, events]) => {
		const placed = assignLanes(events, BLOCK_HEIGHT / PX_PER_MINUTE);
		return {
			date,
			placed,
			lanes: countLanes(events),
		};
	});

	return (
		<Box
			tabIndex={0}
			role='region'
			aria-label='Schedule'
			sx={{ overflowX: 'auto' }}>
			<Box
				sx={{
					display: 'grid',
					columnGap: 2,
					gridTemplateColumns: `56px ${columns
						.map(
							({ lanes }) => `minmax(${lanes * LANE_WIDTH}px, ${lanes}fr)`
						)
						.join(' ')}`,
				}}>
				<Box
					sx={{
						position: 'sticky',
						left: 0,
						zIndex: 2,
						bgcolor: 'background.default',
						fontSize: 15,
						fontWeight: 500,
						color: 'text.secondary',
						pt: hideHeadings ? 0 : '60px',
					}}>
					<Box sx={{ position: 'relative', height }}>
						{hours.map((hour) => (
							<Box
								key={hour}
								sx={{
									position: 'absolute',
									top: top(hour * 60) - (hour === firstHour ? 4 : 10),
									whiteSpace: 'nowrap',
								}}>
								{hour % 12 || 12} {hour % 24 < 12 ? 'AM' : 'PM'}
							</Box>
						))}
					</Box>
				</Box>
				{columns.map(({ date, placed, lanes }) => (
					<section key={date}>
						{!hideHeadings && (
							<Typography
								variant='h2'
								sx={{ height: 60, pl: 0.5, fontSize: 28 }}>
								{nightLabel(date, { weekday: 'short' })}{' '}
								{nightLabel(date, { day: 'numeric' })}
								<Box
									component='span'
									sx={{
										ml: 1.25,
										fontSize: 16,
										fontWeight: 400,
										letterSpacing: 0,
										color: 'text.secondary',
									}}>
									{placed.length} {placed.length === 1 ? 'show' : 'shows'}
								</Box>
							</Typography>
						)}
						<Box
							sx={{
								position: 'relative',
								height,
								borderRadius: 1.2,
								bgcolor: 'background.paper',
								backgroundImage: (theme) =>
									`repeating-linear-gradient(${theme.palette.divider} 0 1px, transparent 1px ${
										60 * PX_PER_MINUTE
									}px)`,
								backgroundPosition: '0 8px',
								backgroundRepeat: 'no-repeat',
							}}>
							{placed.map(({ event, start, lane }) => (
								<TimesCard
									key={event.id}
									{...cardProps(event)}
									onMoreDetails={() => onSelect(event.id)}
									selected={event.id === selectedId}
									showDay={false}
									sx={{
										position: 'absolute',
										top: top(start),
										left: `calc(${(lane / lanes) * 100}% + 5px)`,
										width: `calc(${100 / lanes}% - 10px)`,
									}}
								/>
							))}
						</Box>
					</section>
				))}
			</Box>
		</Box>
	);
}

// The forecast only reaches five days ahead.
function useWeather(event) {
	const [weather, setWeather] = useState(null);
	useEffect(() => {
		setWeather(null);
		const { latitude, longitude } = venueOf(event)?.location || {};
		const days = daysUntil(event);
		if (!latitude || !longitude || days < 0 || days > 5) return undefined;
		let current = true;
		getWeatherForecast(latitude, longitude, event.dates.start.localDate)
			.then((data) => current && setWeather(data?.forecast?.[0] || null))
			.catch(() => {}); // a nice extra; the bar works without it
		return () => {
			current = false;
		};
	}, [event]);
	return weather;
}

function SelectedShow({ event, onMoreDetails, barRef }) {
	const weather = useWeather(event);
	const photo = photoUrl(event, 160);
	const directions = directionsUrl(venueOf(event));
	const link = { color: 'inherit', px: 1.25 };

	return (
		<Box
			component='section'
			aria-label='Selected show'
			ref={barRef}
			sx={{
				scrollMarginBottom: 88,
				mt: 3,
				mx: { xs: -2.5, md: 0 },
				p: { xs: 2.5, md: 2 },
				display: 'flex',
				flexDirection: { xs: 'column', md: 'row' },
				alignItems: { md: 'center' },
				gap: { xs: 2, md: 3 },
				borderRadius: { md: 1.2 },
				bgcolor: 'text.primary',
				color: '#FFFFFF',
			}}>
			{photo && (
				<Box
					component='img'
					src={photo}
					alt=''
					sx={{
						display: { xs: 'none', md: 'block' },
						width: 132,
						height: 100,
						objectFit: 'cover',
						borderRadius: 0.6,
					}}
				/>
			)}
			<Box sx={{ flex: 1, minWidth: 0 }} aria-live='polite'>
				<Typography variant='h2' sx={{ fontSize: { xs: 24, md: 28 } }}>
					{event.name}
				</Typography>
				<Typography sx={{ color: '#D5E5DC', fontSize: 17, mt: 0.5 }}>
					{formatWhen(event, { relative: true })}
					{venueOf(event)?.name && `, ${venueOf(event).name}`}.
					{weather &&
						` Forecast: ${weather.description}, ${Math.round(
							weather.temp
						)}°F.`}
				</Typography>
			</Box>
			<Box
				sx={{
					display: 'flex',
					flexWrap: 'wrap',
					alignItems: 'center',
					gap: 1,
					ml: { xs: -1.25, md: 0 },
				}}>
				{directions && (
					<Button
						href={directions}
						target='_blank'
						rel='noopener noreferrer'
						sx={link}>
						Directions
					</Button>
				)}
				<Button onClick={() => onMoreDetails(event)} sx={link}>
					More details
				</Button>
				<TicketButton
					event={event}
					color='accent'
					sx={{ py: 1.6, ml: { xs: 1.25, md: 1 }, fontWeight: 700 }}>
					{priceFrom(event)
						? `Get tickets from ${priceFrom(event)}`
						: 'Get tickets'}
				</TicketButton>
			</Box>
		</Box>
	);
}

export function TimesGrid({ children }) {
	return (
		<Box
			sx={{
				display: 'grid',
				gridTemplateColumns:
					'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
				gap: 2,
			}}>
			{children}
		</Box>
	);
}

export function TimesPage({
	events,
	searched,
	cardProps,
	city,
	setCity,
	genreFilter,
	setGenreFilter,
	loading,
	error,
	handleSearch,
}) {
	const isPhone = useMediaQuery((theme) => theme.breakpoints.down('md'));
	const [pageIndex, setPageIndex] = useState(0);
	const [selectedId, setSelectedId] = useState(null);

	const { nights, unannounced } = useMemo(() => {
		const byNight = new Map();
		const sorted = [...events].sort(byDate);
		for (const event of sorted.filter((e) => startMinutes(e) !== null)) {
			const date = event.dates.start.localDate;
			byNight.set(date, [...(byNight.get(date) || []), event]);
		}
		return {
			nights: [...byNight],
			unannounced: sorted.filter((e) => startMinutes(e) === null),
		};
	}, [events]);

	// A new search or genre starts again from the first night.
	useEffect(() => setPageIndex(0), [searched, genreFilter]);

	// On a phone the bar can be off screen, so bring it into view.
	const barRef = useRef(null);
	const select = (id) => {
		setSelectedId(id);
		if (isPhone) barRef.current?.scrollIntoView({ block: 'nearest' });
	};

	const pages = useMemo(
		() => (isPhone ? nights.map((night) => [night]) : paginate(nights)),
		[isPhone, nights]
	);
	const page = Math.min(pageIndex, Math.max(0, pages.length - 1));
	const inView = pages[page] || [];
	const visible = inView.flatMap(([, shows]) => shows);
	const selected =
		events.find(({ id }) => id === selectedId && visible.some((e) => e.id === id)) ||
		visible[0];

	const field = {
		font: 'inherit',
		color: 'primary.main',
		borderBottom: '3px solid',
		borderRadius: 0,
		letterSpacing: 'inherit',
	};
	const dates = { month: 'short', day: 'numeric' };
	const pager = { borderRadius: 1, bgcolor: 'background.paper', color: 'inherit' };

	return (
		<Box
			sx={{ maxWidth: 1440, mx: 'auto', px: { xs: 2.5, md: 6 }, pb: 6 }}>
			<Box
				sx={{
					display: 'flex',
					flexWrap: 'wrap',
					alignItems: 'center',
					justifyContent: 'space-between',
					gap: 2,
					pt: { xs: 1.5, md: 3.5 },
					pb: { xs: 2.5, md: 4 },
				}}>
				<Typography
					component='form'
					variant='h1'
					onSubmit={handleSearch}
					sx={{
						display: 'flex',
						flexWrap: 'wrap',
						alignItems: 'center',
						columnGap: { xs: 1, md: 1.75 },
						rowGap: 1,
						fontSize: { xs: 33, md: 52 },
						lineHeight: 1.15,
					}}>
					What’s on in
					<InputBase
						value={city}
						onChange={(e) => setCity(e.target.value)}
						onFocus={(e) => e.target.select()}
						placeholder='your city'
						required
						inputProps={{
							'aria-label': 'City',
							// as wide as what's typed, so it reads as part of the sentence
							style: { width: `${Math.max(city.length, 8) * 0.6}em` },
							sx: {
								p: 0,
								height: '1.2em',
								maxWidth: '80vw',
								'@supports (field-sizing: content)': {
									fieldSizing: 'content',
									width: 'auto !important',
								},
							},
						}}
						sx={{
							...field,
							'&.Mui-focused': { bgcolor: 'background.paper' },
						}}
					/>
					for
					<FilterSelect
						label='Genre'
						value={genreFilter}
						onChange={setGenreFilter}
						options={GENRES.map(([id, label]) => [
							id,
							id === 'all' ? 'all genres' : label,
						])}
						sx={{
							...field,
							'& select': { p: 0, height: '1.2em', minHeight: 0 },
							'& option': { fontSize: 16, color: '#000', bgcolor: '#FFF' },
						}}
					/>
					<Button
						type='submit'
						variant='contained'
						disabled={loading}
						sx={{ fontSize: 17, px: 3, py: 1.5, letterSpacing: 0 }}>
						{loading ? 'Searching…' : 'Search'}
					</Button>
				</Typography>
				{!isPhone && pages.length > 1 && (
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
						<IconButton
							aria-label='Earlier nights'
							disabled={page === 0}
							onClick={() => setPageIndex(page - 1)}
							sx={pager}>
							<ChevronLeftIcon />
						</IconButton>
						<Typography sx={{ fontSize: 18, fontWeight: 600 }}>
							{nightLabel(inView[0][0], dates)}
							{inView.length > 1 &&
								` to ${nightLabel(inView.at(-1)[0], dates)}`}
						</Typography>
						<IconButton
							aria-label='Later nights'
							disabled={page === pages.length - 1}
							onClick={() => setPageIndex(page + 1)}
							sx={pager}>
							<ChevronRightIcon />
						</IconButton>
					</Box>
				)}
			</Box>
			<SearchStatus
				events={events}
				searched={searched}
				loading={loading}
				error={error}
				sx={{ mb: 3 }}
			/>
			{isPhone && nights.length > 0 && (
				<Box
					role='group'
					aria-label='Night'
					sx={{
						display: 'flex',
						gap: 0.75,
						overflowX: 'auto',
						mx: -2.5,
						px: 2.5,
						pb: 2,
					}}>
					{nights.map(([date], index) => (
						<Button
							key={date}
							onClick={() => setPageIndex(index)}
							aria-pressed={index === page}
							sx={{
								flex: '1 0 76px',
								flexDirection: 'column',
								py: 1,
								lineHeight: 1.2,
								color: index === page ? '#FFFFFF' : 'text.primary',
								bgcolor:
									index === page ? 'text.primary' : 'background.paper',
								'&:hover': {
									bgcolor: index === page ? 'text.primary' : 'divider',
								},
							}}>
							<Box component='span' sx={{ fontSize: 15, fontWeight: 500 }}>
								{nightLabel(date, { weekday: 'short' })}
							</Box>
							<Box component='span' sx={{ fontSize: 22, fontWeight: 700 }}>
								{nightLabel(date, { day: 'numeric' })}
							</Box>
						</Button>
					))}
				</Box>
			)}
			{inView.length > 0 && (
				<>
					<Schedule
						nights={inView}
						cardProps={cardProps}
						selectedId={selected.id}
						onSelect={select}
						hideHeadings={isPhone}
					/>
					<SelectedShow
						barRef={barRef}
						event={selected}
						onMoreDetails={cardProps(selected).onMoreDetails}
					/>
				</>
			)}
			{unannounced.length > 0 && (
				<>
					<Typography variant='h2' sx={{ fontSize: 28, mt: 5, mb: 2 }}>
						Start time not announced
					</Typography>
					<TimesGrid>
						{unannounced.map((event) => (
							<TimesCard key={event.id} {...cardProps(event)} />
						))}
					</TimesGrid>
				</>
			)}
		</Box>
	);
}
