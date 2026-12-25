# How to build a new asset in the same style
Search first. If it truly does not exist, use the builder: it already has the approved surfaces, edges, dirt and light.

## Smallest example
```js
import {set} from '../00_core/housekit.js';
import {thing} from '../00_core/kitx.js';
import * as P from '../04_houses/house_parts.js';
thing('Ticket booth','City places',{colour:set.colour('yellow'),width:set.num('Width, m',2,6,.3,3)},(B,s,X)=>{
  B.box('plaster',s.c.wall, 0,1.5,0, s.width,3,2.4);          // material, colour, centre x y z, size x y z
  P.sunshade(B,{x:0,y:2.4,z:1.2,w:s.width});                  // reuse ready parts
  B.prop('Park bench',0,0,2.2,0);                             // reuse ready assets: name, x, y, z, turn (radians)
  return{info:'Small booth',plot:[s.width,2.4],view:{az:32,el:12,zoom:1}}});
```
Put it in the folder of its kind, add the category to `KIND` in `library.js` if it is new, add the next code to `codes.js`, then run `node tools/check.mjs --accept CODE`.

## Quality rules
- Look at real photos first. Real sizes. Every object with its real parts, not a plain box with a colour.
- Openings have depth, frames and sills. Edges are softly rounded. No bare wall wider than 4 m. Finish the back, sides, roof and underside too.
- Nothing floats, sinks or flickers. Look at it close, from the front, from behind, and at night.
- Variety comes from `B.rnd()` and `B.pick([...])`, never `Math.random()`, so that a film frame never changes.
- Animals and other soft bodies: `00_core/sculpt.js` (`Clay`): one skin, bones, eyes and lids. `08_animals/animals.js` shows how.

## Materials (first word of every B call)
plaster, cement, mud, brick, stone, thatch, tile, sheet, wood, floor, clad, metal, steel, plastic, cloth, leaf. Also `clear`, `pane` (window glass) and `bulb` (glows at night).

## Builder calls (`00_core/housekit.js`, each has a comment there)
`box(kind,colour,x,y,z,w,h,d,{r})`, `cyl`, `lathe` (turned shape), `pipe` (through points), `plate` (cut outline), `quad`, `tri`, `slab`, `wall` and `shell` (walls with openings), `room` (room seen through an opening), `leaf` (moving part), `bulb`, `sign` (painted board), `prop` (any asset), `at(x,y,z,turn,()=>{...})` (draw inside a moved frame), `rnd`, `pick`.
With `thing()`: `X.add(mesh)`, `X.update(t=>...)`, `X.night(on=>...)`, `X.far`.

## Ready house parts (`04_houses/house_parts.js`)
Call as `P.name(B,{x,y,z,ry,...options})`. Windows, doors and shutters go into the opening list of a wall: `P.win(s,{...})`.
Window types: sliding, casement, louvre, arched, small, french, fixed, jharokha-frame, panelled, glasslouvre.
Door types: flush, panel, double, carved, plank, sheet, glass, collapsible, lift, sidelight.
Grill types: bars, flower, scroll, sunburst, diamond, jali, box, none.

- `sunshade` options: closed, d, kind, noBack, t, type, w, z
- `win` options: ac, ajar, arch, grill, h, lit, mesh, shade, sill, type, w, y
- `vent` options: col, h, m, q, w, y
- `door` options: arch, col, h, lamp, lit, safety, safetyCol, safetyGrill, shade, sill, steps, sticker, threshold, toran, type, w, y
- `shutter` options: awning, awningD, board, boardCol, col, cols, goods, h, lit, open0, stickers, w, y
- `garage` options: col, h, lit, w, y
- `opening` options: arch, col, h, rev, trim, w, y
- `awning` options: cols, d, w
- `pillar` options: col, ry, size, type, x, y0, y1, z
- `beam` options: col, h, kind, w, x0, x1, y, z0, z1
- `arcade` options: arch, col, column, h, n, sheared, w
- `railing` options: closed, h, pts, type, y
- `parapet` options: closed, col, h, inside, kind, pts, type, y
- `balcony` options: ac, brackets, clothes, d, edge, lampUnder, plants, rail, railCol, roof, sides, style, w
- `carvedBalcony` options: col, d, h, open, roofKind, w, wood
- `stairDogleg` options: d, outer, rail, rise, style, w, wall
- `stairStraight` options: below, rail, rise, sides, solid, style, tread, w
- `steps` options: col, kind, n, tread, w
- `stairHead` options: col, d, door, h, style, w
- `roofFlat` options: band, col, kind, over, pts, t, top, y
- `roofTile` options: col, d, kind, novent, over, rise, sheetCol, type, w, wallKind
- `pergola` options: d, h, w
- `gate` options: h, lamps, number, plate, post, posts, track, type, w, y
- `compound` options: col, gate, glass, h, pts, rail, skip, small, style, type
- `sitLedge` options: col, d, h, inside, kind, lit, w
- `pot` options: ry, scale, size, type, variant, x, y, z
- `tulasi` 
- `creeper` options: w
- `tank` options: col, iron, size, stand, type
- `ac` options: stain
- `pipes` options: col, n, ry, x, y0, y1, z
- `meters` options: i, maxH, n, q, ropeCol, sag, uv, v, y, zz
- `clothes` options: fill, line, maxH, w
- `solar` options: nx, ny
- `solarHeater` 
- `nameBoard` options: bg, fg, h, text, type, w
- `dish` 
- `wallLamp` options: light
- `tubeLight` 
- `drain` options: ry, w, x, y, z
- `washStone` 
- `bench` 
- `cot` 
- `car` options: col, len
- `scooter` 
- `bicycle` 
- `bricks` options: n, tools
- `sand` options: col, r, tools
- `scaffold` options: h, w
- `rebar` options: h, n, size
- `watchRoom` options: col, d, style, w
- `boom` options: w
- `liftLobby` options: floorNo, h, kind2, on, w

## Parts for big buildings (`05_city`)
- `storeys` options: F, back, band, bay, bayD, col, custom, front, group, kind, over, parapet, pcol, ph, rear, roof, roofCol, rooms, sideWin, sill, types, win, y0
- `flag` 
- `dome` options: col, drum, drumCol, fin, kind, moon, n, petals, ribs, trim
- `minaret` options: balconies, col, dome, first, moon, n, ribs, trim, y0
- `gopuram` options: base, d, kalas, set, stone, tiers, w
- `box` 
- `rectP` 
- `plot` options: gate, h, joints, pave, small, type, wall
- `rowRooms` options: doors, in0, in1, lit
- `curtainWall` options: band, bandCol, frame, glass, h, kind, lit, w
- `stall` 
- `railTrack` 

## Road helpers (`00_core/roadkit.js`)
- `surf` 
- `paint` 
- `line` 
- `straight` 
- `arc` 
- `P` 
- `sweep` options: caps, dz, flat, holes, keepSide, s0, s1, shade, step, y
- `area` options: holes, y
- `mark` options: col, dash, s0, s1, start, step, w, wear, y, yf
- `stencil` options: col, holes, wear, y
- `tracks` 
- `kerb` options: bot, cols, s0, s1, top, w, yf
- `stones` options: cols, r
- `stonesAlong` 
- `dust` options: step
- `crack` 
- `roadTop` 
- `shoulder` options: creep, kind, stones
- `footpath` options: kind
- `median` options: crown
- `mergeStatic` options: castShadow, children, geometry, isInstancedMesh, isMesh, material, matrixWorld, parent, position, quaternion, scale
