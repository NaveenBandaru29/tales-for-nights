import React, { forwardRef } from 'react';

export type IconButtonVariant =
  | 'default'
  | 'ghost'
  | 'outline'
  | 'brass'
  | 'outline-danger';
type IconButtonSize = 'sm' | 'md';

const variants: Record<IconButtonVariant, string> = {
  default: 'text-ink hover:bg-surface-2',
  ghost: 'text-muted hover:text-ink hover:bg-surface-2',
  outline: 'border border-line bg-surface text-muted hover:border-brass/50 hover:text-brass',
  brass: 'border border-line bg-surface text-brass hover:border-brass/50',
  'outline-danger':
    'border border-line bg-surface text-muted hover:border-danger/50 hover:text-danger',
};

// On phones both are 44px, large enough for a finger.
const sizes: Record<IconButtonSize, string> = {
  sm: 'h-11 w-11 sm:h-8 sm:w-8',
  md: 'h-11 w-11 sm:h-10 sm:w-10',
};

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = 'default', size = 'md', className, disabled, ...props },
  ref
) {
  const classes = [
    'inline-flex shrink-0 items-center justify-center rounded-lg transition-all duration-150 ease-out active:scale-95',
    disabled ? 'opacity-60 pointer-events-none' : 'group',
    sizes[size],
    variants[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <button ref={ref} disabled={disabled} className={classes} {...props} />;
});

export default IconButton;
