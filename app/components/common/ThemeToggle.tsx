// components/ThemeToggle.tsx
import { useId, type CSSProperties } from 'react';
import IconButton from '@/app/components/ui/IconButton';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { useTheme } from '@/app/context/ThemeContext';

const RAYS = [0, 1, 2, 3, 4, 5, 6, 7];

// Four-pointed stars like the ones in the landing artwork: x, y, size.
const STARS = [
    [18, 6.2, 3],
    [22, 10.6, 1.6],
    [13.6, 2.6, 1.5],
];

const starPath = ([x, y, r]: number[]) => {
    const waist = r * 0.22;
    return `M${x} ${y - r}L${x + waist} ${y - waist}L${x + r} ${y}L${x + waist} ${y + waist}L${x} ${y + r}L${x - waist} ${y + waist}L${x - r} ${y}L${x - waist} ${y - waist}Z`;
};

const order = (i: number) => ({ '--i': i }) as CSSProperties;

/** One drawing that turns from sun to moon. The shapes move in globals.css (`theme-icon`). */
const SunMoonIcon = () => {
    const maskId = useId();

    return (
        <svg className="theme-icon" width={22} height={22} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
                <rect width={24} height={24} fill="#fff" />
                <circle className="theme-icon__bite" cx={16} cy={8.5} r={7.2} fill="#000" />
            </mask>
            <g className="theme-icon__rays" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round">
                {RAYS.map((i) => (
                    <g key={i} transform={`rotate(${i * 45} 12 12)`} style={{ transformOrigin: '0 0' }}>
                        {/* Long and short in turn, like a sun drawn by hand. */}
                        <line className="theme-icon__ray" x1={12} y1={4.6} x2={12} y2={i % 2 ? 3.3 : 2} style={order(i)} />
                    </g>
                ))}
            </g>
            <g className="theme-icon__moon">
                <g mask={`url(#${maskId})`}>
                    <circle className="theme-icon__disc" cx={12} cy={12} r={4.8} />
                </g>
            </g>
            {STARS.map((star, i) => (
                <path key={i} className="theme-icon__star" d={starPath(star)} style={order(i)} />
            ))}
        </svg>
    );
};

const ThemeToggle = () => {
    const { isDarkMode, toggleDarkMode } = useTheme();
    const label = isDarkMode ? 'Switch to light mode' : 'Switch to dark mode';

    return (
        <CustomTooltip title={label}>
            <IconButton
                onClick={(event) => toggleDarkMode(event.currentTarget)}
                variant="ghost"
                className="theme-toggle"
                aria-label={label}
            >
                <SunMoonIcon />
            </IconButton>
        </CustomTooltip>
    );
};

export default ThemeToggle;
