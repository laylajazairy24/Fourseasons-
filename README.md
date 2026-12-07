# Read My Cup

An interactive coffee cup reading ritual. CCT360 Final Project: Expressive Interfaces.

**Live site:** _add GitHub Pages link_
**Repository:** _add repo link_

## Concept
In many Arab homes, after a cup of thick, unfiltered coffee, the cup is flipped onto its saucer. Once it dries, someone (usually a grandmother) reads the shapes left by the grounds. This site turns that ritual into an interface. You don't click "next". You have to grind, heat, wait and look, the way the real ritual works. The interface is about slowing down.

## Scenes
| # | Scene | How you move forward |
|---|-------|---------------------|
| 0 | Intro (background on cup reading) | Scroll: text blocks reveal; hover the cup, then click it |
| 1 | Grind | Move the mouse back and forth over the grinder |
| 2 | Brew | Press and hold on the pot; the foam must rise 3 times |
| 3 | Wait | Do nothing for 10 seconds (clicking adds time) |
| 4 | Flip | Click the cup to flip it onto the saucer |
| 5 | Read | Move the mouse around the cup to find 3 hidden shapes |
| 6 | Fortune | Fortune appears line by line; "pour another cup" restarts |

## Features and where they were taught
| Feature | Used for | Class |
|---|---|---|
| `addEventListener` (click, mousemove, mousedown, mouseup, scroll) + `window.onresize` | All interactions | 3, 5, 9 |
| `event.clientX/Y`, `getBoundingClientRect()` + scaling | Mouse position on stretched canvases | 5, 11 |
| `window.scroll` + position check | Intro text reveals | 5 |
| Conditionals, logical operators | Scene logic, heat, distance checks | 5 |
| Arrays, loops, `push`, `splice` | Particles, symbols, random fortunes, pattern grid | 6 |
| `Math.random`, `Math.floor`, `Math.abs`, `Math.min`, `Math.sin` | Randomness, distances, steam wave | 5, 10, 11 |
| `<audio>`: `play`, `pause`, `currentTime`, `volume`, `loop`, `muted` | Sounds + sound toggle | 7, 9 |
| `setTimeout` | Countdown, scene changes, staggered fortune | 9 |
| Canvas: `fillRect`, `strokeRect`, `arc`, `beginPath`, `moveTo`, `lineTo`, `fill`, `stroke`, `clearRect` | All drawings | 10 |
| Canvas: `translate`, `rotate`, `save`, `restore` + loops | Background stars, grinder crank, star symbol | 11 |
| `requestAnimationFrame` | Animation loop (grounds falling, flames, foam, steam) | 11 |
| `createElement`, `appendChild`, `innerHTML`, `className`, `style` | Fortune list, scene switching | 3, 8, 9 |
| CSS transitions + `transform`, flexbox, media query | Scene fades, cup flip, responsive layout | 2, 8 |

## Files
```
index.html    structure of the intro and the 6 scenes
style.css     visual design, transitions, responsive layout
script.js     all interaction logic (commented by section)
sounds/       5 audio files (converted to .mp3)
```

## Roles
This is an individual project. Layla did all of it:
- Concept and research on the cup reading tradition
- Interaction design and scene flow
- Visual design (colour, typography, canvas and CSS drawings)
- All HTML, CSS and JavaScript
- Sound selection, editing and conversion
- Presentation deck and video

## Limitations
- **Made for a mouse.** On phones and tablets, tapping replaces moving and holding (tap the grinder, tap the pot quickly, tap around the cup). It works, but it feels less natural than the mouse version.
- **Simple drawings.** Everything is drawn with rectangles, circles and lines, so the objects are stylised rather than detailed.
- **Random fortunes.** The fortune comes from 3 random shapes, so it isn't based on anything the user does or wishes for.
- **Sound needs a click.** Browsers block audio until the user clicks, so the ritual has to start with a click on the cup.
- **Fonts need internet.** Amiri and Work Sans load from Google Fonts. Offline, the browser uses a default serif and sans-serif font.
- **No saving.** The fortune disappears when you start again or close the page.

## Credits
- Concept, design, code: Layla
- Graphics: all drawn with HTML canvas and CSS (no images)
- Fonts: Amiri, Work Sans (Google Fonts)
- Sounds (Freesound.org):
  - "coffee grind" by juskiddink: https://freesound.org/s/67429/
  - "liquid pouring no ice" by ericlichtenberg: https://freesound.org/s/432350/
  - "coffee makers bubbling" by thenightingale: https://freesound.org/s/244797/
  - "mug clink double" by fossarts: https://freesound.org/s/669929/
  - "oriental middle east south american loop" by oymaldonado: https://freesound.org/s/545155/
- AI use: Claude (Anthropic) was used to help develop the concept and write code. _Edit to match your course's declaration format._
