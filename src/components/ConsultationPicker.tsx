import { useEffect, useMemo, useState } from "react";
import { consultationDayLabel, type ConsultationSlot } from "@/lib/consultationSlots";

type ConsultationPickerProps = {
  timeZone: string;
  selectedSlot: string;
  onSelectSlot: (slotStart: string) => void;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value || "0");
  return { year: read("year"), month: read("month"), day: read("day") };
}

function monthLabel(year: number, month: number, timeZone: string) {
  const stamp = new Date(Date.UTC(year, month - 1, 1, 12));
  return new Intl.DateTimeFormat("en-US", { timeZone, month: "long", year: "numeric" }).format(stamp);
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function weekdayOfZonedDay(year: number, month: number, day: number, timeZone: string) {
  const utcGuess = Date.UTC(year, month - 1, day, 12);
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(new Date(utcGuess));
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
}

const ConsultationPicker = ({ timeZone, selectedSlot, onSelectSlot }: ConsultationPickerProps) => {
  const [slots, setSlots] = useState<ConsultationSlot[]>([]);
  const [calendarMessage, setCalendarMessage] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedDay, setSelectedDay] = useState("");
  const initial = timeZone ? zonedParts(new Date(), timeZone) : zonedParts(new Date(), "UTC");
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);

  useEffect(() => {
    if (!timeZone) {
      setSlots([]);
      setCalendarMessage("Choose the time zone for the meeting to see available times.");
      setSelectedDay("");
      return;
    }
    const today = zonedParts(new Date(), timeZone);
    setViewYear(today.year);
    setViewMonth(today.month);
    let cancelled = false;
    setLoadingSlots(true);
    setCalendarMessage("");
    fetch(`/api/availability?timeZone=${encodeURIComponent(timeZone)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (cancelled) return;
        setSlots(Array.isArray(data.slots) ? data.slots : []);
        if (!data.calendarReady) {
          setCalendarMessage(
            "Live calendar reservation is not connected yet. A time cannot be reserved until the firm calendar credentials are added.",
          );
        } else if (!data.zoomReady) {
          setCalendarMessage("Zoom meeting creation is not connected yet. A time cannot be reserved until the Zoom credentials are added.");
        } else if (!Array.isArray(data.slots) || data.slots.length === 0) {
          setCalendarMessage("No open consultation times are available right now.");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setSlots([]);
        setCalendarMessage("Calendar availability could not be checked. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [timeZone]);

  const daysWithSlots = useMemo(() => new Set(slots.map((slot) => slot.dayKey)), [slots]);
  const daySlots = slots.filter((slot) => slot.dayKey === selectedDay);
  const firstWeekday = timeZone ? weekdayOfZonedDay(viewYear, viewMonth, 1, timeZone) : 0;
  const totalDays = daysInMonth(viewYear, viewMonth);

  const shiftMonth = (delta: number) => {
    const next = new Date(Date.UTC(viewYear, viewMonth - 1 + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth() + 1);
    setSelectedDay("");
    onSelectSlot("");
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="block text-sm font-medium text-black mb-2">Date and time *</p>
        <p className="text-sm text-primary/80 mb-3">
          Available times follow the firm schedule, Sunday through Thursday. Times below are shown in the time zone you entered
          {timeZone ? ` (${timeZone})` : ""}.
        </p>
      </div>
      {loadingSlots && <p className="text-sm text-primary/80">Checking available times...</p>}
      {calendarMessage && (
        <p className="text-sm text-primary bg-[hsl(37.5_26.7%_94.1%)] border border-gold-500/40 rounded-md p-3">
          {calendarMessage}
        </p>
      )}
      <div className="rounded-md border bg-white p-3">
        <div className="flex items-center justify-between mb-3">
          <button type="button" className="px-2 py-1 text-sm text-primary" onClick={() => shiftMonth(-1)}>
            Previous
          </button>
          <p className="text-sm font-medium text-primary">
            {timeZone ? monthLabel(viewYear, viewMonth, timeZone) : "Select a time zone"}
          </p>
          <button type="button" className="px-2 py-1 text-sm text-primary" onClick={() => shiftMonth(1)}>
            Next
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-1">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }).map((_, index) => (
            <span key={`empty-${index}`} />
          ))}
          {Array.from({ length: totalDays }).map((_, index) => {
            const day = index + 1;
            const key = `${viewYear}-${pad(viewMonth)}-${pad(day)}`;
            const enabled = Boolean(timeZone) && daysWithSlots.has(key);
            return (
              <button
                key={key}
                type="button"
                disabled={!enabled}
                onClick={() => {
                  setSelectedDay(key);
                  onSelectSlot("");
                }}
                className={`h-9 rounded-md text-sm ${
                  selectedDay === key
                    ? "bg-primary text-white"
                    : enabled
                      ? "bg-white text-primary border border-input"
                      : "text-muted-foreground opacity-40"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
      <div className="space-y-2">
        {selectedDay && timeZone && (
          <p className="text-sm font-medium text-primary">{consultationDayLabel(selectedDay, timeZone)}</p>
        )}
        {!selectedDay && <p className="text-sm text-primary/70">Select a date to see times.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {daySlots.map((slot) => (
            <button
              key={slot.start}
              type="button"
              onClick={() => onSelectSlot(slot.start)}
              className={`px-3 py-2 rounded-md text-sm border text-left ${
                selectedSlot === slot.start ? "bg-gold-500 text-primary border-gold-500" : "bg-white text-primary border-input"
              }`}
            >
              <span className="block font-medium">{slot.visitorLabel}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ConsultationPicker;
