'use client';

import React from 'react';

interface ClockFaceProps {
  size?: number;
}

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/**
 * Renders the static clock face: outer ring, 60 minute ticks,
 * 12 hour ticks (emphasized), and 12 hour numerals.
 */
export default function ClockFace({ size = 260 }: ClockFaceProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 4;
  const hourTickOuter = r;
  const hourTickInner = r - 12;
  const minuteTickOuter = r - 2;
  const minuteTickInner = r - 8;
  const numeralRadius = r - 28;

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const angle = (i * 6 - 90) * (Math.PI / 180);
    const isHour = i % 5 === 0;
    const outer = isHour ? hourTickOuter : minuteTickOuter;
    const inner = isHour ? hourTickInner : minuteTickInner;
    const x1 = cx + Math.cos(angle) * outer;
    const y1 = cy + Math.sin(angle) * outer;
    const x2 = cx + Math.cos(angle) * inner;
    const y2 = cy + Math.sin(angle) * inner;
    return (
      <line
        key={`tick-${i}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isHour ? 'var(--tick)' : 'var(--tick-minor)'}
        strokeWidth={isHour ? 2.5 : 1}
        strokeLinecap="round"
      />
    );
  });

  const numerals = HOURS.map((h, i) => {
    const angle = (i * 30 - 90) * (Math.PI / 180);
    const x = cx + Math.cos(angle) * numeralRadius;
    const y = cy + Math.sin(angle) * numeralRadius;
    return (
      <text
        key={`num-${h}`}
        x={x}
        y={y}
        fill="var(--numeral)"
        fontSize={size * 0.07}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontWeight={600}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {h}
      </text>
    );
  });

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="var(--face)"
        stroke="var(--face-border)"
        strokeWidth={3}
      />
      {ticks}
      {numerals}
    </g>
  );
}
