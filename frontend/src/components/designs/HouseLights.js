import { Box, Button, Typography } from '@mui/material';
import SearchForm from '../SearchForm';
import {
	Logo,
	SaveButton,
	SearchStatus,
	ShowName,
	TicketButton,
} from '../ShowParts';
import {
	fitSize,
	formatPrice,
	formatWhen,
	photoUrl,
	priceFrom,
	venueOf,
} from '../../utils/event';

// Stage-light colors, for shows with no photo.
const GEL =
	'radial-gradient(circle at 80% 25%, #FF7D73, #B93D92 42%, #3A2488 100%)';

const whenAndWhere = (event) =>
	[formatWhen(event, { relative: true }), venueOf(event)?.name]
		.filter(Boolean)
		.join(', ');

export function LightsCard({ event, saved, onSaveToggle, onMoreDetails }) {
	const photo = photoUrl(event, 800);

	return (
		<Box
			component='article'
			sx={{
				position: 'relative',
				height: { xs: 340, md: 450 },
				display: 'flex',
				alignItems: 'flex-end',
				borderRadius: 1,
				overflow: 'hidden',
				background: GEL,
			}}>
			{photo ? (
				<Box
					component='img'
					src={photo}
					alt=''
					loading='lazy'
					sx={{
						position: 'absolute',
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						objectPosition: '50% 25%',
					}}
				/>
			) : (
				<Logo
					size={{ xs: 110, md: 190 }}
					sx={{
						position: 'absolute',
						top: { xs: 16, md: 36 },
						left: '50%',
						transform: 'translateX(-50%)',
					}}
				/>
			)}
			<SaveButton
				event={event}
				saved={saved}
				onSaveToggle={onSaveToggle}
				sx={{
					position: 'absolute',
					top: 16,
					right: 16,
					width: 46,
					height: 46,
					color: saved ? 'primary.main' : '#FFFFFF',
					bgcolor: 'rgba(18, 12, 54, 0.6)',
					'&:hover': { bgcolor: 'rgba(18, 12, 54, 0.85)' },
				}}
			/>
			<Box
				sx={{
					position: 'relative',
					width: '100%',
					display: 'flex',
					alignItems: 'flex-end',
					gap: 1.5,
					p: 2.75,
					pt: 12,
					background:
						'linear-gradient(rgba(18, 12, 54, 0), rgba(18, 12, 54, 0.84) 45%, rgba(18, 12, 54, 0.96))',
				}}>
				<Box sx={{ flex: 1, minWidth: 0, lineHeight: 1.4 }}>
					<ShowName
						event={event}
						onMoreDetails={onMoreDetails}
						lines={3}
						sx={{
							fontSize: { xs: 26, md: 32 },
							fontWeight: 600,
							lineHeight: 1.12,
							letterSpacing: '-0.015em',
							mb: 0.75,
						}}
					/>
					<div>{whenAndWhere(event)}</div>
					<Box sx={{ color: 'text.secondary' }}>{formatPrice(event)}</Box>
				</Box>
				<TicketButton event={event}>Tickets</TicketButton>
			</Box>
		</Box>
	);
}

// Rows of two, then three, then two again.
export function LightsGrid({ children }) {
	return (
		<Box
			sx={{
				display: 'grid',
				gap: { xs: 2, md: 2.5 },
				gridTemplateColumns: { sm: '1fr 1fr', md: 'repeat(12, 1fr)' },
				'& > *': { gridColumn: { md: 'span 4' } },
				'& > :nth-of-type(5n + 1)': { gridColumn: { md: 'span 7' } },
				'& > :nth-of-type(5n + 2)': { gridColumn: { md: 'span 5' } },
			}}>
			{children}
		</Box>
	);
}

export function LightsPage({ events, searched, cardProps, ...search }) {
	const [next, ...rest] = events;
	const photo = next && photoUrl(next, 1600);
	const headline = next ? next.name : 'Find tonight’s show';
	const size = fitSize(headline, {
		charWidth: 0.56,
		lineHeight: 0.95,
		width: 100,
		height: 40,
	});

	return (
		<Box sx={{ px: { xs: 2.5, md: 6 }, pb: 8 }}>
			<Box
				sx={{
					position: 'relative',
					// runs up behind the see-through navigation
					mt: '-80px',
					mx: { xs: -2.5, md: -6 },
					px: { xs: 2.5, md: 6 },
					pt: { xs: photo ? 46 : 16, md: 18 },
					pb: 2.5,
					minHeight: { md: next ? 820 : 560 },
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'flex-end',
					gap: { xs: 4, md: 7 },
				}}>
				<Box
					sx={{
						position: 'absolute',
						inset: 0,
						background: photo ? 'none' : GEL,
						'&::after': {
							content: '""',
							position: 'absolute',
							inset: 0,
							background: (theme) => {
								const bg = theme.palette.background.default;
								return `linear-gradient(transparent 45%, ${bg} 98%), linear-gradient(90deg, ${bg}D9, ${bg}00 62%), linear-gradient(${bg}B3, ${bg}00 22%)`;
							},
						},
					}}>
					{photo && (
						<picture>
							<source
								media='(max-width: 899px)'
								srcSet={photoUrl(next, 900)}
							/>
							<Box
								component='img'
								src={photo}
								alt=''
								sx={{
									width: '100%',
									height: { xs: 520, md: '100%' },
									objectFit: 'cover',
									objectPosition: '50% 20%',
									maskImage: {
										xs: 'linear-gradient(#000 45%, transparent)',
										md: 'none',
									},
								}}
							/>
						</picture>
					)}
				</Box>
				<Box sx={{ position: 'relative' }}>
					<Box
						sx={{ containerType: 'inline-size', width: 'min(100%, 720px)' }}>
						<Typography
							variant='h1'
							sx={{
								fontSize: `${size}cqw`,
								lineHeight: 0.95,
								letterSpacing: '-0.04em',
								overflowWrap: 'anywhere',
							}}>
							{headline}
						</Typography>
					</Box>
					{next && (
						<>
							<Typography
								sx={{
									mt: 2.5,
									fontSize: { xs: 18, md: 24 },
									fontWeight: 500,
								}}>
								{whenAndWhere(next)}
							</Typography>
							<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3 }}>
								<TicketButton event={next} sx={{ px: 3, py: 1.75 }}>
									{priceFrom(next)
										? `Get tickets from ${priceFrom(next)}`
										: 'Get tickets'}
								</TicketButton>
								<Button
									onClick={() => cardProps(next).onMoreDetails(next)}
									sx={{
										px: 3,
										py: 1.75,
										color: 'inherit',
										bgcolor: 'rgba(255, 255, 255, 0.16)',
										'&:hover': { bgcolor: 'rgba(255, 255, 255, 0.28)' },
									}}>
									More details
								</Button>
								<SaveButton {...cardProps(next)} sx={{ width: 52 }} />
							</Box>
						</>
					)}
				</Box>
				<SearchForm
					{...search}
					sx={{
						position: 'relative',
						borderRadius: { xs: 2, md: '999px' },
						p: { xs: 1.5, md: 1.25 },
						border: 1,
						borderColor: 'divider',
						bgcolor: 'rgba(42, 33, 104, 0.72)',
						backdropFilter: 'blur(24px)',
					}}
				/>
			</Box>
			<SearchStatus
				events={events}
				searched={searched}
				loading={search.loading}
				error={search.error}
				sx={{ mt: 4 }}
			/>
			{rest.length > 0 && (
				<>
					<Typography
						variant='h2'
						sx={{ fontSize: { xs: 25, md: 34 }, mt: { xs: 4, md: 6 }, mb: 3 }}>
						{rest.length} more {rest.length === 1 ? 'show' : 'shows'} in{' '}
						{searched}
					</Typography>
					<LightsGrid>
						{rest.map((event) => (
							<LightsCard key={event.id} {...cardProps(event)} />
						))}
					</LightsGrid>
				</>
			)}
		</Box>
	);
}
