# Hindi Store documentation

This is the full documentation for the Hindi Store website. Start with the page that matches what you are doing.

## Pages

| Page | Who it is for | What is in it |
| :--- | :--- | :--- |
| [Getting started](getting-started.md) | Anyone running the project | Requirements, install, run, build, preview, publishing, troubleshooting |
| [Content guide](content-guide.md) | The store team and whoever updates the site | Step-by-step recipes: change hours, phone numbers, prices, menu items, photos, the weekly special, reviews |
| [Food hours](food-hours.md) | Developers, and the owner for the rules | The Sunday rule, store hours vs kitchen hours, the "Food served" bubble, how checkout enforces it, how to change it |
| [Ordering and payments](ordering.md) | Developers, and staff who receive orders | Cart, checkout, the text message, order numbers, Cash App, what the site can and cannot do |
| [Architecture](architecture.md) | Developers | Tech stack, folder map, how a page is built, scripts, styling, data files |
| [Testing](testing.md) | Developers | Automated tests, a manual checklist, how to test "Sunday" on any day |
| [Legacy and archive](legacy-and-archive.md) | Developers, repo owner | What the old PHP site and the archive folder are, and a security note |

## Quick answers

| Question | Answer |
| :--- | :--- |
| When is food served? | Monday to Saturday, 11 AM to 7:30 PM, Marshall time. Not on Sunday. |
| When is the store open? | Every day, 10 AM to 7:30 PM. |
| Where do I change those hours? | `src/config.ts`: `hours` for the store, `food` for the kitchen. Then rebuild and publish. See [Food hours](food-hours.md#changing-the-rules). |
| Can customers order food on Sunday? | **No.** The store is open, but the Checkout button is switched off all day Sunday, so no order and no Cash App payment can be started. They can still fill a cart, which is saved for Monday. |
| Where do orders go? | A pre-filled text message to the store's order cell, `(507) 591-2088`. |
| How do customers pay? | At the counter, or with Cash App (`$sadiasalah11`, amount pre-filled). |
| How does staff know who paid? | The customer writes the order number (like `HS-4K2Q`) in the Cash App note. Staff match it by hand. |
| How do I run the tests? | `npm test` |

## Words used in these docs

| Word | Meaning |
| :--- | :--- |
| Store | The grocery and shop floor. Open every day. |
| Kitchen | The deli counter that cooks hot food. Closed on Sunday. |
| Food order | Any order placed through the website. Everything on the web menu comes from the deli counter, so every web order follows the kitchen's hours. |
| Serving | The kitchen is inside its days and hours right now. |
| Slot | A pickup time offered in checkout, every 15 minutes. |
| Live bubble | The second grey bubble that says whether the kitchen is open right now. |
| Store time | Time in America/Chicago. The site always uses this, never the visitor's time zone. |
