import { PageSkeleton } from "./components/ui/Loader";

export default function Loading() {
    // One screen high, so the footer waits below the fold. Without it the footer
    // shows first on a slow phone, and jumps away when the page arrives.
    return <PageSkeleton className="min-h-svh" />;
}
