/** `on` plays when the action is done, `off` when it is taken back. Give a new `key` to play it again. */
export type IconMove = 'on' | 'off' | null;

interface MotionIconProps {
  size?: number;
  moves?: IconMove;
  className?: string;
}

interface FrameProps extends Omit<MotionIconProps, 'moves'> {
  name: string;
  moves?: string | null;
  children: React.ReactNode;
}

/** The frame of every icon here. The motion of the parts is in globals.css, under "motion-icon". */
function Frame({ name, size = 18, moves, className = '', children }: FrameProps) {
  return (
    <svg
      className={`motion-icon shrink-0 ${className}`}
      data-icon={name}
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
      {children}
    </svg>
  );
}

/* The shapes are those of Lucide, like the other icons, cut into the parts that move. */

/** A pin that falls into place, or comes out. */
export function PinIcon(props: MotionIconProps) {
  return (
    <Frame name="pin" {...props}>
      <g className="motion-icon__part">
        <path d="M12 17v5" />
        <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
      </g>
    </Frame>
  );
}

/** A bin whose lid opens and shuts. */
export function TrashIcon(props: MotionIconProps) {
  return (
    <Frame name="trash" {...props}>
      <g className="motion-icon__part">
        <path d="M3 6h18" />
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </g>
      <g className="motion-icon__body">
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
      </g>
    </Frame>
  );
}

/** An arrow that turns back once around. */
export function RestoreIcon(props: MotionIconProps) {
  return (
    <Frame name="restore" {...props}>
      <g className="motion-icon__part">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </g>
    </Frame>
  );
}

/** The recycle bin. Its arrows move on by one place under the mouse. */
export function RecycleIcon(props: Omit<MotionIconProps, 'moves'>) {
  return (
    <Frame name="recycle" {...props}>
      <g className="motion-icon__part">
        <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.79 1.79 0 0 1-.004-1.784L7.196 9.5" />
        <path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.78 1.78 0 0 0 0-1.775l-1.226-2.12" />
        <path d="m14 16-3 3 3 3" />
        <path d="M8.293 13.596 7.196 9.5 3.1 10.598" />
        <path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.78 1.78 0 0 1 1.546.888l3.943 6.843" />
        <path d="m13.378 9.633 4.096 1.098 1.097-4.096" />
      </g>
    </Frame>
  );
}

interface DownloadIconProps extends Omit<MotionIconProps, 'moves'> {
  state: 'idle' | 'busy' | 'done';
}

/** The arrow falls into the tray while the file is made. Then a tick takes its place. */
export function DownloadIcon({ state, ...props }: DownloadIconProps) {
  return (
    <Frame name="download" moves={state === 'idle' ? null : state} {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <g className="motion-icon__part">
        <path d="M12 15V3" />
        <path d="m7 10 5 5 5-5" />
      </g>
      <path className="motion-icon__tick" d="m7 10 4 4 7-9" pathLength={1} />
    </Frame>
  );
}
