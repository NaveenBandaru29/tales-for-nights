"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { useHydrated } from "@/app/hooks/useHydrated";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LogoutButton from "../auth/LoginButton";
import Image from "next/image";
import { Divider, Menu } from "@mui/material";
import IconButton from "@/app/components/ui/IconButton";
import { X, Menu as MenuIcon, LayoutDashboard, ChevronDown } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import CustomTooltip from "@/app/components/ui/CustomTooltip";
import { AnimatePresence, motion } from "framer-motion";

const navLinks = [
	{ label: "Tales", path: "/tales" },
	{ label: "Charm", path: "/charm" },
	{ label: "Venom", path: "/raw" },
	{ label: "About", path: "/about" },
	{ label: "Send your words", path: "/submit" },
];

const avatarClass = "grid shrink-0 place-items-center rounded-full bg-brass-soft font-semibold uppercase leading-none text-brass";

function UserAvatar({ initial, size = "sm" }: { initial: string; size?: "sm" | "md" }) {
	return (
		<span className={`${avatarClass} ${size === "md" ? "h-9 w-9 text-sm" : "h-7 w-7 text-[11px]"}`}>
			{initial}
		</span>
	);
}

export default function Navbar() {
	const hydrated = useHydrated();
	const { verified, user } = useSelector((state: RootState) => state.auth);
	const [isScrolled, setIsScrolled] = useState(false);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
	const pathname = usePathname();

	const isSignedIn = hydrated && verified;
	const isAdmin = isSignedIn && user?.isAdmin;
	const username = user?.username || "Reader";
	const userInitial = username.trim().charAt(0).toUpperCase() || "?";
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

	// Close menu on route change
	useEffect(() => {
		setIsMenuOpen(false);
		setUserMenuAnchor(null);
	}, [pathname]);

	const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
	const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
	// An admin publishes straight to the site, so the send page is not for them.
	const sectionLinks = isAdmin ? navLinks.filter((link) => link.path !== "/submit") : navLinks;
	const sideBarLinks = isAdmin
		? [...sectionLinks, { label: "Admin Dashboard", path: "/admin" }]
		: sectionLinks;

	const sidebarVariants = {
		open: { x: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
		closed: { x: "100%", transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
	};

	const overlayVariants = {
		open: { opacity: 1, transition: { duration: 0.3 } },
		closed: { opacity: 0, transition: { duration: 0.3 } },
	};

	const itemVariants = {
		open: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
		closed: { opacity: 0, y: 20, transition: { duration: 0.2 } },
	};

	return (
		<header
			className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${isScrolled
				? "border-line bg-paper/85 backdrop-blur-md"
				: "border-transparent bg-transparent"
				}`}
		>
			<div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-[76px] sm:px-6">

				{/* Logo */}
				<Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Tales For Nights home">
					<Image
						src={"/TFN_LOGO.png"}
						alt="Tales For Nights logo"
						width={32}
						height={32}
						className="block h-8 w-8 rounded-full ring-1 ring-line transition-transform duration-300 group-hover:scale-105"
					/>
					<span className="flex flex-col leading-none">
						<span className="whitespace-nowrap font-display text-lg tracking-tight text-ink">
							Tales For Nights
						</span>
						<span className="mt-1 hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.18em] text-muted md:block">
							I walk, I weep, I write
						</span>
					</span>
				</Link>

				{/* Desktop section links */}
				<nav className="hidden items-center gap-1 sm:flex" aria-label="Sections">
					{sectionLinks.map((link) => (
						<Link
							key={link.path}
							href={link.path}
							className={`rounded-lg px-3 py-2 text-sm transition-colors duration-200 ${isActive(link.path) ? "text-brass" : "text-muted hover:text-ink"
								}`}
						>
							{link.label}
						</Link>
					))}
				</nav>

				{/* Desktop right actions */}
				<div className="hidden items-center gap-2 sm:flex">
					{isAdmin && (
						<Link
							href="/admin"
							className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-200 ${isActive("/admin")
								? "border-brass/40 bg-brass-soft text-brass"
								: "border-line text-muted hover:border-ink/25 hover:text-ink"
								}`}
						>
							<LayoutDashboard size={16} />
							<span className="hidden lg:inline">Dashboard</span>
						</Link>
					)}

					<ThemeToggle />

					{isSignedIn && (
						<div className="ml-1 border-l border-line pl-3">
							<CustomTooltip title={userMenuAnchor ? '' : 'Account menu'}>
								<button
									type="button"
									onClick={(e) => setUserMenuAnchor(e.currentTarget)}
									aria-label="Account menu"
									aria-haspopup="menu"
									aria-expanded={Boolean(userMenuAnchor)}
									className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2 text-left transition-colors duration-200 ${userMenuAnchor
										? "border-brass/50 bg-surface-2"
										: "border-line bg-surface/70 hover:border-ink/25"
										}`}
								>
									<UserAvatar initial={userInitial} />
									<span className="hidden max-w-[8rem] truncate text-xs font-medium text-ink lg:block">{username}</span>
									<ChevronDown
										size={18}
										className={`text-muted transition-transform duration-200 ${userMenuAnchor ? "rotate-180" : ""}`}
									/>
								</button>
							</CustomTooltip>

							<Menu
								anchorEl={userMenuAnchor}
								open={Boolean(userMenuAnchor)}
								onClose={() => setUserMenuAnchor(null)}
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
								<li className="flex items-center gap-3 px-3.5 py-3">
									<UserAvatar initial={userInitial} size="md" />
									<div className="flex min-w-0 flex-col">
										<span className="truncate text-sm font-medium text-ink">{username}</span>
										<span className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted">
											{role}
										</span>
									</div>
								</li>
								<Divider sx={{ borderColor: "var(--line)" }} />
								<LogoutButton variant="menu-item" onDone={() => setUserMenuAnchor(null)} />
							</Menu>
						</div>
					)}
				</div>

				{/* Mobile menu toggle & theme toggle */}
				<div className="flex items-center gap-1 sm:hidden">
					<ThemeToggle />
					<CustomTooltip title="Toggle navigation menu">
						<IconButton onClick={toggleMenu} aria-label="Toggle navigation menu" variant="ghost">
							{isMenuOpen ? <X size={18} /> : <MenuIcon size={18} />}
						</IconButton>
					</CustomTooltip>
				</div>
			</div>

			{/* Mobile menu overlay & content */}
			<AnimatePresence>
				{isMenuOpen && (
					<>
						<motion.div
							className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm sm:hidden"
							variants={overlayVariants}
							initial="closed"
							animate="open"
							exit="closed"
							onClick={toggleMenu}
						/>

						<motion.div
							className="fixed right-0 top-0 z-50 flex h-[100dvh] w-3/4 max-w-sm flex-col border-l border-line bg-paper sm:hidden"
							variants={sidebarVariants}
							initial="closed"
							animate="open"
							exit="closed"
						>
							<div className="flex items-center justify-between border-b border-line p-4">
								<span className="eyebrow">Menu</span>
								<CustomTooltip title="Close menu">
									<IconButton onClick={toggleMenu} size="sm" variant="ghost" aria-label="Close menu">
										<X size={18} />
									</IconButton>
								</CustomTooltip>
							</div>

							<div className="flex flex-col gap-1 overflow-y-auto p-3">
								{sideBarLinks.map((link, i) => (
									<motion.div
										key={link.path}
										variants={itemVariants}
										initial="closed"
										animate="open"
										transition={{ delay: i * 0.05 }}
									>
										<Link
											href={link.path}
											className={`flex items-center justify-between rounded-lg px-4 py-3 text-base transition-colors duration-200 ${isActive(link.path)
												? "bg-surface-2 text-ink"
												: "text-muted hover:bg-surface-2 hover:text-ink"
												}`}
											onClick={toggleMenu}
										>
											{link.label}
											{isActive(link.path) && <span className="h-1.5 w-1.5 rounded-full bg-brass" />}
										</Link>
									</motion.div>
								))}
							</div>

							{/* Signed-in block */}
							{isSignedIn && (
								<motion.div
									className="mt-auto border-t border-line p-4"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									transition={{ delay: 0.3 }}
								>
									<div className="mb-4 flex items-center gap-3 rounded-xl border border-line bg-surface/60 p-3">
										<UserAvatar initial={userInitial} size="md" />
										<div className="flex min-w-0 flex-col">
											<span className="text-[10px] uppercase tracking-[0.16em] text-muted">Signed in as</span>
											<span className="truncate text-sm font-medium text-ink">{username}</span>
										</div>
										<span className="ml-auto rounded-full border border-brass/40 bg-brass-soft px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-brass">
											{role}
										</span>
									</div>
									<div onClick={toggleMenu} className="cursor-pointer">
										<LogoutButton />
									</div>
								</motion.div>
							)}
						</motion.div>
					</>
				)}
			</AnimatePresence>
		</header>
	);
}
