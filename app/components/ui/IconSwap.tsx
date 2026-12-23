interface IconSwapProps {
  /** Which of the two icons shows. */
  showSecond: boolean;
  first: React.ReactNode;
  second: React.ReactNode;
}

/** Two icons in one place that fade into each other. The button around them has the name. */
export default function IconSwap({ showSecond, first, second }: IconSwapProps) {
  return (
    <span className="t-icon-swap" data-state={showSecond ? 'b' : 'a'} aria-hidden="true">
      <span className="t-icon" data-icon="a">{first}</span>
      <span className="t-icon" data-icon="b">{second}</span>
    </span>
  );
}
