'use client';
import React, { createContext, useContext, useSyncExternalStore, ReactNode } from 'react';

type ThemeContextType = {
    isDarkMode: boolean;
    toggleDarkMode: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// The `dark` class on <html> is the one source for the theme. The script in the
// root layout sets it before the first paint, from the saved or system choice.
const isDark = () => document.documentElement.classList.contains('dark');

const onThemeChange = (notify: () => void) => {
    const observer = new MutationObserver(notify);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const isDarkMode = useSyncExternalStore(onThemeChange, isDark, () => false);

    const toggleDarkMode = () => {
        const newIsDarkMode = !isDark();
        document.documentElement.classList.toggle('dark', newIsDarkMode);
        localStorage.setItem('theme', newIsDarkMode ? 'dark' : 'light');
    };

    const value = {
        isDarkMode,
        toggleDarkMode,
    };

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// Custom hook to use the theme context
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};