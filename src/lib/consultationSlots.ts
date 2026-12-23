// Consultation hours are defined in Israel time. The picker converts each slot
// into the visitor's own time zone. Live busy times are not available on the
// website until a Workspace booking page exists and the four calendars are shared
// with the account that owns that page.

export const CONSULTATION_TIME_ZONE = "Asia/Jerusalem";
export const CONSULTATION_WEEKDAYS = [0, 1, 2, 3, 4]; // Sunday through Thursday
export const CONSULTATION_START_HOUR = 10;
export const CONSULTATION_END_HOUR = 21;
export const CONSULTATION_DURATION_MINUTES = 30;
export const CONSULTATION_BUFFER_MINUTES = 30;
export const CONSULTATION_SLOT_STEP_MINUTES = CONSULTATION_DURATION_MINUTES + CONSULTATION_BUFFER_MINUTES;
export const CONSULTATION_LOOKAHEAD_DAYS = 21;

export type ConsultationSlot = {
  start: Date;
  israelLabel: string;
  visitorLabel: string;
  dayKey: string;
};

type ZoneParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
};

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function zoneParts(date: Date, timeZone: string): ZoneParts {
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
  const read = (type: string) => parts.find((part) => part.type === type)?.value || "";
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

export function zonedLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
) {
  let utc = Date.UTC(year, month - 1, day, hour, minute, 0);
  for (let i = 0; i < 4; i += 1) {
    const parts = zoneParts(new Date(utc), timeZone);
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const desired = Date.UTC(year, month - 1, day, hour, minute, 0);
    utc += desired - asUtc;
  }
  return new Date(utc);
}

function formatSlot(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function dayKeyInZone(date: Date, timeZone: string) {
  const parts = zoneParts(date, timeZone);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function consultationDayLabel(dayKey: string, timeZone: string) {
  const [year, month, day] = dayKey.split("-").map(Number);
  const noon = zonedLocalToUtc(year, month, day, 12, 0, CONSULTATION_TIME_ZONE);
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(noon);
}

export function listConsultationSlots({
  visitorTimeZone,
  now = new Date(),
  days = CONSULTATION_LOOKAHEAD_DAYS,
}: {
  visitorTimeZone: string;
  now?: Date;
  days?: number;
}): ConsultationSlot[] {
  const slots: ConsultationSlot[] = [];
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
      slots.push({
        start,
        israelLabel: formatSlot(start, CONSULTATION_TIME_ZONE),
        visitorLabel: formatSlot(start, visitorTimeZone || CONSULTATION_TIME_ZONE),
        dayKey: dayKeyInZone(start, CONSULTATION_TIME_ZONE),
      });
    }
  }

  return slots;
}
