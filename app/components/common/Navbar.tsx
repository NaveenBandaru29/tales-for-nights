"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { useHydrated } from "@/app/hooks/useHydrated";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "@/app/hooks/useFocusTrap";
import LogoutButton from "../auth/LoginButton";
import Image from "next/image";
import { ListItemIcon, Menu, MenuItem } from "@mui/material";
import IconButton from "@/app/components/ui/IconButton";
import { MenuTransition } from "../ui/ScaleTransition";
import LinkButton from "@/app/components/ui/LinkButton";
import { X, Menu as MenuIcon, LayoutDashboard, ChevronDown, Feather, LogIn, Settings, UserRound, UserRoundPlus, Users, type LucideIcon } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import CustomTooltip from "@/app/components/ui/CustomTooltip";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_SMOOTH_OUT, PANEL_CLOSE, PANEL_OPEN } from "@/app/utils/motion";

const navLinks = [
	{ label: "Tales", path: "/tales" },
	{ label: "Charm", path: "/charm" },
	{ label: "Raw", path: "/raw" },
	{ label: "About", path: "/about" },
];

interface AccountLink {
	label: string;
	path: string;
	Icon: LucideIcon;
}

// An account publishes straight to the site, so the send page is for guests.
const guestLinks: AccountLink[] = [
	{ label: "Login", path: "/login", Icon: LogIn },
	{ label: "Sign up", path: "/signup", Icon: UserRoundPlus },
	{ label: "Send your words", path: "/submit", Icon: Feather },
];

const accountItemStyle = {
	gap: 1.5,
	py: 1.25,
	fontSize: "0.875rem",
	color: "var(--ink)",
	"&:hover": { backgroundColor: "var(--surface-2)" },
};

const avatarClass = "grid shrink-0 place-items-center rounded-full bg-brass-soft font-semibold uppercase leading-none text-brass";

function UserAvatar({ initial, size = "sm" }: { initial: string; size?: "sm" | "md" }) {
	return (
		<span aria-hidden="true" className={`${avatarClass} ${size === "md" ? "h-9 w-9 text-sm" : "h-7 w-7 text-[11px]"}`}>
			{initial}
		</span>
	);
}

export default function Navbar() {
	const hydrated = useHydrated();
	const { verified, user, isAuthenticated } = useSelector((state: RootState) => state.auth);
	const [isScrolled, setIsScrolled] = useState(false);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const menuButtonRef = useRef<HTMLButtonElement>(null);
	const pathname = usePathname();
	const [menuPathname, setMenuPathname] = useState(pathname);

	const isSignedIn = hydrated && verified;
	// A saved user may still be waiting for its check, so do not offer Login yet.
	const isGuest = hydrated && !verified && !isAuthenticated;
	const displayName = user?.name || user?.username || "Reader";
	const userInitial = displayName.trim().charAt(0).toUpperCase() || "?";
	const role = user?.isAdmin ? "Admin" : "Member";

	useEffect(() => {
		const handleScroll = () => setIsScrolled(window.scrollY > 10);
		window.addEventListener("scroll", handleScroll, { passive: true });
		handleScroll();
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	// Disable body scroll when the mobile menu is open
	useEffect(() => {
		document.body.style.overflow = isMenuOpen ? "hidden" : "auto";
		return () => {
			document.body.style.overflow = "auto";
		};
	}, [isMenuOpen]);

	useFocusTrap(menuRef, isMenuOpen);

	// Move focus into the open menu, let Escape close it, and give focus back.
	useEffect(() => {
		if (!isMenuOpen) return;
		const menuButton = menuButtonRef.current;
		menuRef.current?.querySelector<HTMLElement>("button")?.focus();
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setIsMenuOpen(false);
		};
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			menuButton?.focus({ preventScroll: true });
		};
	}, [isMenuOpen]);

	// Close menu on route change
	if (menuPathname !== pathname) {
		setMenuPathname(pathname);
		setIsMenuOpen(false);
		setUserMenuAnchor(null);
	}

	const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
	const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
	const accountLinks: AccountLink[] = isSignedIn
		? [
			{ label: "Dashboard", path: "/dashboard", Icon: LayoutDashboard },
			...(user?.isAdmin ? [{ label: "Users", path: "/users", Icon: Users }] : []),
			{ label: "Account settings", path: "/account", Icon: Settings },
		]
		: guestLinks;
	// On phones, Login and Sign up are buttons at the bottom of the menu.
	const sideBarLinks = [
		...navLinks,
		...accountLinks.filter(({ path }) => path !== "/login" && path !== "/signup" && (isSignedIn || isGuest)),
	];

	const opening = { duration: PANEL_OPEN, ease: EASE_SMOOTH_OUT };
	const closing = { duration: PANEL_CLOSE, ease: EASE_SMOOTH_OUT };

	const sidebarVariants = {
		open: { x: 0, transition: opening },
		closed: { x: "100%", transition: closing },
	};

	// While it fades out, a tap goes through it to the page.
	const overlayVariants = {
		open: { opacity: 1, pointerEvents: "auto" as const, transition: opening },
		closed: { opacity: 0, pointerEvents: "none" as const, transition: closing },
	};

	return (
		<header
			className={`fixed inset-x-0 top-0 z-50 border-b border-line transition-colors duration-(--duration-fast) ${isScrolled
				? "bg-paper/85 backdrop-blur-md"
				: "bg-transparent"
				}`}
		>
			<div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-[76px] sm:px-6">

				{/* Logo */}
				<Link href="/" className="group flex shrink-0 items-center gap-2.5">
					<Image
						src={"/TFN_LOGO.png"}
						alt=""
						width={32}
						height={32}
						className="block h-8 w-8 rounded-full ring-1 ring-line transition-transform duration-(--press-hover-out) ease-smooth-out group-hover:scale-105"
					/>
					<span className="flex flex-col leading-none">
						<span className="whitespace-nowrap font-display text-lg tracking-tight text-ink">
							Tales For Nights
						</span>
						<span className="mt-1 hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.18em] text-muted lg:block">
							I walk, I weep, I write
						</span>
					</span>
				</Link>

				{/* Desktop section links */}
				<nav className="hidden items-center md:flex lg:gap-1" aria-label="Sections">
					{navLinks.map((link) => (
						<Link
							key={link.path}
							href={link.path}
							className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-sm lg:px-3 t-colors ${isActive(link.path) ? "text-brass" : "text-muted hover:text-ink"
								}`}
						>
							{link.label}
						</Link>
					))}
				</nav>

				{/* Desktop right actions */}
				<div className="hidden items-center gap-2 md:flex">
					<ThemeToggle />

					{/* One quiet button for everything about the account. Until the account is
					    known, it only holds its place. */}
					<div className={isSignedIn || isGuest ? undefined : "invisible"}>
						{!isSignedIn && (
							<CustomTooltip describeChild title={userMenuAnchor ? '' : 'Login or sign up'}>
								<IconButton
									onClick={(e) => setUserMenuAnchor(e.currentTarget)}
									aria-label="Account"
									aria-haspopup="menu"
									aria-expanded={Boolean(userMenuAnchor)}
									variant="ghost"
								>
									<UserRound size={18} />
								</IconButton>
							</CustomTooltip>
						)}

						{isSignedIn && (
							<CustomTooltip describeChild title={userMenuAnchor ? '' : 'Account menu'}>
								<button
									type="button"
									onClick={(e) => setUserMenuAnchor(e.currentTarget)}
									aria-haspopup="menu"
									aria-expanded={Boolean(userMenuAnchor)}
									className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2 text-left t-press ${userMenuAnchor
										? "border-brass/50 bg-surface-2"
										: "border-line bg-surface/70 hover:border-ink/25"
										}`}
								>
									<UserAvatar initial={userInitial} />
									<span className="sr-only text-xs font-medium text-ink lg:not-sr-only lg:max-w-[8rem] lg:truncate">{displayName}</span>
									<span className="sr-only">, account menu</span>
									<ChevronDown
										size={18}
										className={`text-muted transition-transform ease-smooth-out ${userMenuAnchor ? "rotate-180 duration-(--duration-fast)" : "duration-(--duration-quick)"}`}
									/>
								</button>
							</CustomTooltip>
						)}

						<Menu
							anchorEl={userMenuAnchor}
							open={Boolean(userMenuAnchor)}
							onClose={() => setUserMenuAnchor(null)}
							slots={{ transition: MenuTransition }}
							anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
							transformOrigin={{ vertical: "top", horizontal: "right" }}
							slotProps={{
								paper: {
									sx: {
										mt: 1,
										minWidth: 240,
										border: "1px solid var(--line)",
										borderRadius: "12px",
										backgroundColor: "var(--surface)",
										backgroundImage: "none",
										boxShadow: "0 16px 40px -12px rgba(0,0,0,0.35)",
									},
								},
							}}
						>
							{/* A menu renders a <ul>, so the header is a <li>. */}
							{isSignedIn && (
								<li className="flex items-center gap-3 border-b border-line px-3.5 pb-3 pt-2">
									<UserAvatar initial={userInitial} size="md" />
									<div className="flex min-w-0 flex-col">
										<span className="truncate text-sm font-medium text-ink">{displayName}</span>
										<span className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted">
											{role}
										</span>
									</div>
								</li>
							)}
							{accountLinks.map(({ label, path, Icon }) => (
								<MenuItem
									key={path}
									component={Link}
									href={path}
									selected={isActive(path)}
									onClick={() => setUserMenuAnchor(null)}
									sx={accountItemStyle}
								>
									<ListItemIcon sx={{ minWidth: 0, color: "inherit" }}>
										<Icon size={18} />
									</ListItemIcon>
									{label}
								</MenuItem>
							))}
							{isSignedIn && <LogoutButton variant="menu-item" onDone={() => setUserMenuAnchor(null)} />}
						</Menu>
					</div>
				</div>

				{/* Mobile menu toggle & theme toggle */}
				<div className="flex items-center gap-1 md:hidden">
					<ThemeToggle />
					<CustomTooltip title="Toggle navigation menu">
						<IconButton ref={menuButtonRef} onClick={toggleMenu} aria-label="Toggle navigation menu" aria-haspopup="dialog" aria-expanded={isMenuOpen} variant="ghost">
							{isMenuOpen ? <X size={18} /> : <MenuIcon size={18} />}
						</IconButton>
					</CustomTooltip>
				</div>
			</div>

			{/* The phone menu sits on the page, not in the header: on a scrolled page the blur of
			    the header would keep the dark layer to the height of the header. */}
			{hydrated && createPortal(
				<AnimatePresence>
					{isMenuOpen && (
						<>
							<motion.div
								className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden"
								variants={overlayVariants}
								initial="closed"
								animate="open"
								exit="closed"
								onClick={toggleMenu}
							/>

							<motion.div
								ref={menuRef}
								role="dialog"
								data-lenis-prevent
								aria-modal="true"
								aria-label="Menu"
								className="fixed right-0 top-0 z-50 flex h-[100dvh] w-3/4 max-w-sm flex-col border-l border-line bg-paper md:hidden"
								variants={sidebarVariants}
								initial="closed"
								animate="open"
								exit="closed"
							>
								<div className="flex items-center justify-between border-b border-line p-4">
									<span className="eyebrow">Menu</span>
									<IconButton onClick={toggleMenu} size="sm" variant="ghost" aria-label="Close menu">
										<X size={18} />
									</IconButton>
								</div>

								<div className="flex flex-col gap-1 overflow-y-auto p-3">
									{sideBarLinks.map((link) => (
										<Link
											key={link.path}
											href={link.path}
											className={`flex items-center justify-between rounded-lg px-4 py-3 text-base t-press t-press--wide ${isActive(link.path)
												? "bg-surface-2 text-ink"
												: "text-muted hover:bg-surface-2 hover:text-ink"
												}`}
											onClick={toggleMenu}
										>
											{link.label}
											{isActive(link.path) && <span className="h-1.5 w-1.5 rounded-full bg-brass" />}
										</Link>
									))}
								</div>

								{/* Guest block */}
								{isGuest && (
									<div className="mt-auto grid grid-cols-2 gap-3 border-t border-line p-4">
										<LinkButton href="/login">Login</LinkButton>
										<LinkButton href="/signup" variant="primary">Sign up</LinkButton>
									</div>
								)}

								{/* Signed-in block */}
								{isSignedIn && (
									<div className="mt-auto border-t border-line p-4">
										<div className="mb-4 flex items-center gap-3 rounded-xl border border-line bg-surface/60 p-3">
											<UserAvatar initial={userInitial} size="md" />
											<div className="flex min-w-0 flex-col">
												<span className="text-[10px] uppercase tracking-[0.16em] text-muted">Signed in as</span>
												<span className="truncate text-sm font-medium text-ink">{displayName}</span>
											</div>
											<span className="ml-auto rounded-full border border-brass/40 bg-brass-soft px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-brass">
												{role}
											</span>
										</div>
										<LogoutButton onDone={toggleMenu} />
									</div>
								)}
							</motion.div>
						</>
					)}
				</AnimatePresence>,
				document.body
			)}
		</header>
	);
}
