# Food hours: the Sunday rule

**Food is served Monday to Saturday, 11 AM to 7:30 PM. Food is not served on Sunday, and it cannot be ordered on Sunday either. The store itself is still open on Sunday.**

This page explains how the website knows that, where customers see it, how checkout enforces it, and how to change it.

## Contents

- [Store hours vs kitchen hours](#store-hours-vs-kitchen-hours)
- [What customers see](#what-customers-see)
- [How checkout enforces the rule](#how-checkout-enforces-the-rule)
- [Changing the rules](#changing-the-rules)
- [How it works in the code](#how-it-works-in-the-code)
- [Limits and edge cases](#limits-and-edge-cases)

## Store hours vs kitchen hours

The site tracks two different things.

| | Days | Hours | Where it is set | Used for |
| :--- | :--- | :--- | :--- | :--- |
| **Store** (groceries, shop floor) | Every day | 10 AM to 7:30 PM | `site.hours` in `src/config.ts` | The header "Open now" pill, the green OPEN neon sign, the "Store open daily" lines |
| **Kitchen** (hot food from the deli counter) | Monday to Saturday | 11 AM to 7:30 PM | `site.food` in `src/config.ts` | The grey "Food served" bubbles, and everything about ordering food |

So on a Sunday the neon sign still says **OPEN** (the grocery is open) while the bubbles say there is no food. On a weekday at 10:45 AM the store is open but the kitchen is not yet serving.

Every item on the website menu comes from the deli counter, so **every web order is a food order** and follows the kitchen's days and hours.

All times are **Marshall, MN time** (`America/Chicago`), including daylight saving. A visitor in another time zone still sees Marshall's hours and Marshall's day of the week.

## What customers see

### The grey "Food served" bubble

A grey text-message bubble, because orders go out by text. It always reads:

> **FOOD SERVED**
> **Mon–Sat** · 11 AM to 7:30 PM

The words and times come from `site.food`, so they update when the config changes.

Under it, a second **live bubble** appears a moment after the page loads. It says whether the kitchen is serving right now, with a green or red dot:

| Moment (Marshall time) | Live bubble says | Dot |
| :--- | :--- | :--- |
| Mon to Sat, 11 AM up to 7:30 PM | Kitchen's open. Serving until 7:30 PM. | green |
| Mon to Sat, before 11 AM | Kitchen opens today at 11 AM. | red |
| Mon to Fri, 7:30 PM or later | Kitchen's closed for tonight. Back tomorrow (Tuesday) at 11 AM. | red |
| Saturday, 7:30 PM or later | Kitchen's closed for tonight. Back Monday at 11 AM. | red |
| All day Sunday | No food or food orders on Sundays. Back tomorrow (Monday) at 11 AM. | red |

The live bubble re-checks every minute, so it flips from "closed" to "open" by itself while someone is looking at the page. If JavaScript is off, only the static bubble shows, and it is still correct.

### Where it appears

| Place | What shows |
| :--- | :--- |
| Home page, hero (between the intro text and the buttons) | Both bubbles, large |
| Home page, hero | A "Store open daily 10 AM to 7:30 PM" pill |
| Home page, "How to order", step 1 | A sentence with the food days and hours |
| Home page, Menu section heading | Both bubbles, large |
| Every product page | Both bubbles, compact, above the Add buttons |
| Cart drawer (above the subtotal) | Both bubbles, compact. **On Sunday the Checkout button is switched off, with a note saying food orders aren't taken** (see below) |
| Checkout, "When?" | On a serving day outside kitchen hours, the ASAP choice is switched off, with a note (see below) |
| Home page, Visit section | Two rows: **Store hours** and **Food served** (with "no food on Sundays") |
| Footer, Visit column | Two lines: store hours and food hours |
| Header pill and neon OPEN sign | **Store** status only |

## How checkout enforces the rule

Showing a bubble is not enough, so checkout follows the same rule. It uses the same code as the bubbles, so they can never disagree. There are two levels.

### Level 1: no food orders on a closed day (Sunday)

On a day the kitchen is closed, **nothing can be ordered, not even for a later day.** The store is open on Sunday, but a customer cannot place a food order, with Cash App or at the counter, from midnight to midnight Marshall time.

| What the customer sees on Sunday | |
| :--- | :--- |
| Live bubble | No food or food orders on Sundays. Back tomorrow (Monday) at 11 AM. |
| Cart drawer | The **Checkout** button is greyed out. A grey note above it says: *We don't take food orders on Sundays. Food is served Mon–Sat, 11 AM to 7:30 PM. Your cart is saved, so you can order tomorrow (Monday) at 11 AM.* |
| Checkout screen | Not reachable. The button is disabled, and the click handler checks again in case someone re-enables it. |
| Cash App and the text | Never reached, because both come *after* checkout. |

Customers can still add dishes and keep a cart on Sunday. The cart lives in their browser, so it is waiting for them on Monday. Only placing the order is blocked.

### Level 2: kitchen hours on a serving day (Mon to Sat)

On Monday to Saturday the customer can always reach checkout, but what they can choose follows the kitchen:

| When the customer opens checkout | "As soon as possible" | "Pick a time" list |
| :--- | :--- | :--- |
| Kitchen is serving (for example Monday 12:00 PM) | On, selected by default. Shows "About 20 min". | Starts at the next quarter hour at least 20 minutes away (12:30 PM), runs to the last slot at 7:15 PM |
| Before opening (Monday 10:45 AM) | Off. Shows "Kitchen is closed". | Starts today at 11:15 AM (10:45 plus the 20 minute prep time, rounded to a quarter hour; never before 11 AM) |
| After closing, Monday to Friday | Off | Starts tomorrow at 11 AM |
| After closing on Saturday | Off | Starts **Monday** at 11 AM. Sunday is skipped. |

When the kitchen is closed, a grey note under the choices explains why and says when it is back, for example:

> Kitchen's closed for tonight. Back Monday at 11 AM. You can still order ahead: pick a time below.

**Ordering ahead on a serving day is allowed.** A customer on Saturday night can choose Monday 11 AM and pay with Cash App. The order text then says `Pickup, Monday, 11 AM`, so staff see the real weekday and can't misread it as "today". Nothing can be booked for a Sunday or for any time outside 11 AM to 7:15 PM (the last pickup is 15 minutes before closing).

> If the store would rather take **no** orders at all unless the kitchen is serving right now (so no ordering ahead on Saturday night either), change `canOrderFood` in `src/lib/hours.ts` to return `foodStatus(now).serving`.

### The check at the moment of ordering

A customer can leave the checkout open for a long time. When they press **Place order**, the site checks again:

- **A closed day.** If the clock has passed midnight into Sunday, nothing is sent. They are taken back to the cart, which shows the Sunday note, and their cart and typed details are kept.
- **ASAP** is refused if the kitchen is no longer serving.
- **A chosen pickup time** is refused if it is no longer a real serving time (it has passed, or it is not on a serving day).

For the last two, nothing is sent, a red message appears above the button, the time choices refresh, and the cart and everything the customer typed are kept:

> The kitchen isn't serving right now. Food is served Mon–Sat, 11 AM to 7:30 PM. Please pick a time.

A time the customer picked a few minutes ago stays valid until that time itself arrives. They are not bounced just because the 20-minute prep window moved while they typed.

### Cash App

Cash App follows the same rule because it is the same checkout. The Cash App choice sits next to "At the counter" in step **How will you pay?**. Whichever they pick, the order must first get through Level 1 and Level 2. On Sunday that means the customer never gets as far as the Cash App link, the amount or the QR code. On other days those pieces, and the "put your order number in the note" step, are unchanged. See [Ordering and payments](ordering.md).

## Changing the rules

All of it comes from `site.food` in [`src/config.ts`](../src/config.ts):

```ts
food: { days: [1, 2, 3, 4, 5, 6], open: '11:00', close: '19:30' },
```

- `days`: the weekdays food is served **and can be ordered**. **0 = Sunday, 1 = Monday, ... 6 = Saturday.**
- `open`, `close`: 24-hour `"HH:MM"`. `11:00` is 11 AM, `19:30` is 7:30 PM.

| You want | Change |
| :--- | :--- |
| Close on Mondays as well | `days: [2, 3, 4, 5, 6]` |
| Serve (and take orders) on Sundays again | `days: [0, 1, 2, 3, 4, 5, 6]` (the bubble then reads "Every day") |
| Open at noon | `open: '12:00'` |
| Close at 8 PM | `close: '20:00'` |
| Change the **store** hours | `hours: { open: '...', close: '...' }` (separate setting) |

After you change it:

1. Update the expectations in [`tests/hours.test.ts`](../tests/hours.test.ts) to the new policy.
2. Run `npm test`.
3. Run `npm run build` and publish `dist/`. The labels in the page ("Mon–Sat", "11 AM to 7:30 PM") are written into the HTML at build time, so the site must be rebuilt and republished. Nothing changes on the live site until then.

Keep the kitchen's hours **inside** the store's hours. The site assumes the kitchen never serves while the store is closed.

If you set `days` to an empty list, the build stops with the message `site.food.days must list at least one day`.

**Not supported:** different hours on different days (for example Saturday 12 to 5), and one-off holiday closures. Both need the single `food` setting turned into a per-day schedule and a list of closed dates. For a one-day closure, the practical workaround is to edit `days` or the hours, publish, and put them back afterwards.

## How it works in the code

Everything is in [`src/lib/hours.ts`](../src/lib/hours.ts), which both the page (at build time) and the browser scripts use.

```
src/config.ts  ->  site.hours, site.food, site.timeZone, site.prepMinutes
                         |
                 src/lib/hours.ts   (the only place that decides "is it open?")
                  |             |                |
   FoodBubble.astro      src/scripts/ui.ts    src/scripts/order.ts
   (static labels,       (fills the live      (Checkout on/off on Sunday, ASAP
    at build time)        bubble each minute)  on/off, pickup times, re-check on submit)
```

| Export | What it does |
| :--- | :--- |
| `storeClock(now)` | Day of week and minutes since midnight **in Marshall**, using `Intl.DateTimeFormat` with the store's time zone. |
| `isOpenNow(now)` | Store status (groceries), every day 10 AM to 7:30 PM. |
| `foodStatus(now)` | Kitchen status. Either `{ serving: true }`, or `{ serving: false, reason, next }` where `reason` is `closed-day`, `before-open` or `after-close`, and `next` says when it opens again. |
| `isFoodServedNow(now)` | `foodStatus(now).serving`. |
| `foodStatusText(status)` | The sentence in the live bubble. |
| `canOrderFood(now)` | **Can food be ordered today?** True on serving days (Mon to Sat), false on a closed day (Sunday), at every hour. |
| `noOrdersMessage(now)` | The note shown on a closed day ("We don't take food orders on Sundays. ..."), or `null` on a serving day. |
| `pickupSlots(now, limit)` | The list in checkout. Every 15 minutes, from now plus the prep time, only on serving days and hours. After the last slot of a serving day it rolls to the next serving day (Saturday evening gives Monday). **Empty on a closed day.** Each slot has a `value` (sent in the text, always names the weekday) and a `label` (shown, "Today" / "Tomorrow" / weekday). |
| `checkOrderTime(when, slot, now)` | The re-check on submit. Refuses everything on a closed day, then checks ASAP or the chosen time. Returns a message for the customer, or `null` when fine. |
| `dayRangeLabel(days)` | Turns `[1,2,3,4,5,6]` into `Mon–Sat`. |
| `FOOD_DAYS_LABEL`, `FOOD_HOURS_LABEL`, `FOOD_CLOSED_DAYS_LABEL`, `STORE_HOURS_LABEL` | Ready-made labels used in the page and footer. |

Every function takes an optional `now` date. That is what lets the tests ask "what happens on a Sunday at noon?" on any day of the week.

The UI pieces:

| Piece | File | Notes |
| :--- | :--- | :--- |
| `<FoodBubble size="large" \| "compact" />` | `src/components/FoodBubble.astro` | Static bubble plus a hidden live bubble |
| Live bubble updates | `src/scripts/ui.ts`, `renderFoodStatus()` | Sets `data-state` to `open` or `closed` on every `[data-food-bubble]`. Only touches the page when the text changes. |
| Checkout button on Sunday | `src/scripts/order.ts`, `renderOrderGate()` | Runs whenever the cart is drawn. Disables `[data-go-checkout]` and fills `[data-order-gate]`. The click handler and the submit handler check again. |
| ASAP, slots, note, error | `src/scripts/order.ts`, `prepareCheckout()` and the submit handler | Markup is in `src/components/CartDrawer.astro` (`data-order-gate`, `data-when-note`, `data-order-error`) |
| Styling | `src/styles/global.css`, search for "Food served" bubble | Variables `--bubble` and `--bubble-ink`; classes `.food-bubble`, `.bubble`, `.bubble-main`, `.bubble-live`, `.live-dot`, `.food-bubble--compact` |

Accessibility: bubble text is dark on light grey (high contrast), the open/closed state is written in words and not only shown by the dot colour, a screen-reader-only comma separates the days from the hours, and the pop-in animation is switched off for people who prefer reduced motion.

## Limits and edge cases

- **It runs in the customer's browser.** The site is static, so it can only stop *its own checkout* from taking an order for a closed time. A customer can still text or call the store directly at any hour. Staff handle those as usual.
- **It trusts the visitor's device clock.** The time zone is converted correctly, but a phone whose clock is wrong will get the wrong answer.
- **Only today, or the next serving day, is offered** in the time list, from the first slot to the last (7:15 PM). On Monday morning a customer can pick any time later today, but not "Wednesday at noon".
- **Adding to the cart is allowed on Sunday.** Only checkout is blocked. The Add buttons do not change. If the store prefers them hidden on Sunday, that is a separate change.
- **Ordering ahead on a serving day is allowed** (for example Saturday night for Monday). Only a closed *day* blocks ordering.
- **ASAP stays on until the kitchen closes.** There is no separate "last call". At 7:25 PM "about 20 min" runs past closing. A last-call cut-off is a small change in `foodStatus` if the store wants one.
- **No holiday or one-off closures** (see above).
- **The static labels are baked in at build time.** The live status is computed in the browser, so it is always current, but the words "Mon–Sat, 11 AM to 7:30 PM" only change when the site is rebuilt.
