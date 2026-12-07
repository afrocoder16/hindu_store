# Hindi Store

Website for **Hindi Store**, a family-run grocery and deli at 208 W Main St in downtown Marshall, MN. Customers browse the menu, build an order, and send it to the store as a pre-filled text message. They pay with Cash App or at the counter.

Built with [Astro](https://astro.build). It is a static site: there is no server and no database.

## Food is served Monday to Saturday, 11 AM to 7:30 PM. Never on Sunday.

The store (groceries) is open every day, 10 AM to 7:30 PM. The deli kitchen is not. The site shows this with a grey "Food served Mon–Sat" bubble, and checkout follows the same rule:

- **On Sunday food cannot be ordered at all**, with Cash App or at the counter. The Checkout button is switched off and says why. The cart is saved for Monday.
- On other days, outside kitchen hours, there is no "as soon as possible" option and pickup times start from the next opening.

See [Food hours](docs/food-hours.md).

## Quick start

You need Node.js 22.22 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
```

| Command           | What it does                                                |
| :---------------- | :---------------------------------------------------------- |
| `npm install`     | Install dependencies                                        |
| `npm run dev`     | Start the dev server at `localhost:4321`                    |
| `npm run build`   | Build the static site into `dist/`                          |
| `npm run preview` | Serve the production build locally                          |
| `npm test`        | Run the tests for the store and kitchen hours               |

## Documentation

Everything is in [`docs/`](docs/README.md).

| If you want to...                                        | Read                                                   |
| :------------------------------------------------------- | :----------------------------------------------------- |
| Set the project up, build it, put it online              | [Getting started](docs/getting-started.md)             |
| Change a phone number, price, photo, hours or the special | [Content guide](docs/content-guide.md)                 |
| Understand the Sunday rule and the "Food served" bubble  | [Food hours](docs/food-hours.md)                       |
| Understand cart, checkout, text orders and Cash App      | [Ordering and payments](docs/ordering.md)              |
| Find your way around the code                            | [Architecture](docs/architecture.md)                   |
| Check that everything still works                        | [Testing](docs/testing.md)                             |
| Know what `legacy/` and `archive/` are                   | [Legacy and archive](docs/legacy-and-archive.md)       |

## Where things live

- `src/config.ts`: name, address, phones, store hours, **kitchen (food) hours**, tax rate, Cash App `$cashtag`, weekly special
- `src/data/products.ts`: the menu (names, prices, sizes, descriptions, photos)
- `src/lib/hours.ts`: all the open/closed logic for the store and the kitchen
- `src/pages/index.astro`: the one-page site (hero, special, how to order, menu, catering, reviews, story, visit)
- `src/components/FoodBubble.astro`: the grey "Food served" bubble
- `src/components/CartDrawer.astro` and `src/scripts/order.ts`: cart, checkout, text order, Cash App
- `tests/`: tests for the hours rules
- `legacy/`: the original PHP/MySQL site, kept for reference only
- `archive/`: original images the new site does not use

## Good to know

- Payments are not verified by the site. Cash App cannot report back to a static page, so staff match payments to order numbers (like `HS-4K2Q`).
- The kitchen rule is enforced in the customer's browser. It stops the website from taking food orders for times the kitchen is closed. It does not stop someone from texting or calling the store directly.
- Links are root-relative (`/#menu`, `/product/...`), so the site must be served from the root of a domain.
