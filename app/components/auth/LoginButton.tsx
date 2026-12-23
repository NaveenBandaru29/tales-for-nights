'use client';

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { logout } from '../../store/slices/authSlice';
import { useRouter } from 'next/navigation';
import { Alert, ListItemIcon, MenuItem, Snackbar } from '@mui/material';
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
	const queryClient = useQueryClient();
	const [failed, setFailed] = useState(false);

	const handleLogout = async () => {
		try {
			// Only the server can clear the login cookie.
			const response = await fetch('/api/auth/logout', { method: 'POST' });
			if (!response.ok) throw new Error('Logout failed');
		} catch {
			// The cookie is still there, so do not look signed out.
			setFailed(true);
			return;
		}
		dispatch(logout());
		// Drop loaded drafts and own pieces before the next person signs in.
		queryClient.clear();
		router.push('/');
		// Visited pages were built for this user, so drop those as well.
		router.refresh();
		onDone?.();
	};

	const failure = (
		<Snackbar
			open={failed}
			autoHideDuration={6000}
			onClose={(_event, reason) => {
				if (reason !== 'clickaway') setFailed(false);
			}}
			anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
		>
			<Alert severity="error" variant="filled" onClose={() => setFailed(false)}>
				Could not log out. Check your connection and try again.
			</Alert>
		</Snackbar>
	);

	if (variant === 'menu-item') {
		return (
			<>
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
				{failure}
			</>
		);
	}

	return (
		<>
			<Button
				variant="danger-outline"
				className="w-full"
				onClick={handleLogout}
			>
				<LogOut size={18} />
				Logout
			</Button>
			{failure}
		</>
	);
}
