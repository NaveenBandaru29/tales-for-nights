'use client';

import { formatDate } from "@/app/utils/helpers";
import Link from "next/link";
import { useState } from "react";
import EditorTextReadOnly from "../common/CustomEditor/EditorTextReadOnly";
import { Divider, ListItemIcon, Menu, MenuItem } from "@mui/material";
import IconButton from "@/app/components/ui/IconButton";
import CustomTooltip from "@/app/components/ui/CustomTooltip";
import {
	DeleteOutlineRounded,
	EditOutlined,
	MoreHorizRounded,
	VisibilityOutlined,
} from "@mui/icons-material";

interface AdminManageCardProps {
	item: any;
	openDeleteModal: () => void;
}

const menuItemSx = {
	gap: 1.5,
	py: 1.25,
	fontSize: "0.875rem",
	color: "var(--muted)",
	"&:hover": { backgroundColor: "var(--surface-2)", color: "var(--ink)" },
} as const;

const AdminManageCard = ({ item, openDeleteModal }: AdminManageCardProps) => {
	const isTale = !!item?.title;
	const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
	const closeMenu = () => setMenuAnchor(null);

	const links = [
		{ label: "View", href: isTale ? `/tales/${item._id}` : "/raw", icon: <VisibilityOutlined sx={{ fontSize: 18 }} /> },
		{ label: "Edit", href: isTale ? `/admin/edit/${item._id}` : "/raw", icon: <EditOutlined sx={{ fontSize: 18 }} /> },
	];

	return (
		<li className="group border-b border-line last:border-b-0 transition-colors hover:bg-surface-2/60">
			<div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
				<div className="min-w-0 flex-1">
					{item?.title && (
						<h3 className="truncate font-display text-xl text-ink transition-colors group-hover:text-brass">
							{item.title}
						</h3>
					)}
					{item?.description ? (
						<p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
							{item.description}
						</p>
					) : (
						<div className="max-h-24 overflow-hidden text-sm">
							<EditorTextReadOnly content={item?.content} />
						</div>
					)}

					{item?.createdAt && (
						<p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-muted">
							{formatDate(item.createdAt)}
						</p>
					)}
				</div>

				<div className="flex shrink-0 items-center justify-end">
					<CustomTooltip title={menuAnchor ? '' : 'Item actions'}>
						<IconButton
						onClick={(e) => setMenuAnchor(e.currentTarget)}
						size="sm"
						variant={menuAnchor ? "brass" : "outline"}
						aria-label="Item actions"
						aria-haspopup="menu"
						aria-expanded={Boolean(menuAnchor)}
					>
						<MoreHorizRounded sx={{ fontSize: 20 }} />
					</IconButton>
					</CustomTooltip>

					<Menu
						anchorEl={menuAnchor}
						open={Boolean(menuAnchor)}
						onClose={closeMenu}
						anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
						transformOrigin={{ vertical: "top", horizontal: "right" }}
						slotProps={{
							paper: {
								sx: {
									mt: 1,
									minWidth: 180,
									border: "1px solid var(--line)",
									borderRadius: "12px",
									backgroundColor: "var(--surface)",
									backgroundImage: "none",
									boxShadow: "0 16px 40px -12px rgba(0,0,0,0.35)",
								},
							},
						}}
					>
						{links.map(({ label, href, icon }) => (
							<MenuItem
								key={label}
								component={Link}
								href={href}
								onClick={closeMenu}
								sx={menuItemSx}
							>
								<ListItemIcon sx={{ minWidth: 0, color: "inherit" }}>{icon}</ListItemIcon>
								{label}
							</MenuItem>
						))}
						<Divider sx={{ borderColor: "var(--line)" }} />
						<MenuItem
							onClick={() => {
								closeMenu();
								openDeleteModal();
							}}
							sx={{
								...menuItemSx,
								color: "var(--danger)",
								"&:hover": {
									backgroundColor: "color-mix(in srgb, var(--danger) 10%, transparent)",
									color: "var(--danger)",
								},
							}}
						>
							<ListItemIcon sx={{ minWidth: 0, color: "inherit" }}>
								<DeleteOutlineRounded sx={{ fontSize: 18 }} />
							</ListItemIcon>
							Delete
						</MenuItem>
					</Menu>
				</div>
			</div>
		</li>
	);
};

export default AdminManageCard;
