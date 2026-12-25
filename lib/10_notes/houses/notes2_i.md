# Rooms (rooms.js, letter i)
`room(B,{x0,x1,z0,z1,y,h,type,lit,doors,q,style,seed,shop,wall,wall2,floor,floorKind,face,curtain,plain,rise})` returns the fitRoom object. Call it after the outer walls. It uses only 1-2 numbers of B.rnd, so changes here do not shift a building's other random choices.
- doors[].leaf: 'open' 'half' 'closed' 'curtain' 'none' (else chosen). The same door named by both rooms is drawn once. curtain:false = no window curtains, face:'f|b|l|r' = side to look in from, plain:true = no second wall colour, rise = storey height for type 'stair'.
- Kinds ending in '@' (unlit) or '@L' (lit) are inside materials added by this file (clean versions of kit kinds, floors, tiles, printed cloth, picture sheet, soft shadow, sheer cloth). They are drawn by a small addition to Builder.finish. Do NOT use them inside B.leaf.
- i_check.mjs: `node --import ./tools/s_stub.mjs i_check.mjs` builds 2352 rooms (28 types, 7 sizes from 1.2x1.8 to 6x9 m, 5 styles, q 0-2) and looks for errors, NaN and things outside the room. Last run: none. It skips the approved Table lamp, whose box includes its light cone, and it does not test canvas drawing or overlaps.
## Photos
Search gave few usable interiors. Used: i_kirana2 no. 3, 4, 6, 8 (full wall racks, jars on counter, hanging strips); i_kitchen category sheet i_stairs no. 2, 8 (stone platform, wall shelf with steel vessels, cylinder, pink wall); i_bed no. 1, 5 (pink and yellow walls, rows of frames, green curtain, cots); i_hostel no. 1, 2 (toilet, tiles, taps, red bucket); i_old2 no. 2 (arches, chandeliers of Chowmahalla). NO usable photo found for: Hyderabad living room, hostel room, village inside, tailor, pooja room: built from general knowledge.
## Round 1 (i_t1-3, i_e1, i_e2)
curtains hid the room, flat folds, loud checks -> narrower, shaded folds; tube light dark at night -> glowing tube; same colours for seeds -> type mixed in; blue tiles in hut -> mud/oxide floor; cream panels on green doors -> darker same colour; TV black -> picture on.
Plants, stairs, dining chairs, stools outside small rooms -> fixed.
## Round 2 (i_s1, i_r2, i_a1-3)
white lower curtain blocked the view -> see-through and shorter; one floor pattern crashed in the browser (bad colour code) -> fixed; bed missing in small bedrooms -> bed placed first; tiffin walls bare -> tiles, shelves, pictures.
## Round 3 (i_b1-3, i_c1-2, i_block)
large rooms half empty -> second sitting place and more furniture; hot spot on red floor -> less gloss; tailor without machine -> machine first; upper-floor rooms bare -> pictures and clock; closed lit rooms dull at night -> brighter.
