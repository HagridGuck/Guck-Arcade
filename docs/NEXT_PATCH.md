# Next patch list

Change requests from the owner wait here. **Do not build any of them until the owner says it is time to deploy the next patch.**
Then build everything on the list together, add patch notes, open a pull request, and move the finished items out of this file.

## Waiting

### v2.0: new cabinet, Didley Hop
Owner's request: a new mini game on one of the "coming soon" machines, called **Didley Hop**, using Doodle Jump as a reference. It stars Didley (spelled D-I-D-L-E-Y), a character the owner drew by hand, and looks like it is drawn on paper. Stay clear of copyright trouble.

Plan, agreed by the owner:
- Borrow only the basic idea (bounce upward forever, steer left and right, don't fall). Make our own art, platforms, enemies, power-ups, sounds, fonts and screens.
- Our own paper: lined notebook paper with a red margin, coffee stains and margin doodles, not graph paper. Pencil, pen and highlighter look.
- Didley drawn from the owner's picture (`docs/reference/didley.png`), with poses for jumping, falling and getting hit.
- Controls: tilt the phone to steer. Holding the left or right side of the screen also works, and arrow keys on a keyboard. iPhone asks permission before a game can read tilt, so ask with a tap and fall back to holding if refused.
- Token challenges and daily challenges for height reached and similar, with amounts in `arcade/data.js`.
- The usual new-cabinet work: `games/didley-hop/`, its own save for all three slots, backup codes and patch notes.

- The game looks hand-drawn on paper, as an exception to the 16-bit pixel style of the mini games.
- The name is **Didley Hop**.

Drawing notes:
- `docs/reference/didley.png` is the right way up. Reading the drawing:
  - The two tall loops at the top are the eyes.
  - The square in the middle is the body.
  - The two rounded bumps on the upper right are the mouth.
  - The two rounded bumps on the lower right are the arms.
  - The two loops at the bottom are the legs.
