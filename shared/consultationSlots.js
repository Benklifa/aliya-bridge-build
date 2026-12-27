// Consultation hours are defined in Israel time. The picker converts each slot
// into the visitor's own time zone.

export const CONSULTATION_TIME_ZONE = "Asia/Jerusalem";
export const CONSULTATION_WEEKDAYS = [0, 1, 2, 3, 4]; // Sunday through Thursday
export const CONSULTATION_START_HOUR = 10;
export const CONSULTATION_END_HOUR = 21;
export const CONSULTATION_DURATION_MINUTES = 30;
export const CONSULTATION_BUFFER_MINUTES = 30;
export const CONSULTATION_SLOT_STEP_MINUTES = CONSULTATION_DURATION_MINUTES + CONSULTATION_BUFFER_MINUTES;
export const CONSULTATION_LOOKAHEAD_DAYS = 21;

const WEEKDAY_INDEX = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function pad(value) {
  return String(value).padStart(2, "0");
}

function zoneParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type) => parts.find((part) => part.type === type)?.value || "";
  return {
    year: Number(read("year")),
    month: Number(read("month")),
    day: Number(read("day")),
    hour: Number(read("hour")),
    minute: Number(read("minute")),
    second: Number(read("second")),
    weekday: WEEKDAY_INDEX[read("weekday")] ?? 0,
  };
}

export function zonedLocalToUtc(year, month, day, hour, minute, timeZone) {
  let utc = Date.UTC(year, month - 1, day, hour, minute, 0);
  for (let i = 0; i < 4; i += 1) {
    const parts = zoneParts(new Date(utc), timeZone);
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const desired = Date.UTC(year, month - 1, day, hour, minute, 0);
    utc += desired - asUtc;
  }
  return new Date(utc);
}

function formatSlot(date, timeZone) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function dayKeyInZone(date, timeZone) {
  const parts = zoneParts(date, timeZone);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function consultationDayLabel(dayKey, timeZone) {
  const [year, month, day] = dayKey.split("-").map(Number);
  const noon = zonedLocalToUtc(year, month, day, 12, 0, timeZone || CONSULTATION_TIME_ZONE);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timeZone || CONSULTATION_TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(noon);
}

export function listConsultationSlots({
  visitorTimeZone,
  now = new Date(),
  days = CONSULTATION_LOOKAHEAD_DAYS,
} = {}) {
  const slots = [];
  const startParts = zoneParts(now, CONSULTATION_TIME_ZONE);

  for (let offset = 0; offset < days; offset += 1) {
    const cursor = zonedLocalToUtc(startParts.year, startParts.month, startParts.day + offset, 12, 0, CONSULTATION_TIME_ZONE);
    const day = zoneParts(cursor, CONSULTATION_TIME_ZONE);
    if (!CONSULTATION_WEEKDAYS.includes(day.weekday)) continue;

    for (
      let minutes = CONSULTATION_START_HOUR * 60;
      minutes + CONSULTATION_DURATION_MINUTES <= CONSULTATION_END_HOUR * 60;
      minutes += CONSULTATION_SLOT_STEP_MINUTES
    ) {
      const hour = Math.floor(minutes / 60);
      const minute = minutes % 60;
      const start = zonedLocalToUtc(day.year, day.month, day.day, hour, minute, CONSULTATION_TIME_ZONE);
      if (start.getTime() <= now.getTime()) continue;
      const displayZone = visitorTimeZone || CONSULTATION_TIME_ZONE;
      slots.push({
        start: start.toISOString(),
        israelLabel: formatSlot(start, CONSULTATION_TIME_ZONE),
        visitorLabel: formatSlot(start, displayZone),
        dayKey: dayKeyInZone(start, displayZone),
        israelDayKey: dayKeyInZone(start, CONSULTATION_TIME_ZONE),
      });
    }
  }

  return slots;
}

export function slotWindow(startIso) {
  const start = new Date(startIso);
  const bufferMs = CONSULTATION_BUFFER_MINUTES * 60 * 1000;
  const durationMs = CONSULTATION_DURATION_MINUTES * 60 * 1000;
  return {
    start,
    end: new Date(start.getTime() + durationMs),
    busyFrom: new Date(start.getTime() - bufferMs),
    busyUntil: new Date(start.getTime() + durationMs + bufferMs),
  };
}

export function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export function slotConflictsWithBusy(startIso, busyIntervals) {
  const window = slotWindow(startIso);
  return busyIntervals.some((interval) => {
    const busyStart = new Date(interval.start);
    const busyEnd = new Date(interval.end);
    return intervalsOverlap(window.busyFrom, window.busyUntil, busyStart, busyEnd);
  });
}

export function findOfferedSlot(startIso, { visitorTimeZone, now = new Date() } = {}) {
  return listConsultationSlots({ visitorTimeZone, now }).find((slot) => slot.start === startIso) || null;
}
