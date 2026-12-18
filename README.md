# Marin Golf Outfitters

A demo golf shop for Marin County, CA, built to show what high-craft web effects can do. **Demo store, not a real shop.** All products, prices and claims are made up, and there is no checkout.

Plain HTML, CSS and JavaScript. No build step and no dependencies. Fonts (Fraunces, Manrope) are self-hosted.

## Run it

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## What is in it

- Word-by-word headline reveal, a WebGL dimpled golf ball that tilts with the pointer, and a particle field that scatters from the cursor or finger
- Rolling-digit stats, category tabs with a gliding pill and accent swap, animated sort and search, skeleton handoff
- Club fitter with direction-aware steps, a spinning club, and a swing-speed tag that tilts with drag speed
- Hold-to-add button with confetti, toast with undo, liquid heart, drag-to-bag
- Fanning lookbook stack with pointer spotlight, expanding FAQ, validated newsletter form

Touch-first, 44px tap targets, no horizontal scroll at 360px, and `prefers-reduced-motion` is respected.
