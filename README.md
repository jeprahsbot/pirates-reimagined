# Pirates! Reimagined

An original age-of-sail game that plays in the browser. Sail with real wind, trade, fight broadside to broadside, board and capture ships, build a fleet, and make a name for yourself in the Caribbean of 1717.

**Play it:** https://jeprahsbot.github.io/pirates-reimagined/

- Made for a computer: Chrome is what it has been tested in. There is no phone layout yet.
- The finished game is one file, `index.html`. You can also download it and open it without a connection.
- Captains are saved in your own browser. To move one to another computer, use Menu, then Captains, and save it to a file.
- The guide is in the Menu, and can be searched.

Made with Claude. The art, islands, people and code are its own, and it is not connected with any other pirate game. It uses [Three.js](https://threejs.org) (MIT licence).

## Reading and changing the code

The code is in `src/`. Good places to start:

- `src/tweaks.js`: the numbers that are easiest to play with, in plain words
- `src/sailing.js`: how wind moves a ship
- `src/guns.js`, `src/boarding.js`, `src/foe.js`: fighting, and how other captains think
- `src/ship.js`, `src/sea.js`, `src/land.js`: drawing the ships, the sea and the islands
- `src/finish.js`, `src/water.js`, `src/wakes.js`, `src/skyview.js`, `src/lookbook.js`: the light, the water, the wakes, the clouds and the weathered paint
- `src/band.js`, `src/tunes.js`: the tavern band, and the old tunes it plays
- `src/skin.css` and `art/`: the menus and their pictures
- `src/main.js`: where it all comes together
- `src/page.html`: the page itself, and the words of the guide

To build it yourself you need [Node](https://nodejs.org):

```
npm install
npm run build
```

That writes a new `index.html`, which you open with a double-click.

## Licence

[MIT](LICENSE).
