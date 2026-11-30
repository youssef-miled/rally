import React from 'react';

interface QrCodeVisualProps {
  value: string;
  size?: number;
}

export const QrCodeVisual: React.FC<QrCodeVisualProps> = ({
  value,
  size = 132,
}) => {
  const gridSize = 15;
  const cells: boolean[][] = [];
  let seed = value.split('').reduce((acc, c) => acc * 31 + c.charCodeAt(0), 7);

  for (let r = 0; r < gridSize; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < gridSize; c++) {
      const inTopLeft = r < 5 && c < 5;
      const inTopRight = r < 5 && c >= gridSize - 5;
      const inBottomLeft = r >= gridSize - 5 && c < 5;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r < 5 ? r : r - (gridSize - 5);
        const lc = c < 5 ? c : c - (gridSize - 5);
        const isBorder = lr === 0 || lr === 4 || lc === 0 || lc === 4;
        const isCenter = lr === 2 && lc === 2;
        row.push(isBorder || isCenter);
      } else {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        row.push(seed % 3 !== 0);
      }
    }
    cells.push(row);
  }

  const cellSize = 100 / gridSize;

  return (
    <div
      className="inline-flex flex-col items-center justify-center rounded-xl bg-[#F5F7F2] p-3"
      aria-label={`QR verification code for ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="block"
        role="img"
      >
        <rect width="100" height="100" fill="#F5F7F2" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.15}
                height={cellSize + 0.15}
                fill="#0B0D0F"
              />
            ) : null,
          ),
        )}
      </svg>
    </div>
  );
};
