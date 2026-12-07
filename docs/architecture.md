# Architecture

How the code is organised and how a page gets from the source files to a customer's phone. For developers.

## Contents

- [Stack](#stack)
- [Folder map](#folder-map)
- [Pages and layout](#pages-and-layout)
- [Build time vs browser time](#build-time-vs-browser-time)
- [Data files](#data-files)
- [Browser scripts](#browser-scripts)
- [Styling](#styling)
- [Images and fonts](#images-and-fonts)
- [Conventions](#conventions)

## Stack

| Part | Choice |
| :--- | :--- |
| Framework | [Astro](https://astro.build) 7, building a **fully static** site (no server, no database) |
| Language | TypeScript (strict, `astro/tsconfigs/strict`) and `.astro` components |
| UI framework | None. Plain HTML, plain CSS and small vanilla TypeScript scripts |
| Styling | One stylesheet, `src/styles/global.css`, with CSS variables for colours, fonts and spacing |
| Fonts | Self-hosted through `@fontsource`: Bricolage Grotesque (headings), DM Sans (body), Yellowtail (script accents) |
| QR codes | The `qrcode` package, loaded only when an order is placed |
| Tests | Node's built-in test runner (`node --test`), no extra packages |
| Node | 22.22 or newer |

`npm run build` writes 16 pages: the home page, the 404 page, and one page per dish (14).

## Folder map

```
.
├── astro.config.mjs        Astro settings (defaults)
├── package.json            Scripts and dependencies
├── public/                 Files served as-is: favicon.svg, favicon.ico
├── src/
│   ├── config.ts           Store details and settings (the one place to edit)
│   ├── pages/
│   │   ├── index.astro     The one-page site
│   │   ├── 404.astro       Not-found page
│   │   └── product/[id].astro   One page per dish
│   ├── layouts/
│   │   └── BaseLayout.astro     <head>, header, footer, cart drawer, toast, scripts
│   ├── components/
│   │   ├── Header.astro         Logo, nav, store status pill, cart button
│   │   ├── Footer.astro         Links, hours, social, credit
│   │   ├── NeonSign.astro       The OPEN / CLOSED sign on the storefront photo
│   │   ├── FoodBubble.astro     The grey "Food served" bubbles
│   │   ├── MenuSection.astro    Category chips, search, grid of dishes
│   │   ├── ProductCard.astro    One dish card with Add buttons
│   │   ├── Catering.astro       Catering and events section
│   │   ├── Reviews.astro        Google review quotes
│   │   └── CartDrawer.astro     Cart, checkout and send/pay screens (markup only)
│   ├── data/
│   │   ├── products.ts          The menu
│   │   ├── categories.ts        Menu categories and their pictures
│   │   └── reviews.ts           Review quotes
│   ├── lib/
│   │   ├── hours.ts             Store and kitchen hours logic
│   │   └── format.ts            Price formatting
│   ├── scripts/
│   │   ├── cart.ts              Cart storage (localStorage) and events
│   │   ├── order.ts             Drawer, checkout, text order, Cash App
│   │   └── ui.ts                Open/closed status, reveal, toast, Add buttons
│   ├── styles/global.css        All styling
│   └── assets/                  Images processed by Astro (products, store, icons, ...)
├── tests/
│   └── hours.test.ts       Tests for the hours rules
├── docs/                   This documentation
├── legacy/                 Original PHP/MySQL site (reference only)
└── archive/                Original images not used by the new site
```

## Pages and layout

Every page is wrapped in [`BaseLayout.astro`](../src/layouts/BaseLayout.astro), which provides the HTML head, the header, `<main>` for the page, the footer, a mobile "View your order" bar, the cart drawer, a toast message area, and loads `ui.ts`.

The home page, [`index.astro`](../src/pages/index.astro), is a list of sections. Each has an `id` that the header links jump to:

| Order | Section | `id` |
| :--- | :--- | :--- |
| 1 | Hero: headline, intro, **Food served bubble**, buttons, storefront photo, neon sign | none |
| 2 | Ticker of dish names | none |
| 3 | This week's plate | `special` |
| 4 | How to order (three steps) | `how` |
| 5 | Menu | `menu` |
| 6 | Catering & events | `catering` |
| 7 | Reviews | `reviews` |
| 8 | Our story | `story` |
| 9 | Visit us (store hours, food hours, address, phones, map) | `visit` |

Product pages come from [`product/[id].astro`](../src/pages/product/[id].astro). It uses `getStaticPaths()` to create one page per entry in `products`, so adding a dish adds a page.

## Build time vs browser time

This split explains most of how the site behaves.

| | Happens | Examples |
| :--- | :--- | :--- |
| **Build time** (`npm run build`) | Once, on the developer's machine | Turning `.astro` files into HTML; resizing images; writing the **static** labels such as "Mon–Sat" and "11 AM to 7:30 PM" into the pages |
| **Browser time** | Every visit, on the customer's device | Whether the store or kitchen is open *right now*; the live bubble; the cart; checkout; the text message and Cash App link |

That is why a change to `src/config.ts` needs a rebuild and republish, but "is the kitchen open?" is always current without one.

## Data files

### `src/config.ts`

One exported object, `site`. Fields are documented inline. The important groups: brand and address; `phone` and `smsNumber`; `hours` (store); `food` (kitchen); `taxRate`; `prepMinutes`; `cashTag`; `social`; `catering`; `special`.

### `src/data/products.ts`

```ts
interface Product {
  id: string;              // unique; becomes /product/<id>/
  name: string;
  category: 'main-dishes' | 'snacks' | 'drinks' | 'desserts';
  price: number;           // the lowest price when there are sizes
  sizes?: { label: string; price: number }[];
  image: ImageMetadata;    // an imported file from src/assets
  description: string;
}
```

Two helpers:

- `variantsOf(product)` turns a product into the things that can go in a cart. A product without sizes is one variant. A product with sizes is one variant per size, with id `<id>-<size-slug>` (for example `roasted-chicken-large`) and name `Rice & Chicken (Large)`.
- `priceVaries(product)` is true when the sizes cost different amounts, so the price reads "from $12.50".

### `src/data/categories.ts` and `reviews.ts`

Categories have an `id`, a `name` and a picture. A category with no dishes is not shown. Reviews are `{ name, text }`.

## Browser scripts

All three are bundled by Astro and loaded by the components that need them. They find elements through **`data-*` attributes** (for example `data-add`, `data-drawer`, `data-food-bubble`), not CSS classes, so styling changes do not break behaviour.

| Script | Loaded by | Does |
| :--- | :--- | :--- |
| `ui.ts` | `BaseLayout` | Header pill and neon sign (store status), the live food bubble, scroll reveal, toast, Add buttons and steppers, cart count and bar. Re-checks open/closed every 60 seconds. |
| `order.ts` | `CartDrawer` | Opens and closes the drawer, cart lines, checkout form, the no-food-orders-on-Sunday block, the kitchen-hours rules for ASAP and times, the final re-check, builds the text and Cash App link, QR codes |
| `cart.ts` | imported by the two above | Reads and writes the cart in `localStorage` (`hindi-store-cart-v3`), clamps quantities to 1 to 99, and fires a `cart:change` event after every change |

Small inline scripts also live in `Header.astro` (mobile menu), `MenuSection.astro` (category chips and search) and `product/[id].astro` (quantity buttons).

Data flow for an Add button:

```
click [data-add]  ->  ui.ts addToCart()  ->  cart.ts writes localStorage
                                             and dispatches "cart:change"
                                                  |
                            ui.ts re-renders count, bar, steppers
                            order.ts re-renders the drawer if it is open
```

Other tabs stay in step through the browser's `storage` event.

The hours logic is shared. `src/lib/hours.ts` is imported by `ui.ts`, `order.ts` and several `.astro` components. See [Food hours](food-hours.md).

## Styling

All CSS is in `src/styles/global.css`, in labelled sections: Buttons, Scroll reveal, Header, Neon sign, Hero, "Food served" bubble, Ticker, Feature plate, How it works, Menu, Story, Visit, Product page, Footer, Mobile cart bar, Forms, Cart drawer, Toast, Reviews, Catering, Social links.

Design tokens are CSS variables at the top (`:root`):

| Variable | Use |
| :--- | :--- |
| `--night`, `--night-2` | Dark backgrounds |
| `--brick`, `--brick-deep`, `--maroon` | The brick-orange brand colours |
| `--gold` | Primary buttons and highlights |
| `--cream`, `--paper` | Page and card backgrounds |
| `--neon`, `--neon-red` | The OPEN / CLOSED sign and status dots |
| `--ink`, `--muted`, `--line` | Text and borders |
| `--font-display`, `--font-body`, `--font-script` | Bricolage Grotesque, DM Sans, Yellowtail |

The layout is mobile-first and widens at `min-width` breakpoints of 700, 760, 820, 900, 960, 1000 and 1100 px. `prefers-reduced-motion` switches animations and transitions off. The `.sr-only` class hides text visually but keeps it for screen readers.

## Images and fonts

- Images in `src/assets/` are imported (`import photo from '../assets/...'`) and used with Astro's `<Image>`. The build resizes them, writes WebP files, and adds width and height to avoid layout jumps. Big originals are fine.
- Cart thumbnails are made with `getImage()` at 144 by 144 px and saved in the cart as a URL.
- `public/` holds only the favicon.
- Fonts are imported in `BaseLayout.astro` and served from the site itself. There are no calls to Google Fonts.

## Conventions

- **Links start with `/`**, for example `/#menu`. The site must be hosted at the root of a domain.
- **One place per fact.** Phone numbers, hours and the Cash App tag come from `config.ts`. Do not type them into a component.
- **Hours decisions live in `hours.ts` only.** Components ask it, they do not compare times themselves.
- **`hours.ts` imports `../config.ts` with the `.ts` ending.** That is deliberate: it lets plain Node run the tests. Astro accepts it.
- **No HTML from user input.** Cart lines and the drawer are built with `textContent` and DOM calls, not `innerHTML`.
- **Show state in words, not only colour**, for accessibility.
