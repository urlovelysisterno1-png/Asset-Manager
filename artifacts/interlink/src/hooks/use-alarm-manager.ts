import { useEffect, useRef, useState, useCallback } from "react";
import { useGetUpcomingItems, getGetUpcomingItemsQueryKey } from "@workspace/api-client-react";

export interface AlarmItem {
  id: string;
  type: "event" | "reminder";
  title: string;
  description?: string | null;
  dueAt: Date;
}

const FIRED_KEY = "interlink_fired_alarms";
const SNOOZE_KEY = "interlink_snoozed_alarms";
const SNOOZE_MINUTES = 5;
const ALARM_WINDOW_MINUTES = 2;

function getFiredAlarms(): Set<string> {
  try {
    const raw = localStorage.getItem(FIRED_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function markFired(id: string) {
  const fired = getFiredAlarms();
  fired.add(id);
  localStorage.setItem(FIRED_KEY, JSON.stringify([...fired]));
}

function getSnoozed(): Record<string, number> {
  try {
    const raw = localStorage.getItem(SNOOZE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setSnoozed(id: string, until: number) {
  const snoozed = getSnoozed();
  snoozed[id] = until;
  localStorage.setItem(SNOOZE_KEY, JSON.stringify(snoozed));
}

function isSnoozed(id: string): boolean {
  const snoozed = getSnoozed();
  const until = snoozed[id];
  if (!until) return false;
  if (Date.now() >= until) {
    const all = getSnoozed();
    delete all[id];
    localStorage.setItem(SNOOZE_KEY, JSON.stringify(all));
    return false;
  }
  return true;
}

export function useAlarmManager() {
  const [activeAlarm, setActiveAlarm] = useState<AlarmItem | null>(null);
  const checkRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: upcoming } = useGetUpcomingItems({
    query: {
      queryKey: getGetUpcomingItemsQueryKey(),
      refetchInterval: 30_000,
    },
  });

  const checkAlarms = useCallback(() => {
    if (!upcoming) return;

    const now = Date.now();
    const windowMs = ALARM_WINDOW_MINUTES * 60 * 1000;

    const candidates: AlarmItem[] = [];

    upcoming.events.forEach(ev => {
      const dueAt = new Date(ev.startAt);
      const diff = dueAt.getTime() - now;
      if (diff >= 0 && diff <= windowMs) {
        candidates.push({
          id: `event-${ev.id}-${dueAt.toISOString()}`,
          type: "event",
          title: ev.title,
          description: ev.location ? `Location: ${ev.location}` : ev.description,
          dueAt,
        });
      }
    });

    upcoming.reminders.forEach(rem => {
      const dueAt = new Date(rem.dueAt);
      const diff = dueAt.getTime() - now;
      if (diff >= 0 && diff <= windowMs) {
        candidates.push({
          id: `reminder-${rem.id}-${dueAt.toISOString()}`,
          type: "reminder",
          title: rem.title,
          description: rem.description,
          dueAt,
        });
      }
    });

    const fired = getFiredAlarms();

    for (const candidate of candidates) {
      if (!fired.has(candidate.id) && !isSnoozed(candidate.id)) {
        markFired(candidate.id);
        setActiveAlarm(candidate);
        return;
      }
    }
  }, [upcoming]);

  useEffect(() => {
    checkAlarms();

    if (checkRef.current) clearInterval(checkRef.current);
    checkRef.current = setInterval(checkAlarms, 30_000);

    return () => {
      if (checkRef.current) clearInterval(checkRef.current);
    };
  }, [checkAlarms]);

  const dismiss = useCallback(() => {
    setActiveAlarm(null);
  }, []);

  const snooze = useCallback(() => {
    if (activeAlarm) {
      setSnoozed(activeAlarm.id, Date.now() + SNOOZE_MINUTES * 60 * 1000);
    }
    setActiveAlarm(null);
  }, [activeAlarm]);

  return { activeAlarm, dismiss, snooze };
}
