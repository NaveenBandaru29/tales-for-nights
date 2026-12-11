'use client'
import { RootState } from '@/app/store';
import dynamic from 'next/dynamic';
import { useDeleteCharmMutation, useUpdateCharmMutation } from '@/app/hooks/mutations/useCharmMutation';
import { useGetCharmsQuery } from '@/app/hooks/queries/useCharmQuery';
import { Charm, PaginationParams } from '@/app/types/Charm';
import React, { useState } from 'react'
import { useHydrated } from '@/app/hooks/useHydrated';
import { useSelector } from 'react-redux';
import { RawListSkeleton } from '../ui/Loader';
const Paginator = dynamic(() => import('../ui/Paginator'), { ssr: false });
const RawItem = dynamic(() => import('../raw/RawItem'), { ssr: false });
const RawEditForm = dynamic(() => import('../raw/RawEditForm'), { ssr: false });
const RawForm = dynamic(() => import('../raw/RawForm'), { ssr: false });
import { Add, Close } from '@mui/icons-material';
import Button from '@/app/components/ui/Button';
import { useConfirm } from '@/app/context/ConfirmProvider';

const CharmList = () => {
    // Redux
    const hydrated = useHydrated();
    const { user, isAuthenticated, verified }: any = useSelector((state: RootState) => state.auth);
    const isAdmin = hydrated && verified && isAuthenticated && user?.isAdmin;

    // Pagination State
    const [searchParams, setSearchParams] = useState<PaginationParams>({
        query: "",
        page: 1,
        limit: 10,
    });

    // Modal / UI States
    const [edit, setEdit] = useState<string | null>(null);
    const [addCharm, setAddCharm] = useState<boolean>(false);

    // Confirmation popup for delete and pin actions
    const confirm = useConfirm();

    // Data fetching
    const { data, isLoading, isFetching, error } = useGetCharmsQuery(searchParams);
    const charms = data?.data || [];
    const totalPages = data?.pagination?.pages || 1;

    // Mutations
    const { mutateAsync: deleteCharm } = useDeleteCharmMutation();
    const { mutateAsync: updateCharm, isPending: isUpdating } = useUpdateCharmMutation();


    // Handlers

    // Handle page change for pagination
    const handlePageChange = (e: any, page: number) => {
        setSearchParams((prev: any) => ({
            ...prev,
            page,
        }));
        setAddCharm(false);
    };

    // Handle saving updates to Charm content
    const handleSave = async (id: string, charm: Charm) => {
        const { content, pinned, tags } = charm;
        if (!content.trim()) return;

        const charmData = { content, pinned, tags };

        try {
            await updateCharm({ id, charmData });
            setEdit(null);
        } catch (err) {
            console.error("Failed to update Charm:", err);
        }
        setAddCharm(false);
    };

    // Delete runs only after the user confirms the popup.
    const handleDelete = async (charm: Charm) => {
        setAddCharm(false);
        await confirm({
            actionType: "delete",
            title: "Delete this charm?",
            description: "It will move to the recycle bin. You can restore it later.",
            successMessage: "Charm deleted.",
            onConfirm: () => deleteCharm(charm._id),
        });
    };

    // Pin and unpin also ask first.
    const handlePin = async (charm: Charm) => {
        const pinned = !charm.pinned;
        setAddCharm(false);
        await confirm({
            actionType: pinned ? "pin" : "unpin",
            title: pinned ? "Pin this charm?" : "Unpin this charm?",
            successMessage: pinned ? "Charm pinned." : "Pin removed.",
            onConfirm: () =>
                updateCharm({ id: charm._id, charmData: { content: charm.content, pinned, tags: charm.tags } }),
        });
    };

    // Shared reset function to clear other UI states
    const resetUIState = () => {
        setAddCharm(false);
        setEdit(null);
    };

    // Handle edit click
    const handleEditClick = (id: string) => {
        resetUIState();
        setEdit(id);
    };

    // Handle delete click
    const handleDeleteClick = (charm: Charm) => {
        resetUIState();
        void handleDelete(charm);
    };

    // Handle add toggle
    const handleAddClick = () => {
        const toggle = !addCharm;
        resetUIState();
        setAddCharm(toggle);
    };

    // Handle pin click
    const handlePinClick = (charm: Charm) => {
        resetUIState();
        void handlePin(charm);
    };


    return (
        <div className="mx-auto w-full">
                                                <div className="mb-6 flex gap-2 sm:gap-4">
                {isAdmin && (
                    <Button
                        onClick={handleAddClick}
                        variant={addCharm ? 'danger' : 'primary'}
                    >
                        {addCharm ? (
                            <>
                                <Close fontSize="small" />
                                Cancel
                            </>
                        ) : (
                            <>
                                <Add fontSize="small" />
                                Add Charm
                            </>
                        )}
                    </Button>
                )}
            </div>

            {isAdmin && addCharm && <RawForm identifier="CHARM" handleFormClose={() => setAddCharm(false)} />}

            {(isLoading || isFetching) ? (<RawListSkeleton count={3} />)
                : error ? (
                    <div className="surface p-8 text-center">
                        <p className="font-display text-2xl text-ink">Failed to load charms.</p>
                        <p className="mt-2 text-sm text-muted">Please try again later.</p>
                    </div>
                ) : charms.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-line px-6 py-16 text-center text-sm text-muted">
                        {searchParams.query
                            ? `No Charms found matching "${searchParams.query}"`
                            : "No Charms available"}
                    </div>
                ) : (
                    <div className="flex w-full flex-col gap-4">
                        {charms.map((charm: Charm) => (
                            <div key={charm._id} className="relative">
                                {edit === charm._id && isAdmin && (
                                    <RawEditForm
                                        identifier="CHARM"
                                        raw={charm}
                                        handleSave={handleSave}
                                        isUpdating={isUpdating}
                                        handleCancel={() => setEdit(null)}
                                    />
                                )}
                                {edit !== charm._id && (
                                    <RawItem
                                        key={charm._id}
                                        raw={charm}
                                        isAdmin={isAdmin ? true : false}
                                        onEdit={isAdmin ? () => handleEditClick(charm._id) : undefined}
                                        onDelete={isAdmin ? () => handleDeleteClick(charm) : undefined}
                                        onPin={isAdmin ? () => handlePinClick(charm) : undefined}
                                    />)}
                            </div>
                        ))}

                        {totalPages > 1 && (
                            <div className="mt-8 flex justify-center">
                                <Paginator count={totalPages} onChange={handlePageChange} page={searchParams.page || 1} />
                            </div>
                        )}
                    </div>
                )}

        </div>
    )
}

export default CharmList
