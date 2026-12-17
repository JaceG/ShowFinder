import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { DESIGNS } from '../theme';
import { useTheme } from '../context/ThemeContext';

// Looks the same in every design, so it reads as a control over the site, not part of it.
function DesignToggle() {
	const { design, setDesign } = useTheme();

	return (
		<Box
			component='fieldset'
			sx={{
				position: 'fixed',
				bottom: 16,
				left: '50%',
				transform: 'translateX(-50%)',
				zIndex: 'appBar',
				display: 'flex',
				m: 0,
				p: 0.5,
				border: '1px solid rgba(255, 255, 255, 0.35)',
				borderRadius: '999px',
				bgcolor: '#000000',
				color: '#FFFFFF',
				fontFamily: 'system-ui, sans-serif',
				fontSize: 15,
			}}>
			<Box component='legend' sx={visuallyHidden}>
				Site design
			</Box>
			{DESIGNS.map(({ id, label }) => (
				<Box
					key={id}
					component='label'
					sx={{
						position: 'relative',
						px: { xs: 1.5, sm: 2 },
						py: 1.25,
						borderRadius: '999px',
						cursor: 'pointer',
						whiteSpace: 'nowrap',
						'&:hover': { bgcolor: 'rgba(255, 255, 255, 0.16)' },
						'&:has(:checked)': { bgcolor: '#FFFFFF', color: '#000000' },
						'&:has(:focus-visible)': {
							outline: '3px solid #4BA3EC',
							outlineOffset: 2,
						},
					}}>
					<input
						type='radio'
						name='design'
						value={id}
						checked={design === id}
						onChange={() => setDesign(id)}
						style={visuallyHidden}
					/>
					{label}
				</Box>
			))}
		</Box>
	);
}

export default DesignToggle;
