import React from 'react';
import type { CriterionScoreResult } from '../types/assessment';

interface DimensionRadarChartProps {
  criteriaResults: CriterionScoreResult[];
}

export const DimensionRadarChart: React.FC<DimensionRadarChartProps> = ({
  criteriaResults,
}) => {
  const width = 360;
  const height = 276;
  const cx = width / 2;
  const cy = height / 2;
  const maxR = 82;

  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  const getPoint = (angle: number, value: number) => {
    const r = (value / 5) * maxR;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  const levels = [1, 2, 3, 4, 5];

  const dataPoints = criteriaResults.map((cr, i) => {
    const angle = angles[i];
    const pt = getPoint(angle, cr.average);
    return { cr, angle, ...pt };
  });

  const polygonPoints = dataPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="flex items-center justify-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full max-w-[340px]"
        role="img"
        aria-label="Grafik keseimbangan 4 aspek"
      >
        {levels.map((lvl) => {
          const pts = angles
            .map((a) => {
              const pt = getPoint(a, lvl);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill={lvl === 5 ? '#FAF9F6' : 'none'}
              stroke="#E2E0D8"
              strokeWidth={lvl === 5 ? 1.4 : 1}
              strokeDasharray={lvl === 5 ? undefined : '3 3'}
            />
          );
        })}

        {angles.map((a, idx) => {
          const end = getPoint(a, 5);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="#E2E0D8"
              strokeWidth="1"
            />
          );
        })}

        <polygon
          points={polygonPoints}
          fill="rgba(2, 132, 199, 0.16)"
          stroke="#0F2537"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {dataPoints.map((p) => (
          <circle
            key={p.cr.criterionId}
            cx={p.x}
            cy={p.y}
            r="5.5"
            fill={p.cr.accentColor}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        ))}

        {dataPoints.map((p, idx) => {
          let lx = cx;
          let ly = cy;
          let anchor: 'start' | 'middle' | 'end' = 'middle';

          if (idx === 0) {
            lx = cx;
            ly = cy - maxR - 24;
            anchor = 'middle';
          } else if (idx === 1) {
            lx = cx + maxR + 14;
            ly = cy - 3;
            anchor = 'start';
          } else if (idx === 2) {
            lx = cx;
            ly = cy + maxR + 20;
            anchor = 'middle';
          } else {
            lx = cx - maxR - 14;
            ly = cy - 3;
            anchor = 'end';
          }

          return (
            <g key={p.cr.criterionId}>
              <text
                x={lx}
                y={ly}
                textAnchor={anchor}
                className="fill-[#0F2537] text-[12px] font-bold"
              >
                {p.cr.shortName}
              </text>
              <text
                x={lx}
                y={ly + 14}
                textAnchor={anchor}
                style={{ fontFamily: 'var(--font-mono)' }}
                className="text-[11px] font-semibold"
                fill={p.cr.accentColor}
              >
                {p.cr.average.toFixed(1)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
