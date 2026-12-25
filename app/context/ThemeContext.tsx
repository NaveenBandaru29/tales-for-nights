'use client';
import { createContext, useContext, useRef, useSyncExternalStore, ReactNode } from 'react';

type ThemeContextType = {
    isDarkMode: boolean;
    /** `from` is the button that was pressed: the new theme spreads out from it. */
    toggleDarkMode: (from?: Element) => void;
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

// Tells globals.css where the circle of the new theme starts and how far it must
// grow to reach the farthest corner.
const placeSweep = (from?: Element) => {
    const { style } = document.documentElement;
    const box = from?.getBoundingClientRect();
    const x = box ? box.left + box.width / 2 : window.innerWidth / 2;
    const y = box ? box.top + box.height / 2 : 0;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    style.setProperty('--sweep-x', `${x}px`);
    style.setProperty('--sweep-y', `${y}px`);
    style.setProperty('--sweep-reach', `${Math.ceil(reach)}px`);
};

// A slow phone cannot draw the whole page twice for every frame. After two frames
// that took longer than 1/24 of a second, the new theme shows at once.
const endWhenSlow = (sweep: ViewTransition) => {
    let isOver = false;
    const stop = () => {
        isOver = true;
    };
    sweep.finished.then(stop, stop);

    let last = performance.now();
    let lateFrames = 0;
    const check = () => {
        if (isOver) return;
        const now = performance.now();
        if (now - last > 1000 / 24) lateFrames += 1;
        last = now;
        if (lateFrames === 2) sweep.skipTransition();
        else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const isDarkMode = useSyncExternalStore(onThemeChange, isDark, () => false);

    // The theme asked for last. A sweep changes the class a moment after the click,
    // so a quick second click cannot rely on the class.
    const wantedRef = useRef<boolean | null>(null);
    const switchRef = useRef(0);

    const toggleDarkMode = (from?: Element) => {
        const root = document.documentElement;
        const newIsDarkMode = !(wantedRef.current ?? isDark());
        const id = ++switchRef.current;
        const isLatest = () => switchRef.current === id;

        wantedRef.current = newIsDarkMode;
        localStorage.setItem('theme', newIsDarkMode ? 'dark' : 'light');

        const apply = () => {
            root.classList.toggle('dark', newIsDarkMode);
        };
        // While this is set, no colour fades on its own (globals.css).
        const allowFades = () => {
            if (isLatest()) root.toggleAttribute('data-theme-switching', false);
        };
        // While the sweep runs, the browser sends every click to <html>. Give each
        // one back to what is under the pointer. Firefox only misses the button, and
        // sends its clicks to the box around it.
        const catchLostClick = (event: MouseEvent) => {
            if (!isLatest() || from?.contains(event.target as Node)) return;
            const { clientX: x, clientY: y } = event;
            const box = from?.getBoundingClientRect();
            if (box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) {
                toggleDarkMode(from);
                return;
            }
            if (event.target !== root) return;
            // Anything else ends the sweep first, because the page has no targets until then.
            const passOn = () => {
                const target = document.elementFromPoint(x, y);
                if (!target || target === root) return;
                target.closest<HTMLElement>('input, textarea, [contenteditable="true"]')?.focus();
                target.dispatchEvent(new MouseEvent('click', event));
            };
            sweep.finished.then(passOn, passOn);
            sweep.skipTransition();
        };
        const finish = () => {
            window.removeEventListener('click', catchLostClick);
            if (!isLatest()) return;
            wantedRef.current = null;
            root.toggleAttribute('data-theme-sweep', false);
            allowFades();
        };

        root.toggleAttribute('data-theme-switching', true);

        // Without support, or with reduced motion, the theme changes at once.
        const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (isCalm || !document.startViewTransition) {
            apply();
            // Two frames: MUI gets its new colours in a render after this one.
            requestAnimationFrame(() => requestAnimationFrame(finish));
            return;
        }

        window.addEventListener('click', catchLostClick);
        placeSweep(from);
        root.toggleAttribute('data-theme-sweep', true);
        const sweep = document.startViewTransition(apply);
        // `ready` rejects when a second click, or a hidden tab, skips the sweep.
        sweep.ready.then(() => {
            allowFades();
            endWhenSlow(sweep);
        }, () => {});
        sweep.finished.then(finish, finish);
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