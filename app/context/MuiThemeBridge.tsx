'use client';

import { ReactNode, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import { createTheme, ThemeProvider as MuiProvider } from '@mui/material/styles';
import { useTheme } from './ThemeContext';

/** The MUI theme of the app in light or dark. */
export const appTheme = (isDarkMode: boolean) =>
  createTheme({
    motion: { reducedMotion: 'system' },
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      primary: { main: isDarkMode ? '#d9a45f' : '#8a5c22' },
      background: {
        default: isDarkMode ? '#0e0d0b' : '#f4f1e9',
        paper: isDarkMode ? '#16140f' : '#fffdf8',
      },
      text: {
        primary: isDarkMode ? '#f3eee3' : '#1b1813',
        secondary: isDarkMode ? '#a49d8e' : '#696255',
      },
      divider: isDarkMode ? '#2c2820' : '#ded6c5',
    },
    shape: { borderRadius: 10 },
    typography: { fontFamily: 'var(--font-outfit), ui-sans-serif, system-ui, sans-serif' },
  });

/**
 * Keeps MUI's palette in step with the app theme. Uses the same CSS tokens
 * as the Tailwind layer so MUI parts match the rest of the shell. MUI and Framer
 * Motion both follow the "reduce motion" setting of the device only when told to.
 */
export function MuiThemeBridge({ children }: { children: ReactNode }) {
  const { isDarkMode } = useTheme();

  const theme = useMemo(() => appTheme(isDarkMode), [isDarkMode]);

  return (
    <MuiProvider theme={theme}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </MuiProvider>
  );
}
