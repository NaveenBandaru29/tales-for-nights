// components/ThemeToggle.tsx
import IconButton from '@/app/components/ui/IconButton';
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/app/context/ThemeContext';

const ThemeToggle = () => {
    const { isDarkMode, toggleDarkMode } = useTheme();

    return (
        <CustomTooltip title={isDarkMode ? 'Toggle light mode' : 'Toggle dark mode'}>
            <IconButton onClick={toggleDarkMode} variant="ghost" aria-label="Toggle theme">
                {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
            </IconButton>
        </CustomTooltip>
    );
};

export default ThemeToggle;
