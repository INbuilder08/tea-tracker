import React from 'react';

interface CircularProgressProps {
  value: number;
  target: number;
  size?: number;
  strokeWidth?: number;
}

export function CircularProgress({
  value,
  target,
  size = 168,
  strokeWidth = 11,
}: CircularProgressProps) {
  const safeTarget = Math.max(1, target);
  const ratio = Math.min(1, Math.max(0, value / safeTarget));
  const percent = Math.round((value / safeTarget) * 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);
  const center = size / 2;

  const strokeColor = ratio >= 1 ? '#D9AE42' : '#1F6844';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={safeTarget}
      aria-label={`${value} of ${safeTarget} cups consumed today`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#E8F0DF"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="font-display text-4xl font-semibold text-[#123F29] tabular-nums leading-none">
          {Number.isInteger(value) ? value : value.toFixed(1)}
          <span className="text-xl text-[#123F29]/45 font-normal"> / {safeTarget}</span>
        </span>
        <span className="text-xs font-medium text-[#123F29]/65 mt-1.5 tabular-nums">
          {percent}% of target
        </span>
      </div>
    </div>
  );
}
