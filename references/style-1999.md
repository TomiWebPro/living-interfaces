# The 1999 style: one lamp-lit room

A complete look to borrow or to learn from: a study room at the end of the century, seen by night or by day, with one
strange object on a plinth. It is where the rest of this skill was worked out, so it also shows how motion, light and
material come together in one interface.

Open [`examples/1999/index.html`](../examples/1999/index.html) before you read on. It runs from disk. Tokens and print
pieces are in [`1999.css`](../examples/1999/1999.css), the living room is in [`room.js`](../examples/1999/room.js).

Contents: [Fit](#when-it-fits) · [Idea](#first-a-thing-then-an-interface) · [Colour](#colour) · [Type](#type) ·
[Paper and print](#paper-and-print) · [Layout](#layout) · [What lives](#what-lives-in-the-room) ·
[Motion](#motion) · [Making the pictures](#making-the-pictures) · [Cheap tells](#what-gives-it-away) ·
[Checklist](#before-you-call-it-done)

## When it fits

Good for things people visit with some calm: study, reading, journals, archives, museums, portfolios, story games. Poor
for dense dashboards, trading, or anything used in a hurry or in bright sun. If the person has a brand of their own,
keep their colours and type and take only the room, the objects and the motion.

"1999 style" can mean three things: this look, late nineties web (bevels, tiled backgrounds), or Y2K chrome. If nothing
in the request or project tells them apart, show one picture and ask.

## First a thing, then an interface

Do not start with cards and add decoration. Start with a place and an object, and let the interface be printed matter
lying about in it.

- **One room for the whole product.** Same wall, same plinth, same window. Sections do not get backgrounds, they get
  objects.
- **One object per main section, and each is two things at once.** Books stacked into a house. A card catalogue whose
  drawers are stairs. A pencil that is a lighthouse. The second meaning says what the section is for. A plain prop is a
  stock picture, and three meanings are a riddle.
- **Only the object is lit.** Everything else falls off into the dark, or into plaster by day. That gives text its quiet
  ground for free.
- **One quiet impossibility.** Here the rain rises. Nobody announces it. A second one would turn the room into a
  curiosity shop.
- **Something true.** The tower clock tells the real time and the large date is today's. A room that knows the hour is
  a place. A room with a painted clock is a picture.

To find objects for another product, write each section's verb (open, sort, practise, ask, wait), list worn things from
before 2000 that do it, and join one with a building or a landscape.

## Colour

Warm all the way through. No pure black, no pure white, no blue-grey, one accent.

| Role | Night | Day |
|---|---|---|
| Ground | `#1A1815` | `#E8E2D8` |
| Text | `#E6E2DD` | `#2B2723` |
| Text, softer | `#BDB3AA` | `#463F39` |
| Text, faint (14 px and up) | `#9A948E` | `#4C453E` |
| Small capitals | `#BBA893` | `#52463A` |
| Title, top to foot | `#F2ECE2` to `#E2D3B8` | `#3A332C` to `#1F1A16` |
| Rust, filled | `#AE5228` with `#FFFBF4` on it | the same |
| Rust, as text or mark | `#E67A45` | `#843817` |
| Paper and ink | `#EFE5D2`, `#2B2723` | the same |
| Hairline | `#E9DCCD` at 16 % and 32 % | `#2B2723` at 20 % and 40 % |

- **Rust means now**: the current item, the one action, a result. It covers a twentieth of the screen at most. It is
  not a colour for running text.
- **Filled rust and rust text are different values.** The fill is too dark to read on the night ground, and the text
  colour is too light to carry white.
- **Day is not night inverted.** Paper stays the same object in both. The night wall is dark enough for light text, but
  the day wall is a middle tone on which neither light nor soft brown text can be read. Use ink on it, and bring the
  ground up behind the words.
- **Switch between the two at once.** Halfway between them lies mud.

## Type

| Role | Setting |
|---|---|
| Titles, figures, dates | A high-contrast Didone (Bodoni Moda), regular weight, 42 px and up, tight, never bold |
| Reading | A sturdy text serif (Noto Serif), 15 to 18 px, line height 1.6 |
| Small capitals | The text serif, 11 px, weight 600, spaced by 0.18 em. Labels only, never sentences |
| Aside | One word of a title in smaller italics: *the* reading room |

Didone hairlines vanish below about 20 px, so nothing meant for reading is set in it. Contrast of scale does the work
that boxes do elsewhere: a date six times the size of its label needs no frame.

For Chinese and Japanese use a Song or Mincho face (Noto Serif SC or JP) in both roles, at a heavier weight for titles.
Leave out the wide spacing and the italics, which those scripts do not have. Keep ornamental English rare, and hide it
from screen readers.

## Paper and print

| Instead of | Use |
|---|---|
| A primary button | **A ticket**: paper with a punched notch and a rust stub behind a dotted line. The stub starts to tear under the pointer |
| Cards in a grid | **A ledger**: number, name, figure at the end of the line, a hairline between rows |
| A divider | **A broken hairline**: it stops and starts again near both ends, like worn print |
| A text button | **A star line**: four-pointed star, underlined words, two chevrons |
| Navigation chrome | Plain words, and one small rust diamond that rolls to the current one |
| A modal with a frame | A sheet of paper that casts a shadow |

- **No closed frames, no round corners, no tinted tiles.** Group by space, by hairlines, or by lying on the same paper.
- **One paper object per screen.** Paper means "this is for you, now". Three tickets are a pin board.
- **One misprint per screen, on a title only.** Two thin slashes cut clean through the letters. On content it is damage.
- **Only real figures.** An invented serial number or a fake stamp is the quickest way to make all of it theatre set.

## Layout

Two views of the one room, and a camera between them:

- **Cover** (home). The room is the page. The object stands near the middle, the window to its right, words in the two
  quiet corners, the ticket low at the right.
- **Sheet** (everything else). The camera moves until the plinth stands in a strip beside the navigation. The rest is
  plain ground with a ledger on it. Reading never happens on top of the picture.

On a phone the cover keeps the object between title and ticket, and the sheet puts the object in a band above the text.
Move the controls out of the picture into the bar at the bottom: a small label over the bright window measured a contrast
of 1.4.

Leave a third of the cover empty. Emptiness is what makes a room look like one instead of a collage.

## What lives in the room

Four small things at most, each slow and each with a reason:

| What | How |
|---|---|
| Rain | Rises, slants by 0.18, in three depths with different speed, length and strength. Clipped to the panes, so that it is outside |
| Clock | Hands drawn over a face that was rendered without any |
| Lamp | Gives a tenth less in the middle and a quarter less at the rim, every seven or eight seconds. The window is left out, it has its own light |
| The view | Sways by about 1 % with tilt or mouse. Draw the picture 2.6 % too large, so that its edge never shows |

At rest about 20 pictures a second are enough, and only the window and the pool of light need painting. In the specimen,
on a computer drawing without its graphics card, that brought the time between two frames at rest from 67 ms to 17 ms.
More on light in [depth-and-light.md](depth-and-light.md).

## Motion

One object becomes the next, part by part. Each book grows into a drawer from the ground up, the walls close round them,
the roof lies down as the lid, and the one lit window travels to where the next one shines. Write such a list for every
pair before rendering anything ([motion.md](motion.md), *Transform, don't replace*).

| What | When, from the tap |
|---|---|
| Finger down | The object gives way by 1 to 2 % in the next frame |
| Old page out | 0 to 140 ms |
| Diamond in the navigation | 0 to 520 ms, a spring that goes slightly too far |
| Camera | 0 to about 800 ms, a spring that never goes too far |
| Object | 0 to 706 ms, half of it done after about 300, still moving when it lands |
| New page | 380 to 840 ms, back to the cover 100 ms later. It turns in by 9 degrees on a hinge at its edge, nothing slides sideways |
| Landing | 706 to about 1050 ms: squash of 1 to 3 %, one swing back, the lamp a little brighter |

Everything starts on the same beat. The page may be used as soon as it is there, long before the object has landed.

These things are wood, paper, brass and stone. Squash that would suit a cartoon turns them into rubber.

## Making the pictures

The specimen has two stills for each light (1920 × 1080) and one film of 73 frames between them, path-traced from a scene
described in code. Any renderer will do: Blender, a game engine, or your own. What matters more than the tool:

1. **One scene file, one camera, one set of lights** for all objects. Two stills that differ in the wall will flicker.
2. **Keep living things out of the picture**: no hands on the clock, no rain. Note where they belong in pixels.
3. **Night is lit by one warm lamp and a cold window.** Let the edge of the pool fall across the wall, let the shadow of
   the object fall into the pool, and leave the floor nearly black.
4. **Look at a contact sheet first**: every frame small, few samples. Then render once.
5. **Render the film for the part that changes only**, and blend its edges into the stills over 6 to 9 % of its width.
   Frames can be smaller than the stills if you put a little grain back while they run.
6. **First and last frame must equal the stills.** Let the last one give way to the still within 160 ms.
7. **Play it by share of change, not by frame number**, and show the mean of the frames that went by. `placeOf` and
   `Strip.between` in `room.js` do this.
8. **Run it backwards for the way back.** One film serves both directions.

Budget: about 180 to 310 KB for a still and under 1 MB for a film. Load the film after the room is there, and cross-fade
until it has arrived.

No renderer at hand? Draw simple solids on a canvas as [`examples/demo.html`](../examples/demo.html) does, with the same
palette and light. An honest small object that really transforms beats a splendid still that fades. Do not fall back to
photographs or generated pictures that change style from one section to the next.

Read [materials.md](materials.md) before the first full render. Book cloth, brass, terrazzo and plaster are where such a
scene looks either real or like plastic.

## What gives it away

- Sepia over everything. The room is brown because a lamp shines in it, and the window is blue.
- A paper texture behind the whole page. Paper is an object here, and it has edges and a shadow.
- Film scratches, flicker, vignettes, typewriter sounds. They are costume.
- Bodoni at 14 px.
- Ornaments in all four corners.
- Rust on headings, icons and links alike, so that nothing is now.
- An object that only floats up and down.

## Before you call it done

- [ ] With all pictures hidden, the pages still work and look designed.
- [ ] Text on the picture was measured against the pixels behind it, by night and by day: 4.5 at least.
- [ ] One paper object, one misprint and one accent on each screen.
- [ ] Every figure is real, and so is the time on the clock.
- [ ] Tapping twice quickly, and back in the middle, never jumps.
- [ ] With reduced motion nothing moves, and both objects are still there.
- [ ] High contrast settings win over the style.

## Credits

The visual language follows [re1999-design](https://github.com/Wendystar0628/AI-All-Round-Bench/tree/77f0315e89535c2416559132444c9a2b9475d900/topics/%E5%AE%A1%E7%BE%8E%E5%85%A8%E8%83%BD/%E8%AE%BE%E8%AE%A1/re1999-design-skill)
by Wendystar (MIT), a skill well worth having for its templates and its far larger set of page types. This guide is written
in our own words from what we built with it. Details and licences are in [NOTICE.md](../NOTICE.md).

This is a look, not a licence to borrow a world. Invent your own objects, names and texts, and keep characters, logos,
interface art and names of any game out of the work.
