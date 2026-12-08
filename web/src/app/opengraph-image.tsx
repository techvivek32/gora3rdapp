import { ImageResponse } from 'next/og';

/**
 * The social card every page shares.
 *
 * File-based, and at the root of the app, for one reason: each page type sets
 * its own `openGraph` object in `generateMetadata`, and an object without
 * `images` produces a card with no picture. Next resolves this file for every
 * route under it, so none of those pages has to remember the image — which is
 * exactly the kind of thing that gets forgotten on the next page added.
 *
 * One image for the whole site rather than a generated per-route card. A card
 * naming the route would be nicer, and would mean rendering 77,006 PNGs at
 * build time to be shown on the small fraction of pages anyone ever pastes
 * into a chat. Not worth it.
 *
 * Every `div` below with more than one child carries an explicit `display`.
 * Satori, which renders this, refuses to guess — and the refusal is a build
 * failure, not a warning.
 */
export const alt = 'Gora Taxi — outstation and local cab booking across India';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 90px',
          background: 'linear-gradient(135deg, #0b1220 0%, #16243d 55%, #1f3a5f 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontSize: 30,
            letterSpacing: 2,
            color: '#ffc53d',
          }}
        >
          <div style={{ width: 54, height: 6, background: '#ffc53d' }} />
          <div>GORA TAXI</div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.15,
            marginTop: 28,
          }}
        >
          <div>Outstation &amp; local cabs,</div>
          <div>at a fixed per-kilometre fare</div>
        </div>
        <div style={{ display: 'flex', fontSize: 34, color: '#b9c6da', marginTop: 30 }}>
          One way · Round trip · Hourly rental · Verified drivers
        </div>
        <div style={{ display: 'flex', fontSize: 28, color: '#8da2bf', marginTop: 44 }}>
          gorataxi.com
        </div>
      </div>
    ),
    { ...size },
  );
}
