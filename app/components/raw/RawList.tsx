"use client";

import { useState } from "react";
import { useHydrated } from '@/app/hooks/useHydrated';
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { useGetRawsQuery } from '@/app/hooks/queries/useRawQuery';
import { useDeleteRawMutation, useUpdateRawMutation } from '@/app/hooks/mutations/useRawMutation';
import SearchBar from "./SearchBar";
import Button from '@/app/components/ui/Button';
import { Add, RemoveCircleRounded } from "@mui/icons-material"
import { PaginationParams, Raw } from "@/app/types/Raw";
import { RawListSkeleton } from "../ui/Loader";
import { useConfirm } from '@/app/context/ConfirmProvider';
import dynamic from "next/dynamic";
const Paginator = dynamic(() => import('../ui/Paginator'), { ssr: false });
const RawItem = dynamic(() => import('../raw/RawItem'), { ssr: false });
const RawEditForm = dynamic(() => import('../raw/RawEditForm'), { ssr: false });
const RawForm = dynamic(() => import('../raw/RawForm'), { ssr: false });

export default function RawList() {
  // Redux - Global state
  const hydrated = useHydrated();
  const { user, isAuthenticated, verified }: any = useSelector((state: RootState) => state.auth);
  const isAdmin = hydrated && verified && isAuthenticated && user?.isAdmin;

  // Local state - Pagination & UI control
  const [searchParams, setSearchParams] = useState<PaginationParams>({
    query: "",
    page: 1,
    limit: 10,
  });
  const [addRaw, setAddRaw] = useState<boolean>(false);

  // Local state - Item being edited
  const [edit, setEdit] = useState<string | null>(null);

  // Confirmation popup for delete and pin actions
  const confirm = useConfirm();

  // Data fetching
  const { data, isLoading, isFetching, isRefetching, error } = useGetRawsQuery(searchParams);

  // Mutations
  const { mutateAsync: deleteRaw } = useDeleteRawMutation();
  const { mutateAsync: updateRaw, isPending: isUpdating } = useUpdateRawMutation();

  // Derived data
  const raws = data?.data || [];
  const totalPages = data?.pagination?.pages || 1;

  // Handlers

  // Handle search query update
  const handleSearch = (query: string) => {
    setSearchParams((prev: any) => ({
      ...prev,
      query,
      page: 1,
    }));
    setAddRaw(false);
  };

  // Handle page change for pagination
  const handlePageChange = (e: any, page: number) => {
    setSearchParams((prev: any) => ({
      ...prev,
      page,
    }));
    setAddRaw(false);
  };

  // Handle saving updates to RAW content
  const handleSave = async (id: string, raw: Raw) => {
    const { content, pinned, tags } = raw;
    if (!content.trim()) return;

    const rawData = { content, pinned, tags };

    try {
      await updateRaw({ id, rawData });
      setEdit(null);
    } catch (err) {
      console.error("Failed to update RAW:", err);
    }
    setAddRaw(false);
  };

  // Delete runs only after the user confirms the popup.
  const handleDelete = async (raw: Raw) => {
    setAddRaw(false);
    await confirm({
      actionType: "delete",
      title: "Delete this RAW?",
      description: "It will move to the recycle bin. You can restore it later.",
      successMessage: "RAW deleted.",
      onConfirm: () => deleteRaw(raw._id),
    });
  };

  // Pin and unpin also ask first.
  const handlePin = async (raw: Raw) => {
    const pinned = !raw.pinned;
    setAddRaw(false);
    await confirm({
      actionType: pinned ? "pin" : "unpin",
      title: pinned ? "Pin this RAW?" : "Unpin this RAW?",
      successMessage: pinned ? "RAW pinned." : "Pin removed.",
      onConfirm: () =>
        updateRaw({ id: raw._id, rawData: { content: raw.content, pinned, tags: raw.tags } }),
    });
  };

  // Handle edit click
  const handleEditClick = (id: string) => {
    setAddRaw(false);
    setEdit(id);
  };

  // Handle delete click
  const handleDeleteClick = (raw: Raw) => {
    setAddRaw(false);
    setEdit(null);
    void handleDelete(raw);
  };

  // Handle add toggle
  const handleAddClick = () => {
    setAddRaw((prev: boolean) => !prev);
    setEdit(null);
  };

  // Handle pin click
  const handlePinClick = (raw: Raw) => {
    setAddRaw(false);
    setEdit(null);
    void handlePin(raw);
  };

  return (
    <div className="mx-auto w-full">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar placeholder="Search by Content/Tags..." onSearch={handleSearch} />
        {isAdmin && (
          <Button
            onClick={handleAddClick}
            variant={addRaw ? 'danger' : 'primary'}
          >
            {addRaw ? (
              <>
                <RemoveCircleRounded fontSize="small" />
                Cancel
              </>
            ) : (
              <>
                <Add fontSize="small" />
                Add Raw
              </>
            )}
          </Button>
        )}
      </div>

      {isAdmin && addRaw && <RawForm identifier="RAW" handleFormClose={() => setAddRaw(false)} />}

      {(isLoading || isFetching || isRefetching) ? (<RawListSkeleton count={3} />)
        : error ? (
          <div className="surface p-8 text-center">
            <p className="font-display text-2xl text-ink">Failed to load RAWs.</p>
            <p className="mt-2 text-sm text-muted">Please try again later.</p>
          </div>
        ) : raws.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line px-6 py-16 text-center text-sm text-muted">
            {searchParams.query
              ? `No RAWs found matching "${searchParams.query}"`
              : "No RAWs available"}
          </div>
        ) : (
          <div className="flex w-full flex-col gap-4">
            {raws.map((raw: Raw) => (
              <div key={raw._id} className="relative">
                {edit === raw._id && isAdmin && (
                  <RawEditForm
                    identifier="RAW"
                    raw={raw}
                    handleSave={handleSave}
                    isUpdating={isUpdating}
                    handleCancel={() => setEdit(null)}
                  />
                )}
                {edit !== raw._id && (
                  <RawItem
                    key={raw._id}
                    raw={raw}
                    isAdmin={isAdmin ? true : false}
                    onEdit={
                      isAdmin
                        ? () => handleEditClick(raw._id) : undefined
                    }
                    onDelete={isAdmin ? () => handleDeleteClick(raw) : undefined}
                    onPin={isAdmin ? () => handlePinClick(raw) : undefined}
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
  );
}
