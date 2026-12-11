// components/ThemeToggle.tsx
import IconButton from '@/app/components/ui/IconButton';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import DarkModeIcon from '@mui/icons-material/DarkMode'; // Moon icon
import LightModeIcon from '@mui/icons-material/LightMode'; // Sun icon
import { useTheme } from '@/app/context/ThemeContext';

const ThemeToggle = () => {
    const { isDarkMode, toggleDarkMode } = useTheme();

    return (
        <CustomTooltip title={isDarkMode ? 'Toggle light mode' : 'Toggle dark mode'}>
            <IconButton onClick={toggleDarkMode} variant="ghost" aria-label="Toggle theme">
                {isDarkMode ? <DarkModeIcon fontSize="small" /> : <LightModeIcon fontSize="small" />}
            </IconButton>
        </CustomTooltip>
    );
};

export default ThemeToggle;
