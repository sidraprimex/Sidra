# Sidra public design system

All public information and commerce pages use the same design roles. The
homepage cinematic film, changing hero artwork and slow-motion background are
not replaced by the public-page canvas. Photographic artwork is not recoloured;
text-over-image cards remain readable. Authenticated admin, seller, buyer and
academy dashboards retain their dedicated layouts and workflows.

| Role | Source |
| --- | --- |
| Page background | Porcelain mixed with 12% Deep Plum (warm neutral) |
| Card surface | Porcelain mixed with 4% Deep Plum |
| Headings, primary actions, navigation and footer | Deep Plum #3B1E35 |
| Body text | Deep Onyx #1C1C1C |
| Accent | Dusty Rose #D9A7B0 |
| Border | Porcelain mixed with 20% Deep Plum |
| Display typography | Cormorant Garamond Variable |
| Body typography | Inter Variable |

Tokens live in `styles/tokens.css`; shared public rules live in
`styles/public-design.css` and are imported by `app/globals.css`.
`SiteFrame` applies the scope on public routes other than home and on public
sign-in and academy activation routes. Use `sidra-page`, `sidra-page-band`,
`sidra-surface`, `sidra-primary` and `sidra-media-card` for new public UI.
Shared Card and Button components expose semantic styling hooks without changing
the behavior or visuals of existing private workspaces. Do not add separate
pink/white/dark page gradients. Individual artist imagery and Studio identity
are not changed by this system.

## Release smoke checks
Compare the canvas, surface, typography and action styles at /pricing, /about,
 /studios, /collections, /custom-orders, /support, /academy-partnership, /privacy,
 /terms, /sell-on-sidra, /search and public authentication pages on mobile and
desktop. Follow footer policy links, check readable focus states and ensure media
cards retain contrast. On home, confirm the original opening film, randomized
hero and animated background still run. Test forms and navigation without making
real payment transactions.

The feature-branch Quality job runs `scripts/check-public-design.mjs` against the local production build at mobile and desktop sizes. It compares computed background, heading and card styles and uploads viewport screenshots. To repeat manually, install Playwright in an isolated location and set SIDRA_PLAYWRIGHT_MODULE (and SIDRA_CHROME if using system Chrome), start the built Next.js server on port 3100, and run the script.

The finishing layer in `styles/luxury-finishing.css` adds a standalone founder monogram feature, grouped pill-shaped footer navigation, contact actions and editorial lists. Founder and footer use the approved dark plum surface with porcelain text. Email uses `mailto:` and WhatsApp uses the configured `wa.me` link. The monogram is typographic, not a founder photograph.
