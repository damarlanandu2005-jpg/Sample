# Ricks Clips road library
124 assets: Roads 17, Road parts 50, Trees and grass 23, Pillars and poles 34. three.js 0.160.0, metres, y up, +x along the road.

- Open_viewer.html : double-click to see everything (one file, no setup).
- ricks_style_kit.js : your approved kit, unchanged.
- sizes.js : all shared road sizes. roadkit.js : road surfaces, stones, kerbs, lines. stage.js : day and night scene. fonts.js : Telugu lettering (Noto Sans Telugu, OFL).
- roads.js, parts.js, trees.js, poles.js : the assets.
- index.html : viewer that loads the separate files (needs a local server, e.g. `npx serve`).
- notes/ : what each agent took from the real photos, the 3 check rounds, and photo links.
- tools/ : still-picture and photo-lookup tools used for checking (Linux paths; optional).

## Use in a film scene
import {ASSETS} from './ricks_style_kit.js'; import './roads.js';
const a = ASSETS.find(a => a.name === 'Two-lane road').build(); scene.add(a.group);
each frame: a.update && a.update(seconds);  night: a.setNight && a.setNight(true);  moving pieces: a.parts

## Joining
- 12 m pieces: next piece at x + 12. 24 m pieces: x + 24. Flyover ramp is 60 m, its high end meets the Flyover deck.
- Two-lane family: two-lane, cement, broken, curves 90/45, T junction (x arms), roundabout arms, bridge, flyover ramp, cross road (z arms).
- Main family: main road, curve 45 main road, cross road (x arms). Lane family: colony lane, mud road, curve 90 colony lane, T junction side arm.
- Highway next to main road: divider and lanes line up, but the highway is 3 m wider on each side.
- Metro pillar in a divider: hide parts.base. Decks in a row: hide parts.pillarStart after the first. Flyover with separate pillars: hide parts.pillars.
- Road parts on a road: hide parts.base, y = 0. Cones, barricades, loose barriers: y = 0.10. Things on a footpath: y = 0.25.
- Bridge and Drain - open go below ground: leave a gap in your ground there.
