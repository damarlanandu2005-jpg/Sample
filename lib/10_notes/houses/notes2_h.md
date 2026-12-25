# Notes 2 - house parts and details (letter h)
## Photos looked at
- h2_win: #2 grill with bands of rosettes between bars, shutters standing open; #4 lattice bound at the crossings; #7 diamond lattice; #12 crossed flat iron. (Indian, not Hyderabad.)
- h2_door: #12 door between strips of gridded glass -> door type 'sidelight'; #2-#6 carved frames with beads and rosettes -> carved door; #8 plank shop doors; #7 panel door.
- h2_shop2 (Hyderabad): #11 narrow shutter slats beside a pillar; #4 Telugu kirana board; #1,#3,#5 board lighting, many stickers.
- h2_roof: #1 two-roll Mangalore tiles with a broken row; #7 missing tiles; #9 painted windows; #4 village eave. -> single tiles, slipped and missing ones.
- h2_gate (Telangana): #5 vertical bars, decorated band, curved top, spears; #2, #4.
- Searches for window grill, shutter street and house gate (Bing/Flickr) were off topic. NO photo found for AC, meters, waste pipes, pump, tap, switch box, service wire, exhaust fan, collapsible door: general knowledge.
## Round 1 (details, forwards)
Cloth back side came through the front -> kept apart; clothes flat -> grid with folds, hems, checks. Stains needed no see-through colour: they take the colour of the wall under them and fade into it.
## Round 2 (all parts)
Iron too thin at 5 m -> 11 mm. Meter hinge drawn 9 m away -> removed. AC pipes began in the air -> into the valve box. Gate lamps angular -> round. Old-paint patch looked like a face -> chips now at one edge. Damp over a window, number plate on a pipe -> moved. Board tube threw a shadow over the text -> closer. Sheet roof too white -> greyer. Shaded damp on pink looked red -> browner.
## Round 3 (close, night, open, styles, far)
Showcase furniture poked through the low roofs -> mat and water pot. Stair nosing showed through the side wall -> shorter. Stair grille was still the light version, stars on arcade and stone balcony spiky -> smooth petals. All 40 assets seen in the far version.
## For the builders
- D.* finds wall colour and surface itself: call it AFTER the walls. o.on='#colour' forces a wall colour.
- Extra D: cable (loops, coil), hook{thing:'umbrella'|'bag'}, bell. serviceWire: to:[x,y,z] = end point, len:0 = no street cable. poster kinds: ad school tolet film calendar sticker shubh noparking phone.
- win: new types panelled, glasslouvre; grills flower scroll sunburst diamond (P.WINDOWS, P.GRILLS); ajar 0..1 (wooden shutters stand open by default at q0: ajar:0 closes), mesh:true.
- door: new type sidelight; safety:true iron grill door; sticker:false, threshold:false. P.DOORS.
- sign option {glow:true}: board readable at night (made by a small wrapper around Builder.finish in this file).
- shutter shelves are drawn only if no real room is behind. carvedBalcony{open:true} leaves the back open for your own door and room.
- gate: number:'..', plate:false, track:false. compound glass:true|false (default on plain walls at every third seed).
- car: variant 0-5 or a name, len = space. scooter the same with 5 bikes. pot type 'row' and 'cement'.
