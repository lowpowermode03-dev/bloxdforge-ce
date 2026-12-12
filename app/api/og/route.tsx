import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get('title') || 'PlanetBloxd Studio';
  const subtitle = searchParams.get('description') || 'Your Planet. Your Rules.';

  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', padding: '72px', color: '#f2efff',
        background: 'radial-gradient(circle at 78% 18%, rgba(124,92,255,.34), transparent 35%), radial-gradient(circle at 18% 85%, rgba(34,211,238,.14), transparent 28%), #080719',
        fontFamily: 'sans-serif',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 58, height: 58, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#9b7fff,#5942d2)', boxShadow: '0 0 36px rgba(124,92,255,.35)', fontSize: 34 }}>✦</div>
          <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-1px' }}>PlanetBloxd</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 940 }}>
          <div style={{ fontSize: 70, lineHeight: 1.05, fontWeight: 800, letterSpacing: '-3px' }}>{title}</div>
          <div style={{ fontSize: 30, color: '#b8b3d6' }}>{subtitle}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#8f8aaa', fontSize: 21 }}>
          <span>Bloxd.io creator tools, made for your world.</span>
          <span>planet-bloxd.vercel.app</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
