# Next patch list

Change requests from the owner wait here. **Do not build any of them until the owner says it is time to deploy the next patch.**
Then build everything on the list together, add patch notes, open a pull request, and move the finished items out of this file.

## Waiting
1. **Three save slots:** a simple save and load screen in the arcade menu.
   - Each slot holds everything: the arcade and every mini game. It saves by itself while you play.
   - Each slot shows a short summary, such as tokens and challenges done. Starting over or deleting asks for confirmation.
   - Existing progress becomes slot 1 and must not be moved or lost. Slot 1 keeps the current storage names (`guck-arcade-save`, `bb-save`). Slots 2 and 3 get their own.
   - The arcade tells a game which slot is in use. Games still never read each other's saves.
2. **Shorter save codes, kept as a backup:** slots live in the phone's browser storage, so a code is the only copy that survives if that is cleared.
   - One backup code per slot covers the arcade and Basement Brawlers together, about 50 characters. Tuck it away under "Backup" in the menu.
   - Pack the numbers tightly. Use only capital letters and numbers that are hard to mix up (no O/0 or I/1), in groups split by dashes. Ignore dashes, spaces and lower case when loading.
   - Keep the typo check. Old `GA1.` and `BB1.` codes must still load.
   - Leave room to grow: card packs (step 3) will add a collection.
