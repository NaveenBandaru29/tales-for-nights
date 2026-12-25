import type { CSSProperties } from 'react';

export type CountMove = 'up' | 'down' | null;

const DOTS = [8, 12, 16];

/**
 * The speech bubble of the comments. `moves="up"` makes it swell while three dots type
 * in it, `"down"` makes it sink back. Give it a new `key` to play the motion again.
 */
export default function TalkBubble({ moves = null, size = 18 }: { moves?: CountMove; size?: number }) {
  return (
    <svg
      className="talk-bubble shrink-0"
      data-moves={moves ?? undefined}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* The message-circle of Lucide, like the other icons. */}
      <path
        className="talk-bubble__shape"
        d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"
      />
      {DOTS.map((x, index) => (
        <circle
          key={x}
          className="talk-bubble__dot"
          style={{ '--i': index } as CSSProperties}
          cx={x}
          cy={12}
          r={1.4}
          fill="currentColor"
          stroke="none"
        />
      ))}
    </svg>
  );
}
