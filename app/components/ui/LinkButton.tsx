import React from 'react';
import Link from 'next/link';
import { buttonClasses, ButtonSize, ButtonVariant } from './Button';

interface LinkButtonProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
  prefetch?: boolean;
}

export default function LinkButton({
  href,
  variant = 'secondary',
  size = 'md',
  className,
  children,
  prefetch,
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={buttonClasses({ variant, size, className })}
    >
      {children}
    </Link>
  );
}
