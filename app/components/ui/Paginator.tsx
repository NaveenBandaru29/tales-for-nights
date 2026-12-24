'use client';

import { useState, useEffect } from 'react';
import { createTheme, Pagination, PaginationItem, ThemeProvider } from "@mui/material";

// The colors below are CSS variables, so one theme fits light and dark. With the
// app theme, the server always renders light and a dark page does not match it.
const theme = createTheme({ typography: { fontFamily: 'inherit' }, motion: { reducedMotion: 'system' } });

interface PaginatorProps {
  count: number;
  page: number;
  onChange: (event: unknown, page: number) => void;
  /** Needed when one screen has several lists. */
  label?: string;
  /** The address of a page. With it the numbers are links, which search engines follow. */
  pageHref?: (page: number) => string;
}

const Paginator = ({ count, page, onChange, label, pageHref }: PaginatorProps) => {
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

  const isPhone = windowWidth < 600;

  return (
    <ThemeProvider theme={theme}>
      <Pagination
        {...(label && { 'aria-label': label })}
        {...(pageHref && {
          renderItem: (item) =>
            item.disabled || !item.page || item.type.endsWith('ellipsis') ? (
              <PaginationItem {...item} />
            ) : (
              <PaginationItem
                {...item}
                component="a"
                href={pageHref(item.page)}
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                  // Ctrl, Shift or Cmd opens a new tab. A plain click changes the page in place.
                  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                  event.preventDefault();
                  item.onClick(event as React.MouseEvent<HTMLDivElement>);
                }}
              />
            ),
        })}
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
            // Large enough for a finger, and seven of them still fit a phone.
            ...(isPhone && { minWidth: 40, height: 40, margin: '0 1px' }),
            transition: 'color var(--press-hover-out) ease, background-color var(--press-hover-out) ease',
            // A finger leaves no hover behind on the arrow it touched.
            '@media (hover: hover)': {
              '&:hover': {
                backgroundColor: 'var(--surface-2)',
                color: 'var(--ink)',
                transitionDuration: 'var(--press-hover-in)',
              },
            },
          },
          '& .Mui-focusVisible': {
            backgroundColor: 'var(--surface-2)',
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
        siblingCount={isPhone ? 0 : 1}
        size={getSize()}
        color="primary"
      />
    </ThemeProvider>
  );
};

export default Paginator;
