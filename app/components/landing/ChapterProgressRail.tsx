'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { chapters } from './chapters';
import { useScrollToSection } from './SmoothScrollProvider';

/** A chapter counts as reached at this distance from the top, or halfway down a
    low window. Further down, a tall window would already mark the next one. */
const READING_LINE = 300;

/** Dots on the right edge that show where the reader is. Hidden on phones. */
export default function ChapterProgressRail() {
  const [active, setActive] = useState(0);
  const scrollToSection = useScrollToSection();

  useEffect(() => {
    const update = () => {
      const line = Math.min(window.innerHeight * 0.5, READING_LINE);
      // On a tall window the last chapter may never get that high.
      const isAtEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const passed = chapters.filter(({ id }) => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top <= line;
      });
      setActive(isAtEnd ? chapters.length - 1 : Math.max(0, passed.length - 1));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const handleClick = (event: MouseEvent, id: string) => {
    // Let the browser open a new tab or window when it was asked to.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    scrollToSection(section);
    section.focus({ preventScroll: true });
  };

  return (
    <nav aria-label="Chapters" className="chapter-rail">
      <ol>
        {chapters.map(({ id, label }, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={index === active ? 'true' : undefined}
              onClick={(event) => handleClick(event, id)}
            >
              <span className="chapter-rail-label">{label}</span>
              <span className="chapter-rail-dot" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
