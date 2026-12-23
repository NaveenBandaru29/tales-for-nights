'use client';

import { useState } from 'react';
import { useServerInsertedHTML } from 'next/navigation';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';

function createStyleCollector() {
  const cache = createCache({ key: 'css' });
  // Stops Emotion from printing <style> tags in the middle of the page.
  cache.compat = true;

  let added: { name: string; isGlobal: boolean }[] = [];
  const insert = cache.insert;
  cache.insert = (...args) => {
    const [selector, serialized] = args;
    if (cache.inserted[serialized.name] === undefined) {
      added.push({ name: serialized.name, isGlobal: !selector });
    }
    return insert(...args);
  };

  /** The styles used since the last call. */
  const flush = () => {
    const styles = added;
    added = [];
    return styles;
  };

  return { cache, flush };
}

/**
 * Sends the MUI styles ahead of the markup that uses them. Without this they
 * are printed inside the markup, and a part of the page that arrives late no
 * longer matches what React expects (hydration error 418).
 */
export default function EmotionRegistry({ children }: { children: React.ReactNode }) {
  const [{ cache, flush }] = useState(createStyleCollector);

  useServerInsertedHTML(() => {
    const styles = flush().map((style) => ({ ...style, css: cache.inserted[style.name] }));
    const isText = (style: { css: unknown }) => typeof style.css === 'string';
    const globals = styles.filter((style) => style.isGlobal && isText(style));
    const scoped = styles.filter((style) => !style.isGlobal && isText(style));
    if (globals.length + scoped.length === 0) return null;

    return (
      <>
        {globals.map(({ name, css }) => (
          <style
            key={name}
            data-emotion={`${cache.key}-global ${name}`}
            dangerouslySetInnerHTML={{ __html: css as string }}
          />
        ))}
        {scoped.length > 0 && (
          <style
            data-emotion={`${cache.key} ${scoped.map(({ name }) => name).join(' ')}`}
            dangerouslySetInnerHTML={{ __html: scoped.map(({ css }) => css).join('') }}
          />
        )}
      </>
    );
  });

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
