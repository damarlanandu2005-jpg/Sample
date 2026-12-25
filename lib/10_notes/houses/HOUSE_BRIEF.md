# House and apartment library - brief for every agent
Work in /home/claude/lib. You write ONE file, your own, plus notes_<letter>.md. Do not edit any other file (tell me in your report if a shared file has a fault; if it blocks you, work around it in your own file). No sub-agents. No video.

## Read first, completely
ricks_style_kit.js (approved look, never change) , house_rules.js (HR sizes, STYLE, PALETTE, names), housekit.js (Builder: wall/shell with openings, box, plate, lathe, cyl, pipe, quad, slab, room, leaf, bulb, sign, archCurve; house(), common(), set.*), _hdemo.js (small worked example). sizes.js holds road sizes. Look at /home/claude/ref/big.png = frames of the approved sample video: saturated toy walls, chunky white window frames, red-orange sills, soft rounded edges, blue glossy panes, roller shutters, navy Telugu boards, striped awnings. Match that. (The ball trees and the car are not yours.)

## Real photos FIRST (the client's most important rule)
python3 tools/refs.py <letter>_<name> "<words>" [count] [--bing] -> refs/<name>.jpg, then Read it. Search is loose: be specific, try again, use Wikimedia categories "cat:..." ("cat:Houses in India", "cat:Havelis in Hyderabad, India", "cat:Buildings in Hyderabad, India", "cat:Villages in Telangana", "cat:Apartment buildings in India", ...). Hyderabad/Telangana first, other Indian cities as fallback. In notes_<letter>.md write per asset: sheet + photo number, what you took from it; say honestly when no local photo was found. Photos are for looking only.

## Hard rules
- Real metres, HR numbers, front faces +z, group centred on the PLOT, plot ground y 0. Compound walls, plinths, steps, gate posts go down to HR.BELOW. Nothing sticks out over the plot line except roof eaves, sunshades and balconies above 2.5 m (max .6 m).
- Depth in everything: openings set in, frames, sills, sunshades with real thickness, slab edges, bands. No bare flat wall wider than 4 m without a window, pipe, band, vent, meter, stain or crack. No flat colours. Nothing floating, sunk or z-fighting; no holes to look through; the inside of a parapet, the roof, the back and the sides must be finished as well as the front.
- Everything visible goes through Builder calls so it merges: use existing kinds, do not add materials. Moving things only with B.leaf. Use B.rnd / B.pick for variety, never Math.random or kit rnd.
- Triangles (printed by the tool as "tris"): small house < 15,000; apartment < 40,000 at its DEFAULT and at its largest setting; far version < 6 % of near and < 1,500 (high-rise < 2,500). "meshes" < 45. Save triangles: B.box(..., {no:'-z -y'}) hides unseen faces, r:0 for tiny things, 4-5 sided pipes, few lathe sides, simpler parts on high floors (pass q:1).
- Far version: B.far is true: no leaves, no small things, every opening one or two flat quads at z .02, colours and silhouette the same.
- Night: some windows glow (B.room / panes 'paneW','paneC' chosen by the same `lit` value), porch/gate/stair lamps with B.bulb.
- Settings must really change the building: floors, width, depth, colour, style, seed must all give a correct, different looking result across their whole range. Different seeds change window types, additions on the roof, clothes, plants-pots, colours of second bands, stains, positions.
- Telugu text must be natural and correct; invented names only, no real brands.

## Pictures and 3 rounds
tools/shooth <file.js> <letter>_<out> --only "..." --sides [--both] [--night] [--set "floors=3,style=islamic;..."] [--open .7] [--far] [--views "az,el,zoom,tx,ty,tz;.."] [--man x,y,z] (see top of tools/shooth.mjs) -> shots/<out>.jpg, then Read it. In each of rounds 1, 2, 3 and for every asset: front, side, corner and back, by day and by night, plus one close view at eye height; plus other settings (each style, smallest and largest size) and doors open at least once; far version at least once. Compare with the photo sheet and the video frame, list faults, fix, picture again. Keep sheets under about 2200 px so you can see details. Write per round: faults -> fixes. Be a hard critic: this client rejects flat, empty, lazy work.
Finish with a report under 300 words: assets, triangles near/far, what is still weak, anything I must know. Do not claim what you did not look at.

## PARTS INTERFACE (house_parts.js, letter h). Agent 1 implements exactly these; Agents 2-4 build ONLY with these (plus plain B.shell/B.wall/B.slab/B.box for masses). `import * as P from './house_parts.js'`
Shared options object o: {style, c (palette, default B.s.c), q (0 best near the ground, 1 light for floors 2 and up; default by B.floor>=2)}. All sizes in metres. Unless noted a part's origin is given by x,y,z,ry in o and it faces +z.
### Openings: return an object for the ops lists of B.wall / B.shell
P.win(s,{y=HR.SILL,w=1.2,h=1.2,type,grill,shade,sill,lit,curtain,ac,...o}) type 'sliding'|'casement'|'louvre'|'arched'|'small'|'french'|'fixed'|'jharokha-frame' ; grill 'bars'|'flower'|'jali'|'box'|'none' ; shade 'box'|'slab'|'moulded'|'bracket'|'none' (defaults from STYLE)
P.vent(s,{y=1.65,w=.6,h=.45}) louvred bathroom vent
P.door(s,{y=0,w=1.1,h=2.1,type,shade,steps=0,lamp,lit,toran}) type 'flush'|'panel'|'double'|'carved'|'plank'|'sheet'|'glass'(balcony)|'lift'|'collapsible'
P.shutter(s,{w=2.7,h=2.4,y=0,board:[telugu,english],awning:true|false,goods:true,open0}) shop front with roller shutter, inside shelves with goods, name board, optional striped awning
P.garage(s,{w,h}) , P.opening(s,{y,w,h,arch,rev}) plain open hole with lined sides
### Pieces: P.name(B,o)
pillar{x,z,y0,y1,size=.3,type:'square'|'round'|'fluted'|'wood'|'stone'} ; beam{x0,z0,x1,z1,y,w,h} ; arcade{x,y,z,ry,w,h,n,arch,col} row of n arches on columns
balcony{x,y,z,ry,w,d=1.2,rail,sides=true,plants,clothes,roof} (y = floor level, back edge at z, hangs towards +z) ; carvedBalcony{x,y,z,ry,w,d=1,h=2.6} closed wooden/stone jharokha with brackets, arches and roof
railing{pts:[[x,z],...],y,h=1.05,type:'steel'|'glass'|'pipe'|'baluster'|'carved'|'wood'|'wall'|'grille'} ; parapet{pts,y,h=1,type:'plain'|'jali'|'baluster'|'arcade'|'slit',closed=true} (pts go round like B.shell)
stairDogleg{x,y,z,ry,w=2.4,d=3.6,rise=3.0,rail} two flights in a box w x d, rises from front to landing at the back and returns ; stairStraight{x,y,z,ry,rise,w=1.05,rail,solid} climbs towards -z starting at z ; steps{x,y,z,ry,n,w} plinth steps, top at y, coming out towards +z ; stairHead{x,y,z,ry,w,d,h=2.4} roof stair room with door ; 
roofFlat{pts,y,over=.3} slab with rounded edge and roof surface ; roofTile{x,y,z,ry,w,d,rise,type:'gable'|'hip'|'lean',over=.5,kind:'tile'|'sheet'|'thatch'} y = wall top, ridge along x, gable walls included ; 
sunshade{x,y,z,ry,w,d=.6,type} ; awning{x,y,z,ry,w,d=1.1,cols} ; pergola{x,y,z,ry,w,d,h}
compound{pts:[[x,z],...],h=1.5,type:'plain'|'capped'|'pillared'|'mud'|'brick',gate:{side:0,s,w,kind},small:{side,s}} compound wall along plot corners (front-left, front-right, back-right, back-left) with gate openings filled by gate ; gate{x,y,z,ry,w=3,h=1.8,type:'modern'|'sheet'|'wrought'|'wood'} two leaves, pillars with lamps ; 
sitLedge{x,y,z,ry,w,d=.6,h=.5} (arugu) ; tulasi{x,y,z} ; pot{x,y,z,type,plant} ; creeper{x,y,z,ry,w,h}
### Fittings
tank{x,y,z,type:'plastic'|'cement'|'steel',size=1} on stand ; ac{x,y,z,ry} outdoor unit on bracket ; pipes{x,z,ry,y0,y1,n=2} rain and waste pipes with clamps on a wall ; meters{x,y,z,ry,n=1} ; clothes{x,y,z,ry,w} line or stand with clothes, swaying via B.anim NOT needed ; solar{x,y,z,ry,nx,ny} tilted panels ; solarHeater{x,y,z,ry} ; nameBoard{x,y,z,ry,w,h,text:[te,en],type:'plate'|'granite'|'board'|'big'} ; dish{x,y,z,ry} ; wallLamp{x,y,z,ry} ; tubeLight{x,y,z,ry} ; drain{x,z,ry,w} ; washStone{x,y,z,ry} ; bench ; cot ; bicycle{x,y,z,ry} ; car{x,y,z,ry,col} simple parked car < 900 tris ; scooter{x,y,z,ry,col} < 700 tris ; scaffold{x,y,z,ry,w,h} bamboo ; bricks{x,y,z,n} pile ; sand{x,y,z,r} ; rebar{x,y,z,n,h} column starter bars ; watchRoom{x,y,z,ry} watchman cabin with window, chair, lamp ; boom{x,y,z,ry,w=4} lifting arm (Gate leaf) ; liftLobby{x,y,z,ry} lift door in a clad frame
When Agent 1 is finished the file PARTS_READY exists. Parts must then stay compatible.
