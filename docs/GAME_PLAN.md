# Game plan

**Decided** came from the owner. **Suggested** is a starting point the owner has not locked in.

## The vision
A browser game, iPhone first, set in an arcade. The arcade is the main hub, and its machines are playable mini games.
The loop: play games, earn tokens, open packs, spin the wheel, and grow and decorate my arcade.

**Built so far:** the walk-around arcade (build step 1), challenges that pay tokens (step 2), card packs and the display case (step 3), the prize wheel (step 4A) and Basement Brawlers, still in progress. The shop does not exist yet.

## Decided

**The arcade**
- It is called Guck Arcade. The player walks around it, seen from above.
- It is played at https://hagridguck.github.io/Guck-Arcade/ (GitHub Pages).
- The arcade has smooth, more detailed art. The mini games stay in the 16-bit pixel style.

**Mascot**
- Fredriks, who works at the arcade. The player walks around as him. He is not a character in the mini games.
- Based on the owner's Dungeons & Dragons character: a very fat, sulky owlin (owl person) with tired yellow eyes, a big bare belly, a stained and torn "number 1 birb" shirt that is too small, and bandaged forearms.

**Cabinets**
- Every cabinet is a completely different game with its own genre, characters and simple graphics.
- Basement Brawlers is the first cabinet. Three stages are done, with more planned.
- Players can get more cabinets as they progress.

**Tokens**
- Challenges in each game earn tokens to use in the arcade.
- Examples: beat world 1 (10), beat world 2 (10), beat the game (25), beat it under a set time (50).
- Tokens are only earned by playing. No real money.

**Prize wheel**
- Spend tokens to spin for rewards such as cosmetics and arcade decorations.

**Card packs**
- Spend tokens to rip open packs of original collectible cards and hunt for rare ones.
- Cards can be displayed in the arcade, sold for tokens to buy more packs, or traded for wheel spins or store upgrades.

**Always**
- Progress must survive updates.
- Three save slots, each holding the arcade and every mini game. A short backup code per slot protects against the phone clearing its browser storage.
- Keep in-game patch notes.

## Suggested
- **Cabinets:** sell them at a fixed price in the shop instead of putting them on the wheel.
- **Duplicates:** wheel prizes leave the wheel once won. Duplicate cards can be sold or traded.
- **Card sets:** one per cabinet, starting with about 20 Basement Brawlers cards. Some cards come only from challenges.
- **Starting price:** new cabinet 75.

## Step 3: card packs
**3A is built:** earning, the pack machine, opening packs, the collection book and selling. The live numbers are in `arcade/data.js`.
- Three daily challenges at 7 tokens each, plus 9 for finishing all three (10 and 10 before v.171). New at midnight on the player's phone. 1 token per stage clear, played from the cabinet.
- Pack of 5 cards for 20 tokens: common 60% (sells for 1), uncommon 25% (2), rare 12% (6), ultra 3% (25). An ultra by the 8th pack at the latest. Rares and ultras are always missing ones until the player owns them all.
- Goal: complete the first set in 5 to 6 days (about 14 packs), because the game is small for now. Slowed from 4 days in v.171, because the owner found tokens too easy to earn. All 8 decorations as well takes about a week. Slow it down as the game grows. A pack sells back for about 14 of its 20 tokens, so selling cannot be farmed.
- First set of 20: 8 common, 6 uncommon, 4 rare (the four heroes), 2 ultra (Fredriks, and all four heroes together). Smooth cartoon art.
- More cards over time: each new mini game gets its own set and its own pack, so older sets do not get harder to finish. Cards can also be added to an existing set.

**3B is built:** the display case. It holds 5 different cards. Rare adds 1 and ultra adds 2 to the all-three daily bonus, up to 5 a day. The player can also slice packs open by dragging across the top.

Trading cards for wheel spins was left out, because cards already sell for tokens. Trading for store upgrades waits for step 4C.

## Step 4: prize wheel, outfits and shop
**4A is built (v.16):** the prize wheel and 8 decorations. The live numbers are in `arcade/data.js`.
- 10 tokens a spin, by swiping or tapping. Odds, set by the owner: decoration 52%, 5 tokens 20%, free card pack 13%, 15 tokens 10%, jackpot of 50 tokens 5%. Slices are drawn as wide as their real chance. The owner wants the chances hidden from players, so the wheel screen only lists the prizes.
- A decoration is always one the player is missing. It took about 16 spins to win all 8 before outfits joined them. After that the slice pays 3 tokens. A spin returns about 7 of its 10 tokens on average, or about 8 once all are won, so it cannot be farmed.
- Decorations have set spots, and each can be turned on or off from the menu.
- The room was made about 75% bigger in v.17 (1500 by 1360) so the decorations do not crowd it: machines along the back wall, open floor in the middle, wheel front left, lounge front right.
- Look: an old carnival wheel Fredriks patched with duct tape. His beak is the pointer.

**4B, batch 1 is built (v.18):** the Wardrobe page and 4 outfits: police, firefighter, maid and bikini.
- Outfits share the wheel's 52% slice with decorations, and the prize is always one the player is missing. About 23 spins to win all 12.
- Full costumes, one at a time. He wears them in the arcade and on the menu. The cutscene, posters and wheel keep his own shirt.
- The running joke: he looks unimpressed, and nothing fits over his belly.

**4B, batch 2 is built (v.19):** the owner picked Shadow form, Down on his luck, Booty shorts biker and High life tuxedo.
- Shadow form is rarer: a fifth as likely as any other prize the player is missing (`rare` in `data.js`). It moves, and it is always won in the end.
- Ideas kept for later: space wizard with a glowing mop, galactic villain with a bucket helmet, budget superhero, wizard school dropout. Spoof the type of character only. No real names, logos or signature designs.
**4C:** the shop, including new cabinets.

## Opening cutscene and music (built, v.15)
- Four slides for every new save: Fredriks snacking in the dark, Mom yelling, applying at the arcade, and his first shift with the rules of the game. **Watch the intro** in the menu replays it.
- One upbeat background tune, with its own on/off button. **Idea for later:** more music tracks to unlock.

## Suggested technical shape
```
index.html                  the arcade hub
arcade/                     hub code, save file, prices and odds
games/basement-brawlers/    first cabinet
games/<next-game>/          later cabinets
```
- The hub opens a cabinet in a full-screen iframe on the same site, so each game stays separate.
- A game reports what happened, such as `{type:'report', game:'basement-brawlers', id:'bugs', value:63}`.
- The hub checks the sender, the ID and the number, pays each one-time challenge once, and saves.
- Each game also needs an "exit to arcade" message.
- Backup codes stay, because phone browsers can clear saved data and all three slots at once.

## Build order
One step at a time. The owner approves a plan before each step is built.

1. (Built) Arcade room, token counter, saving, and Basement Brawlers opening from its cabinet.
2. (Built) Basement Brawlers challenges that pay tokens: clear 1-1 (3), clear 1-2 (3), clear a stage without falling in a pit (7), defeat 100 bugs in total (7), clear 1-1 in under 2 minutes (10). Beating World 1 (10) waits for the bedroom stage.
3. (Built) Card packs, a collection book and a display case.
4. Prize wheel and decorations (4A, built), outfits for Fredriks (4B, built: 8 outfits), and the shop (4C).
5. (Built, v.20) Didley Hop, a second game in a different genre: an endless upward hopper starring the owner's character Didley, drawn like notebook paper.

The bedroom stage for Basement Brawlers can be built between any of these steps.

## Open questions

- Do displayed cards only look good, or do they also do something, such as attract paying customers?

## Basement Brawlers reference
- Side-scroller with early-Mario movement and combo combat in a 16-bit style.
- James: large shirtless god king, flaming maul, curly grey hair, black gym shorts.
- Jared: frail hunchbacked rogue in a black hooded cape, throws joints.
- Cedes: small brown-haired beast master riding a black and white cat.
- Coco: large brown-haired arcanist in pajamas, with traps and exploding pies and cookies.
- The game is 2 worlds of 4 stages each. World 2 is not planned yet; the owner has a separate idea for it.
- World 1, the basement apartment: living room (built), kitchen (built), bathroom (built, with a moldy poop boss, labelled BOSS because more stages follow), bedroom (1-4, not built). The giant cricket boss once planned for the bathroom is unused.
- Septic and black mold monsters are in the bathroom. Planned and not built yet: sprinkler water elementals.
- Story scenes (built, v.23): the fridge full of flies before the Kitchen, and the occupied bathroom before the Bathroom.
- The kitchen cutscene (stomping above) and the bathroom cutscene (stomping, slurred yelling, children crying) hint at the next world.
