# VELORENT asset register

## Automotive visuals

OpenAI image generation created the studio backdrop and fleet illustrations. [PROMPTS.md](PROMPTS.md) includes earlier concepts as well as the delivered imagery. The catalog was converted to responsive WebP using Sharp.

- The Porsche 911 Carrera 4S by Karol Miklas / Lionsharp Studios is used under CC BY-SA 4.0. See [origin, attribution and changes](public/licenses/showroom.txt). The studio uses Three.js and Meshopt. The rear view of the G-Class comes from the earlier scene series.
- Vehicle slugs match the order in `src/config.ts`. The 10 three-row sheets contain the villa exterior (-0), dashboard (-1) and rear seating (-2), with the first 29 rows used. Individual tiles are around 500 pixels across. The eight catalog sheets contain the desert exterior (-main), plus rear views of the 911 and Range Rover Sport (-back). The unused extra G-Class front tile was discarded. Small variants end in -sm.
- These are illustrative AI outputs, subject to applicable OpenAI terms. No third-party stock license is asserted. Model shapes, interiors, badges, trim, colours, years and seating can differ from physical vehicles. Vehicle names and marks belong to their owners. No endorsement or affiliation is claimed. Replace demo imagery with rights-cleared, verified inventory photos before commercial use.
- The VELORENT name and SVG mark were designed for this demo. No trademark clearance is implied. Dashboard uploads stay on the visitor's device and are outside the shipped collection.

## Fonts and icons

The site serves its own WOFF2 files through Fontsource. Manrope and Cairo are distributed under the SIL Open Font License 1.1. The Lucide React icons are provided under the Lucide license, including the applicable Feather notices. Upstream notices are included in [public/licenses](public/licenses). Dependency versions are pinned in package-lock.json.
