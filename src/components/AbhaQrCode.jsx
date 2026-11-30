import React from 'react';

/**
 * Deterministic simulated QR matrix SVG for ABHA ID identification.
 * Academic visual representation (no external QR library required).
 */
export default function AbhaQrCode({ value = '91-4820-7315-2094', size = 84 }) {
  const gridSize = 15;
  const seedStr = String(value);

  // Simple deterministic hash per cell
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r, c) => {
    const inTopLeft = r < 5 && c < 5;
    const inTopRight = r < 5 && c >= gridSize - 5;
    const inBottomLeft = r >= gridSize - 5 && c < 5;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r >= gridSize - 5 ? r - (gridSize - 5) : r;
    const lc = c >= gridSize - 5 ? c - (gridSize - 5) : c;
    if (lr === 0 || lr === 4 || lc === 0 || lc === 4) return true;
    if (lr === 2 && lc === 2) return true;
    return false;
  };

  const cells = [];
  for (let r = 0; r < gridSize; r += 1) {
    for (let c = 0; c < gridSize; c += 1) {
      const finder = isFinder(r, c);
      let filled = false;
      if (finder !== null) {
        filled = finder;
      } else {
        const cellHash = Math.imul(hash ^ (r * 31 + c * 17), 2654435761);
        filled = (cellHash & 1) === 1;
      }
      if (filled) {
        cells.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0a2540" />);
      }
    }
  }

  return (
    <div
      style={{
        background: '#ffffff',
        padding: 6,
        borderRadius: 10,
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        border: '1px solid var(--border-light)',
      }}
      title={`Simulated ABHA QR: ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${gridSize} ${gridSize}`}
        shapeRendering="crispEdges"
        aria-label={`Simulated ABHA QR Code for ${value}`}
      >
        <rect width={gridSize} height={gridSize} fill="#ffffff" />
        {cells}
      </svg>
    </div>
  );
}
