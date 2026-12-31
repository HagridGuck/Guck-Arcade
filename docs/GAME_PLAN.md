# Game plan

**Decided** came from the owner. **Suggested** is a starting point the owner has not locked in.

## The vision
A browser game, iPhone first, set in an arcade. The arcade is the main hub, and its machines are playable mini games.
The loop: play games, earn tokens, open packs, spin the wheel, and grow and decorate my arcade.

**Built so far:** the walk-around arcade (build step 1), challenges that pay tokens (step 2) and Basement Brawlers, still in progress. Packs, the wheel and the shop do not exist yet.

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
- Basement Brawlers is the first cabinet. Two stages are done, with more planned.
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
- **Daily challenges:** a few each day, so players don't run out of tokens once one-time challenges are done.
- **Selling cards:** returns less than a pack costs on average, so tokens can't be farmed forever.
- **Duplicates:** wheel prizes leave the wheel once won. Duplicate cards can be sold or traded.
- **Card sets:** one per cabinet, starting with about 20 Basement Brawlers cards. Some cards come only from challenges.
- **Starting prices:** wheel spin 10, card pack 20, new cabinet 75.
- **Packs:** 5 cards each, with a guaranteed ultra after 30 packs without one.

| Rarity | Chance per card | Sells for |
|---|---|---|
| Common | 70% | 1 |
| Uncommon | 22% | 3 |
| Rare | 7% | 10 |
| Ultra | 1% | 75 |

A 20-token pack sells back for about 14 on average. Keep this below the pack price, including the guarantee, or players can earn endless tokens by selling.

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
2. (Built) Basement Brawlers challenges that pay tokens: clear 1-1 (5), clear 1-2 (5), clear a stage without falling in a pit (10), defeat 100 bugs in total (10), clear 1-1 in under 2 minutes (15). Beating World 1 (10) waits for the bedroom and bathroom stages.
3. Card packs, a collection book and a display case.
4. Prize wheel, decorations and the shop.
5. A small second game in a different genre, to prove new cabinets plug in easily.

Bedroom and bathroom stages for Basement Brawlers can be built between any of these steps.

## Open questions

- What genre is the second cabinet?
- Do displayed cards only look good, or do they also do something, such as attract paying customers?

## Basement Brawlers reference
- Side-scroller with early-Mario movement and combo combat in a 16-bit style.
- James: large shirtless god king, flaming maul, curly grey hair, black gym shorts.
- Jared: frail hunchbacked rogue in a black hooded cape, throws joints.
- Cedes: small brown-haired beast master riding a black and white cat.
- Coco: large brown-haired arcanist in pajamas, with traps and exploding pies and cookies.
- World 1, the basement apartment: living room (built), kitchen (built), bedroom, bathroom with a giant cricket boss.
- Planned enemies not built yet: septic leak poop monsters and sprinkler water elementals.
- The kitchen cutscene, with stomping from the floor above, hints at the next world.
