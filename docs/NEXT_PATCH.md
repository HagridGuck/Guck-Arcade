# Next patch list

Change requests from the owner wait here. **Do not build any of them until the owner says it is time to deploy the next patch.**
Then build everything on the list together, add patch notes, open a pull request, and move the finished items out of this file.

## Waiting

### v2.0: new cabinet, Didley Jump
Owner's request: a new mini game on one of the "coming soon" machines, called **Didley Jump** (spelled D-I-D-L-E-Y), using Doodle Jump as a reference. It stars Diddley, a character the owner drew by hand, and looks like it is drawn on paper. Stay clear of copyright trouble.

Suggested, not yet agreed:
- Borrow only the basic idea (bounce upward forever, steer left and right, don't fall). Make our own art, platforms, enemies, power-ups, sounds, fonts and screens.
- Our own paper: lined notebook paper with a red margin, coffee stains and margin doodles, not graph paper. Pencil, pen and highlighter look.
- Diddley drawn from the owner's picture, with poses for jumping, falling and getting hit.
- Controls: hold the left or right side of the screen, arrow keys on a keyboard. Tilting the phone could be added as an option.
- Token challenges and daily challenges for height reached and similar, with amounts in `arcade/data.js`.
- The usual new-cabinet work: `games/didley-jump/`, its own save for all three slots, backup codes and patch notes.

To settle before building:
- The owner still needs to attach the picture of Diddley.
- Character spelling: "Diddley" (two Ds in the middle) with the game spelled "Didley"?
- Name: "Didley Jump" is close to "Doodle Jump". Keep it, or pick one further away?
- Paper style instead of the 16-bit pixel style the other mini games use?
