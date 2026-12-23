import React from 'react';
import { Tooltip, TooltipProps, styled, tooltipClasses } from '@mui/material';
import { MenuTransition } from './ScaleTransition';

const StyledTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(30, 27, 21, 0.96)' : 'rgba(255, 253, 248, 0.97)',
    color: theme.palette.text.primary,
    boxShadow: theme.palette.mode === 'dark'
      ? '0 4px 12px rgba(0, 0, 0, 0.5)'
      : '0 4px 12px rgba(27, 24, 19, 0.08)',
    border: theme.palette.mode === 'dark' ? '1px solid #2c2820' : '1px solid #ded6c5',
    fontSize: '0.72rem',
    fontWeight: 500,
    letterSpacing: '0.01em',
    padding: '6px 10px',
    borderRadius: '8px',
  },
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.mode === 'dark' ? 'rgba(30, 27, 21, 0.96)' : 'rgba(255, 253, 248, 0.97)',
    '&::before': {
      border: theme.palette.mode === 'dark' ? '1px solid #2c2820' : '1px solid #ded6c5',
    },
  },
}));

export default function CustomTooltip(props: TooltipProps) {
  return <StyledTooltip arrow placement="top" slots={{ transition: MenuTransition }} {...props} />;
}
