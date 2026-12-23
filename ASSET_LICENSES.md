# VELORENT asset register

## Automotive visuals

The built-in OpenAI image generation tool created the scenes and photographic illustrations for this demo. No manufacturer photography, external hotlinks, stock library downloads or 3D models were used. The generation prompts are in [PROMPTS.md](PROMPTS.md). Images were exported from original generated PNGs as local WebP assets with Sharp, separating the contact sheets and making smaller responsive variants. Requested generation sizes in prompts may differ from actual dimensions.

- `public/images/cover`, `sport`, `city` and `rear` are the G-Class, 911, Range Rover Sport and G-Class rear scenes, respectively, from prompts cover and scene0–2. Original output widths are approximately 1,820 pixels. Small versions are 960 pixels.
- Vehicle slugs match the order in `src/config.ts`. The 10 three-row sheets contain the villa exterior (-0), dashboard (-1) and rear seating (-2), with the first 29 rows used. Individual tiles are around 500 pixels across. The eight catalog sheets contain the desert exterior (-main), plus rear views of the 911 and Range Rover Sport (-back). The unused extra G-Class front tile was discarded. Small variants end in -sm.
- These are illustrative AI outputs, subject to applicable OpenAI terms. No third-party stock license is asserted. Model shapes, interiors, badges, trim, colours, years and seating can differ from physical vehicles. Vehicle names and marks belong to their owners. No endorsement or affiliation is claimed. Replace demo imagery with rights-cleared, verified inventory photos before commercial use.
- The VELORENT name and SVG mark were designed for this demo. No trademark clearance is implied. Dashboard uploads stay on the visitor's device and are outside the shipped collection.

## Fonts and icons

The site serves its own WOFF2 files through Fontsource. Manrope, Cairo and Cormorant Garamond are distributed under the SIL Open Font License 1.1. The Lucide React icons are provided under the Lucide license, including the applicable Feather notices. Upstream notices are included in [public/licenses](public/licenses). Dependency versions are pinned in package-lock.json.
