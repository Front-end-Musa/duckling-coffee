export type Hours = readonly [open: string, close: string] | null;
export interface Schedule {
  // Sunday first. A null entry means closed.
  weekly: readonly Hours[];
  exceptions: Readonly<Record<string, Hours>>;
  preparationMinutes: number;
  intervalMinutes: number;
}
// Kazakhstan moved to UTC+5 in March 2024. Probe a known date so updated
// time-zone databases retain authority over any future offset changes.
const zone = "Asia/Almaty";
const probe = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone,
  hour: "2-digit",
  hourCycle: "h23",
});
export const cafeZone =
  probe.format(Date.UTC(2024, 3, 1)) === "06"
    ? "Etc/GMT-5" // IANA Etc signs are reversed.
    : zone;
const localClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: cafeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function minutes(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}
const pad = (n: number) => String(n).padStart(2, "0");
export function pickupSlots(now: Date, schedule: Schedule): string[] {
  const {
    weekly,
    exceptions,
    preparationMinutes: prep,
    intervalMinutes: step,
  } = schedule;
  if (
    !Number.isInteger(prep) ||
    prep < 0 ||
    !Number.isInteger(step) ||
    step < 1
  )
    return [];
  const parts = Object.fromEntries(
    localClock.formatToParts(now).map((p) => [p.type, p.value]),
  );
  // UTC arithmetic advances calendar dates only. The clock above is Almaty local time.
  const today = Date.UTC(+parts["year"], +parts["month"] - 1, +parts["day"]);
  const current =
    +parts["hour"] * 60 +
    +parts["minute"] +
    (now.getUTCSeconds() || now.getUTCMilliseconds() ? 1 : 0);
  const slots: string[] = [];
  for (let day = 0; day < 7; day++) {
    const date = new Date(today + day * 86400000);
    const key = date.toISOString().slice(0, 10);
    const hours = Object.hasOwn(exceptions, key)
      ? exceptions[key]
      : weekly[date.getUTCDay()];
    if (!hours) continue;
    const open = minutes(hours[0]);
    const close = hours[1] === "24:00" ? 1440 : minutes(hours[1]);
    const earliest = Math.max(open, day === 0 ? current : 0) + prep;
    for (
      let time = open + Math.ceil((earliest - open) / step) * step;
      time < close;
      time += step
    ) {
      slots.push(key + " " + pad(Math.floor(time / 60)) + ":" + pad(time % 60));
    }
  }
  return slots;
}
