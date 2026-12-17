import { Box, Button, InputBase } from '@mui/material';
import { FilterSelect } from './ShowParts';
import { GENRES } from '../utils/event';

export const SORTS = [
	['date', 'Date'],
	['name', 'Name'],
];

function Field({ label, htmlFor, area, children }) {
	return (
		<Box
			sx={{
				gridArea: area,
				minWidth: 0,
				px: { xs: 1.75, md: 2.5 },
				py: 1,
				border: { xs: 1, md: 0 },
				borderRight: { md: 1 },
				// per breakpoint, because the borders above are
				borderColor: { xs: 'divider', md: 'divider' },
				borderRadius: { xs: 1.25, md: 0 },
				'&:last-of-type': { borderRight: { md: 0 } },
			}}>
			<Box
				component={htmlFor ? 'label' : 'div'}
				htmlFor={htmlFor}
				aria-hidden={htmlFor ? undefined : true}
				sx={{ display: 'block', fontSize: 14, color: 'text.secondary' }}>
				{label}
			</Box>
			{children}
		</Box>
	);
}

// The search bar for the Clean and House lights designs.
function SearchForm({
	city,
	setCity,
	genreFilter,
	setGenreFilter,
	sortBy,
	setSortBy,
	loading,
	handleSearch,
	sx,
}) {
	const value = { fontSize: 18, fontWeight: 500, width: '100%' };

	return (
		<Box
			component='form'
			onSubmit={handleSearch}
			sx={{
				display: 'grid',
				gridTemplateColumns: {
					xs: 'minmax(0, 1fr) minmax(0, 1fr)',
					md: 'minmax(0, 1fr) 210px 160px auto',
				},
				gridTemplateAreas: {
					xs: '"city city" "genre sort" "go go"',
					md: '"city genre sort go"',
				},
				gap: { xs: 1.25, md: 0 },
				width: '100%',
				p: { md: 1 },
				border: { md: 1 },
				borderColor: { md: 'divider' },
				borderRadius: { md: 1.75 },
				textAlign: 'left',
				...sx,
			}}>
			<Field label='City' htmlFor='city' area='city'>
				<InputBase
					id='city'
					value={city}
					onChange={(e) => setCity(e.target.value)}
					placeholder='Enter a city'
					required
					sx={value}
					inputProps={{ sx: { p: 0, height: 28 } }}
				/>
			</Field>
			<Field label='Genre' area='genre'>
				<FilterSelect
					label='Genre'
					value={genreFilter}
					onChange={setGenreFilter}
					options={GENRES}
					sx={value}
				/>
			</Field>
			<Field label='Sort by' area='sort'>
				<FilterSelect
					label='Sort by'
					value={sortBy}
					onChange={setSortBy}
					options={SORTS}
					sx={value}
				/>
			</Field>
			<Button
				type='submit'
				variant='contained'
				disabled={loading}
				sx={{ gridArea: 'go', fontSize: 17, px: 4, py: { xs: 2, md: 0 } }}>
				{loading ? 'Searching…' : 'Search'}
			</Button>
		</Box>
	);
}

export default SearchForm;
