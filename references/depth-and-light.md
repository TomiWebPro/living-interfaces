# Depth and light

Contents: The screen as a window · Reading the tilt · Layers · Light that hangs in the world · Relighting a finished
picture · Breathing · When nothing should run

## The screen as a window

Turn the phone, and the viewer looks into the room from the side. On a desk the mouse takes that part. Everything
follows from one number pair, the position of the eye from −1 to 1, and a true distance for every layer.

- **Sign.** When the phone turns to the left, the eye goes to the right. Get this wrong and the depth turns inside out.
- **The plane that keeps still** is the wall, or whatever carries the text. What stands before it moves against the eye,
  what lies behind it (outside a window) moves with the eye.
- **Amount.** A layer `d` in front of the still plane, seen by an eye at distance `D` from it, goes −eye · d / (D − d).
  Behind the plane `d` is negative (`parallax()` in `scripts/motion.js`). One eye travel for the whole scene, no
  hand-picked speed per layer.
- **Stay small.** In a room 7.5 m deep with 42 cm of eye travel, the main object went 16 px in a 1920 px picture. That
  was plenty.
- **Sway** of the whole picture by about 1 % makes it feel held in the hand. Draw the picture 2 to 3 % too large so
  the edge never shows, and test the corners at full tilt.
- **Things that touch go as one.** Object and plinth share one shift, or the object slides over its own ground. If you
  bend a picture on a mesh, keep the mesh stiff over the object: windows and book spines show a bend at once.

## Reading the tilt

- Use the turns (gyroscope), not the absolute angle. Nobody holds a phone level. Let the goal fade back to the middle
  with a time constant of about 5 s, so whatever pose is held becomes the new straight ahead.
- Stop softly at about 24° (0.42 rad). Ignore turns below about 0.012 rad/s as sensor noise. Drop the first event after
  a pause.
- Without a gyroscope, take the change of the direction of gravity, smoothed.
- Turn the axes with the screen orientation. Test both landscape sides: they differ in sign.
- Follow with a soft spring. A mouse is quick and has to be calmed (stiffness about 60, critically damped), a hand is
  slow and may answer directly (about 190, slightly under-damped).
- **Web:** `devicemotion` needs https. Safari on iOS also needs `DeviceMotionEvent.requestPermission()` in answer to a
  tap. Take the answer "no" quietly. `interval` is in milliseconds by the specification, but not in every browser.
- **iOS native:** put `NSMotionUsageDescription` into Info.plist. Sensor packages warn that the app crashes without it.
- Read only turns, store nothing.

`Gaze` and `watchTilt()` in `scripts/motion.js` contain all of this. Desktop testing with the mouse does not prove the
signs on a phone. Until somebody has held one, say so.

## Layers

- A view through a window needs more depth than the room: five planes from 4 m to 120 m read as a real street. Near
  roofs come out from behind the frame, a tower passes behind the bars, hills hardly move.
- Draw each layer wider than the opening, by the eye travel times its share, or gaps open at the edges.
- With the eye in the middle, the layered version must equal the flat picture it replaced. Make that a test.
- Haze: far layers are paler and closer to the colour of the sky.

## Light that hangs in the world

The lamp hangs in the room. When the viewer turns the device,

- the pool on the wall goes to the other side,
- the shadow of the object leans the other way, and its contact edge stays where the object stands,
- highlights creep over round things,
- moonlight on the floor turns more slowly than the lamp, because it is far away.

Even without a shader, three gradients that share one lamp position do most of it. Before a big transformation starts,
bring the lamp back to its rest position if the frames in between know only that one.

## Relighting a finished picture

To move the light in a rendered or photographed still, measure instead of painting:

1. Render the share of the light that comes from the lamp, once for each of a few lamp positions (middle and the ends of
   its way), and where its shadow falls.
2. In a shader turn the picture back into light (undo the tone curve), change the light, and develop it again.
3. **Divide out the light that leaves and add the light that comes.** Multiplying both ways shows the edge of the old
   shadow and the grain inside it.
4. The rim of a pool needs the size of the lamp. A point source gives an edge that looks cut out. A few sample points
   across the lamp are enough.
5. The "other light" must contain what bounces off the lit wall, or places the lamp leaves go black.
6. With the lamp in the middle the result must be the untouched picture. Make that a test as well.

## Breathing

Ambient light that breathes makes a still scene live. It is noticed when it is missing, not when it is there.

- The lamp *gives less* and comes back: scale the lit part down. Do not lay a glowing layer over the picture, it lifts
  the blacks and looks like fog.
- About 10 % less in the middle of the pool, up to a quarter at the rim, one breath in 7 to 8 s. Vary the depth with a
  second slow wave so that no two breaths are equal. Let the pool wander by a few thousandths of the width.
- Start from the full lamp and fade the breathing in over a second or two.
- Only what the lamp lights breathes. Dark areas and the view outside stay.
- About 15 pictures a second are enough.

## When nothing should run

Reduced motion on, app in the background, scene covered or scrolled away: no sensor, no ticker, no shader, and the light
rests at full strength. Where shaders are missing, show the still. High contrast mode wins over all of this.
