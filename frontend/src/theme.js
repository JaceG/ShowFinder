import { createTheme } from '@mui/material';

export const DESIGNS = [
	{ id: 'clean', label: 'Clean' },
	{ id: 'posters', label: 'Posters' },
	{ id: 'lights', label: 'Lights' },
	{ id: 'times', label: 'Set times' },
];

const CLEAN = {
	font: '"Albert Sans", sans-serif',
	heading: { fontWeight: 400, letterSpacing: '-0.01em' },
	radius: 8,
};

const getLook = (design, mode) => {
	switch (design) {
		case 'posters':
			return {
				font: '"Sofia Sans", sans-serif',
				heading: { fontFamily: '"League Gothic", sans-serif' },
				radius: 0,
				nav: '#FFD21F',
				palette: {
					mode: 'light',
					primary: { main: '#17153B', contrastText: '#FFD21F' },
					accent: { main: '#FFD21F', dark: '#E8BC00', contrastText: '#17153B' },
					background: { default: '#E4E7E9', paper: '#FFFFFF' },
					text: { primary: '#17153B', secondary: '#4A4868' },
					divider: '#17153B',
				},
			};
		case 'lights':
			return {
				font: '"Mona Sans", sans-serif',
				heading: { fontWeight: 600, letterSpacing: '-0.02em' },
				radius: 4,
				buttonRadius: 999,
				nav: 'transparent',
				palette: {
					mode: 'dark',
					primary: { main: '#FFBE55', contrastText: '#1A1446' },
					accent: { main: '#FFBE55', dark: '#F0A92F', contrastText: '#1A1446' },
					background: { default: '#1A1446', paper: '#2A2168' },
					text: { primary: '#FFFFFF', secondary: '#CFC8F2' },
					divider: 'rgba(255, 255, 255, 0.28)',
				},
			};
		case 'times':
			return {
				font: '"Schibsted Grotesk", sans-serif',
				heading: { fontWeight: 700, letterSpacing: '-0.02em' },
				radius: 10,
				nav: '#FFFFFF',
				palette: {
					mode: 'light',
					primary: { main: '#0B6B4B', contrastText: '#FFFFFF' },
					accent: { main: '#FFD65C', dark: '#F2C22E', contrastText: '#12362B' },
					background: { default: '#FFFFFF', paper: '#EDF3EE' },
					text: { primary: '#12362B', secondary: '#4E665D' },
					divider: '#CFDCD3',
				},
			};
		default:
			return mode === 'dark'
				? {
						...CLEAN,
						nav: '#121212',
						palette: {
							mode: 'dark',
							primary: { main: '#8CC4F7', contrastText: '#0B1B2B' },
							accent: { main: '#17324A', dark: '#1F4261', contrastText: '#BFE0FB' },
							background: { default: '#121212', paper: '#1E1E1E' },
							text: { primary: '#FFFFFF', secondary: 'rgba(255, 255, 255, 0.7)' },
							divider: 'rgba(255, 255, 255, 0.24)',
						},
				  }
				: {
						...CLEAN,
						nav: '#FFFFFF',
						palette: {
							mode: 'light',
							primary: { main: '#0B62B8', contrastText: '#FFFFFF' },
							accent: { main: '#E6F2FC', dark: '#D3E7F9', contrastText: '#0A4C8F' },
							background: { default: '#FFFFFF', paper: '#F3F8FC' },
							text: { primary: '#14181C', secondary: '#56626D' },
							divider: '#CBD5DD',
						},
				  };
	}
};

// The light and dark modes only apply to the clean design; the others have one look each.
export const getTheme = (mode, design = 'clean') => {
	const { font, heading, radius, buttonRadius, nav, palette } = getLook(
		design,
		mode
	);
	const h = { fontFamily: font, ...heading };
	return createTheme({
		typography: {
			fontFamily: font,
			h1: h,
			h2: h,
			h3: h,
			h4: h,
			h5: h,
			h6: { fontFamily: font, fontWeight: 600 },
			button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem' },
		},
		shape: { borderRadius: radius },
		palette: { ...palette, nav },
		components: {
			MuiButton: {
				defaultProps: { disableElevation: true },
				styleOverrides: {
					root: {
						borderRadius: buttonRadius ?? radius,
						padding: '10px 18px',
						lineHeight: 1.3,
						whiteSpace: 'nowrap',
					},
				},
			},
			MuiCard: {
				defaultProps: { elevation: 0 },
				styleOverrides: { root: { backgroundImage: 'none' } },
			},
		},
	});
};
