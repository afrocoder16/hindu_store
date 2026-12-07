/*
 * Tests for the store and kitchen hours (src/lib/hours.ts).
 *
 * Run with:  npm test      (plain Node, no extra packages)
 *
 * These pin down the policy the store gave us: food is served Mon–Sat, 11 AM to 7:30 PM, and never on
 * Sunday (the store is open on Sunday, but food can't be served or ordered), in Marshall's time zone
 * (America/Chicago). If the owner changes the hours in src/config.ts, change the expectations here to
 * match. That is the point: it forces a second look at the new hours.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FOOD_CLOSED_DAYS_LABEL,
  FOOD_DAYS_LABEL,
  FOOD_HOURS_LABEL,
  STORE_HOURS_LABEL,
  canOrderFood,
  checkOrderTime,
  dayRangeLabel,
  foodStatus,
  foodStatusText,
  isFoodServedNow,
  isOpenNow,
  noOrdersMessage,
  pickupSlots,
} from '../src/lib/hours.ts';

/** The instant when a wall clock in Marshall, MN shows this date and time. Handles daylight saving. */
function chicago(year: number, month: number, day: number, hour: number, minute = 0): Date {
  const wall = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  });
  for (const utcOffset of [5, 6]) {
    // 5 = CDT (summer), 6 = CST (winter)
    const candidate = new Date(Date.UTC(year, month - 1, day, hour + utcOffset, minute));
    const p = Object.fromEntries(wall.formatToParts(candidate).map((x) => [x.type, Number(x.value)]));
    if (p.day === day && p.hour === hour && p.minute === minute) return candidate;
  }
  throw new Error('No such local time');
}

// A week in December 2026: Sun 6, Mon 7, Tue 8, ... Sat 12. A week in July 2026: Sun 5, Mon 6.
const SUN = (h: number, m = 0) => chicago(2026, 12, 6, h, m);
const MON = (h: number, m = 0) => chicago(2026, 12, 7, h, m);
const SAT = (h: number, m = 0) => chicago(2026, 12, 12, h, m);

const NO_SUNDAY_ORDERS = /don't take food orders on Sundays/;

test('labels shown on the site', () => {
  assert.equal(FOOD_DAYS_LABEL, 'Mon–Sat');
  assert.equal(FOOD_HOURS_LABEL, '11 AM to 7:30 PM');
  assert.equal(FOOD_CLOSED_DAYS_LABEL, 'Sunday');
  assert.equal(STORE_HOURS_LABEL, '10 AM to 7:30 PM');
});

test('dayRangeLabel', () => {
  assert.equal(dayRangeLabel([1, 2, 3, 4, 5, 6]), 'Mon–Sat');
  assert.equal(dayRangeLabel([0, 1, 2, 3, 4, 5, 6]), 'Every day');
  assert.equal(dayRangeLabel([1, 3, 5]), 'Mon, Wed, Fri');
  assert.equal(dayRangeLabel([5, 6, 0]), 'Sun, Fri, Sat');
});

test('Sunday: no food at any hour, even though the store is open', () => {
  for (const hour of [0, 9, 11, 12, 15, 19, 21, 23]) {
    assert.equal(isFoodServedNow(SUN(hour)), false, `Sunday ${hour}:00`);
  }
  assert.equal(isOpenNow(SUN(12)), true, 'the grocery is still open on Sunday');
  assert.equal(
    foodStatusText(foodStatus(SUN(12))),
    'No food or food orders on Sundays. Back tomorrow (Monday) at 11 AM.',
  );
});

test('Monday–Saturday: serving from 11 AM until 7:30 PM, to the minute', () => {
  for (const day of [7, 8, 9, 10, 11, 12]) {
    assert.equal(isFoodServedNow(chicago(2026, 12, day, 10, 59)), false, `day ${day} 10:59`);
    assert.equal(isFoodServedNow(chicago(2026, 12, day, 11, 0)), true, `day ${day} 11:00`);
    assert.equal(isFoodServedNow(chicago(2026, 12, day, 19, 29)), true, `day ${day} 19:29`);
    assert.equal(isFoodServedNow(chicago(2026, 12, day, 19, 30)), false, `day ${day} 19:30`);
  }
});

test('the kitchen opens after the store: 10:45 AM is open for groceries, not food', () => {
  assert.equal(isOpenNow(MON(10, 45)), true);
  assert.equal(isFoodServedNow(MON(10, 45)), false);
  assert.equal(foodStatusText(foodStatus(MON(10, 45))), 'Kitchen opens today at 11 AM.');
});

test('status text after closing, and over the weekend', () => {
  assert.equal(foodStatusText(foodStatus(MON(19, 30))), "Kitchen's closed for tonight. Back tomorrow (Tuesday) at 11 AM.");
  assert.equal(foodStatusText(foodStatus(SAT(19, 45))), "Kitchen's closed for tonight. Back Monday at 11 AM.");
  assert.equal(foodStatusText(foodStatus(MON(12))), "Kitchen's open. Serving until 7:30 PM.");
});

test('time zone is the store’s, not the visitor’s', () => {
  // 17:00 UTC on Mon Dec 7 is 11:00 AM in Marshall (CST).
  assert.equal(isFoodServedNow(new Date('2026-12-07T17:00:00Z')), true);
  assert.equal(isFoodServedNow(new Date('2026-12-07T16:59:00Z')), false);
  // 02:00 UTC on Mon Dec 7 is still Sunday 8 PM in Marshall.
  assert.equal(foodStatus(new Date('2026-12-07T02:00:00Z')).serving, false);
  assert.equal((foodStatus(new Date('2026-12-07T02:00:00Z')) as { reason: string }).reason, 'closed-day');
  assert.equal(canOrderFood(new Date('2026-12-07T02:00:00Z')), false);
});

test('daylight saving: July is CDT, hours stay 11 AM to 7:30 PM local', () => {
  const monday = (h: number, m = 0) => chicago(2026, 7, 6, h, m);
  const sunday = (h: number, m = 0) => chicago(2026, 7, 5, h, m);
  assert.equal(isFoodServedNow(monday(10, 59)), false);
  assert.equal(isFoodServedNow(monday(11, 0)), true);
  assert.equal(isFoodServedNow(sunday(12)), false);
  assert.equal(canOrderFood(sunday(12)), false);
  assert.equal(canOrderFood(monday(12)), true);
});

/* ---------- Sunday: no food orders at all ---------- */

test('Sunday: food cannot be ordered at any hour, Monday to Saturday can', () => {
  for (const hour of [0, 6, 10, 12, 15, 19, 21, 23]) {
    assert.equal(canOrderFood(SUN(hour)), false, `Sunday ${hour}:00`);
    assert.notEqual(noOrdersMessage(SUN(hour)), null, `Sunday ${hour}:00 has a message`);
  }
  for (const day of [7, 8, 9, 10, 11, 12]) {
    for (const hour of [0, 6, 10, 12, 19, 23]) {
      assert.equal(canOrderFood(chicago(2026, 12, day, hour)), true, `day ${day} ${hour}:00`);
      assert.equal(noOrdersMessage(chicago(2026, 12, day, hour)), null);
    }
  }
});

test('the Sunday message says why and when to come back', () => {
  assert.equal(
    noOrdersMessage(SUN(12)),
    "We don't take food orders on Sundays. Food is served Mon–Sat, 11 AM to 7:30 PM. Your cart is saved, so you can order tomorrow (Monday) at 11 AM.",
  );
});

test('Sunday: there are no pickup times at all, not even Monday ones', () => {
  for (const hour of [0, 6, 10, 12, 15, 19, 23]) {
    assert.deepEqual(pickupSlots(SUN(hour)), [], `Sunday ${hour}:00`);
  }
});

test('Sunday: every way of placing an order is refused, including for Monday', () => {
  assert.match(checkOrderTime('asap', '', SUN(12)) ?? '', NO_SUNDAY_ORDERS);
  assert.match(checkOrderTime('later', 'Monday, 11 AM', SUN(12)) ?? '', NO_SUNDAY_ORDERS, 'not even ordering ahead for Monday');
  assert.match(checkOrderTime('later', 'Monday, 6 PM', SUN(15)) ?? '', NO_SUNDAY_ORDERS);
  assert.match(checkOrderTime('later', 'Sunday, 12 PM', SUN(11)) ?? '', NO_SUNDAY_ORDERS);
  assert.match(checkOrderTime('later', '', SUN(0)) ?? '', NO_SUNDAY_ORDERS, 'from midnight');
  assert.match(checkOrderTime('asap', '', SUN(23, 59)) ?? '', NO_SUNDAY_ORDERS, 'until the last minute');
});

test('a checkout left open past midnight into Sunday is refused', () => {
  assert.equal(checkOrderTime('later', 'Monday, 11 AM', SAT(23, 59)), null, 'Saturday 11:59 PM is still fine');
  assert.match(checkOrderTime('later', 'Monday, 11 AM', SUN(0, 0)) ?? '', NO_SUNDAY_ORDERS, 'Sunday 12:00 AM is not');
});

test('Monday opens ordering again at midnight', () => {
  assert.equal(canOrderFood(MON(0)), true);
  assert.equal(pickupSlots(MON(0), 1)[0].value, 'Monday, 11 AM');
});

/* ---------- Monday to Saturday: pickup times ---------- */

test('ordering ahead on a serving day after closing reaches the next serving day, all the way to 7:15 PM', () => {
  // Saturday night: the next serving day is Monday (Sunday is skipped).
  const all = pickupSlots(SAT(20));
  assert.equal(all.length, 34); // 11 AM to 7:15 PM, every 15 minutes
  assert.equal(all[0].value, 'Monday, 11 AM');
  assert.equal(all.at(-1)?.value, 'Monday, 7:15 PM');
  assert.ok(all.every((s) => s.value.startsWith('Monday')), 'never a Sunday time');
  assert.equal(checkOrderTime('later', 'Monday, 6 PM', SAT(20)), null);
});

test('pickup times roll over from Saturday night to Monday', () => {
  assert.deepEqual(pickupSlots(SAT(19, 45), 1), [{ value: 'Monday, 11 AM', label: 'Monday, 11 AM' }]);
  assert.equal(pickupSlots(SAT(23, 30), 1)[0].value, 'Monday, 11 AM');
});

test('pickup times during the day respect the prep time and the last slot', () => {
  assert.equal(pickupSlots(MON(12), 1)[0].label, 'Today, 12:30 PM'); // 12:00 + 20 min, rounded up to :15
  assert.equal(pickupSlots(MON(9), 1)[0].label, 'Today, 11 AM'); // never before the kitchen opens
  assert.equal(pickupSlots(MON(10, 45), 1)[0].label, 'Today, 11:15 AM'); // 10:45 + 20 min, rounded up to :15
  const late = pickupSlots(SAT(18), 99);
  assert.equal(late.at(-1)?.label, 'Today, 7:15 PM'); // last pickup is 15 minutes before closing
  assert.equal(pickupSlots(MON(19), 1)[0].label, 'Tomorrow, 11 AM'); // too late for today
});

test('ASAP is refused unless the kitchen is serving', () => {
  assert.equal(checkOrderTime('asap', '', MON(12)), null);
  assert.match(checkOrderTime('asap', '', MON(19, 31)) ?? '', /isn't serving right now/);
  assert.match(checkOrderTime('asap', '', MON(19, 31)) ?? '', /Mon–Sat, 11 AM to 7:30 PM/);
  assert.match(checkOrderTime('asap', '', MON(10, 59)) ?? '', /isn't serving right now/);
});

test('a chosen pickup time must still be a real serving time', () => {
  assert.equal(checkOrderTime('later', 'Monday, 11 AM', MON(9)), null, 'before opening, ordering for opening time is fine');
  assert.notEqual(checkOrderTime('later', 'Sunday, 11 AM', MON(12)), null, 'nothing can be booked for Sunday');
  assert.notEqual(checkOrderTime('later', 'Monday, 7:30 PM', MON(12)), null, 'after the last slot');
  assert.notEqual(checkOrderTime('later', 'Monday, 10:45 AM', MON(9)), null, 'before the kitchen opens');
  assert.notEqual(checkOrderTime('later', 'whatever', MON(12)), null);
});

test('a time picked a few minutes ago is still fine, until that time passes', () => {
  // The list showed "12 PM" at 11:35. Filling in the form took until 11:41, past the 20-minute prep window.
  assert.equal(checkOrderTime('later', 'Monday, 12 PM', MON(11, 41)), null);
  assert.notEqual(checkOrderTime('later', 'Monday, 12 PM', MON(12, 1)), null);
});
