# Guck Arcade

A browser game where the player runs around an arcade hub. Each cabinet is a separate mini game.
Challenges in the mini games pay tokens, spent on card packs, a prize wheel and the arcade itself.
Read `docs/GAME_PLAN.md` before planning or building a feature.

## About the owner
- New to coding. Explain in plain language, say exactly where to click or what to type, and define new terms.
- Wants to build one step at a time and try each step before moving on.
- Change requests go on the list in `docs/NEXT_PATCH.md`. Do not build them until the owner says it is time to deploy the next patch.

## Rules
- iPhone in the browser comes first: touch controls, safe areas, portrait and landscape. Keyboard also works.
- Plain HTML, CSS and JavaScript. No framework or build step unless the owner agrees.
- Each game lives alone in `games/<name>/`. Games never import each other's code.
- A game never changes the token balance. It reports a completed challenge and the arcade pays out.
- Keep prices, rewards and odds in one data file so they are easy to tune.
- Never lose player progress. Version the save format and migrate old saves when it changes.
- Tokens are earned by playing only. No real-money purchases.
- All characters, cards and art are original.
- Every player-facing update adds a patch notes entry, newest first.
- The game is not version 1.0 until the owner says it is finished. Only the owner decides that. Until then arcade versions count .23, .24 and so on, and Basement Brawlers counts .27, .28 and so on.
- Commit to Git after each working step, with a plain-English message.
- Before saying a step is done, run it in a browser at phone size and check for console errors.

## The arcade hub: index.html and arcade/
- `data.js`: cabinets, room layout and patch notes. Prices, rewards and odds go here too. To add a cabinet, give one of the coming-soon entries a `url`.
- `save.js`: three save slots. Slot 1 is `guck-arcade-save`, slots 2 and 3 add `-2` and `-3`. To change the format, raise `SAVE_VERSION` and add a `MIGRATE` step.
- `backup.js`: backup codes starting `GA2`, which cover a slot's arcade and game progress. When you add something to a save, add it here too: put new values at the end of a section, or add a new section number. Never change what is already there. Old `GA1.` and `BB1.` codes must keep loading.
- Each cabinet's `saveKey` in `data.js` names its save. The hub opens the game with `?slot=N`, and the game adds `-2` or `-3` to its key, exactly like the arcade.
- `earn.js`: challenges, daily challenges, the stage clear token, the display case bonus and the pop-up message. `packs.js`: pack odds, buying, opening, the collection book, selling and the display case screen. `cards.js`: every card picture, listed by card id.
- `slice.js`: cutting a pack open by dragging. `sound.js`: arcade sounds, the on/off setting (`guck-arcade-sound`) and vibration. iPhone browsers cannot vibrate on demand.
- `intro.js`: the opening cutscene, shown once per new save (`intro` in the save) and from the menu. `music.js`: the background tune, written as notes in `TRACKS`, with its own setting (`guck-arcade-music`). It is quiet while a cabinet is open, since games have their own music.
- To add a card: add it to `CARDS` in `data.js` with the next `n`, and a picture with the same id in `cards.js`. To add a set: add it to `SETS`. The pack machine and book only show the first set for now, so a second set needs a way to choose.
- `wheel.js`: the prize wheel, its odds and its screen. Prizes are in `WHEEL` in `data.js`. `decor.js`: decoration pictures and the Decorations page. To add a decoration: add it to `DECOR` in `data.js` with the next `n` and its spot in the room, and a picture with the same id in `decor.js`.
- `outfits.js`: Fredriks's outfits and the Wardrobe page. To add one: add it to `OUTFITS` in `data.js` with the next `n`, and its parts with the same id in `outfits.js`. Check it from the front, back and both sides, standing and walking. `rare` in `data.js` makes one turn up less often.
- `menu.js`: the scene at the top of the menu and the progress on its four tiles.
- `mascot.js`: draws Fredriks. To have him hold something, pass `bend` and then draw `drawMascot.forearm`, never an extra arm or hand on top. `room.js`: draws the room. `main.js`: walking, menus, opening and closing games.
- Art style: the hub is smooth, detailed cartoon art drawn in code. The mini games stay 16-bit pixel art.
- A game runs in an iframe and sends `{type, game}` to the hub: `ready` once loaded, `exit` to leave, `report` with an `id` and a running total or result, checked against `CHALLENGES` and paid once, and `event` with an `id` and a count for something that just happened, such as `clear` or `bug`, used for `DAILY` and the stage clear token.
- Change the save only through `Save.change(...)`, so two open tabs cannot overwrite each other.
- When you change a file in `arcade/`, raise its `?v=` number in `index.html`. When you change a game, raise the `?v=` in its `url`. Otherwise phones may keep the old copy.

## Second game: games/didley-hop/index.html
- One self-contained file. Endless upward hopper drawn like notebook paper (the exception to the pixel art style). Height is counted in "lines".
- Didley is traced from the owner's drawing, `docs/reference/didley.png`.
- Saves to localStorage: `didley-save` (`-2`, `-3` for other slots): best, bonks, lines, power. Tilt on/off is `didley-tilt`. An unreadable save is copied to the same name plus `-damaged`.
- Steering: tilt, holding a side, arrow keys or A/D, and controllers (`readPad`). Only this game reads controllers. The hub and Basement Brawlers do not.
- Raise the `?v=` in its `url` in `data.js` after changing it.

## Existing game: games/basement-brawlers/index.html
- One self-contained file, working today at v.27. Stages 1-1 to 1-3 are built.
- Saves to localStorage: `bb-save`, or `bb-save-2` and `bb-save-3` for the other slots (coins, hero and team upgrades, stages cleared, bugs defeated) and `bb-music`. Change the save only through `store(s => ...)`, which rereads the device first. An unreadable save is copied to the same name plus `-damaged`.
- Has save codes starting `BB1.`, shown only when played outside the arcade. Keep old codes loading. `readCode` and `backup.js` cap stages cleared at 3, so raise both when adding stages.
- Story scenes play before stages 2 and 3, listed beat by beat in `STORY`. They play on NEXT STAGE, or the first time into a stage not yet cleared.
- Useful functions: `finish(win)` ends a stage, `loadStage(n)` picks one, `STAGES` holds level data, `PATCHES` holds patch notes.
- Its coins are separate from arcade tokens.
- `window.claude?.hot` calls are leftovers from where it was first hosted and do nothing elsewhere.
- Do not rewrite or split this file unless asked. Make small changes.
