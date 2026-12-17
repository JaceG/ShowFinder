import { Box, Container, Grid, Typography } from '@mui/material';
import SearchForm from '../SearchForm';
import {
	Logo,
	SaveButton,
	SearchStatus,
	ShowName,
	TicketButton,
	showCount,
} from '../ShowParts';
import {
	formatPrice,
	formatWhen,
	genreName,
	photoUrl,
	venueLine,
} from '../../utils/event';

export function CleanCard({ event, saved, onSaveToggle, onMoreDetails }) {
	const photo = photoUrl(event, 640);

	return (
		<Box
			component='article'
			sx={{
				position: 'relative',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
			}}>
			<Box
				sx={{
					aspectRatio: '4 / 3',
					borderRadius: 1,
					overflow: 'hidden',
					bgcolor: 'accent.main',
					display: 'grid',
					placeItems: 'center',
				}}>
				{photo ? (
					<Box
						component='img'
						src={photo}
						alt=''
						loading='lazy'
						sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
					/>
				) : (
					<Logo size={150} />
				)}
			</Box>
			<SaveButton
				event={event}
				saved={saved}
				onSaveToggle={onSaveToggle}
				sx={{
					position: 'absolute',
					top: 12,
					right: 12,
					width: 44,
					height: 44,
					bgcolor: '#FFFFFF',
					color: saved ? '#C7263E' : '#14181C',
					'&:hover': { bgcolor: '#E6F2FC' },
				}}
			/>
			<ShowName
				event={event}
				onMoreDetails={onMoreDetails}
				sx={{
					mt: 2.25,
					mb: 0.75,
					fontSize: 23,
					fontWeight: 600,
					lineHeight: 1.26,
					letterSpacing: '-0.01em',
				}}
			/>
			<Typography sx={{ mb: 0.5 }}>{formatWhen(event)}</Typography>
			<Typography color='text.secondary'>{venueLine(event)}</Typography>
			<Box
				sx={{
					mt: 'auto',
					pt: 2.25,
					display: 'flex',
					alignItems: 'center',
					gap: 1.5,
				}}>
				{genreName(event) && (
					<Box
						sx={{
							px: 1.25,
							py: 0.5,
							borderRadius: 0.75,
							bgcolor: 'accent.main',
							color: 'accent.contrastText',
							fontSize: 14,
							fontWeight: 500,
						}}>
						{genreName(event)}
					</Box>
				)}
				<Typography sx={{ fontWeight: 500 }}>{formatPrice(event)}</Typography>
				<TicketButton
					event={event}
					variant='outlined'
					sx={{ ml: 'auto', borderColor: 'divider' }}
				/>
			</Box>
		</Box>
	);
}

export function CleanGrid({ children }) {
	return (
		<Grid container columnSpacing={4} rowSpacing={7}>
			{children.map((child) => (
				<Grid item xs={12} sm={6} md={4} key={child.key}>
					{child}
				</Grid>
			))}
		</Grid>
	);
}

export function CleanPage({ events, searched, cardProps, ...search }) {
	return (
		<Container maxWidth='lg' sx={{ pb: 8 }}>
			<Box
				sx={{
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					maxWidth: 900,
					mx: 'auto',
					pt: { xs: 2, md: 3 },
					pb: { xs: 5.5, md: 9 },
				}}>
				<Logo size={{ xs: 100, md: 144 }} />
				<Typography
					variant='h1'
					sx={{
						fontSize: { xs: 50, md: 80 },
						fontWeight: 300,
						lineHeight: 1.1,
						letterSpacing: '-0.025em',
						mb: { xs: 2.5, md: 3 },
					}}>
					ShowFinder
				</Typography>
				<SearchForm {...search} />
			</Box>
			{events.length > 0 && !search.loading && (
				<Typography
					variant='h2'
					sx={{ fontSize: { xs: 26, md: 30 }, mb: 4 }}>
					{showCount(events, searched)}
				</Typography>
			)}
			<SearchStatus
				events={events}
				searched={searched}
				loading={search.loading}
				error={search.error}
				sx={{ textAlign: 'center', mb: 4 }}
			/>
			<CleanGrid>
				{events.map((event) => (
					<CleanCard key={event.id} {...cardProps(event)} />
				))}
			</CleanGrid>
		</Container>
	);
}
