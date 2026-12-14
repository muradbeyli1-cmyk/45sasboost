import { useCallback, useEffect, useState } from 'react';
import { defaultProfile, sessionsPerDay, type Profile, type StageId } from './data';

export interface LogEntry {
  id: string;
  ts: number;
  kind: 'session' | 'note';
  day?: number;
  session?: number;
  stage?: StageId;
  minutes?: number;
  demo?: boolean;
  mood?: number;
  attention?: number;
  eye?: number;
  vocal?: boolean;
  volumeDb?: number;
  notes: string;
}

function useLS<T>(key: string, init: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? ({ ...(typeof init === 'object' && !Array.isArray(init) ? init : {}), ...JSON.parse(raw) } as T) : init;
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* ignore */
    }
  }, [key, v]);
  return [v, setV];
}

export function useStore() {
  const [profile, setProfile] = useLS<Profile>('sasboost.profile', defaultProfile);
  const [rawLogs, setLogs] = useState<LogEntry[]>(() => {
    try {
      const r = localStorage.getItem('sasboost.logs');
      return r ? (JSON.parse(r) as LogEntry[]) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('sasboost.logs', JSON.stringify(rawLogs));
    } catch {
      /* ignore */
    }
  }, [rawLogs]);

  const addLog = useCallback((e: Omit<LogEntry, 'id' | 'ts'>) => {
    setLogs((l) => [...l, { ...e, id: Math.random().toString(36).slice(2), ts: Date.now() }]);
  }, []);
  const removeLog = useCallback((id: string) => setLogs((l) => l.filter((x) => x.id !== id)), []);
  const resetAll = useCallback(() => {
    setLogs([]);
    setProfile(defaultProfile);
  }, [setProfile]);

  return { profile, setProfile, logs: rawLogs, addLog, removeLog, resetAll };
}

export type Store = ReturnType<typeof useStore>;

export const sessionsDone = (logs: LogEntry[], day: number) =>
  logs.filter((l) => l.kind === 'session' && !l.demo && l.day === day).length;

export function nextSession(profile: Profile, logs: LogEntry[]) {
  for (let d = 1; d <= profile.scheme; d++) {
    const done = sessionsDone(logs, d);
    if (done < sessionsPerDay(d)) return { day: d, session: done + 1 };
  }
  return null;
}

export function dateForDay(start: string, day: number) {
  const d = new Date(start + 'T12:00:00');
  d.setDate(d.getDate() + day - 1);
  return d;
}

export const fmtDate = (d: Date) => d.toLocaleDateString('az-AZ', { day: 'numeric', month: 'short' });
