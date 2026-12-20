# StreakMate — Outfit Artwork Integration

## Added artwork
- `assets/outfits/Sleepy.webp`
- `assets/outfits/Nerd.webp`
- `assets/outfits/Nurse.webp`

The supplied files are WebP images with an alpha channel (transparent background); they were copied without recompression.

## Catalog registration
Registered three available catalog entries in `index.html`:
- `outfit-2026-W50-1` — Sleepy
- `outfit-2026-W50-2` — Nerd
- `outfit-2026-W50-3` — Nurse

All three use the existing Outfit purchase and inventory mechanism, cost 30 Hearts each, and map to the three weekly slots for ISO week `2026-W50`. No new purchase flow or data schema was introduced.

## Related Shop and Settings refinement
The source also now reflects the previously specified Shop layout: Fixed Missions, Today’s Missions, then Shop; the Streak Freeze product is nested inside Shop and uses the existing `purchaseStreakFreeze()` transaction. The Shop title and Journey empty-state wording were updated, and the obsolete Application Information card was removed while the Settings modal and its working backup/import/reset controls remain.

## Offline support
Added all three artwork files to the service-worker app shell and incremented the cache name to `streakmate-shell-v4.7`, so an updated service worker can cache the new assets.

## Data integrity
No LocalStorage key, schema version, existing user records, Hearts, purchases, check-ins, missions, or equipped outfit logic was changed. Existing outfit catalog records are retained; the current catalog entries are merged by stable outfit ID through the existing initialization logic.

## Verification
- JavaScript syntax check: passed.
- Node test suite: 16 passed, 0 failed.
- Browser rendering, actual purchase/equip interaction, responsive appearance, and offline behavior still require an in-browser test.
