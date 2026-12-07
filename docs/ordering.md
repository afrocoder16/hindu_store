# Ordering and payments

How a customer goes from "I'm hungry" to a message on the store's phone, and how Cash App fits in.

There is no server and no database. An order is a **pre-filled text message** that the customer sends to the store. The store's phone is the order system.

## Contents

- [The customer's journey](#the-customers-journey)
- [Checkout step by step](#checkout-step-by-step)
- [The order text](#the-order-text)
- [Paying with Cash App](#paying-with-cash-app)
- [Paying at the counter](#paying-at-the-counter)
- [For staff: handling an order](#for-staff-handling-an-order)
- [Totals: tax and tips](#totals-tax-and-tips)
- [Food hours and ordering](#food-hours-and-ordering)
- [What the site cannot do](#what-the-site-cannot-do)
- [Settings and files](#settings-and-files)

## The customer's journey

1. **Pick plates.** On the menu or a product page, tap **Add** (or **Add to order**). Dishes with sizes or choices (Small/Large, Beef/Chicken/Veggie, with Soda/with Water) have one Add button per choice. Each choice is its own line in the cart.
2. **Open the cart.** Tap the cart icon, or the bar at the bottom of the screen on a phone ("View your order").
3. **Checkout.** Choose pickup or dine-in, when, name, phone, notes, tip, and how to pay. (Not available on Sunday: food is not served or ordered that day. See [Food hours and ordering](#food-hours-and-ordering).)
4. **Place order.** The site makes an order number and builds the text.
5. **Send the text** (and **pay with Cash App**, if chosen). The order is not placed until the text is sent.

The cart is saved in the browser (`localStorage`, key `hindi-store-cart-v3`), so it survives a refresh. It is per device and is never sent anywhere.

## Checkout step by step

The cart drawer has three screens, all in [`CartDrawer.astro`](../src/components/CartDrawer.astro), driven by [`order.ts`](../src/scripts/order.ts).

### 1. Cart

Lines with quantity controls (1 to 99), a Remove link and the subtotal. The grey **Food served** bubbles sit above the subtotal so the customer sees the hours before checking out. On a Sunday a grey note also appears above the **Checkout** button, and the button is switched off.

### 2. Checkout

| Field | Details |
| :--- | :--- |
| How will you get it? | **Pickup** or **Dine-in** |
| When? | **As soon as possible** (about 20 minutes) or **Pick a time** (every 15 minutes). Follows the kitchen's hours. See [Food hours and ordering](#food-hours-and-ordering). |
| Name | Required, up to 60 characters |
| Your phone | Required, up to 20 characters. The store can reach the customer if there is a question. |
| Notes | Optional, up to 200 characters. Allergies, spice level, and so on. |
| Add a tip | None, 10%, 15% or 20% of the subtotal |
| How will you pay? | **At the counter** (cash or card) or **Cash App**. The Cash App option only appears when `cashTag` is set in the config. |

A live summary shows subtotal, tax (only when above zero), tip and total. The button reads **Place order · $total**.

### 3. Send and pay

Shows the **order number** and two numbered steps. The order of the steps depends on how the customer chose to pay:

- **Cash App:** step 1 is *Pay with Cash App*, step 2 is *Text us your order*. They pay first, then send the text.
- **At the counter:** step 1 is *Text us your order*, step 2 is *Pay at the counter*.

On a **phone**, a counter order opens the messages app straight away with the text ready to send. A Cash App order waits until the customer has paid and taps the text button.

On a **computer**, there is no messages app, so a **QR code** is shown. The customer scans it with their phone to open the pre-filled text there. A **Copy order text** button is also available, and the page offers the store's phone number as a fallback.

## The order text

The text goes to the order cell, `smsNumber` in the config (currently `+15075912088`, shown as `(507) 591-2088`). This is a cell phone that can receive texts. The store's landline, `(507) 929-3881`, is for calls only and cannot receive texts.

Example:

```
HINDI STORE ORDER HS-7KQ2
Pickup, Monday, 11 AM

2 x Rice & Chicken (Large)
1 x Chai Tea (Small)

Total $36.85 (incl. Tip $3.35)
Pay: Cash App

Name: Jane Doe
Phone: 507-555-0123
Notes: No onions please
```

(That example is 2 × $16.00 + $1.50 = $33.50, plus a 10% tip of $3.35.)

- **Order number:** `HS-` plus four random characters, for example `HS-7KQ2`. The characters leave out `I`, `O`, `0` and `1`, so an order number is never misread over the phone.
- **Time:** `Pickup, Monday, 11 AM`, or `Pickup, ASAP (about 20 min)`. Scheduled times always name the weekday, so a text read the next morning cannot be mistaken for "today".
- **Total** shows tax and tip in brackets when they apply.
- **Pay** says `Cash App` or `at the counter`.

The link format is `sms:+15075912088?&body=...`. The `?&body=` form is used because it works on both iPhone and Android.

## Paying with Cash App

When the customer chooses Cash App, the final screen shows a **Pay $total with Cash App** button. It opens:

```
https://cash.app/$<cashTag>/<total>
```

For example `https://cash.app/$sadiasalah11/36.85`. Cash App opens with the recipient and the amount already filled in. On a computer a QR code is shown so the customer can pay from their phone.

The screen also tells the customer to **put the order number in the Cash App note**. That note is how the store matches a payment to an order.

To turn Cash App off, set `cashTag` to an empty string. The option disappears from checkout.

## Paying at the counter

The screen says: *Pay with cash or card when you pick up* (or *when you order*, for dine-in), and to tell the staff the order number.

## For staff: handling an order

1. A text arrives on the order cell. It starts with `HINDI STORE ORDER` and an order number.
2. Check the **time**. It is the customer's chosen pickup time, with the weekday.
3. If it says `Pay: Cash App`, look in Cash App for a payment with that **order number in the note** and the same total. Cash App is not connected to the website, so nothing confirms it automatically.
4. If it says `Pay: at the counter`, the customer pays when they arrive.
5. Reply to the customer by text if you want to confirm or ask a question. Their phone number is in the order.

An order is only real once the text arrives. If a customer says they ordered but nothing came in, they probably did not press send.

## Totals: tax and tips

- **Tax** is `subtotal × site.taxRate`, rounded to cents. `taxRate` is **0** until the store confirms its rate, so no tax is added today. Enter it as a decimal, for example `0.07375`.
- **Tip** is the chosen percentage of the **subtotal** (not including tax), rounded to cents.
- **Total** is subtotal + tax + tip.

## Food hours and ordering

Ordering follows the kitchen's days and hours (Monday to Saturday, 11 AM to 7:30 PM). In short:

- **Sunday: no food orders at all.** The store is open, but the **Checkout** button is switched off all day, with a note saying why. The customer never reaches the Cash App or text steps. Their cart is saved for Monday.
- **Monday to Saturday, while the kitchen is serving:** "as soon as possible" is available and is the default.
- **Monday to Saturday, outside kitchen hours:** "as soon as possible" is switched off, **Pick a time** is selected for the customer, and the list starts at the next opening (Saturday evening gives Monday, never Sunday).
- When the customer presses **Place order**, the rules are checked again. If the day has turned into Sunday, the kitchen has closed or the time has passed, nothing is sent, a message explains, and the cart and the details they typed are kept.
- The same checks apply to Cash App and counter orders.

The full details, with tables, are in [Food hours](food-hours.md).

## What the site cannot do

- **It cannot confirm a payment.** Cash App has no way to report back to a static page. Staff match payments by hand.
- **It cannot confirm an order was received.** The customer's text is the order. There is no confirmation screen from the store.
- **It cannot stop a closed-hours text.** The hours rule applies to the website's checkout only. Someone can still text or call the store at any time.
- **It does not store orders.** Nothing is saved on a server. The only record is the text message.
- **It has no stock control.** There is no "sold out" switch. To hide a dish, remove it from `src/data/products.ts` and republish.

For verified online payments you would need a payment processor such as Square or Stripe plus a small server function (for example a serverless function) to create the payment and receive the result. That is a separate project from this site.

## Settings and files

| What | Where |
| :--- | :--- |
| Order cell number | `site.smsNumber`, `site.smsDisplay` |
| Store phone (calls) | `site.phone`, `site.phoneDisplay` |
| Cash App tag | `site.cashTag` (with or without the `$`; empty hides Cash App) |
| Tax rate | `site.taxRate` |
| Prep time for "as soon as possible" and the first pickup time | `site.prepMinutes` (20) |
| Cart storage and rules | [`src/scripts/cart.ts`](../src/scripts/cart.ts) |
| Add buttons, cart bar, toast | [`src/scripts/ui.ts`](../src/scripts/ui.ts) |
| Checkout, the text, Cash App | [`src/scripts/order.ts`](../src/scripts/order.ts) |
| Time rules | [`src/lib/hours.ts`](../src/lib/hours.ts) |

If you change menu ids or prices, change the version in `cart.ts` (`hindi-store-cart-v3` becomes `-v4`) so carts saved on customers' devices with the old items are dropped instead of showing wrong prices.
