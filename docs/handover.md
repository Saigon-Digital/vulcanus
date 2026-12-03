# Handover for the next developer

Last updated: 2026-12-03

## Branches and deploy

- **`develop` is production.** A push or merge to `develop` goes live (Netlify; hosting is outside GitHub). Get an explicit go-ahead first.
- `master` is stale. Do not open PRs against it.
- `.github/workflows/deploy.yml` is fully commented out and not used.

## Run locally (`frontend/`, npm)

1. `npm install`
2. `npm run codegen`. Run it again after pulling changes to GraphQL queries: stale `src/__generated__/` gives a 500 with Apollo error 39 ("wrap the query string in a gql tag").
3. `npm run dev`, or `npx faust dev` to skip regenerating `src/data/*.json`.

- `.env` is not in git. Data comes from the live WordPress (`NEXT_PUBLIC_WORDPRESS_URL`).
- The port may not be 3000; read the terminal output.
- `npm run dev` rewrites `src/data/site_data.json` and `site_map.json`. Do not commit those changes by accident.
- German URLs have no prefix (`/blog/...`), English ones start with `/en`.

## SEO fallback logic

Fallback means: take the first source that has a value.
Code: `frontend/src/components/SEO/index.tsx`. Blog posts switch it with `yoastFirst` in `frontend/src/pages/blog/[slug].tsx`. Pages keep ACF first because their ACF titles are keyword-written while their Yoast titles are mostly the page name.

| Value | Blog posts | Pages |
|---|---|---|
| Title | Yoast, ACF, `<post title> \| Vulcanus Stahl` | ACF, Yoast, site default |
| Meta description | Yoast, ACF, site default (German pages only) | ACF, Yoast, site default (German pages only) |
| OG image | Yoast, ACF, site default | ACF, Yoast, site default |
| JSON-LD `BlogPosting.description` | Yoast, ACF, none | not applicable |

- "ACF" is the Page Settings box. Yoast fields are queried through `libs/graphql/fragments/SEO.gql`.
- Titles are shown as typed. Yoast adds its own ` - Vulcanus`; the code adds or strips nothing.
- The on-page H1 is the WordPress post title, not the Yoast title. Canonical URLs are built in code.

## Done

- Blog posts read title, description and OG image from Yoast first (PR #170).
- The German default description is no longer used on English pages.
- Footer and social icon links have aria-labels.
- Old root-level post URLs redirect (301) to the blog URL (`30b4083`).
- 2026-12-03: JSON-LD description follows the same order as the meta description. Type-check clean; tested locally on two posts, including simulated empty fields. **Live only once merged into `develop`.**

## Open

- **noindex:** `f6385e6` removed the robots meta tag from the SEO component, so the noindex settings in Yoast and ACF do not produce it. Confirm this is intended.
- **SEO warning in WordPress (not built, design awaiting approval):** warn the content team when a blog post has neither a Yoast nor an ACF meta description. Column in the posts list plus a box on the edit screen, never blocking publishing, in a new `functions/seo-warning.php` of `backend/wp-content/themes/sd-headless-theme-main`. To check first: how the theme reaches the WordPress server, whether the repo copy matches the server, the ACF meta key, and whether Yoast has a description template for posts. Test on staging or a local WordPress.
- **Content:** the German post `arten-von-fraesoperationen` has an English description in ACF (hidden while Yoast is filled). On 2026-11-16 `/careers` showed an English description on a German page.
