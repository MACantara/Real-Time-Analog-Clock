export interface TimeResponse {
  iso: string;
  timezone: string;
  date: string;
  time: string;
  hour: number;
  minute: number;
  second: number;
  offset: string;
}

export async function fetchTime(tz: string, base = ''): Promise<TimeResponse | null> {
  try {
    const res = await fetch(`${base}/api/time?tz=${encodeURIComponent(tz)}`);
    if (!res.ok) return null;
    return (await res.json()) as TimeResponse;
  } catch {
    return null;
  }
}

export async function fetchTimezones(base = ''): Promise<string[]> {
  try {
    const res = await fetch(`${base}/api/timezones`);
    if (!res.ok) throw new Error('bad response');
    const data = (await res.json()) as { timezones: string[] };
    if (Array.isArray(data.timezones) && data.timezones.length > 0) {
      return data.timezones;
    }
    throw new Error('empty');
  } catch {
    // Fall back to client-side list
    const { getClientTimezones } = await import('./timezones');
    return getClientTimezones();
  }
}
