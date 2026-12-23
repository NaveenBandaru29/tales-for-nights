// app/admin/page.tsx

// Use client-side rendering with React hooks
"use client";

// Import necessary hooks and components
import dynamic from "next/dynamic";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import AuthGuard from "../components/auth/AuthGuard"; // Component that checks if the user is authenticated and authorized as an admin
import { useGetAllTalesQuery } from "../hooks/queries/useTalesQuery";
import { useDeleteTaleMutation } from "../hooks/mutations/useTalesMutation";
import { useGetRawsQuery } from "../hooks/queries/useRawQuery";
import { useDeleteRawMutation } from "../hooks/mutations/useRawMutation";
import { useConfirm } from "../context/ConfirmProvider"; // Shared confirmation popup
import LinkButton from "../components/ui/LinkButton";
import { useGetSubmissionsQuery } from "../hooks/queries/useSubmissionsQuery";
const AdminManageSection = dynamic(() => import("../components/admin/AdminManageSection")); // Section component to manage tales and raws

export default function AdminPage() {
  // A saved token is not proof of a session. Wait for /api/auth/me before
  // fetching, so a visitor without a valid login sends no admin requests.
  const verified = useSelector((state: RootState) => state.auth.verified);
  const confirm = useConfirm();

  // Fetch tales data using the API query hook
  const { data: tales, isLoading, isError } = useGetAllTalesQuery(
    { limit: 2, page: 1 },
    { enabled: verified }
  );

  // Fetch raw data using the API query hook
  const { data: raws, isLoading: israwLoading, isError: isRawError } = useGetRawsQuery(
    { limit: 2, page: 1 },
    { enabled: verified }
  );

  // Count of pieces waiting in the review queue, for the header badge.
  const { data: pendingSubmissions } = useGetSubmissionsQuery(
    { limit: 1, page: 1 },
    verified
  );
  const pendingCount = pendingSubmissions?.pagination?.total ?? 0;

  // API mutation hooks for deleting a tale and raw
  const { mutateAsync: deleteTale } = useDeleteTaleMutation();
  const { mutateAsync: deleteRaw } = useDeleteRawMutation();

  // Ask before deleting, then delete only if the user confirms.
  const openDeleteTaleModal = async (id: string) => {
    await confirm({
      actionType: "delete",
      title: "Delete this tale?",
      description: "It will move to the recycle bin. You can restore it later.",
      successMessage: "Tale deleted.",
      onConfirm: () => deleteTale(id),
    });
  };

  const openDeleteRawModal = async (id: string) => {
    await confirm({
      actionType: "delete",
      title: "Delete this RAW?",
      description: "It will move to the recycle bin. You can restore it later.",
      successMessage: "RAW deleted.",
      onConfirm: () => deleteRaw(id),
    });
  };

  return (
    // AuthGuard ensures the page is accessible only to admin users
    <AuthGuard requireAdmin>
      <div className="h-full">
        <main className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
          <header className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Admin</p>
              <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">Dashboard</h1>
              <p className="mt-3 max-w-lg text-sm text-muted">
                Manage the latest tales and charms, or add new ones.
              </p>
            </div>
            <LinkButton
              href="/admin/submissions"
              variant="secondary"
              className="w-fit"
            >
              Review queue
              {pendingCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1.5 text-[11px] font-medium text-paper">
                  {pendingCount}
                </span>
              )}
            </LinkButton>
          </header>
          {/* AdminManageSection to display and manage tales */}
          <AdminManageSection
            isError={isError} // Show error if tales data fetching fails
            errorText="Error loading tales. Please try again." // Error message
            isLoading={isLoading} // Show loading state while fetching data
            loadingText="Loading Tales..." // Loading message
            items={tales?.data} // Pass the tales data
            openDeleteModal={(id) => void openDeleteTaleModal(id)} // Function to open delete popup for a tale
            manageItemsTitle="Tales" // Title for the section
            seeMoreLink="/tales" // Link to view more tales
          />

          {/* AdminManageSection to display and manage raws */}
          <AdminManageSection
            isError={isRawError} // Show error if raws data fetching fails
            errorText="Error loading raws. Please try again." // Error message
            isLoading={israwLoading} // Show loading state while fetching data
            loadingText="Loading Raws..." // Loading message
            items={raws?.data} // Pass the raws data
            openDeleteModal={(id) => void openDeleteRawModal(id)} // Function to open delete popup for a raw
            manageItemsTitle="Raws" // Title for the section
            seeMoreLink="/raw" // Link to view more raws
          />
        </main>
      </div>
    </AuthGuard>
  );
}
