'use client';

import { formatDate } from "@/app/utils/helpers";
import { hiddenLabel } from "@/app/utils/hiddenLabel";
import { readableText } from "@/app/utils/plainText";
import ActionMenu, { type MenuAction } from "@/app/components/ui/ActionMenu";
import { TrashIcon } from "@/app/components/ui/MotionIcons";
import { Pencil, Pin, Eye, Heart, MessageCircle } from "lucide-react";
import Link from "next/link";

export type ManagedKind = "tale" | "raw" | "charm";

export interface ManagedItem {
	_id: string;
	title?: string;
	description?: string;
	/** Not sent for tales. */
	content?: string;
	author?: string | null;
	pinned?: boolean;
	createdAt?: string;
	status?: "published" | "draft";
	publishAt?: string | null;
	likeCount?: number;
	commentCount?: number;
}

interface AdminManageCardProps {
	kind: ManagedKind;
	item: ManagedItem;
	/** For lists that mix pieces by different people. */
	showAuthor?: boolean;
	openDeleteModal: () => void;
}

const AdminManageCard = ({ kind, item, showAuthor = false, openDeleteModal }: AdminManageCardProps) => {
	const isTale = kind === "tale";
	const hidden = hiddenLabel(item);

	const actions: MenuAction[] = [
		{ label: "View", href: isTale ? `/tales/${item._id}` : `/${kind}`, icon: <Eye size={18} /> },
		{ label: "Edit", href: isTale ? `/tales/edit/${item._id}` : `/${kind}?edit=${item._id}`, icon: <Pencil size={18} /> },
		{ label: "Delete", icon: <TrashIcon />, danger: true, onSelect: openDeleteModal },
	];

	return (
		<li className="flex items-start gap-3 border-b border-line px-4 py-4 t-colors last:border-b-0 hover:bg-surface-2/60 sm:items-center sm:gap-6 sm:px-6">
			<div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
				<div className="min-w-0 flex-1">
					{isTale ? (
						<>
							<Link href={`/tales/${item._id}`} className="text-lg text-ink">
								<h2 className="truncate hover:text-brass">{item.title}</h2>
							</Link>
							<p className="mt-0.5 line-clamp-1 wrap-break-word text-sm text-muted">
								{item.description}
							</p>
						</>
					) : (
						<p className="line-clamp-2 whitespace-pre-line wrap-break-word text-sm leading-relaxed text-ink">
							{readableText(item.content ?? "")}
						</p>
					)}
				</div>

				<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted sm:w-56 sm:shrink-0 sm:flex-col sm:flex-nowrap sm:items-start">
					{showAuthor && item.author && <span className="max-w-full truncate text-ink">By {item.author}</span>}
					{item.createdAt && <span className="tabular-nums">{formatDate(item.createdAt)}</span>}
					{/* Readers cannot respond to a draft. */}
					{!hidden && (
						<span className="flex items-center gap-3 tabular-nums">
							<span className="inline-flex items-center gap-1">
								<Heart size={13} aria-hidden="true" />
								{(item.likeCount ?? 0).toLocaleString("en")}
								<span className="sr-only">likes</span>
							</span>
							<span className="inline-flex items-center gap-1">
								<MessageCircle size={13} aria-hidden="true" />
								{(item.commentCount ?? 0).toLocaleString("en")}
								<span className="sr-only">comments</span>
							</span>
						</span>
					)}
					{hidden && (
						<span className="text-brass">
							{hidden === "Scheduled" && item.publishAt ? `Scheduled for ${formatDate(item.publishAt)}` : hidden}
						</span>
					)}
					{item.pinned && (
						<span className="inline-flex items-center gap-1 text-brass">
							<Pin size={12} aria-hidden="true" />
							Pinned
						</span>
					)}
				</div>
			</div>

			<ActionMenu label="Item actions" actions={actions} />
		</li>
	);
};

export default AdminManageCard;
