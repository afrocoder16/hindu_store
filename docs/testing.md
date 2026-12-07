# Testing

How to check that the site, and especially the food-hours rule, still works.

## Contents

- [Automated tests](#automated-tests)
- [Testing "Sunday" on any day](#testing-sunday-on-any-day)
- [Manual checklist](#manual-checklist)
- [Checking in a real browser with a fake clock](#checking-in-a-real-browser-with-a-fake-clock)

## Automated tests

```sh
npm test
```

This runs [`tests/hours.test.ts`](../tests/hours.test.ts) with Node's built-in test runner. There is nothing extra to install. It needs Node 22.22 or newer.

The tests use fixed dates in Marshall time (including a summer date, for daylight saving), so they give the same answer on any day and in any time zone.

| What is checked | Examples |
| :--- | :--- |
| Labels on the site | "Mon–Sat", "11 AM to 7:30 PM", closed day "Sunday", store "10 AM to 7:30 PM" |
| Sunday: no food | No food served at any hour of the day, even though the store is open |
| **Sunday: no food orders** | Ordering is refused at every hour from 12:00 AM to 11:59 PM, for ASAP, for a time on Monday, and for a made-up time. There are no pickup times at all. Monday to Saturday can always order. The refusal message names the day and when to come back. |
| Midnight | Saturday 11:59 PM can still order for Monday. Sunday 12:00 AM cannot. Monday 12:00 AM can again. |
| Mon to Sat edges | 10:59 AM is closed, 11:00 AM is open, 7:29 PM is open, 7:30 PM is closed, on every serving day |
| Kitchen opens after the store | 10:45 AM: store open, kitchen not yet |
| Status sentences | Every wording the live bubble can show |
| Time zone | Hours follow Marshall, not the computer running the code. 17:00 UTC is 11 AM in Marshall in winter. |
| Daylight saving | Same local hours in July |
| Pickup times | Saturday night rolls to Monday (34 times, 11 AM to 7:15 PM, never a Sunday time). During the day they respect the prep time and the last slot. |
| ASAP check | Refused unless the kitchen is serving |
| Chosen time check | Sunday times, past times, times outside the hours and made-up values are refused. A time chosen a few minutes ago is still accepted. |

The tests describe the **current policy**. If the store changes its hours, change the expected values in the test file too. That is intended: it makes you look at the change twice.

To see the tests fail on purpose, temporarily put Sunday back in `site.food.days` (`[0, 1, 2, 3, 4, 5, 6]`). Several tests will fail. Put it back afterwards.

The tests cover the rules in `src/lib/hours.ts`. They do not click through the page. Use the checklist below for that.

## Testing "Sunday" on any day

The easiest way to see the Sunday behaviour on a Tuesday is to bend the config for a moment. In `src/config.ts`, remove today's weekday from `food.days`. For example, on a Tuesday (2):

```ts
food: { days: [1, 3, 4, 5, 6], open: '11:00', close: '19:30' },
```

Run `npm run dev` and the whole site now behaves as if today were a closed day. To see "before opening" or "after closing", change `open` or `close` instead (for example `open: '23:00'`). **Put the config back before you commit.**

## Manual checklist

Run through this on a phone-sized screen and on a desktop, with `npm run preview` after a build. Do it on a closed moment and an open moment (see above for how to fake them).

### When the kitchen is closed (for example Sunday)

- [ ] Hero shows the grey **FOOD SERVED / Mon–Sat · 11 AM to 7:30 PM** bubble.
- [ ] A second bubble appears with a red dot: *No food or food orders on Sundays. Back tomorrow (Monday) at 11 AM.*
- [ ] The Menu heading, every product page and the cart drawer show the same bubbles.
- [ ] The neon sign still says OPEN (the store is open) and the header pill says "Open now".
- [ ] Visit section lists **Store hours** and **Food served** separately, with "no food on Sundays".
- [ ] Footer lists store hours and food hours.
- [ ] Add a dish. It goes in the cart (the cart is saved for Monday).
- [ ] Open the cart. A grey note above the button says *We don't take food orders on Sundays. ... Your cart is saved, so you can order tomorrow (Monday) at 11 AM.*
- [ ] The **Checkout** button is greyed out and does nothing when pressed. There is no way to reach the Cash App or text steps.
- [ ] Remove the dish and add it again: the note and the greyed button are still there.

### When the kitchen is open (for example Monday at noon)

- [ ] The live bubble has a green dot: *Kitchen's open. Serving until 7:30 PM.*
- [ ] There is no grey note in the cart, and **Checkout** works.
- [ ] In checkout, "As soon as possible" is on and selected, and says "About 20 min". No grey closed note.
- [ ] The first time in "Pick a time" is at least 20 minutes away, on a quarter hour.
- [ ] Choose **Cash App**, fill in name and phone, press **Place order**. The text says `Pay: Cash App`, and the Cash App button opens `https://cash.app/$<cashtag>/<total>` with the order number to put in the note.
- [ ] Repeat with **At the counter**.

### When the kitchen is closed on a serving day (for example Saturday at 8 PM, or Monday at 10:30 AM)

- [ ] **Checkout** works (ordering ahead is allowed on Monday to Saturday).
- [ ] In checkout, "As soon as possible" is greyed out and says "Kitchen is closed". "Pick a time" is already selected.
- [ ] A grey note explains the kitchen is closed and when it is back.
- [ ] Saturday evening: the first time is **Monday, 11 AM**, the last is **Monday, 7:15 PM**. No time says "Sunday".
- [ ] Monday 10:30 AM: the first time is **Today, 11 AM**.
- [ ] Choose **Cash App**, fill in name and phone, press **Place order**. On Saturday evening the text says `Pickup, Monday, 11 AM` and `Pay: Cash App`.

### Edge moments

- [ ] 10:59 AM and 11:00 AM: the live bubble flips from closed to open within a minute.
- [ ] 7:29 PM and 7:30 PM: it flips from open to closed within a minute.
- [ ] Saturday after 7:30 PM: *Back Monday at 11 AM*, and the first time is Monday.
- [ ] **Open checkout, then let the kitchen close** (see the fake-clock section). Press **Place order**. A red message appears, nothing is sent, the cart and typed details are still there, and the time choices have refreshed.
- [ ] **Open checkout on Saturday at 11:58 PM, then move the clock past midnight into Sunday.** Press **Place order**. Nothing is sent. The cart view comes back with the Sunday note, and the cart and typed details are kept. Then move the clock to Monday and reopen the cart: **Checkout** works again.

### Everything else

- [ ] Cart survives a refresh. Quantities and Remove work.
- [ ] Menu category chips and search work.
- [ ] The text opens addressed to the order cell, with the order inside.
- [ ] On a computer, the QR code appears and scans.
- [ ] Reduced motion: the bubbles appear without the pop animation.
- [ ] Keyboard: you can reach every button and close the drawer with Escape.

## Checking in a real browser with a fake clock

To exercise the live page at a chosen moment, you can replace the browser's clock before the page loads. This is what was used to verify the Sunday behaviour. It uses Chrome with [`puppeteer-core`](https://pptr.dev) installed **outside** the project (it is not a dependency of this site):

```js
// Run before the page scripts: pretend it is Sunday 12:00 PM in Marshall (18:00 UTC in winter).
await page.evaluateOnNewDocument((fixed) => {
  const Real = Date;
  class Fake extends Real {
    constructor(...a) { if (a.length === 0) super(fixed); else super(...a); }
    static now() { return fixed; }
  }
  window.Date = Fake;
}, Date.UTC(2026, 11, 6, 18, 0));
```

Then open `http://localhost:4321/` (or the preview) and read the bubbles, open the cart and check the checkout.

Without any tooling, you can paste the same override into the browser console on a loaded page. The live bubble picks it up at its next one-minute check, and opening checkout reacts straight away.

What was checked this way for the Sunday update: the live bubble text on Sunday, Monday at 10:30, 11:00 and 12:00, and Saturday at 7:45 PM; on Sunday, the Checkout button disabled with the note, still blocked when the button was re-enabled by hand and when the form was submitted directly, and the cart kept; checkout on the other days (ASAP off or on, first time offered); Cash App orders on Monday (ASAP) and Saturday night (`Pickup, Monday, 11 AM`) with a correct Cash App link; a checkout left open while the kitchen closed being refused on **Place order** with the cart and typed details kept, and then succeeding for the next day; a checkout left open past midnight into Sunday being refused, and working again on Monday; the product page bubble; and the Visit section and footer text.
