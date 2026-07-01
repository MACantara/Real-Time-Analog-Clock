'use client';

import React from 'react';
import ClockFace from './ClockFace';
import ClockHand from './ClockHand';
import type { TimeParts } from '../lib/useTime';
import type { ClockMode } from '../lib/useTime';

interface ClockProps {
  parts: TimeParts | null;
  mode: ClockMode;
  size?: number;
}

export default function Clock({ parts, mode, size = 260 }: ClockProps) {
  // Default to 12:00:00 before hydration / first tick to avoid 0-angle flash.
  const hours = parts?.hours ?? 12;
  const minutes = parts?.minutes ?? 0;
  const seconds = parts?.seconds ?? 0;
  const secondFraction = parts?.secondFraction ?? 0;

  const totalSeconds =
    mode === 'smooth' ? seconds + secondFraction : seconds;
  const secondAngle = totalSeconds * 6; // 360/60
  const minuteAngle = (minutes + totalSeconds / 60) * 6;
  const hourAngle = ((hours % 12) + minutes / 60) * 30; // 360/12

  const cx = size / 2;
  const cy = size / 2;

  // In tick mode, animate the second hand snap with a short transition.
  // In smooth mode, no transition (rAF drives every frame).
  const secondTransition = mode === 'tick' ? 'transform 0.12s cubic-bezier(0.4, 2.5, 0.6, 1)' : undefined;

  return (
    <svg
      className="clock-svg"
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Analog clock showing ${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`}
    >
      <ClockFace size={size} />
      <ClockHand
        angle={hourAngle}
        length={0.5}
        width={6}
        color="var(--hand-hour)"
        size={size}
      />
      <ClockHand
        angle={minuteAngle}
        length={0.72}
        width={4}
        color="var(--hand-minute)"
        size={size}
      />
      <ClockHand
        angle={secondAngle}
        length={0.8}
        width={2}
        color="var(--hand-second)"
        transition={secondTransition}
        size={size}
      />
      <circle cx={cx} cy={cy} r={5} fill="var(--center)" />
      <circle cx={cx} cy={cy} r={2} fill="var(--hand-second)" />
    </svg>
  );
}
