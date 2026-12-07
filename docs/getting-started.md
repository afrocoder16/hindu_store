# Getting started

Set the project up, run it, build it and put it online.

## Requirements

| Need | Version |
| :--- | :--- |
| Node.js | **22.22 or newer** (set in `package.json` under `engines`) |
| npm | Comes with Node |
| A modern browser | For checking the site |

Check your version with `node -v`. If it is older than 22.22, update Node first. The tests also rely on this: they run TypeScript files directly with Node, which needs a recent version.

## Get the code

```sh
git clone https://github.com/afrocoder16/hindu_store.git
cd hindu_store
npm install
```

## Everyday commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the development server at <http://localhost:4321>. Pages reload when you save a file. |
| `npm run build` | Builds the finished site into the `dist/` folder (16 pages). |
| `npm run preview` | Serves the `dist/` build locally so you can check exactly what will go live. Run `build` first. |
| `npm test` | Runs the tests for the store and kitchen hours. |

In VS Code, **Run and Debug → Development server** (from `.vscode/launch.json`) starts the dev server for you.

If you use the Astro background mode described in `AGENTS.md`, run `astro dev --background`, and manage it with `astro dev stop`, `astro dev status` and `astro dev logs`.

## What you get when you build

`npm run build` produces plain HTML, CSS, JavaScript and images in `dist/`:

| Page | Address |
| :--- | :--- |
| Home (the whole one-page site) | `/` |
| One page per dish (14 today) | `/product/<id>/`, for example `/product/sambusa/` |
| Not-found page | `/404.html` |

There is nothing to run on the server. Any host that can serve a folder of files will do.

## Publishing the site

1. Run `npm run build`.
2. Upload the contents of `dist/` to your host.
3. Make sure the site is served from the **root of a domain** (for example `https://example.com/`, not `https://example.com/hindu_store/`). Links in the site start with `/` (`/#menu`, `/product/...`, `/favicon.svg`), so serving from a sub-folder breaks them. If you must use a sub-folder, set `base` in `astro.config.mjs` and update those links.
4. Set the host to show `404.html` for pages that don't exist.

Any change to a file in `src/` needs a new build and a new upload before it is live. That includes hours: the words "Mon–Sat, 11 AM to 7:30 PM" are written into the pages at build time.

The repository has no deploy automation. How the site is hosted is up to whoever publishes it.

## First checks after publishing

- The home page loads and the hero shows the grey **Food served Mon–Sat** bubble.
- A second grey bubble appears under it and says whether the kitchen is open right now.
- Add a dish and open the cart. On a Sunday the **Checkout** button should be greyed out, with a note that food orders aren't taken. On other days, go to checkout.
- Open a product page and confirm the photo and price.
- Tap **Text us about your event** and confirm the text opens addressed to `(507) 591-2088`.

## Troubleshooting

| Problem | Fix |
| :--- | :--- |
| `npm install` or the build complains about the Node version | Install Node 22.22 or newer. |
| Port 4321 is already in use | Stop the other dev server, or run `npm run dev -- --port 4400`. |
| `npm test` says it cannot run `.ts` files | Your Node is too old. Update to 22.22 or newer. |
| The cart shows old items or wrong prices after a menu change | The cart is saved in the visitor's browser. Change the version in `src/scripts/cart.ts` (`hindi-store-cart-v3` to `-v4`) so old carts are dropped. |
| The live bubble never appears | JavaScript is off or failed to load. Open the browser console and look for errors. The static bubble still shows. |
| A "Closed" message at the wrong time | The site uses the visitor's device clock, converted to Marshall time. If the device clock or its time zone is wrong, the answer is wrong. |
| Links break on the live site | The site is being served from a sub-folder. See "Publishing the site". |
| A new dish does not show | It must be added to the `products` array in `src/data/products.ts`, with an `id` no other dish uses, and its category must exist. See the [Content guide](content-guide.md). |
| A new image does not show | Put it in `src/assets/` and import it. Files in `public/` are not processed or imported. |

## Next

- [Content guide](content-guide.md) to change things on the site
- [Architecture](architecture.md) to understand the code
