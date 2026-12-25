# Notes q - pillars and poles (poles.js, 34 assets)
Photo sheets are refs/q_*.jpg, numbers = photo on the sheet. H = Hyderabad / Telangana photo.
Off-topic sheets, not used: q_messy, q_ironpole, q_pline, q_sig2, q_lamp2, q_mast, q_portal, q_fly3, q_stop, q_goslow, q_div, q_np, q_street, q_sign2, q_blink, q_tl, q_sign3.

## What was taken from photos
- Metro pillar: q_metro 1,4,6,8,9,10 (H), q_metro2 2,11,12 (H), q_track 18 (H). Rounded rectangular shaft, concave flare to a wide cap with lip, form lines, streaks, footing, posters, small blue plate "A 1224". Hazard band: small striped boards in q_metro 8,10; made a full band as asked.
- Metro portal pillar: q_metro2 3 (H), q_track 18 (H). Plain square two-leg frame, beam slightly proud of the legs, haunch.
- Metro deck: q_metro 7, q_metro2 9,10,12 (H), q_track 14,19,22 (H). Curved-web girder, 3 m segment joints, blocks outside the parapet, plinth track, steel masts with cantilevers.
- Flyover pillar / twin: q_fly 14 and q_fly2 2,6,7 (H, small views), q_ta2 1,8,10 (other cities). Hammerhead, bearings, collar rings. Twin type: no clear Hyderabad photo.
- Electric pole cement: q_pole 3,5,10 and q_wires 14 (India), q_sign 24 (Telangana, small). Taper, V arm, stacked brown insulators. Rectangular holes: general knowledge, no clear photo found.
- Messy pole: q_trans 3 (H, Charminar street), q_warn 7 (Andhra), q_wires 16 (Delhi, clearest tangle), q_lightp 15.
- Iron pole: q_pole 2,9,14 (India). Stay wire with egg insulator and yellow guard: general knowledge plus q_trans 8.
- Transformer: q_trans 1,16 (yellow poles, black bands), 12 (tank, drum, bushings, cables), 13. India, not Hyderabad.
- LED lamps: q_sign 6 and q_metro 3 (H), q_lamp 16. Old sodium: q_lightp 9,10. Decorative: q_lamp 13-15, q_lp 1,6. High mast: q_lightp 6, q_fly 1 (H).
- Traffic signal pole / cantilever: q_metro 11 (H, black cantilever), q_sig 3,5,7,13,15 (India). Countdown box: no photo found, general knowledge. Pedestrian: q_metro 2 (H, red standing man). Blinking amber: q_warn 3 (yellow housing, Andhra); solar panel is general knowledge.
- Gantry: q_sign 5,10,13 (H), q_gantry 3,6,8,9. Direction board: q_warn 10 (three stacked green boards, banded posts), q_sign 6,12 (H).
- Kilometre stone: q_km 5 (yellow head, white body), 15 and q_sign 22 (Telugu, black foot).
- No parking: q_prohib 1,12. Speed limit: q_prohib 13 (40). Triangles: q_prohib 10, q_ped 3, q_warnin 3.
- Go slow: board of the sample video; q_prohib 11. Diversion: "TAKE DIVERSION" board in q_metro 11 (H, only small); stand is general knowledge.
- Stop, no entry, U-turn, turn left, speed breaker, street name, bus stop: no usable Hyderabad photo of the exact sign. Used IRC colours and shapes from general knowledge; board build and Telugu/English layout from q_sign 14,17,18,20 (H).

## Round 1 (q_r1a-h) faults -> fixes
- hazard stripes broken at the seam of round pillars -> stripe repeat fitted to the circumference
- rods on the round pillar cut through posters -> removed, collar rings instead
- lamp and cement poles too thin for a phone -> about 20-30 % thicker, bigger heads
- light pools burnt out, lantern glass grey at night -> lower intensity, bulbs not tone-mapped
- all cables black -> some blue, orange, grey; bundle ended in the air -> goes into an iron pipe
- countdown digits dark (merged together) -> own part; lamps hidden by long hoods -> shorter, lighter hoods, brighter lamps
- box covered the CAUTION plate -> moved down; bolts on letters -> moved to edges; rails stuck out behind triangles -> shortened; arrow touched Telugu text -> spacing; STREET No. 5 over the border -> narrower; sandbags looked like stone -> woven sack
## Round 2 (q_r2a-i)
- diversion legs came through the board -> board tilted with the legs; U clamps on the wrong side -> turned round the post; plain backs -> darker rails
- children and walker too small in triangles -> larger; SECUNDERABAD touched km -> spacing
- deck underside too dark -> lighter; lamps looked lit by day -> dull day glass; white backs behind signal heads -> black; pillar streaks stronger
## Round 3 (q_r3a-k, q_join, q_join2, q_join3, q_slow)
- join test: loose cables of two messy poles did not meet -> sag and swing no longer random, now meet (q_join3)
- GO SLOW: printed face turned through its plate when moving -> whole hanger turns
- all assets pictured again at a moving time (t 3.75 / 17.2), signals at t 0.2, 1.2, 7, 9.4, 11, 13.4, 17.2, 27.9; countdown values checked against the 6/2/6 s cycle; decks, poles and a main road test join cleanly
