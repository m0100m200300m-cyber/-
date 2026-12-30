import { useState } from 'react';
import { TrafficPoint } from '../types/router';

interface TrafficChartProps {
  data: TrafficPoint[];
  maxDownMbps: number;
}

export function TrafficChart({ data, maxDownMbps }: TrafficChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 680;
  const height = 220;
  const padTop = 18;
  const padRight = 18;
  const padBottom = 32;
  const padLeft = 44;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const dataPeak = Math.max(
    ...data.map((d) => Math.max(d.down, d.up)),
    20
  );
  const yMax = Math.ceil(Math.max(dataPeak * 1.2, Math.min(maxDownMbps, 100)) / 10) * 10;

  const xFor = (i: number) =>
    data.length <= 1 ? padLeft + plotW / 2 : padLeft + (i / (data.length - 1)) * plotW;
  const yFor = (val: number) => padTop + plotH - (Math.min(val, yMax) / yMax) * plotH;

  const buildPath = (key: 'down' | 'up') =>
    data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(d[key]).toFixed(1)}`)
      .join(' ');

  const buildArea = (key: 'down' | 'up') => {
    if (data.length === 0) return '';
    const line = buildPath(key);
    return `${line} L ${xFor(data.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;
  };

  const gridLevels = [0, 0.25, 0.5, 0.75, 1];
  const hoveredPoint = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="w-full code-ltr">
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-56 overflow-visible"
          role="img"
          aria-label="مخطط سرعة التحميل والرفع اللحظية"
        >
          <defs>
            <linearGradient id="downFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="upFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64748b" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#64748b" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {gridLevels.map((lvl) => {
            const val = Math.round(yMax * lvl);
            const y = yFor(val);
            return (
              <g key={lvl}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray={lvl === 0 ? undefined : '3 4'}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {val}
                </text>
              </g>
            );
          })}

          <path d={buildArea('down')} fill="url(#downFill)" />
          <path d={buildArea('up')} fill="url(#upFill)" />

          <path
            d={buildPath('down')}
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={buildPath('up')}
            fill="none"
            stroke="#64748b"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {data.map((d, i) => {
            const x = xFor(i);
            const showLabel = i === 0 || i === data.length - 1 || i % 3 === 0;
            return (
              <g key={`${d.time}-${i}`}>
                {showLabel && (
                  <text
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono tabular-nums"
                  >
                    {d.time}
                  </text>
                )}
                {hoveredIdx === i && (
                  <>
                    <line
                      x1={x}
                      y1={padTop}
                      x2={x}
                      y2={padTop + plotH}
                      className="stroke-slate-300 dark:stroke-slate-600"
                      strokeDasharray="2 3"
                    />
                    <circle cx={x} cy={yFor(d.down)} r="4" fill="#0f766e" />
                    <circle cx={x} cy={yFor(d.up)} r="3.5" fill="#64748b" />
                  </>
                )}
                <rect
                  x={x - plotW / Math.max(data.length * 2, 2)}
                  y={padTop}
                  width={plotW / Math.max(data.length, 1)}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>

        {hoveredPoint && hoveredIdx !== null && (
          <div
            className="pointer-events-none absolute top-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-sm"
            style={{
              left: `${Math.min(Math.max((xFor(hoveredIdx) / width) * 100 - 12, 8), 72)}%`,
              direction: 'rtl',
            }}
          >
            <div className="font-mono text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
              {hoveredPoint.time}
            </div>
            <div className="flex items-center gap-3 tabular-nums">
              <span className="text-teal-700 dark:text-teal-400 font-medium">
                تحميل {hoveredPoint.down.toFixed(1)} Mbps
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                رفع {hoveredPoint.up.toFixed(1)} Mbps
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-end gap-5 text-xs text-slate-500 dark:text-slate-400" dir="rtl">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5 bg-teal-700 dark:bg-teal-400" />
          سرعة التحميل (Mbps)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5 bg-slate-500" />
          سرعة الرفع (Mbps)
        </span>
      </div>
    </div>
  );
}
