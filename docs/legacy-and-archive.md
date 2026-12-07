# Legacy and archive

Two folders in the repository are **not part of the live site**.

## `legacy/`: the original PHP and MySQL site

The site was first built as a PHP application with a MySQL database (a food-ordering demo with user accounts, a cart in the database, an admin area, and an orders table). It was replaced by the Astro site in October 2026 and kept for reference. Nothing in `src/` uses it, and `npm run build` ignores it.

| Path | What it is |
| :--- | :--- |
| `home.php`, `menu.php`, `category.php`, `quick_view.php`, `about.php`, `contact.php` | Public pages |
| `login.php`, `register.php`, `profile.php`, `update_profile.php`, `update_address.php` | Customer accounts |
| `cart.php`, `checkout.php`, `orders.php`, `search.php` | Shopping and orders |
| `admin/` | Admin area: dashboard, products, placed orders, messages, accounts |
| `components/` | Shared PHP pieces, including `connect.php` (database connection) |
| `css/`, `js/` | Styles and scripts for the old site |
| `food_db.sql` | A database dump (MariaDB 10.4, June 2022): tables `admin`, `cart`, `messages`, `orders`, `products`, `users` |

To run it you would need PHP 8 and MySQL or MariaDB (for example XAMPP), import `food_db.sql`, and put the folder in the web root. It is not maintained, and it is not what the Hindi Store customers use.

### Security note

The repository is **public**, and `legacy/` contains things that should not sit in a public repo:

- `legacy/food_db.sql` includes the `admin` account with a **SHA-1 password hash**. SHA-1 hashes of short passwords can be cracked quickly. If that password is, or ever was, used anywhere else, change it there.
- `legacy/components/connect.php` connects as `root` with an **empty password**. That is a local-development default and not a live credential, but it is the kind of setup that must never be used on a real server.
- The old PHP code was written as a demo and has not been reviewed for security. Do not deploy it.

Recommended: delete `legacy/` from the repository (it stays in the git history, so it can be recovered), or make the repository private. This is a decision for the repository owner, so nothing was removed.

## `archive/`: images the new site does not use

About 31 MB of pictures from the old site and from design work.

| Folder | Contents |
| :--- | :--- |
| `archive/h-img/` | Original images from the old site |
| `archive/icon-sets/` | Icon packs (JPG previews and ZIP files) |
| `archive/stock-project-images/` | Stock burger, pizza, dessert, drink and dish images |
| `archive/unused-site-images/` | Old home-page pictures, step icons and a loader |

The stock images are generic and not Hindi Store's food. Check licensing before reusing any icon pack or stock image on the live site. Photos the site uses live in `src/assets/`.

The `archive/` and `legacy/` folders add size to the repository and to every clone. If that becomes a problem, they can move to a separate repository or be removed.
