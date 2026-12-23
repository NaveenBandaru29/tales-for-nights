'use client';

import { useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { useRouter } from 'next/navigation';
import { ListItemIcon, MenuItem } from '@mui/material';
import Button from '@/app/components/ui/Button';
import { LogOut } from 'lucide-react';

interface LogoutButtonProps {
	/** `menu-item` renders a row inside a menu; the default renders a full-width button. */
	variant?: 'button' | 'menu-item';
	onDone?: () => void;
}

export default function LogoutButton({ variant = 'button', onDone }: LogoutButtonProps) {
	const dispatch = useDispatch();
	const router = useRouter();

	const handleLogout = async () => {
		try {
			// Clear the cookie too, or Proxy still lets the admin pages open.
			await fetch('/api/auth/logout', { method: 'POST' });
		} catch {
			// The token in localStorage is cleared below in any case.
		}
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
					<LogOut size={18} />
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
			<LogOut size={18} />
			Logout
		</Button>
	);
}
