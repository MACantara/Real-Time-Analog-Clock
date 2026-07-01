'use client';

import React from 'react';
import type { TimeParts } from '../lib/useTime';

interface DigitalReadoutProps {
  parts: TimeParts | null;
  timezone: string;
}

export default function DigitalReadout({ parts, timezone }: DigitalReadoutProps) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="digital" aria-live="off">
        {parts ? parts.timeLabel : '--:--:--'}
      </div>
      <div className="date">
        {parts ? parts.dateLabel : '\u00A0'}
      </div>
      <div className="date" title={timezone}>
        {parts?.offsetLabel ? `${parts.offsetLabel} · ${timezone}` : timezone}
      </div>
    </div>
  );
}
