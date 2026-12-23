import Button from './Button';

interface LoadErrorProps {
  /** What failed, such as "Failed to load tales." */
  title: string;
  onRetry: () => unknown;
}

/** Shown in place of a list that could not load. */
export default function LoadError({ title, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="surface p-8 text-center">
      <p className="font-display text-2xl text-ink">{title}</p>
      <p className="mt-2 text-sm text-muted">Please check your connection and try again.</p>
      <Button type="button" className="mt-6" onClick={() => void onRetry()}>
        Try again
      </Button>
    </div>
  );
}
