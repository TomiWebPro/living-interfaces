# Materials that do not look like plastic

For rendered stills, shaders, canvas and CSS alike. The rules come from two rounds with a strict texture reviewer who
looked at close-ups. Scores rose from 5.5 to 7 of 10 between the rounds, mostly through the first five points.

## What gives plastic away

1. **One grain over everything.** Equal specks in equal strength on cloth, wood, brass and sand turn all of them into
   flocked paper. Make grain multiplicative, strongest in the midtones, almost gone in the darks, and give each
   material its own size and direction.
2. **No true darks, no bright points.** Too much fill light. Cut it, strengthen the main light, deepen the contact
   shadows, and let a few highlights come close to white. Roll highlights off so that they keep their colour.
3. **Metal without reflections.** Uniform ochre is paint. Brass is recognised by dark and bright side by side, so give
   it a dark card and a bright strip to reflect, even if neither exists in the scene. Roughness 0.2 to 0.35 with
   smudges, brown in the corners, brighter at worn edges.
4. **Even wear.** Real wear sits on edges and where hands go, varies in size by a factor of ten, and leaves the middle
   alone. Chips need a thin shadowed lip.
5. **Relief at grazing angles.** Bumps that keep their full height where a surface is seen or lit from the side glitter
   and produce pepper noise. Fade the relief with the angle.
6. **Patterns that repeat.** Same veneer offset on each drawer, closed procedural loops in stone, all streaks in one
   direction. Give each part its own offset and rotation. Mix many small stones with a few large ones.
7. **Freckles on lamps.** Things that emit light have no dirt texture. They have a brighter centre that falls off.
8. **Straight clean highlights** along an edge. Break them, wobble them, or widen them.
9. **Colours too pure.** Lower the saturation of large areas and let the light bring colour in.

## Material by material

| Material | What makes it read |
|---|---|
| Wood | Grain along the part, sharp pores, wax sheen at roughness 0.3 to 0.4, rubbed edges |
| Book cloth | A two-way weave, faded and frayed corners, darker joints |
| Gold leaf | One highlight that runs unbroken for part of an edge, dull brown where worn. Small bright dots read as glitter |
| Enamel, lacquer | Clear coat at roughness 0.1, one narrow streak, two or three dark chips at the rim |
| Glass | Almost no colour, slightly green thick rims, one long soft window reflection, clean shadows |
| Sand | Fully rough, 10 to 15 % variation in colour, a sharp cone. The reflection sits on the glass, not on the sand |
| Stone | Angular pieces of many sizes, some real pits with a shaded rim, an irregular top edge |
| Plaster wall | Broad irregular trowel marks, brightness that falls off across the wall |
| Varnished floor | A faint stretched reflection, boards that differ in tone, gaps of uneven width |

## In CSS and canvas

You cannot trace light there, but the same rules hold:

- Give each surface a gradient that follows the *one* light of the scene, and put a thin bright line on the edge that
  faces the light and a darker one on the edge that turns away.
- Contact shadow (tight, dark) and cast shadow (wide, soft, leaning away from the light) are two shadows.
- Lay noise over the picture with `overlay` or `soft-light` at a few per cent, not as white specks. Banding in dark
  gradients goes away with it too.
- Tint shadows with the colour of the surroundings. Pure black on a coloured ground looks pasted.

## How to judge it

- Look at crops at 100 %, never only at the whole picture scaled down. Judge each material in a crop that does not show
  the shape: does it still read as brass?
- Look at every variant. The day version was two points weaker than the night version although both used the same
  textures. Darkness hides faults.
- When noise will not go away, render the part once without relief. If it is clean then, more samples will not help and
  the relief is the cause.
- Keep a list of what is already right and must not be touched. Improvements like to break it.
- Compare old and new renderers or settings in numbers (mean difference, colour bias) before trusting them with a long
  job.
