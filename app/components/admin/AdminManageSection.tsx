'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import AdminManageCard, { type ManagedItem, type ManagedKind } from './AdminManageCard';
import { ContentListSkeleton } from '../ui/Loader';
import LoadError from '@/app/components/ui/LoadError';
import Button from '@/app/components/ui/Button';
import LinkButton from '@/app/components/ui/LinkButton';
import Paginator from '@/app/components/ui/Paginator';
import SearchBar from '@/app/components/raw/SearchBar';
import { useConfirm } from '@/app/context/ConfirmProvider';
import type { RawFormData } from '@/app/types/Raw';

const PieceFormDialog = dynamic(() => import('../raw/PieceFormDialog'), { ssr: false });

const kinds: Record<ManagedKind, { label: string; plural: string }> = {
	tale: { label: 'tale', plural: 'tales' },
	raw: { label: 'raw', plural: 'raws' },
	charm: { label: 'charm', plural: 'charms' },
};

interface AdminManageSectionProps {
	kind: ManagedKind;
	/** The list query, as TanStack Query returns it. */
	list: {
		data?: { data: ManagedItem[]; pagination: { pages: number; total: number } };
		isLoading: boolean;
		/** True while the next page loads and the last one is still shown. */
		isPlaceholderData: boolean;
		isError: boolean;
		refetch: () => unknown;
	};
	page: number;
	pageSize: number;
	/** For lists that mix pieces by different people. */
	showAuthor: boolean;
	/** The words the list is narrowed to, or empty. */
	search: string;
	onSearch: (text: string) => void;
	/** The kind switch, shown on the line of the buttons. */
	tabs: React.ReactNode;
	/** Names the list for screen readers. */
	labelledBy: string;
	id: string;
	onPageChange: (page: number) => void;
	onDelete: (id: string) => Promise<unknown>;
	/** Saves a new raw or charm. A tale has its own page. */
	onCreate?: (data: RawFormData) => Promise<unknown>;
	recycleBin?: React.ReactNode;
}

const AdminManageSection = ({
	kind,
	list,
	page,
	pageSize,
	showAuthor,
	search,
	onSearch,
	tabs,
	labelledBy,
	id,
	onPageChange,
	onDelete,
	onCreate,
	recycleBin,
}: AdminManageSectionProps) => {
	const { label, plural } = kinds[kind];
	const confirm = useConfirm();
	const topRef = useRef<HTMLElement>(null);
	const [formOpen, setFormOpen] = useState(false);
	const items = list.data?.data ?? [];
	const pages = list.data?.pagination.pages ?? 0;
	const total = list.data?.pagination.total ?? 0;
	const isStale = list.isPlaceholderData;
	const first = (page - 1) * pageSize + 1;

	// Deleting the last piece of the last page leaves that page empty.
	useEffect(() => {
		if (!isStale && pages > 0 && page > pages) onPageChange(pages);
	}, [isStale, pages, page, onPageChange]);

	const handlePageChange = (next: number) => {
		onPageChange(next);
		// The page buttons are at the end, so start the new page from its first piece.
		topRef.current?.scrollIntoView();
	};

	const handleDelete = async (id: string) => {
		await confirm({
			actionType: 'delete',
			title: `Delete this ${label}?`,
			description: 'It will move to the recycle bin. You can restore it later.',
			successMessage: `${label.charAt(0).toUpperCase()}${label.slice(1)} deleted.`,
			onConfirm: () => onDelete(id),
		});
	};

	const handleCreate = async (data: RawFormData) => {
		await onCreate?.(data);
		// The new piece is the first one of the first page.
		onPageChange(1);
	};

	return (
		<section ref={topRef} className="scroll-mt-28">
			<div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				{tabs}
				<div className="flex items-center justify-end gap-2">
					{recycleBin}
					{kind === 'tale' ? (
						<LinkButton href="/tales/new" variant="primary" className="w-fit">
							Add new {label}
						</LinkButton>
					) : (
						<>
							<Button type="button" variant="primary" className="w-fit" onClick={() => setFormOpen(true)}>
								Add new {label}
							</Button>
							<PieceFormDialog
								key={kind}
								identifier={kind === 'raw' ? 'RAW' : 'CHARM'}
								open={formOpen}
								onClose={() => setFormOpen(false)}
								onSave={handleCreate}
							/>
						</>
					)}
				</div>
			</div>

			<div className="mb-5">
				<SearchBar
					placeholder={showAuthor ? 'Search words, tags or authors...' : 'Search words or tags...'}
					initialQuery={search}
					onSearch={onSearch}
				/>
			</div>

			<div role="tabpanel" id={id} aria-labelledby={labelledBy}>
				{list.isLoading ? (
					<ContentListSkeleton />
				) : list.isError ? (
					<LoadError title={`Failed to load ${plural}.`} onRetry={list.refetch} />
				) : items.length > 0 ? (
					<>
						<ul
							key={kind}
							aria-busy={isStale}
							className={`t-reveal overflow-hidden rounded-xl border border-line bg-surface transition-opacity ${isStale ? 'opacity-60' : ''}`}
						>
							{items.map((item) => (
								<AdminManageCard
									key={item._id}
									kind={kind}
									item={item}
									showAuthor={showAuthor}
									openDeleteModal={() => void handleDelete(item._id)}
								/>
							))}
						</ul>
						{pages > 1 && (
							<div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
								<p className="text-sm tabular-nums text-muted">
									{first} to {Math.min(first + pageSize - 1, total)} of {total}
								</p>
								<Paginator label={`${plural} pages`} count={pages} page={page} onChange={(_event, next) => handlePageChange(next)} />
							</div>
						)}
					</>
				) : (
					<div className="rounded-xl border border-dashed border-line break-words px-6 py-14 text-center text-sm text-muted">
						{search ? `No ${plural} match “${search}”.` : `No ${plural} here yet. Create your first ${label}!`}
					</div>
				)}
			</div>
		</section>
	);
};

export default AdminManageSection;
