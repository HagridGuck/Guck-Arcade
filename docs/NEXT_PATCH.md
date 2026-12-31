# Next patch list

Change requests from the owner wait here. **Do not build any of them until the owner says it is time to deploy the next patch.**
Then build everything on the list together, add patch notes, open a pull request, and move the finished items out of this file.

## Waiting
1. **Shorter save codes:** make the arcade and Basement Brawlers save codes much shorter.
   - Pack the numbers tightly instead of storing readable text. Aim for about 35 characters for Basement Brawlers and 15 to 20 for the arcade.
   - Use only capital letters and numbers that are hard to mix up (no O/0 or I/1), in groups split by dashes. Ignore dashes, spaces and lower case when loading.
   - Keep the typo check. Old `GA1.` and `BB1.` codes must still load.
   - Leave room to grow: card packs (step 3) will add a collection to the arcade code.
