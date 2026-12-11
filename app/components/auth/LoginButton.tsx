'use client';

import { useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { useRouter } from 'next/navigation';
import { ListItemIcon, MenuItem } from '@mui/material';
import Button from '@/app/components/ui/Button';
import LogoutIcon from '@mui/icons-material/Logout';

interface LogoutButtonProps {
	/** `menu-item` renders a row inside a menu; the default renders a full-width button. */
	variant?: 'button' | 'menu-item';
	onDone?: () => void;
}

export default function LogoutButton({ variant = 'button', onDone }: LogoutButtonProps) {
	const dispatch = useDispatch();
	const router = useRouter();

	const handleLogout = () => {
		dispatch(logout());
		router.push('/');
		onDone?.();
	};

	if (variant === 'menu-item') {
		return (
			<MenuItem
				onClick={handleLogout}
				sx={{
					gap: 1.5,
					py: 1.25,
					fontSize: '0.875rem',
					color: 'var(--danger)',
					'&:hover': { backgroundColor: 'color-mix(in srgb, var(--danger) 10%, transparent)' },
				}}
			>
				<ListItemIcon sx={{ minWidth: 0, color: 'inherit' }}>
					<LogoutIcon sx={{ fontSize: 18 }} />
				</ListItemIcon>
				Logout
			</MenuItem>
		);
	}

	return (
		<Button
			variant="danger-outline"
			className="w-full"
			onClick={handleLogout}
		>
			<LogoutIcon sx={{ fontSize: 18 }} />
			Logout
		</Button>
	);
}
