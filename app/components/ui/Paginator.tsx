'use client';

import { useState, useEffect } from 'react';
import { Pagination } from "@mui/material";

interface PaginatorProps {
  count: number;
  page: number;
  onChange: (e: any, page: number) => void;
}

const Paginator = ({ count, page, onChange }: PaginatorProps) => {
  // Start from the same width on the server and the client, then measure on
  // mount. Reading window.innerWidth in useState breaks hydration on phones.
  const [windowWidth, setWindowWidth] = useState(1024);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getSize = () => {
    if (windowWidth < 300) return 'small';
    if (windowWidth < 600) return 'medium';
    return 'large';
  };

  return (
    <Pagination
      sx={{
        display: 'inline-flex',
        borderRadius: '999px',
        border: '1px solid var(--line)',
        backgroundColor: 'var(--surface)',
        padding: '6px 10px',
        '& .MuiPaginationItem-root': {
          color: 'var(--muted)',
          fontWeight: 500,
          borderRadius: '8px',
          transition: 'color 0.2s ease, background-color 0.2s ease',
          '&:hover': {
            backgroundColor: 'var(--surface-2)',
            color: 'var(--ink)',
          },
        },
        '& .MuiPaginationItem-previousNext': {
          color: 'var(--muted)',
        },
        '& .MuiPaginationItem-previousNext.Mui-disabled': {
          color: 'var(--line)',
        },
        '& .Mui-selected': {
          backgroundColor: 'var(--brass) !important',
          color: 'var(--paper) !important',
          '&:hover': {
            backgroundColor: 'var(--brass) !important',
          },
        },
      }}
      count={count}
      page={page || 1}
      onChange={onChange}
      boundaryCount={1}
      siblingCount={1}
      size={getSize()}
      color="primary"
    />
  );
};

export default Paginator;
