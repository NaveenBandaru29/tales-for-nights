'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Divider, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { Ellipsis } from 'lucide-react';
import CustomTooltip from './CustomTooltip';
import IconButton from './IconButton';
import { MenuTransition } from './ScaleTransition';

export interface MenuAction {
  label: string;
  icon: React.ReactNode;
  /** A page to open. Without it, `onSelect` runs. */
  href?: string;
  onSelect?: () => void;
  /** Red, below a line. For actions that take something away. */
  danger?: boolean;
}

interface ActionMenuProps {
  /** Tooltip and accessible name of the button, such as "Item actions". */
  label: string;
  actions: MenuAction[];
}

const itemSx = {
  gap: 1.5,
  py: 1.25,
  fontSize: '0.875rem',
  color: 'var(--muted)',
  '&:hover': { backgroundColor: 'var(--surface-2)', color: 'var(--ink)' },
} as const;

const dangerSx = {
  ...itemSx,
  color: 'var(--danger)',
  '&:hover': {
    backgroundColor: 'color-mix(in srgb, var(--danger) 10%, transparent)',
    color: 'var(--danger)',
  },
} as const;

/** The "..." button of a list row, with its actions in a pop-up menu. */
export default function ActionMenu({ label, actions }: ActionMenuProps) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const close = () => setAnchor(null);
  const firstDanger = actions.findIndex((action) => action.danger);

  return (
    <>
      <CustomTooltip title={anchor ? '' : label}>
        <IconButton
          type="button"
          onClick={(event) => setAnchor(event.currentTarget)}
          size="sm"
          variant={anchor ? 'brass' : 'outline'}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
        >
          <Ellipsis size={20} />
        </IconButton>
      </CustomTooltip>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        slots={{ transition: MenuTransition }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              minWidth: 180,
              border: '1px solid var(--line)',
              borderRadius: '12px',
              backgroundColor: 'var(--surface)',
              backgroundImage: 'none',
              boxShadow: '0 16px 40px -12px rgba(0,0,0,0.35)',
            },
          },
        }}
      >
        {actions.flatMap(({ label: text, icon, href, onSelect, danger }, index) => [
          index > 0 && index === firstDanger && <Divider key="line" sx={{ borderColor: 'var(--line)' }} />,
          <MenuItem
            key={text}
            {...(href ? { component: Link, href } : {})}
            onClick={() => {
              close();
              onSelect?.();
            }}
            sx={danger ? dangerSx : itemSx}
          >
            <ListItemIcon sx={{ minWidth: 0, color: 'inherit' }}>{icon}</ListItemIcon>
            {text}
          </MenuItem>,
        ])}
      </Menu>
    </>
  );
}
