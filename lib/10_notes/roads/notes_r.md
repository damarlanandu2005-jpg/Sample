# Notes - Agent 1 Roads
Photo search: Wikimedia blocked us (rate limit), so most sheets are Flickr. Hyderabad photos were found for flyovers, main roads, old-city streets, a Musi bridge railing, metro/flyover pillars. For the others another Indian road (or, where marked, a foreign one) was used. Off-topic sheets were ignored.
- Highway: r_hwy 1, 2, 6, 11, 12 and r_two2 1, 6-9 (Indian expressways, not Hyderabad; the one Hyderabad ring-road photo we found showed only an underpass). Planted red-soil divider, white edge line, dashed lanes, paved shoulder. W-beam shape, posts and spacer blocks: r_rail 2, 5, 10 (abroad) and an earlier sheet from Thailand (replaced).
- Main road with divider: r_main2 7, 9, 10 and r_main 6 (Hyderabad): black/painted kerb, dusty kerb foot, plain grey asphalt. Tar-edged patch: r_pothole 9.
- Two-lane: r_two 2 (Hyderabad), r_two2 2, r_mud2 3 (India): ragged soil shoulder, short centre dashes, patches.
- Colony lane: r_mud 6, r_lane2 2, 5, 9 (north India / unknown city): worn grey surface, damp patches, gate ramps. Muggu: r_muggu 2, 4, 5, 9 (petal star, own drawing). No clear photo of an open drain was found; drain is from general knowledge.
- Mud road: r_mud3 5, 8, 12, r_mud2 (abroad and India): two dark ruts, grass crown. No Hyderabad photo found.
- Cement road: r_hwy 1, 11 (Indian concrete expressway), r_joint 9, 12 (abroad): joint grid, dark joints. Broom lines from general knowledge.
- Broken road: r_pothole 2, 3, 8, r_pothole2 2, 12 (abroad), r_broken 4 (India, flooded road): ragged rim, gravel ring, brown water. No Hyderabad pothole photo found.
- Curves: r_curve 1, 2 (Indian ghat roads), r_two2 8-11: edge lines, soil shoulder.
- T junction / Cross road: r_main2 10 (Hyderabad signal), r_zebra 6, 7, 9 (India: worn zebra, yellow box), rounded corners. No aerial of a Hyderabad junction found.
- Roundabout: r_round2 1-12 (mostly USA aerials, mirrored to keep-left): splitter islands, flower rings, give-way dashes. Ornament is our own.
- Flyover: r_fly 1, 4, 5, 7, 8, r_main2 7, 11, r_lane 7, 8 (Hyderabad): sloped-face barrier with diagonal stripes, curved box girder, flared pillar, expansion joint. Panel wall: r_ramp 1 (abroad), own leaf pattern.
- Bridge: r_bridge 2 (Hyderabad, posts + three concrete rails), r_cement 2 (painted kerb, footway, blue paint). Stone pitching: no usable photo, general knowledge.
## Round 1 faults -> fixes
Grass blades black on one side -> normals fixed. Cracks drawn over the potholes -> clipped to a ring. Stains and patches too black -> lighter. Footpath side stretched -> own concrete strip. Kerb crash (NaN) at junctions -> fixed. Lotus petals had NaN points -> fixed. Pitching looked like eggs -> squarer, darker stones.
## Round 2 faults -> fixes
One bridge footway dark (shadow error from inverted normals) -> all strips now face outward. Flower heads like balloons -> smaller, more. Arrows hidden by patches and manholes -> moved. Pothole soil same colour as ground -> darker with shaded rim. Straight cut grass edge on mud road -> ragged soil edge. Crack ring spilling on the shoulder -> cut at road edge. Barrier foot brown line (texture wrap) -> fixed.
## Round 3 faults -> fixes
Water mirrored coloured blocks -> own soft sky reflection, dim at night. Puddles too pale -> darker muddy water. Lotus dull brown -> pink petals. Pillar footing smeared -> flat top cap. Broken dotted cement cracks -> thicker.
## Joins (_r_join.js, pictures r_j1..r_j4)
Checked close up: two-lane+cement+broken+curve, main+cross road+two-lane, highway+main, lane+T+mud, two-lane+ramp+deck, bridge+two-lane+roundabout, main+curve 45, lane+curve+mud. Road tops, edge lines, dashes and kerb colours continue.
