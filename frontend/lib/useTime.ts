'use client';

import { useEffect, useRef, useState } from 'react';

export type ClockMode = 'smooth' | 'tick';

export interface TimeParts {
  hours: number; // 0-23
  minutes: number; // 0-59
  seconds: number; // 0-59
  secondFraction: number; // 0..1 (sub-second, for smooth motion)
  iso: string;
  dateLabel: string;
  timeLabel: string;
  offsetLabel: string;
}

function formatInTimezone(epochMs: number, tz: string) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'shortOffset',
  });

  const parts = dtf.formatToParts(new Date(epochMs));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';

  let hour = parseInt(get('hour'), 10);
  if (hour === 24) hour = 0; // some runtimes emit 24 for midnight
  const minute = parseInt(get('minute'), 10);
  const second = parseInt(get('second'), 10);

  const dateLabel = `${get('weekday')}, ${get('month')} ${get('day')}, ${get('year')}`;
  const timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
  const offsetLabel = get('timeZoneName');

  // ISO in the target timezone (wall-clock ISO, not UTC)
  const iso = `${get('year')}-${String(monthIndex(get('month'))).padStart(2, '0')}-${get('day').padStart(2, '0')}T${timeLabel}`;

  return {
    hours: hour,
    minutes: minute,
    seconds: second,
    dateLabel,
    timeLabel,
    offsetLabel,
    iso,
  };
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
function monthIndex(name: string): number {
  const i = MONTHS.indexOf(name);
  return i === -1 ? 1 : i + 1;
}

function buildParts(epochMs: number, tz: string): TimeParts {
  const f = formatInTimezone(epochMs, tz);
  const secondFraction = (epochMs % 1000) / 1000;
  return {
    hours: f.hours,
    minutes: f.minutes,
    seconds: f.seconds,
    secondFraction,
    iso: f.iso,
    dateLabel: f.dateLabel,
    timeLabel: f.timeLabel,
    offsetLabel: f.offsetLabel,
  };
}

export function useTime(timezone: string, mode: ClockMode): TimeParts | null {
  const [parts, setParts] = useState<TimeParts | null>(null);
  const rafRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Initial paint
    setParts(buildParts(Date.now(), timezone));

    if (mode === 'smooth') {
      const tick = () => {
        setParts(buildParts(Date.now(), timezone));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      };
    } else {
      // Tick mode: align to the next second boundary, then update every 1000ms.
      const now = Date.now();
      const msToNextSecond = 1000 - (now % 1000);
      const timeout = setTimeout(() => {
        setParts(buildParts(Date.now(), timezone));
        intervalRef.current = setInterval(() => {
          setParts(buildParts(Date.now(), timezone));
        }, 1000);
      }, msToNextSecond);

      return () => {
        clearTimeout(timeout);
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
      };
    }
  }, [timezone, mode]);

  return parts;
}
