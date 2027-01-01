# StreakMate v5.6.0 — Aeri Voice

Settings → Sound → Aeri voice. Voice starts at 65%, independently of music and effects. Select any of the ten English recordings under Voice samples and tap Preview voice. Extra teasing is off by default. The app uses the two teasing extras for cheek and double taps when enabled. A short pause between replies prevents overlapping speech. Check-in and gift reactions have priority.

The file assets/aeri-voice.js contains compressed copies of the supplied free.zip recordings. Keep it alongside assets/sounds.js. Verify redistribution terms with the original provider before publishing.

Settings → Sound saves preferences on this device immediately. Effects start enabled at 50% and instrumental music starts off, with its volume set to 25%. When enabled, music starts on user interaction. Audio pauses when the page is hidden. Use Preview check-in sound to set the effects volume.

The app includes audio.js and assets/sounds.js with five short effects and a looping original instrumental. Deploy both with the rest of the app. Open online once to populate the offline cache. Audio preferences are stored separately from habit data and are excluded from JSON backups.


Tap the heart and level beside the red companion name to open Affection directly.

Use the three-line button at the lower right to open navigation. It closes after 3.5 seconds of inactivity, on selection, outside tap or Escape. Tap a statistic for Journey, today’s progress for Missions, or the companion name for the profile and Affection. Expand the portrait to hide controls and use × or Escape to return.

Export your JSON before deployment. Update the full folder at the same origin and path, then reopen online. The data key and schema are unchanged.

## Events
Shop → Outfits & Freeze → See rewards. Winter Lights runs December through February, Spring Garden from March through May, Summer Festival from June through August and Autumn Moon from September through November. The device's local calendar determines the season. Each completed check-in date in the current season counts once, including existing dates before the upgrade. Missed and frozen days add nothing. The count restarts at the season boundary. Rewards already earned remain in Wardrobe permanently. Collections recur annually. Goals are 3, 7, 14, 21, 28, 35, 42, 49 and (for collections with nine rewards) 56 days. Event outfits cost no Hearts. The 18 weekly looks keep their existing 30-Heart pricing. A milestone look takes precedence over an equipped outfit on the matching streak day.

## Animated looks
The 52 outfits and 7 milestone illustrations keep their eyes still, including during touch reactions. They retain small localized fabric or accessory movements (16-frame WebP loops) and themed sparkles. The original artwork remains intact. Home and full-size previews request files from assets/live on demand. Previously loaded loops can play offline after caching. If unavailable, the original image or a cached thumbnail is used. Settings → Companion motion and system Reduce Motion disable the effects.

No build step is required. To regenerate the live looks with Node and sharp 0.35.6 run node tools/build-looks.cjs from this directory. The animation anchors follow the first 59 faceMap keys in index.html. Keep the key order and update the corresponding eyePairs and anchors when replacing any illustration.

## Touch gestures and expressions

On Home, tap the hair or cheek. Stroke horizontally at least 20 CSS pixels across the hair. Hold still for 600 ms and release to trigger the heart reaction. Two taps less than 475 ms apart reveal a secret handshake. Four quick taps trigger a playful reply. Each completed gesture counts once, including each tap in a series. The three daily Affection points from interaction are unchanged. Vertical scrolling cancels the gesture. Settings → How to interact lists the controls.

The seven regular poses include closed eyes and a wink. Other looks now use the v5.3 motion layers described above. The eye centers in index.html match the current artwork. If replacing an image, check its faceMap entry. Motion settings also apply to the new effects. Dialogue still works when motion is disabled.

## Gifts and companion profile

Tap the companion name on Home to view the current look, mood, level, time together, taps, gifts, next milestone and memories. The first recorded visit, check-in, gift or mission reward marks day one. Old saves recorded at most three taps per day. From this release, every portrait tap counts but only the first three per day award points.

Open Shop → Gifts or use Give a gift in the profile. Confirming sends the gift immediately. Each local day allows three gifts total, including repeats. Prices and Affection are Flower 5/3, Coffee 10/6, Strawberry Cake 15/10, Novel 20/14, Teddy Bear 30/22, Bouquet 50/40. Each gift triggers a brief reply. The optional giftHistory and extraTaps fields are part of JSON backups. Keep the same browser and origin when updating.

## Affection, mood and dialogue

Tap the level under the companion name to see daily points and thresholds. The seven levels start at 0, 100, 300, 600, 1000, 1500 and 2500. Affection remains independent of Hearts and streak resets. Earn 2 points on the first foreground visit per local day, 1 per rewarded mission (up to 5 per day), 1 per portrait tap (up to 3 per day), 5 per check-in and 20 per unique unlocked milestone. Existing check-ins, mission rewards and milestones count on upgrade. Only new visits and taps are tracked in the optional companionDays field. Exported JSON contains the new records.

Mood and dialogue run locally. Double tapping activates Playful for six seconds. Other states reflect milestones, quiet hours, progress, absences, a missed day, morning and bond level. 

## Companion motion

On Home, tap the companion for dialogue and a brief reaction. Two taps within 475 ms trigger a second response. The seven regular poses use looped Animated WebP blink frames and separate winks. Milestone and outfit illustrations keep their original art with gentle motion and touch effects. No interaction spends or awards Hearts.

Settings → Companion motion takes effect immediately. System Reduce Motion overrides this preference. Original static images remain available when motion is disabled or a motion file fails to load.

## Upgrade from v5.1.2
Export JSON first. Keep the same site origin and path. Open online and reload after the new service worker activates. Look for v5.3.1 in Settings. Backups still use schema 4. Old backups default to motion enabled unless the device requests reduced motion.

## Artwork
The finished app includes assets/characters/motion. No build step is required. To regenerate from the original seven poses, use Node with sharp 0.35.6 and run node tools/build-motion.cjs from the StreakMate folder. Eye coordinates are specific to these original files. Adjust them before replacing the artwork. The build tool and tests can be excluded from deployment.

## Application entry point
Open or deploy `index.html`. Keep the `assets/` directory, `manifest.webmanifest`, and `service-worker.js` in the same project directory.

## Deploy to Netlify
1. Extract the ZIP archive.
2. Open the `StreakMate/` folder (the folder containing `index.html`).
3. Deploy that folder to a static HTTPS host such as Netlify Drop: https://app.netlify.com/drop
4. Wait for deployment, then open the generated HTTPS URL on your phone.

Do not upload only `index.html`; the manifest, service worker, and entire `assets/` directory are required.

## Install on a phone
- **iPhone:** Open the deployed URL in Safari, tap Share, choose Add to Home Screen, then tap Add.
- **Android:** Open the deployed URL in Chrome, open the browser menu, then choose Install app or Add to Home Screen.

PWA installation and service-worker caching require HTTPS or localhost. They do not work from a `file://` URL.

## Offline behavior
The service worker precaches the HTML entry point, manifest, logo, app icons, companion poses, milestone illustrations, and small WebP outfit thumbnails. Full outfit images are cached when previewed or worn online. An uncached outfit uses its thumbnail while offline. Reopen online for full resolution. The first visit must complete successfully while online so the app shell can be cached. Some external resources, such as Google Fonts, may not be available offline.

## Data and backups
The application uses the existing `streakmate.v2` local data key and its existing migration logic. Data is stored separately by each browser/device; it does not automatically synchronize between a computer and phone. Export JSON regularly from Settings before clearing browser data or uninstalling the PWA.

## Project structure
- `index.html` — application UI and client logic
- `manifest.webmanifest` — PWA name, icons, display mode, and launch URL
- `service-worker.js` — app-shell and asset caching
- `assets/Logo.png` — brand logo
- `assets/icons/` — application icons
- `assets/characters/poses/` — companion poses
- `assets/characters/milestones/` — milestone illustrations
- `assets/outfits/` — outfit artwork
- `assets/thumbs/` — compact WebP outfit thumbnails
- `tests/` — automated regression tests

## Tests
Run with Node.js:

```bash
node --test tests/*.test.js
```

The automated tests cover the existing mission economy, Streak Freeze, outfit system, asset integration, and Settings refinements. Actual installation and offline behavior should still be verified in Safari and Chrome after deployment.
