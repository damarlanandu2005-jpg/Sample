# New assets: INS Kursura interior (LM-012) and TU-142 museum (CT-010)

Copy these files into RICKS_LIBRARY, keeping the folders. Samples, not yet approved.

Assets: LM-011 exterior (new setting `doorsOpen`, default off), LM-012 interior (setting `compartment` 1-7).

```js
import {kursura} from './05_city/kursura_lod.js';
await LIB.load('05_city');
const sub = kursura(LIB, {stage, doorsOpen:true});
scene.add(sub.group);
sub.preload(camerasSampledAlongTheShot);   // optional
sub.update(camera);                        // every frame
```

- Camera farther than 135 m: far version (back to detailed below 120 m).
- Outside and nearer: detailed exterior.
- Inside the hull or in a museum doorway: exterior hidden, only compartments visible through hatches are drawn.
- Passing `stage` turns the sun off inside and restores it outside.
- Compartment order follows the Foxtrot class layout. Fittings are a visual reconstruction from general knowledge of the class, not measured from Kursura.
- Widths, deck height and hatch size are chosen for camera room and are larger than a real submarine.

TU-142: `import {tu142} from "./05_city/tu142_lod.js"` - same calls as the submarine. Cabin inside 140 m far switching; setting `level` near / far / interior.
The geometry was taken over from the museum page. Open_viewer.html is not rebuilt, so it does not list these yet.

## Vizag landmarks, priority 1 (05_city/vizag_landmarks.js), waiting for approval
LM-013 Victory at Sea war memorial, LM-014 Kailasagiri Shiva-Parvati statue, LM-015 Dolphin's Nose lighthouse,
LM-016 Old lighthouse Beach Road, LM-017 Simhachalam temple, LM-018 Stranded ship Tenneti Park, CT-011 Visakhapatnam railway station building.
Each has a far version. Shapes come from the listed sizes and text descriptions; the seven were rebuilt after comparing them by eye with web photos (one or two views each). Sides and backs not seen in those photos are estimated.

05_city/temple_craft.js: carved stone parts (mouldings, pilasters, niches, miniature shrines, pillars, sculpted figures) used by the temple and the memorial's lions. The carving follows South Indian temple practice and is not a copy of Simhachalam's own sculptures.

Reused from the library in these landmarks: PL-013 decorative street lamp, RP-036 footpath railing, TR-007 coconut, TR-011/012 bushes, TR-013 hedge, TR-014 marigold, NT-003 single rock, ST-084 park bench, VH-002 auto, VH-004 hatchback.

## Priority 2: beach and sea
NT-021 Sea with rolling waves (sand depth 0 = open sea), NT-022 Casuarina tree / grove, NT-023 Beach shrubs,
CT-012 Promenade with steps, CT-013 Beach umbrella with seats, CT-014 Snack stall (muri mixture / roasted corn / ice gola),
CT-015 Lifeguard tower, CT-016 Fishing boats on the beach, CT-017 Fishing nets and drying racks.
Reused from the library: water material, wooden boat (nature.js), footpath railing, decorative street lamp, park bench, dustbin,
plastic chair, bush, grass tufts, vegetable basket, wooden crate.

## Smooth detail (trial on the temple)
00_core/smooth_lod.js thins and fills the same meshes with distance (no model swap). Uses meshoptimizer (MIT, see meshopt_LICENSE.md).

# Added later

## Priority 3: ordinary buildings (05_city/vizag_city.js)
CT-018 Shop row with name boards, CT-019 Office block.

## Priority 4: port and industry (05_city/vizag_port.js)
PT-001 Shipping container stack, PT-002 Quay gantry crane, PT-003 Cargo ship, PT-004 Oil storage tanks,
PT-005 Factory shed, PT-006 Warehouse with loading dock, PT-007 Factory chimney, PT-008 Breakwater with beacon, PT-009 Jetty on piles.

## Priority 5: sports, park and other (05_city/vizag_parks.js)
SP-001 Football goal posts, SP-002 Cricket pitch with practice nets, SP-003 Basketball court, SP-004 Stadium stand,
SP-005 Park entrance gate, SP-006 Park fountain, SP-007 Play equipment set, SP-008 Cemetery with graves and wall,
SP-009 Helipad, SP-010 Ropeway pylon and cabin.

## Doors, rooms and stairs
New 00_core/links.js, used by housekit.js, rooms.js, apartments.js, cityfill.js, public.js and othercity.js.
THESE FILES REPLACE FILES ALREADY IN YOUR LIBRARY. Keep a copy of your old library before merging.
Left as they are: AP-002 and AP-003 each have one store room, and PB-005 has one hall, with no way in.
Single display rooms (HP-*, RM-*) have no connection by nature.

## Smooth detail on all assets
Assets showing more than 2% picture difference in the near/far test are kept exactly as built (no smooth detail):
the list is KEEP in 00_core/smooth_lod.js.
The test compared a near and a far distance only, not the distances between.
lock.json, catalogue.json and 05_city/CATALOGUE.md are updated to match.

## Hidden-part skipping (added after the first zip)
- `00_core/seen.js` draws only the parts that can be seen. What can be seen was worked out before and is in `seen/<PREFIX>.js`.
  Use: `reseed(7)`, build once and throw away, `reseed(7)`, build, `await smooth(asset)`, then `makeSeen(asset, renderer, {data})`; call `update(camera)` every frame.
  If the data does not match what was built (`bad`), draw everything.
- Data marked `off` draws everything; `nobox` means the far box shape does not look like the asset, so do not show it.
- SR-001 has no data (too heavy to work out here); draw it as before. Some road, street and ready-scene assets may not match on a given run and then draw everything.
- `ricks_style_kit.js`, `props.js`, `housekit.js`: small change (`calm`) so things built once and kept no longer change the next asset.
