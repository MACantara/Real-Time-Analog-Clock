'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Clock from '../components/Clock';
import DigitalReadout from '../components/DigitalReadout';
import TimezoneSelector from '../components/TimezoneSelector';
import ThemeToggle from '../components/ThemeToggle';
import { useTime, type ClockMode } from '../lib/useTime';
import { fetchTimezones } from '../lib/api';
import { getLocalTimezone, getClientTimezones } from '../lib/timezones';

interface ClockEntry {
  id: string;
  timezone: string;
}

const STORAGE_KEY = 'clock-timezones';
const MODE_KEY = 'clock-mode';

function loadEntries(): ClockEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(
          (e) => e && typeof e.id === 'string' && typeof e.timezone === 'string',
        );
      }
    }
  } catch {
    // ignore
  }
  return [{ id: 'local', timezone: getLocalTimezone() }];
}

function loadMode(): ClockMode {
  try {
    const m = localStorage.getItem(MODE_KEY);
    if (m === 'smooth' || m === 'tick') return m;
  } catch {
    // ignore
  }
  return 'smooth';
}

export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [entries, setEntries] = useState<ClockEntry[]>([{ id: 'local', timezone: 'UTC' }]);
  const [mode, setMode] = useState<ClockMode>('smooth');
  const [tzOptions, setTzOptions] = useState<string[]>(getClientTimezones());
  const [newTz, setNewTz] = useState<string>('');

  useEffect(() => {
    setEntries(loadEntries());
    setMode(loadMode());
    setMounted(true);
    fetchTimezones().then(setTzOptions).catch(() => setTzOptions(getClientTimezones()));
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {
      // ignore
    }
  }, [mode, mounted]);

  const addClock = () => {
    const tz = newTz || tzOptions[0] || 'UTC';
    if (entries.some((e) => e.timezone === tz)) return;
    setEntries((prev) => [...prev, { id: `${Date.now()}-${tz}`, timezone: tz }]);
  };

  const removeClock = (id: string) => {
    setEntries((prev) => (prev.length <= 1 ? prev : prev.filter((e) => e.id !== id)));
  };

  const updateClockTz = (id: string, tz: string) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, timezone: tz } : e)));
  };

  return (
    <main className="app">
      <header className="header">
        <h1 className="title">Real-Time Analog Clock</h1>
        <div className="controls">
          <div className="mode-toggle" role="group" aria-label="Second hand motion">
            <button
              className={mode === 'smooth' ? 'active' : ''}
              onClick={() => setMode('smooth')}
            >
              Smooth
            </button>
            <button
              className={mode === 'tick' ? 'active' : ''}
              onClick={() => setMode('tick')}
            >
              Tick
            </button>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <section className="header" style={{ maxWidth: 1100 }}>
        <div className="controls">
          <TimezoneSelector
            value={newTz || tzOptions[0] || 'UTC'}
            onChange={setNewTz}
            options={tzOptions}
          />
          <button className="btn primary" onClick={addClock}>
            + Add clock
          </button>
        </div>
      </section>

      <section className="clocks" aria-label="Clocks">
        {entries.map((entry) => (
          <ClockCard
            key={entry.id}
            entry={entry}
            mode={mode}
            tzOptions={tzOptions}
            mounted={mounted}
            onRemove={() => removeClock(entry.id)}
            onChangeTz={(tz) => updateClockTz(entry.id, tz)}
          />
        ))}
      </section>
    </main>
  );
}

interface ClockCardProps {
  entry: ClockEntry;
  mode: ClockMode;
  tzOptions: string[];
  mounted: boolean;
  onRemove: () => void;
  onChangeTz: (tz: string) => void;
}

function ClockCard({ entry, mode, tzOptions, mounted, onRemove, onChangeTz }: ClockCardProps) {
  const parts = useTime(entry.timezone, mode);

  // Until mounted, show a stable placeholder time to avoid hydration mismatch.
  const displayParts = useMemo(() => (mounted ? parts : null), [mounted, parts]);

  return (
    <article className="clock-card">
      <div className="label-row">
        <span className="tz-label" title={entry.timezone}>
          {entry.timezone}
        </span>
        <button
          className="remove-btn"
          onClick={onRemove}
          aria-label={`Remove ${entry.timezone} clock`}
          title="Remove clock"
        >
          ×
        </button>
      </div>
      <Clock parts={displayParts} mode={mode} />
      <DigitalReadout parts={displayParts} timezone={entry.timezone} />
      <TimezoneSelector
        value={entry.timezone}
        onChange={onChangeTz}
        options={tzOptions}
      />
    </article>
  );
}
