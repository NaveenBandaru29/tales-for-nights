import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { clip, SHARE_IMAGE, SITE_NAME } from '@/app/lib/seo';
import { getTaleForCard } from '@/app/lib/tales';
import { cardText } from '@/app/utils/cardText';

// The picture of a shared tale: the moon reads, the title stands beside it.

const ASSETS = join(process.cwd(), 'app/assets/tale-card');

/** Read once, with the first picture. A failed read is tried again. */
let assets: Promise<{ font: Buffer; background: string }> | undefined;

function loadAssets() {
  assets ??= Promise.all([
    readFile(join(ASSETS, 'InstrumentSerif.ttf')),
    readFile(join(ASSETS, 'background.png'), 'base64'),
  ]).then(([font, background]) => ({ font, background: `data:image/png;base64,${background}` }));
  assets.catch(() => {
    assets = undefined;
  });
  return assets;
}

const TEXT_WIDTH = 520;
const MAX_TITLE = 110;

/** Large for a short title, smaller for a long one or for one long word. */
function titleSize(title: string) {
  const byLength = title.length <= 24 ? 96 : title.length <= 48 ? 76 : title.length <= 80 ? 60 : 50;
  const longestWord = Math.max(...title.split(' ').map((word) => word.length));
  return Math.max(40, Math.min(byLength, Math.floor(TEXT_WIDTH / (longestWord * 0.5))));
}

async function drawCard(title: string, author: string | null) {
  const { font, background } = await loadAssets();
  const { width, height } = SHARE_IMAGE;

  const image = new ImageResponse(
    (
      <div style={{ display: 'flex', width, height, fontFamily: 'Instrument Serif', color: '#f3eee3' }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a PNG, not on a page */}
        <img src={background} width={width} height={height} style={{ position: 'absolute' }} />
        <div
          style={{
            position: 'absolute',
            left: 620,
            top: 56,
            width: TEXT_WIDTH,
            height: 410,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div style={{ fontSize: titleSize(title), lineHeight: 1.08, wordBreak: 'break-word' }}>{title}</div>
          {author && <div style={{ marginTop: 26, fontSize: 36, color: '#d9a45f' }}>{`by ${author}`}</div>}
        </div>
        <div style={{ position: 'absolute', left: 694, top: 512, fontSize: 36 }}>{SITE_NAME}</div>
      </div>
    ),
    { width, height, fonts: [{ name: 'Instrument Serif', data: font, weight: 400, style: 'normal' }] }
  );
  // Drawn in full here, so a failure is caught below and not sent as half a file.
  return image.arrayBuffer();
}

/** The picture all pages share, for a tale whose own cannot be drawn. */
const sharedPicture = () =>
  new Response(null, { status: 307, headers: { Location: SHARE_IMAGE.url, 'Cache-Control': 'no-store' } });

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const tale = await getTaleForCard(id);
    if (!tale) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });

    const title = cardText(tale.title);
    if (!title) return sharedPicture();

    const author = cardText(tale.author);
    return new Response(await drawCard(clip(title, MAX_TITLE), author && clip(author, 32)), {
      headers: {
        'Content-Type': 'image/png',
        // The same for everyone. An hour, so a tale taken down does not stay for long.
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
        // The picture belongs to its page and is no result of its own.
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (error) {
    console.error('Error drawing the preview picture of a tale:', error);
    return sharedPicture();
  }
}
