# VELORENT

An Arabic-first, bilingual rental showroom for Jordan built with React, TypeScript, Vite and React Router. The 29 vehicles, rates in JOD, promotions, locations and availability are examples. No booking, payment or automatic message is created.

[Website](https://ahmadabdallatt11.github.io/velorent-demo/) · [Fleet](https://ahmadabdallatt11.github.io/velorent-demo/#/fleet) · [Offers](https://ahmadabdallatt11.github.io/velorent-demo/#/offers) · [G-Class](https://ahmadabdallatt11.github.io/velorent-demo/#/vehicle/g-class) · [Owner prototype](https://ahmadabdallatt11.github.io/velorent-demo/#/admin)

## Run locally

Use Node 24 and npm. Run `npm ci` and `npm run dev`, then open the printed URL with its `/velorent-demo/` base. To check a release, run the following commands.

```sh
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 5191
```

In another terminal, run `npm run e2e` with Chrome installed. Set DEMO_URL to test an alternative deployment, including the trailing slash. Playwright tests use isolated browser contexts and make only local changes. The Pages workflow installs the lockfile, checks lint, unit tests and the production build, then publishes dist from main. Hash routes survive direct opens and reloads without server rewrites.

## Customize a copy

1. Update brand, logo file, locations and extras in [src/config.ts](src/config.ts). Update the favicon, title and metadata in index.html. Set the palette in the :root block of [src/style.css](src/style.css). Responsive and route styles live in src/pages.css. Change shared Arabic and English strings in src/copy.ts and section text in src/Home.tsx.
2. Change the typed catalog rows in src/config.ts. Each uses a stable URL slug, English and Arabic name, year, category index, seats, fuel index, luggage estimate, whole daily JOD rate, optional offer index, discount percent, transmission index and availability. Keep the slug unique. Update the checks in src/domain.ts and tests if the schema or allowed ranges change.
3. Add verified WebPs to public/images. Each vehicle uses -main, -0, -1 and -2 for exteriors, dashboard and rear seats plus matching -sm variants. Update the photos mapping for special angles. The hero in src/Hero.tsx and src/hero.css keeps one Porsche in view. src/showroom.ts loads Three.js, the Meshopt decoder and a compressed 911.glb on suitable devices, then renders only on demand. Devices up to 740px wide, reduced motion, slow connections, data saving, low memory or CPU and incompatible WebGL use a responsive render of the same vehicle. See public/licenses/showroom.txt for attribution. Preserve license notices and regenerate stills and the social image when changing this scene.
4. To experiment without editing code, open the owner prototype. Add a vehicle with bilingual names and at least one image, click a thumbnail to make it primary, or change offers, rates and visibility. Changes persist only in the same browser and origin. Restore defaults to replace saved overrides after editing the seed data. A large upload can exceed browser storage.
5. Rental days use calendar dates, starting no earlier than today in Amman. Return is exclusive. One eligible discount applies to the entire rental before daily extras. Weekend requires exactly Friday to Sunday. Weekly, monthly, seasonal, economy and premium SUV offers require 7, 30, 3, 3 and 4 days respectively. Seasonal pickup is in March or April. The fleet uses selected dates to calculate daily prices, totals, filters and sorting. Promotional displays outside the dated fleet show qualifying rates. The inquiry recalculates eligibility when dates change. No location fees, deposit, insurance or taxes are modeled.
6. Leave brand.whatsapp empty for copy-only inquiries. After independently verifying a recipient, set its international number as digits only to enable an explicit WhatsApp link. Never put secrets in this frontend.
7. For another Pages repository, update base in vite.config.ts, test URLs, and documentation. Enable the GitHub Actions source for Pages and push to main.

See [asset sources](ASSET_LICENSES.md), [image prompts](PROMPTS.md) and [security and production requirements](SECURITY.md).
