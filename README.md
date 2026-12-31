<p align="center">
  <img src="assets/plant.png" width="92" alt="Monstera">
  <img src="assets/haru.png" width="92" alt="Haru">
  <img src="assets/table.png" width="100" alt="Tea table">
</p>

# Haru’s Little Home

A cozy quiz game for Android. Help Haru furnish her first room by solving short challenges in computer science, AI and electronics. Built with TypeScript, React Native and Expo. The game works offline and saves locally.

## Play

1. Tap **Play level 1**. Answer three questions and read the explanations. Try again as often as you like.
2. Spend your first 25 coins on a tea table, buy a teddy bear for 20, or save for something bigger.
3. In **Shop**, choose a piece and tap **Buy & place**. Every item has its own spot.
4. Tap a furnishing to put it away. Bring it back for free from **Shop → Owned**.
5. Tap Haru to say hello. You can also pet the kitten on the windowsill.

Rewards are granted once per level. Replay completed levels for practice. Your completed levels, purchases, furniture visibility and animation preference are saved on this device. An unfinished level starts again at its first question. Use **Settings → Reset progress** to start a new game.

## Run the project

Use Node.js 24 LTS with npm. From the repository root, run

```sh
npm ci
npm start
```

Open the project in a compatible Expo Go client, or run `npm run android` with the Android SDK, a JDK and a connected phone or emulator. Run `npm run web` to play in a browser.

For a self-contained web copy, run `npm run offline` and open `dist/HarusLittleHome.html` in a browser. Progress belongs to that browser and file location. The Android app has a separate save.

## Build an Android APK

The Android application ID is `io.github.hira2003.haruslittlehome`. The preview profile in [eas.json](eas.json) creates an installable APK. The production profile builds an Android App Bundle for Google Play.

```sh
npx eas-cli@latest login
npm run build:apk
```

For a first cloud build, follow the prompts to link an Expo project and set up Android signing. Keep the same signing key for future updates. Keep credentials outside Git. See the [Expo APK guide](https://docs.expo.dev/build-reference/apk/).

## Levels and shop

| Level | Quiz | Coins | Shop item | Price |
| --- | --- | ---: | --- | ---: |
| 1 | Computer basics | 25 | Tea table | 25 |
| 2 | Meet AI | 30 | Teddy bear | 20 |
| 3 | Light it up | 40 | Monstera | 30 |
| 4 | A little code | 50 | Kitty clock | 40 |
| 5 | Teaching a model | 60 | Yarn basket | 45 |
| 6 | Circuit pieces | 70 | Daisy chair | 65 |
| 7 | Bits & logic | 80 | Bookshelf | 85 |
| 8 | Clever predictions | 90 | Mint fridge | 100 |
| 9 | A smarter home | 100 | Starry bed | 135 |
| **Total** | **27 questions** | **545** | **9 items** | **545** |

Every shop item is available from the start. You can buy them in any order.

## Make changes

- Edit [src/levels.ts](src/levels.ts) to add questions and rewards. Answer indices start at zero.
- Edit [src/game.ts](src/game.ts) for prices, ownership, progress and save validation.
- Add illustrations under [assets](assets) and register them in [src/ui.tsx](src/ui.tsx). Set furniture positions in [src/Room.tsx](src/Room.tsx).
- Run `npm test` and `npm run typecheck` after making changes.

Artwork was generated for this game. Baloo 2 and Nunito are bundled locally. See [third-party notices](src/notices.json) or open **Settings → Credits** in the game.

Started on December 31, 2026.
