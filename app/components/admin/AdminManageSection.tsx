import React from 'react';
import AdminManageCard from './AdminManageCard';
import { AdminManageSectionSkeleton } from '../ui/Loader';
import Link from 'next/link';
import { ArrowForwardRounded } from '@mui/icons-material';
import LinkButton from '@/app/components/ui/LinkButton';

interface AdminManageSectionProps {
	isLoading: boolean;
	loadingText?: string;
	isError: boolean;
	errorText?: string;
	items: any;
	openDeleteModal: (id: string) => void;
	seeMoreLink?: string;
	manageItemsTitle?: string;
}

const AdminManageSection = ({ isError, isLoading, errorText, loadingText, items, openDeleteModal, seeMoreLink, manageItemsTitle }: AdminManageSectionProps) => {

	const isTaleSection = manageItemsTitle === "Tales";
	const addItemLink = isTaleSection ? "/admin/create" : "/charm";
	const addItemButtonText = isTaleSection ? "Add New Tale" : "Add New Raw";
	const noItemsText = `No ${manageItemsTitle?.toLocaleLowerCase()} available. Create your first ${isTaleSection ? "tale" : "raw"}!`;

	return (
		<section className="mb-14">
			<div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<p className="eyebrow">Manage</p>
					<h2 className="mt-2 text-3xl text-ink">{manageItemsTitle || ""}</h2>
				</div>
				<LinkButton href={addItemLink} variant="primary" className="w-fit">
					{addItemButtonText}
				</LinkButton>
			</div>

			{isLoading ? (
				<AdminManageSectionSkeleton count={2} />
			) : isError ? (
				<div className="rounded-xl border border-danger/30 bg-danger/10 px-6 py-4 text-sm text-danger">
					{errorText || "Something went wrong. Please try again."}
				</div>
			) : items && items.length > 0 ? (
				<>
					<ul className="overflow-hidden rounded-xl border border-line bg-surface">
						{items.slice(0, 2).map((item: any) => (
							<AdminManageCard
								key={item._id}
								item={item}
								openDeleteModal={() => openDeleteModal(item._id)}
							/>
						))}
					</ul>
					<div className="mt-4">
						<Link
							href={seeMoreLink || "/"}
							className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-brass"
						>
							See All {manageItemsTitle}
							<ArrowForwardRounded sx={{ height: "16px", width: "16px" }} />
						</Link>
					</div>
				</>
			) : (
				<div className="rounded-xl border border-dashed border-line px-6 py-14 text-center text-sm text-muted">
					{noItemsText}
				</div>
			)}
		</section>
	);
};

export default AdminManageSection;
