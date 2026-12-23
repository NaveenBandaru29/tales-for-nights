'use client';

import { formatDate } from "@/app/utils/helpers";
import { hiddenLabel } from "@/app/utils/hiddenLabel";
import { plainText, textParagraphs } from "@/app/utils/plainText";
import ActionMenu, { type MenuAction } from "@/app/components/ui/ActionMenu";
import { Trash2, Pencil, Pin, Eye } from "lucide-react";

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
}

interface AdminManageCardProps {
	kind: ManagedKind;
	item: ManagedItem;
	/** For lists that mix pieces by different people. */
	showAuthor?: boolean;
	openDeleteModal: () => void;
}

/** The words of a raw or charm, one line of text for each paragraph. */
const excerpt = (html = "") => textParagraphs(html).filter(Boolean).join("\n") || plainText(html);

const AdminManageCard = ({ kind, item, showAuthor = false, openDeleteModal }: AdminManageCardProps) => {
	const isTale = kind === "tale";
	const hidden = hiddenLabel(item);

	const actions: MenuAction[] = [
		{ label: "View", href: isTale ? `/tales/${item._id}` : `/${kind}`, icon: <Eye size={18} /> },
		{ label: "Edit", href: isTale ? `/tales/edit/${item._id}` : `/${kind}?edit=${item._id}`, icon: <Pencil size={18} /> },
		{ label: "Delete", icon: <Trash2 size={18} />, danger: true, onSelect: openDeleteModal },
	];

	return (
		<li className="flex items-start gap-3 border-b border-line px-4 py-4 transition-colors last:border-b-0 hover:bg-surface-2/60 sm:items-center sm:gap-6 sm:px-6">
			<div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
				<div className="min-w-0 flex-1">
					{isTale ? (
						<>
							<h2 className="truncate text-lg text-ink">{item.title}</h2>
							<p className="mt-0.5 line-clamp-1 break-words text-sm text-muted">{item.description}</p>
						</>
					) : (
						<p className="line-clamp-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink">
							{excerpt(item.content)}
						</p>
					)}
				</div>

				<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted sm:w-56 sm:shrink-0 sm:flex-col sm:flex-nowrap sm:items-start">
					{showAuthor && item.author && <span className="max-w-full truncate text-ink">By {item.author}</span>}
					{item.createdAt && <span className="tabular-nums">{formatDate(item.createdAt)}</span>}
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
