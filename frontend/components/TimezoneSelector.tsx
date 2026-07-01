'use client';

import React from 'react';

interface TimezoneSelectorProps {
  value: string;
  onChange: (tz: string) => void;
  options: string[];
}

export default function TimezoneSelector({ value, onChange, options }: TimezoneSelectorProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Select timezone"
    >
      {options.map((tz) => (
        <option key={tz} value={tz}>
          {tz}
        </option>
      ))}
    </select>
  );
}
