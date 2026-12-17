// Pieces shared by the four designs' cards and pages.
import { Box, Button, IconButton, InputBase, Select, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

export function Logo({ size, sx }) {
	return (
		<Box
			component='img'
			src='/logo512.png'
			alt=''
			sx={{
				width: size,
				height: size,
				filter: (theme) =>
					theme.palette.mode === 'dark' ? 'brightness(0) invert(1)' : 'none',
				...sx,
			}}
		/>
	);
}

// Makes the whole card open the details; buttons inside it need `aboveCard`.
export const aboveCard = { position: 'relative', zIndex: 1 };

// `lines` cuts a long name off with an ellipsis.
export function ShowName({ event, onMoreDetails, lines, sx }) {
	const clamp = lines && {
		display: '-webkit-box',
		WebkitBoxOrient: 'vertical',
		WebkitLineClamp: lines,
		overflow: 'hidden',
	};

	return (
		<Typography component='h2' sx={{ overflowWrap: 'anywhere', ...sx }}>
			{onMoreDetails ? (
				<Box
					component='button'
					type='button'
					onClick={() => onMoreDetails(event)}
					sx={{
						all: 'unset',
						cursor: 'pointer',
						...clamp,
						'&::after': { content: '""', position: 'absolute', inset: 0 },
						'&:focus-visible::after': {
							outline: '3px solid currentColor',
							outlineOffset: -3,
						},
					}}>
					{event.name}
				</Box>
			) : (
				<Box component='span' sx={clamp}>
					{event.name}
				</Box>
			)}
		</Typography>
	);
}

export function SaveButton({ event, saved, onSaveToggle, sx }) {
	return (
		<IconButton
			onClick={() => onSaveToggle(event)}
			aria-label={`${saved ? 'Unsave' : 'Save'} ${event.name}`}
			sx={{ color: 'inherit', ...aboveCard, ...sx }}>
			{saved ? <FavoriteIcon /> : <FavoriteBorderIcon />}
		</IconButton>
	);
}

export function TicketButton({ event, children = 'Get tickets', sx, ...props }) {
	if (!event.url) return null;
	return (
		<Button
			href={event.url}
			target='_blank'
			rel='noopener noreferrer'
			variant='contained'
			sx={{ ...aboveCard, flexShrink: 0, ...sx }}
			{...props}>
			{children}
		</Button>
	);
}

export function FilterSelect({ label, value, onChange, options, sx }) {
	return (
		<Select
			native
			input={<InputBase />}
			value={value}
			onChange={(e) => onChange(e.target.value)}
			inputProps={{ 'aria-label': label }}
			sx={{
				font: 'inherit',
				color: 'inherit',
				'& option': { color: '#000000', bgcolor: '#FFFFFF' },
				'& .MuiNativeSelect-icon': { color: 'inherit' },
				'&.Mui-focused': { outline: '3px solid', outlineOffset: 2 },
				...sx,
			}}>
			{options.map(([id, name]) => (
				<option key={id} value={id}>
					{name}
				</option>
			))}
		</Select>
	);
}

export const showCount = (events, city) =>
	`${events.length} ${events.length === 1 ? 'show' : 'shows'} in ${city}`;

export function SearchStatus({ events, searched, loading, error, sx }) {
	let message = null;
	if (loading) message = 'Finding shows…';
	else if (error) message = error;
	else if (!searched) message = 'Enter a city to see who’s playing.';
	else if (events.length === 0)
		message = `No shows found in ${searched}. Try a nearby city or another genre.`;

	return (
		<Typography
			role='status'
			sx={{ fontSize: 20, ...sx, ...(!message && { p: 0, m: 0 }) }}>
			{message}
		</Typography>
	);
}
