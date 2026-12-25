# RICKS LIBRARY: start here
433 finished assets for the Ricks Clips world (Hyderabad style, three.js 0.160.0). **They are already built and approved. Reuse them. Do not remake them.**

## The 6 rules (always)
1. **Search first.** If it exists in the library, use it: `LIB.search('chair')`.
2. **Never change an original asset for one script.** Make the change in that video's own shot file, on the copy that `LIB.make()` gives you (move, hide, open, repaint, add pieces beside it).
3. **A new control** (for example "hide chair") is added as an option that is **off by default**, so the original still looks the same.
4. **Build new only what is missing**, with the library's own materials and builder (`HOW_TO_BUILD_NEW.md`).
5. **Compare.** Put a picture of the new piece beside 2 or 3 similar library assets. Check detail, edges, materials, size and light. If it looks weaker, fix it before using it.
6. **Check and show.** Run `node tools/check.mjs`, then show the user pictures of the first shot and wait for his yes before the full video.

There are no people in this library on purpose. The user's own characters come from his character zip.

## If you are Claude in a new chat, do this
1. Unzip, then read only this page and `MASTER_LIST.md`.
2. Open `CATALOGUE.md` and the picture sheet of the folder you need. Do not read the big code files unless you must edit one asset.
3. Need something? Search first: `LIB.search('temple')`. Then use its code.
4. Not in the list? Change the settings of the nearest asset. Then try joining existing assets. Only then build new, with `HOW_TO_BUILD_NEW.md`.
5. Look at a rendered picture before you say something is good.

## Folders
| folder | what | assets | codes |
|---|---|---|---|
| `00_core` | shared materials, builder, sizes, light and sky. Every part uses it | | |
| `01_roads` | Roads, trees and poles | 124 | PL, RD, RP, TR |
| `02_vehicles` | Vehicles | 61 | VH |
| `03_small_things` | Small things | 102 | ST |
| `04_houses` | Houses and buildings | 80 | AP, HC, HP, HS, RM, SR |
| `05_city` | City places and landmarks | 31 | CT, LM, OC, PB |
| `06_metro` | Metro | 2 | MT |
| `07_nature` | Nature | 20 | NT |
| `08_animals` | Animals | 7 | AN |
| `09_scenes` | Ready scenes | 6 | SC |
| `10_notes` | the original build notes and reference sources | | |
| `tools` | check, picture, film and offline viewer tools | | |

`library.js` = the one door to everything. `codes.js` = fixed codes. `lock.json` = quality lock. `catalogue.json` = all facts for programs.

If this is a part zip, some folders are missing on purpose: `LIB.MISSING` names them. All zips unpack into the same `RICKS_LIBRARY` folder, so parts can be added together. For a film, use the master zip.

## Use
```js
import * as LIB from './library.js';
await LIB.load();                                  // or only LIB.load('04_houses','08_animals')
const car = LIB.make('VH-010');                    // code or name
LIB.place(car, scene, 12, .1, -1.75, 0);           // x, y, z, turn in degrees
const home = LIB.make('House with shop', {floors:3, colour:'yellow'});
```
| control | what it does |
|---|---|
| `a.setNight(true)` | lamps and windows on |
| `a.setOpen(1,'Door')` | opens moving parts, 0 to 1. Names are under "open" in the catalogue. No name = all |
| `a.roll(metres)`, `a.steer(degrees)` | wheels turn for the distance driven, front wheels steer |
| `a.update(seconds)` | movement: animals, trees, flags, water. The same second always gives the same picture |
| `a.showWater(false)` | Boat and Ferry only: hides their own sea |
| `a.colours()`, `a.paint('#old','#new')` | list and change plain body colours, only on this copy |
| `LIB.make(code,settings,{far:true})` | simple version for far away, for assets with settings |
| `LIB.make(code,{},{variant:1})` | another natural look of a tree or thing |
| `LIB.crowd(code,scene,[[x,y,z,deg,size],...])` | many copies, light to draw. They stand still |
| `LIB.measure(a)` | real size, for fitting |

## Fitting rules
- Metres. y is up. Building fronts face +z. Vehicles and animals face +x. Roads run along x.
- Road top y .10. Footpath top y .25. Soil y 0. Vehicles stand at y .1 on a road.
- Two-lane road: 12 m long, edge at z 5.0. Main road with divider: 24 m long, edge at z 10.2. A building's front line = its z + depth/2, and must touch that edge.
- Metro deck: 24 m pieces, rails at z -2 and +2, rail top y 10.416. Metro station length = a multiple of 24.
- River, cliff, waterfall and railway track pieces are 24 m. All numbers: `00_core/sizes.js` and `00_core/house_rules.js`.
- Indian traffic keeps left: vehicles going to +x are on the -z side.

## Improve an original for good (only when the user asks for it)
1. Edit the asset in place, at the file and line shown in the catalogue. **Never make a second copy with a new name.**
2. Keep its code, name, size, front direction and setting names. Old scenes depend on them. You may add settings.
3. Before `00_core` is touched, ask the user. A core change alters every asset.
4. Take a picture before and after: `node tools/shoot.mjs before.jpg VH-003`
5. Run `node tools/check.mjs VH`, then all: `node tools/check.mjs`. It reports lost, broken, simpler or resized assets.
6. If the user approves the change: `node tools/check.mjs --accept VH-003`, and write one line in `CHANGELOG.md`.
7. Give the user the full library zip again with a new version number, never one loose file.

A new asset gets the next free number in `codes.js`. Never renumber.

## Video
`tools/film.mjs` renders a shot file into a film. Copy `09_scenes/example_shot.js`. Render every 40th frame first and look, then the full film.
The user's own film rules are in his skill `ricks-clips-blender-build`. The final render can be done in Blender: export a set with three.js `GLTFExporter` and check materials there, because surface patterns made in code do not travel in GLB files.

## Tools need
Node 18 or newer, `npm install` here (three), plus playwright with Chrome, and ffmpeg for films. In a cloud chat, first check if they are already there.
`Open_viewer.html` opens with a double click and needs nothing.

## Known limits
- `VH-048 Metro coach` is the older train. For the metro use `MT-001 Metro train`.
- Animals have no far version. The metro road scene is heavy: use `{detail:'light'}` on phones.
- `ST` "Water tank" and `HP` "Water tank" share a name, so call them by code.
