# StreakMate — 15 Outfit Shop Integration

## Added artwork
- `assets/outfits/Frostveil.webp` — Frostveil
- `assets/outfits/Hexen.webp` — Hexen
- `assets/outfits/Crimson.webp` — Crimson
- `assets/outfits/Jade-Phoenix.webp` — Jade Phoenix
- `assets/outfits/Apricot-Bloom.webp` — Apricot Bloom
- `assets/outfits/Peony-Waltz.webp` — Peony Waltz
- `assets/outfits/Sakura-Veil.webp` — Sakura Veil
- `assets/outfits/Holly-Bells.webp` — Holly Bells
- `assets/outfits/Snowfall.webp` — Snowfall
- `assets/outfits/Sugar-Belle.webp` — Sugar Belle
- `assets/outfits/Autumn-Muse.webp` — Autumn Muse
- `assets/outfits/Amber-Rose.webp` — Amber Rose
- `assets/outfits/Azure-Tide.webp` — Azure Tide
- `assets/outfits/Bluebell.webp` — Bluebell
- `assets/outfits/Blush-Dream.webp` — Blush Dream

The three existing outfits (Sleepy, Nerd, Nurse) are retained. The catalog now contains 18 outfits total.

## Shop behavior
- Three distinct outfits are randomly selected for each ISO calendar week.
- The selected weekly rotation is persisted in the existing `data.outfits.listings` array, so reloads do not reshuffle the current week.
- The immediately previous week's outfits are excluded from the next selection when enough alternatives exist.
- Previous listings remain available in Shop.
- Each outfit costs 30 Hearts.
- Existing purchase, inventory, equip, and character-image mechanisms are reused.
- Existing data schema and LocalStorage key are unchanged.

## Offline support
All 15 new WebP assets are included in the Service Worker app shell. Cache version updated to `streakmate-shell-v4.14`.

## Validation
Automated tests cover catalog completeness, unique IDs and paths, asset existence, precaching, and weekly rotation persistence.
