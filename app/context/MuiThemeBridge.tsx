'use client';

import { ReactNode, useMemo } from 'react';
import { createTheme, ThemeProvider as MuiProvider } from '@mui/material/styles';
import { useTheme } from './ThemeContext';

/**
 * Keeps MUI's palette in step with the app theme. Uses the same CSS tokens
 * as the Tailwind layer so MUI parts match the rest of the shell.
 */
export function MuiThemeBridge({ children }: { children: ReactNode }) {
  const { isDarkMode } = useTheme();

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? 'dark' : 'light',
          primary: { main: isDarkMode ? '#d9a45f' : '#96662a' },
          background: {
            default: isDarkMode ? '#0e0d0b' : '#f4f1e9',
            paper: isDarkMode ? '#16140f' : '#fffdf8',
          },
          text: {
            primary: isDarkMode ? '#f3eee3' : '#1b1813',
            secondary: isDarkMode ? '#a49d8e' : '#6e675a',
          },
          divider: isDarkMode ? '#2c2820' : '#ded6c5',
        },
        shape: { borderRadius: 10 },
        typography: { fontFamily: 'var(--font-outfit), ui-sans-serif, system-ui, sans-serif' },
      }),
    [isDarkMode],
  );

  return <MuiProvider theme={theme}>{children}</MuiProvider>;
}
