import React, { createContext, useState, useContext, useMemo } from 'react';
import {
	ThemeProvider as MuiThemeProvider,
	useMediaQuery,
} from '@mui/material';
import { DESIGNS, getTheme } from '../theme';

const ThemeContext = createContext();

const savedDesign = () => {
	const id = localStorage.getItem('design');
	return DESIGNS.some((design) => design.id === id) ? id : 'clean';
};

export function ThemeProvider({ children }) {
	const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
	const [mode, setMode] = useState(prefersDarkMode ? 'dark' : 'light');
	const [design, setDesignState] = useState(savedDesign);

	const toggleColorMode = () => {
		setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
	};

	const setDesign = (id) => {
		localStorage.setItem('design', id);
		setDesignState(id);
	};

	const theme = useMemo(() => getTheme(mode, design), [mode, design]);

	return (
		<ThemeContext.Provider
			value={{ mode, toggleColorMode, design, setDesign }}>
			<MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
		</ThemeContext.Provider>
	);
}

export const useTheme = () => useContext(ThemeContext);
