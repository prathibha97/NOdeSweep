import { ImageResponse } from 'next/og';
export const alt = 'NodeSweep — Projects move on. Dependencies stay.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#f6f7f2',
        color: '#292e29',
        display: 'flex',
        flexDirection: 'column',
        padding: 70,
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', fontSize: 30 }}>n/　nodesweep</div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          fontSize: 73,
          letterSpacing: -3,
          lineHeight: 1.1,
        }}
      >
        <span>Projects move on.</span>
        <span style={{ color: '#5c693c' }}>Dependencies stay.</span>
      </div>
      <div style={{ display: 'flex', fontSize: 22, color: '#686d62' }}>
        Discover local projects. Inspect dependency storage. Review cleanup.
      </div>
    </div>,
    size,
  );
}
