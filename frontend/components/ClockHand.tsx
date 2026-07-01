'use client';

import React from 'react';

interface ClockHandProps {
  /** Angle in degrees, measured clockwise from 12 o'clock. */
  angle: number;
  /** Length of the hand as a fraction of the clock radius (0..1). */
  length: number;
  /** Stroke width in px. */
  width: number;
  /** CSS color (use var(--...) for theming). */
  color: string;
  /** Smooth CSS transition for tick mode (e.g. 'transform 0.15s ease-out'). */
  transition?: string;
  size?: number;
}

/**
 * A clock hand drawn as a line from the center upward, rotated by `angle`.
 * The hand is drawn pointing up (12 o'clock) and rotated around the center.
 */
export default function ClockHand({
  angle,
  length,
  width,
  color,
  transition,
  size = 260,
}: ClockHandProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 4;
  const tipY = cy - r * length;
  const tailY = cy + r * 0.12; // small counterweight tail

  return (
    <g
      style={{
        transform: `rotate(${angle}deg)`,
        transformOrigin: `${cx}px ${cy}px`,
        transition: transition ?? undefined,
      }}
    >
      <line
        x1={cx}
        y1={tailY}
        x2={cx}
        y2={tipY}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
    </g>
  );
}
