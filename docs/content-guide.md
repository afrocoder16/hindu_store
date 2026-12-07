# Content guide

How to change what the site says and sells. Almost everything lives in two files:

- [`src/config.ts`](../src/config.ts): the store's details and settings
- [`src/data/products.ts`](../src/data/products.ts): the menu

After any change: run `npm run dev` to look at it, then `npm run build` and publish `dist/` to put it live. See [Getting started](getting-started.md#publishing-the-site).

## Contents

- [Hours](#hours)
- [Phone numbers, address, Cash App](#phone-numbers-address-cash-app)
- [Menu: prices, descriptions, new dishes](#menu-prices-descriptions-new-dishes)
- [Photos](#photos)
- [The weekly special](#the-weekly-special)
- [Catering](#catering)
- [Reviews](#reviews)
- [Social links](#social-links)
- [Tax and tips](#tax-and-tips)
- [Things still marked "to confirm"](#things-still-marked-to-confirm)

## Hours

There are **two** sets of hours in `src/config.ts`.

```ts
// The store (groceries). Every day.
hours: { open: '10:00', close: '19:30' },

// The kitchen (hot food), and when food can be ordered online.
// days: 0 = Sunday, 1 = Monday ... 6 = Saturday
food: { days: [1, 2, 3, 4, 5, 6], open: '11:00', close: '19:30' },
```

Times are 24-hour `"HH:MM"`. `19:30` means 7:30 PM. Do not forget the quotes.

| You want | Change |
| :--- | :--- |
| Food, and food orders, on Sundays again | `days: [0, 1, 2, 3, 4, 5, 6]` |
| No food on Mondays either | `days: [2, 3, 4, 5, 6]` |
| Kitchen opens at noon | `open: '12:00'` |
| Store closes at 8 PM | `hours: { ..., close: '20:00' }` |

Changing `food` updates the grey bubbles, the Visit section, the footer, and checkout (the Checkout button on closed days, ASAP and pickup times) all at once. Update [`tests/hours.test.ts`](../tests/hours.test.ts) to match and run `npm test`. The full explanation is in [Food hours](food-hours.md).

## Phone numbers, address, Cash App

All in `src/config.ts`:

| Setting | What it is |
| :--- | :--- |
| `phone`, `phoneDisplay` | The store landline. The "Call us" buttons dial it. It cannot receive texts. |
| `smsNumber`, `smsDisplay` | The cell that receives text orders. `smsNumber` uses the international form, `+15075912088`. `smsDisplay` is how it is written on screen. |
| `address`, `directionsUrl`, `mapEmbedUrl` | The address, the "Get directions" link, and the map on the page. |
| `cashTag` | The Cash App `$cashtag`, with or without the `$`. Empty hides the Cash App option. |
| `email` | Empty means no email is shown. |

Change both the number and its display text together, for example `smsNumber: '+15075550123'` and `smsDisplay: '(507) 555-0123'`.

## Menu: prices, descriptions, new dishes

Each dish is one entry in the `products` list in `src/data/products.ts`.

### Change a price or description

Find the dish by its `name` and edit `price` or `description`. If the dish has `sizes`, change the price inside each size, and set `price` to the **lowest** size price (that is what "from $12.50" shows).

### A dish with one price

```ts
{
  id: 'bur',
  name: 'Bur',
  category: 'snacks',
  price: 1.5,
  image: bur,
  description: 'A short sentence about the dish.',
},
```

### A dish with sizes or choices

```ts
{
  id: 'tea',
  name: 'Chai Tea',
  category: 'drinks',
  price: 1.5,                       // the lowest size
  sizes: [
    { label: 'Small', price: 1.5 },
    { label: 'Medium', price: 2.5 },
    { label: 'Large', price: 3 },
  ],
  image: tea,
  description: 'Hot spiced milk tea.',
},
```

Each size gets its own Add button and its own line in the cart (for example "Chai Tea (Small)"). "Sizes" also works for choices that are not sizes, such as `Beef`, `Chicken`, `Veggie`.

### Add a new dish

1. Put the photo in `src/assets/products/` (for example `lamb-soup.jpg`).
2. At the top of `products.ts`, import it: `import lambSoup from '../assets/products/lamb-soup.jpg';`
3. Add an entry to the list. Rules:
   - `id` must be **unique**, lower-case, with dashes (`lamb-soup`). It becomes the page address `/product/lamb-soup/`.
   - `category` must be one of `main-dishes`, `snacks`, `drinks`, `desserts`.
   - `image` is the name you imported.
4. Run `npm run dev` and check the menu and the new product page.

The **Desserts** category exists but has no dishes today, so it is hidden from the menu. It appears automatically as soon as one dish has `category: 'desserts'`. Several dessert photos (baklava, basbousa, halwa, lassi and others) are already in `src/assets/products/`, unused.

### Remove or hide a dish

Delete its entry (or comment it out). There is no "sold out" switch.

### After changing ids or prices

Customers' carts are saved in their browsers. Change `KEY` in `src/scripts/cart.ts` from `hindi-store-cart-v3` to `hindi-store-cart-v4` so old carts with old prices are dropped.

## Photos

| Photo | File |
| :--- | :--- |
| Dishes | `src/assets/products/` |
| The storefront (hero) | `src/assets/store/storefront.webp` |
| The owner photo (Our story) | `src/assets/store/ahmed-omar.webp` |
| Category pictures | `src/assets/categories/` |
| Favicon | `public/favicon.svg`, `public/favicon.ico` |

Replace a photo by saving the new one under the **same name**, or import a new file and point to it. The build resizes and converts images to WebP automatically, so large originals are fine. Keep the original names tidy: lower-case with dashes.

Write a real `alt` description when you add an image in a page.

## The weekly special

The big "This week's plate" section. In `src/config.ts`:

```ts
special: {
  productId: 'fish-rice',          // must match an `id` in products.ts
  label: "This week's plate",
  title: 'Tilapia fish over spiced rice',
  text: 'Crisp fried tilapia fillets on fragrant rice ...',
},
```

The price and the Add buttons come from the dish itself.

## Catering

The "Catering & events" section tells people how much notice is needed:

```ts
catering: { notice: '2 days' },
```

The "Text us about your event" button opens a text with a short form (event, date, how many people, what they want) to the order cell. To change the wording of that form, edit `src/components/Catering.astro`.

## Reviews

`src/data/reviews.ts`. Each entry is a name and a quote. Use the reviewer's **own words** from the store's Google reviews, and only reviews that are public. The "Give us a review" button goes to `reviewUrl` in the config. Replace it with the store's direct review link when the owner has it.

## Social links

`social` in `src/config.ts`: `instagram`, `facebook`, `tiktok`. Leave one empty to hide it. They appear in the footer and in the Visit section.

## Tax and tips

- `taxRate`: `0` today (no tax added). Set the store's rate as a decimal, for example `0.07375` for 7.375%. Tax then appears in checkout and in the order text.
- Tip choices (10%, 15%, 20%) are in `src/components/CartDrawer.astro`.
- `prepMinutes`: how long the kitchen needs. It sets the "About 20 min" for ASAP and the earliest pickup time.

## Things still marked "to confirm"

These are noted in the code and should be checked with the store before the site is final:

| Where | What to confirm |
| :--- | :--- |
| `src/config.ts`, top | The address and hours came from public listings. Confirm them, including that the **kitchen** hours really are Monday to Saturday, 11 AM to 7:30 PM, with no food and no food orders on Sunday. |
| `src/config.ts`, `catering` | How much notice catering and cake orders need. |
| `src/pages/index.astro`, "Our story" | The story text is a draft. Have the owner review and edit it. |
