import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Box, Button, IconButton } from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import { Logo } from './ShowParts';
import { useTheme } from '../context/ThemeContext';

const Navigation = () => {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const user = JSON.parse(localStorage.getItem('user'));
	const { design, toggleColorMode } = useTheme();
	// The clean home page already opens with the logo and name.
	const showBrand = design !== 'clean' || pathname !== '/';

	return (
		<Box
			component='nav'
			aria-label='Main'
			sx={{
				position: 'relative',
				zIndex: 2,
				height: 80,
				px: { xs: 1.5, md: 6 },
				display: 'flex',
				alignItems: 'center',
				gap: { xs: 0, md: 1 },
				bgcolor: 'nav',
				color: 'text.primary',
				'& .MuiButton-root': { px: { xs: 1, md: 1.75 } },
				'& .MuiButton-text': { color: 'inherit' },
			}}>
			{showBrand && (
				<Button
					component={Link}
					to='/'
					sx={{
						gap: 1,
						fontFamily: (theme) => theme.typography.h1.fontFamily,
						fontSize: design === 'posters' ? { xs: 28, md: 36 } : 20,
						fontWeight: design === 'posters' ? 400 : 600,
					}}>
					<Logo size={{ xs: 44, md: 58 }} sx={{ my: -1, ml: -1 }} />
					ShowFinder
				</Button>
			)}
			<Box sx={{ flex: 1 }} />
			{design === 'clean' && (
				<IconButton
					onClick={toggleColorMode}
					aria-label='Switch between light and dark'
					color='inherit'>
					<Brightness4Icon />
				</IconButton>
			)}
			{user ? (
				<>
					<Button component={Link} to='/saved-events'>
						Saved shows
					</Button>
					<Button
						onClick={() => {
							localStorage.removeItem('token');
							localStorage.removeItem('user');
							navigate('/');
						}}>
						Log out
					</Button>
				</>
			) : (
				<>
					<Button component={Link} to='/login'>
						Log in
					</Button>
					<Button
						component={Link}
						to='/signup'
						variant={design === 'clean' ? 'contained' : 'text'}>
						Sign up
					</Button>
				</>
			)}
		</Box>
	);
};

export default Navigation;
