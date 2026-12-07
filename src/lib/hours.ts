// The ".ts" lets plain Node run tests/hours.test.ts directly (npm test). Astro and Vite are fine with it.
import { site } from '../config.ts';

/*
 * Opening hours, for two things that are not the same:
 *
 *   - the STORE (groceries and the shop floor): site.hours, open every day
 *   - the KITCHEN (hot food from the deli counter): site.food, not served on Sunday
 *
 * Online food orders follow the kitchen: none at all on a day the kitchen is closed (Sunday), and on
 * serving days only for times the kitchen is cooking. Everything here works in the store's time zone
 * (site.timeZone), never the visitor's, so a customer in another state sees the right answer.
 */

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Store hours, as minutes since midnight. */
export const OPEN_MIN = toMinutes(site.hours.open);
export const CLOSE_MIN = toMinutes(site.hours.close);

/** Kitchen hours, as minutes since midnight. */
export const FOOD_OPEN_MIN = toMinutes(site.food.open);
export const FOOD_CLOSE_MIN = toMinutes(site.food.close);

const FOOD_DAYS = new Set(site.food.days);
if (FOOD_DAYS.size === 0) throw new Error('site.food.days must list at least one day (0 = Sunday ... 6 = Saturday).');

/** Last pickup slot is 15 minutes before the kitchen closes. */
const SLOT_MINUTES = 15;
const LAST_SLOT_MIN = FOOD_CLOSE_MIN - SLOT_MINUTES;

/* ---------- clock helpers ---------- */

export interface StoreClock {
  /** 0 = Sunday ... 6 = Saturday, in the store's time zone. */
  day: number;
  /** Minutes since midnight in the store's time zone. */
  minutes: number;
}

export function storeClock(now = new Date()): StoreClock {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: site.timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return { day: DAY_SHORT.indexOf(get('weekday')), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function formatClock(minutes: number): string {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const suffix = h24 < 12 ? 'AM' : 'PM';
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/* ---------- labels for the "Food served" bubbles and hours lists ---------- */

/** "Mon–Sat" for an unbroken run of days, "Every day" for all seven, otherwise "Mon, Wed, Fri". */
export function dayRangeLabel(days: number[]): string {
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  if (sorted.length === 7) return 'Every day';
  const unbroken = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  if (unbroken && sorted.length >= 3) return `${DAY_SHORT[sorted[0]]}–${DAY_SHORT[sorted[sorted.length - 1]]}`;
  return sorted.map((d) => DAY_SHORT[d]).join(', ');
}

/** "Mon–Sat" */
export const FOOD_DAYS_LABEL = dayRangeLabel(site.food.days);
/** "11 AM to 7:30 PM" */
export const FOOD_HOURS_LABEL = `${formatClock(FOOD_OPEN_MIN)} to ${formatClock(FOOD_CLOSE_MIN)}`;
/** "Sunday", or "Sunday and Monday". Empty when food is served every day. */
export const FOOD_CLOSED_DAYS_LABEL = DAY_NAMES.filter((_, d) => !FOOD_DAYS.has(d)).join(' and ');
/** "Open daily 10 AM to 7:30 PM" */
export const STORE_HOURS_LABEL = `${formatClock(OPEN_MIN)} to ${formatClock(CLOSE_MIN)}`;

/* ---------- the store (groceries) ---------- */

export function isOpenNow(now = new Date()): boolean {
  const { minutes } = storeClock(now);
  return minutes >= OPEN_MIN && minutes < CLOSE_MIN;
}

/* ---------- the kitchen (food) ---------- */

export const isFoodDay = (day: number) => FOOD_DAYS.has(day);

/** Days from `day` until the next day food is served. Never 0, so "today" is handled by the caller. */
function daysUntilNextFoodDay(day: number): number {
  for (let ahead = 1; ahead <= 7; ahead++) if (FOOD_DAYS.has((day + ahead) % 7)) return ahead;
  return 7; // unreachable: FOOD_DAYS is never empty
}

export interface FoodOpening {
  /** 0 = today, 1 = tomorrow, ... */
  daysAhead: number;
  /** The weekday it opens, 0 = Sunday. */
  day: number;
  /** "today at 11 AM", "tomorrow (Monday) at 11 AM" or "Monday at 11 AM". */
  when: string;
}

function openingFor(today: number, daysAhead: number): FoodOpening {
  const day = (today + daysAhead) % 7;
  const clock = formatClock(FOOD_OPEN_MIN);
  const when =
    daysAhead === 0 ? `today at ${clock}` : daysAhead === 1 ? `tomorrow (${DAY_NAMES[day]}) at ${clock}` : `${DAY_NAMES[day]} at ${clock}`;
  return { daysAhead, day, when };
}

export type FoodStatus =
  | { serving: true; closesAt: string }
  | { serving: false; reason: 'closed-day'; todayName: string; next: FoodOpening }
  | { serving: false; reason: 'before-open' | 'after-close'; next: FoodOpening };

/** Is the kitchen serving right now, and if not, when does it next open? */
export function foodStatus(now = new Date()): FoodStatus {
  const { day, minutes } = storeClock(now);
  if (!FOOD_DAYS.has(day)) {
    return { serving: false, reason: 'closed-day', todayName: DAY_NAMES[day], next: openingFor(day, daysUntilNextFoodDay(day)) };
  }
  if (minutes < FOOD_OPEN_MIN) return { serving: false, reason: 'before-open', next: openingFor(day, 0) };
  if (minutes >= FOOD_CLOSE_MIN) return { serving: false, reason: 'after-close', next: openingFor(day, daysUntilNextFoodDay(day)) };
  return { serving: true, closesAt: formatClock(FOOD_CLOSE_MIN) };
}

export const isFoodServedNow = (now = new Date()) => foodStatus(now).serving;

/** One friendly sentence for the live bubble, for example "No food or food orders on Sundays. Back tomorrow (Monday) at 11 AM." */
export function foodStatusText(s: FoodStatus): string {
  if (s.serving) return `Kitchen's open. Serving until ${s.closesAt}.`;
  if (s.reason === 'closed-day') return `No food or food orders on ${s.todayName}s. Back ${s.next.when}.`;
  if (s.reason === 'before-open') return `Kitchen opens ${s.next.when}.`;
  return `Kitchen's closed for tonight. Back ${s.next.when}.`;
}

/**
 * Can food be ordered online today? Only on a day the kitchen serves. On a closed day (Sunday) nothing can be
 * ordered at all, not even for a later day. On a serving day, ordering ahead outside kitchen hours is still fine.
 */
export const canOrderFood = (now = new Date()) => FOOD_DAYS.has(storeClock(now).day);

/** What to tell a customer on a day food orders aren't taken, or null when they can order. */
export function noOrdersMessage(now = new Date()): string | null {
  const s = foodStatus(now);
  if (s.serving || s.reason !== 'closed-day') return null;
  return `We don't take food orders on ${s.todayName}s. Food is served ${FOOD_DAYS_LABEL}, ${FOOD_HOURS_LABEL}. Your cart is saved, so you can order ${s.next.when}.`;
}

/* ---------- pickup times ---------- */

export interface Slot {
  /** What is sent to the store in the order text. Always names the weekday, so it can't be misread later. */
  value: string;
  /** What the customer sees in the list: "Today, 12 PM", "Tomorrow, 11 AM", "Monday, 11 AM". */
  label: string;
}

const dayLabel = (daysAhead: number, day: number) => (daysAhead === 0 ? 'Today' : daysAhead === 1 ? 'Tomorrow' : DAY_NAMES[day]);

function slotsFrom(now: Date, leadMinutes: number, limit: number): Slot[] {
  const { day: today, minutes } = storeClock(now);
  if (!FOOD_DAYS.has(today)) return []; // no food orders on a closed day, not even for later
  const earliest = Math.ceil((minutes + leadMinutes) / SLOT_MINUTES) * SLOT_MINUTES;

  let daysAhead = 0;
  let start = Math.max(earliest, FOOD_OPEN_MIN);
  if (start > LAST_SLOT_MIN) {
    daysAhead = daysUntilNextFoodDay(today);
    start = FOOD_OPEN_MIN;
  }

  const day = (today + daysAhead) % 7;
  const slots: Slot[] = [];
  for (let t = start; t <= LAST_SLOT_MIN && slots.length < limit; t += SLOT_MINUTES) {
    const clock = formatClock(t);
    slots.push({ value: `${DAY_NAMES[day]}, ${clock}`, label: `${dayLabel(daysAhead, day)}, ${clock}` });
  }
  return slots;
}

/**
 * Pickup times every 15 minutes, only while the kitchen serves. Starts after the prep time, runs to the
 * last slot of the day, and after the last slot of a serving day rolls to the next serving day (Saturday
 * evening gives Monday). On a day food isn't ordered at all (Sunday) the list is empty.
 */
export const pickupSlots = (now = new Date(), limit = Infinity): Slot[] => slotsFrom(now, site.prepMinutes, limit);

/**
 * Last check before an order is sent. The checkout screen can sit open while the kitchen closes or a
 * pickup time passes, so this runs again on submit. Returns a message for the customer, or null if fine.
 */
export function checkOrderTime(when: 'asap' | 'later', slotValue: string, now = new Date()): string | null {
  const noOrders = noOrdersMessage(now);
  if (noOrders) return noOrders;
  if (when === 'asap') {
    return foodStatus(now).serving
      ? null
      : `The kitchen isn't serving right now. Food is served ${FOOD_DAYS_LABEL}, ${FOOD_HOURS_LABEL}. Please pick a time.`;
  }
  // No prep-time lead here: a time picked a few minutes ago stays valid until that time itself has passed.
  return slotsFrom(now, 0, Infinity).some((s) => s.value === slotValue) ? null : 'That pickup time is no longer available. Please pick another time.';
}
