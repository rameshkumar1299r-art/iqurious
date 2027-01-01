export default String.raw`
@ Box girder bridge | box beam bridge, hollow girder
about a bridge deck carried by hollow box beams
words box girder, deck, pier, abutment, span, bearing
box sky pale flat: 0 0 160 76 0
box water flat: 0 76 160 14 0
box stone: 6 32 14 52 0
box concrete: 6 26 116 5 0
box steel: 14 31 104 9 0
line iron w.6 x6 18,0: 22 31, 22 40
box stone: 62 42 10 42 1
box stone light: 56 40 22 4 1
box iron x2 10,0: 58 39 6 2 0
box iron: 13 39.6 8 2 0
box grey dark: 6 24 116 2 0
line grey w.8: 6 20, 122 20
line grey w.8 x14 8.8,0: 7 20, 7 24
{ slide4
box red: 30 16 14 6 2
ball ink: 33.5 22.6 1.8
ball ink: 40.5 22.6 1.8
}
poly concrete: 128 30, 156 30, 156 36, 150 36, 146 66, 138 66, 134 36, 128 36
box ink flat: 139.5 40 5 22 1.5
box grey dark: 128 28 28 2 0
flow white w.6 slow: 0 82, 60 83, 160 81
= Road deck: 90 25
= Box girder: 100 36
= Pier: 67 66
= Bearing: 61 40
= Abutment: 12 60
= Hollow cell, cut open: 142 52
= Top flange: 152 33

@ Cable-stayed bridge | cable stayed
about straight cables running from tall towers to the deck
words cable stayed, pylon, deck, stay cable, span
box sky pale flat: 0 0 160 70 0
box water flat: 0 70 160 20 0
line steel w.7: 45 12, 40 58
line steel w.7: 45 17, 35 58
line steel w.7: 45 22, 30 58
line steel w.7: 45 27, 25 58
line steel w.7: 45 32, 20 58
line steel w.7: 45 37, 15 58
line steel w.7: 45 12, 50 58
line steel w.7: 45 17, 56 58
line steel w.7: 45 22, 62 58
line steel w.7: 45 27, 68 58
line steel w.7: 45 32, 74 58
line steel w.7: 45 37, 80 58
line steel w.7: 115 12, 110 58
line steel w.7: 115 17, 104 58
line steel w.7: 115 22, 98 58
line steel w.7: 115 27, 92 58
line steel w.7: 115 32, 86 58
line steel w.7: 115 12, 120 58
line steel w.7: 115 17, 125 58
line steel w.7: 115 22, 130 58
line steel w.7: 115 27, 135 58
line steel w.7: 115 32, 140 58
line steel w.7: 115 37, 145 58
box stone light mirror80: 43 5 5 73 1
box stone mirror80: 36 75 19 7 1
box concrete: 4 58 152 4 0
box stone: 0 56 6 24 0
box stone: 154 56 6 24 0
{ slide5
box blue: 68 52 10 4 1.5
ball ink: 70.5 57 1.4
ball ink: 75.5 57 1.4
}
flow white w.6 slow: 0 86, 80 87, 160 85
= Pylon (tower): 45 8
= Stay cables: 68 42
= Deck: 96 60
= Main span: 80 68
= Side span: 22 62
= Foundation: 115 79
= Abutment: 157 70

@ Masonry arch | arch parts, keystone voussoir
about wedge shaped stones that hold each other up
words arch, keystone, voussoir, springer, abutment, span, rise
box grass flat: 0 82 160 8 0
box stone dark mirror80: 14 50 32 34 0
line rock w.5 x3 0,8: 14 58, 46 58
svg sand: M46 56 A34 34 0 0 1 114 56 L104 56 A24 24 0 0 0 56 56 Z
line brown w.8: 56 56, 46 56
line brown w.8: 59.2 44, 50.6 39
line brown w.8: 68 35.2, 63 26.6
line brown w.8: 74.6 32.6, 72 23
line brown w.8: 85.4 32.6, 88 23
line brown w.8: 92 35.2, 97 26.6
line brown w.8: 100.8 44, 109.4 39
line brown w.8: 104 56, 114 56
svg brick: M74.6 32.8 Q80 31 85.4 32.8 L88 23 Q80 20.6 72 23 Z
box stone mirror80: 40 56 17 5 0
arrow red w1.6: 80 6, 80 19
arrow red w1.6 mirror80: 56 42, 38 68
size ink "span": 56 76 104 76
size ink "rise": 124 56 124 32
line grey w.5 dash: 56 56, 124 56
line grey w.5 dash: 80 32, 124 32
= Keystone: 80 27
= Voussoir (wedge stone): 66 32
= Springer: 51 52
= Impost: 45 58.5
= Abutment: 28 70
= Load: 80 10
= Thrust: 116 54

@ Truss bridge | pratt truss, truss girder
about triangles that carry a load as push and pull
words truss, chord, diagonal, compression, tension, joint
box sky pale flat: 0 0 160 76 0
box water flat: 0 76 160 14 0
box stone: 4 58 18 28 0
box stone: 138 58 18 28 0
tube red w3: 14 58, 32 24
tube red w3: 32 24, 128 24
tube red w3: 128 24, 146 58
tube blue w2.6: 14 58, 146 58
tube blue w1.8: 32 24, 32 58
tube red w1.8 x4 24,0: 56 24, 56 58
tube blue w1.8 x2 24,0: 32 24, 56 58
tube blue w1.8 x2 -24,0: 128 24, 104 58
ball steel x5 24,0: 32 24 2.4
ball steel x7 22,0: 14 58 2.4
box grey dark: 4 61 152 3.4 0
arrow ink w2: 92 38, 92 56
box grey: 14 59 6 3 0
box grey: 140 59 6 3 0
= Top chord (squeezed): 68 24
= Bottom chord (stretched): 92 58
= Diagonal: 44 41
= Vertical: 104 36
= Joint: 56 24
= End post: 22 43
= Load: 92 42
= Deck: 116 62.5

@ I-beam | steel beam section, universal beam
about a beam shape that puts metal far from the middle
words flange, web, neutral axis, bending, compression, tension
svg steel light: M14 18 L42 8 L60 8 L32 18 Z
svg steel: M32 18 L60 8 L60 14 L32 24 Z
svg steel dark: M26 24 L54 14 L54 64 L26 74 Z
box steel: 14 18 18 6 0
box steel: 20 24 6 50 0
svg steel light: M14 74 L32 74 L60 64 L54 64 L26 74 Z
box steel: 14 74 18 6 0
svg steel: M32 74 L60 64 L60 70 L32 80 Z
line grey w.6 dash: 4 49, 64 49
curve steel w8: 80 40, 115 52, 150 40
curve red w1.6: 80 36, 115 48, 150 36
curve blue w1.6: 80 44, 115 56, 150 44
line grey w.6 dash: 82 40.8, 100 46, 115 48.4, 130 46, 148 40.8
poly stone: 80 45, 74 62, 86 62
poly stone: 150 45, 144 62, 156 62
arrow ink w2.4: 115 24, 115 42
arrow red w1.2: 92 34, 104 39
arrow red w1.2: 138 34, 126 39
arrow blue w1.2: 104 62, 92 57
arrow blue w1.2: 126 62, 138 57
= Top flange: 23 21
= Web: 23 50
= Bottom flange: 23 77
= Neutral axis: 60 49
= Load: 115 26
= Squeezed face: 130 45
= Stretched face: 115 56

@ Reinforced concrete beam | rcc beam, rebar
about steel bars placed where concrete is pulled
words concrete, rebar, stirrup, cover, tension, compression
box concrete light: 8 22 104 36 0
dots grey: 34 40 14 30 .5 14
dots grey: 84 40 14 30 .5 14
line iron w.8 x10 10,0: 16 28, 16 52
tube brown w2.4: 12 52, 108 52
tube brown w1.4: 12 28, 108 28
curve rock w.6: 52 58, 53 52, 51 46
curve rock w.6: 62 58, 61 50, 63 42
curve rock w.6: 72 58, 73 53, 71 48
poly stone: 14 58, 8 72, 20 72
poly stone: 106 58, 100 72, 112 72
arrow ink w2.4 x3 14,0: 46 6, 46 20
arrow red w1.6: 30 33, 54 33
arrow red w1.6: 90 33, 66 33
arrow blue w1.6: 54 65, 34 65
arrow blue w1.6: 66 65, 86 65
box concrete light: 126 22 26 36 0
dots grey: 139 40 9 16 .5 14
box iron open w1: 130 26 18 28 2
ball brown x3 6,0: 133 50 2.2
ball brown x2 12,0: 133 29.6 1.6
= Concrete: 20 40
= Main bars (tension): 40 52
= Top bars: 100 28
= Stirrup: 76 40
= Fine cracks: 62 56
= Cover (cut across): 150 56
= Load: 60 8

@ Foundation types | footings, pile foundation
about ways of spreading a building's weight into ground
words footing, raft, pile, bedrock, settlement, bearing
box sky pale flat: 0 0 160 28 0
box soil flat: 0 28 160 32 0
box sand dark flat: 0 60 160 16 0
box rock flat: 0 76 160 14 0
box brick light: 16 8 18 30 0
box concrete: 22 38 6 8 0
poly concrete: 12 46, 38 46, 38 52, 12 52
box brick light: 56 8 44 30 0
box concrete: 52 38 52 7 0
line iron w.6: 54 43, 102 43
box brick light: 118 8 30 30 0
box concrete: 114 36 38 7 1
box concrete x3 13,0: 117 43 5 36 1
arrow ink w1.4: 25 14, 25 34
arrow ink w1.4 x3 14,0: 64 14, 64 34
arrow ink w1.4: 133 14, 133 34
arrow red w1 x3 8,0: 17 62, 17 54
arrow red w1 x6 9,0: 55 54, 55 47
box grass flat: 0 27 12 2 0
box grass flat: 40 27 10 2 0
text white "Pad footing": 25 85 4
text white "Raft": 78 85 4
text white "Pile": 133 85 4
= Column: 25 42
= Spread pad: 34 49
= Raft slab: 96 41
= Pile cap: 148 40
= Piles: 132 66
= Weak soil: 44 68
= Hard rock: 110 80

@ Retaining wall | cantilever retaining wall
about a wall holding back soil, and how it stays put
words retaining wall, backfill, heel, toe, drainage, earth pressure
box sky pale flat: 0 0 160 74 0
svg soil: M66 20 L160 14 L160 74 L66 74 Z
box soil dark flat: 0 66 160 24 0
box grass flat: 0 64 56 3 0
svg grass flat: M66 20 L160 14 L160 17 L66 23 Z
svg sand: M66 24 L76 24 L86 72 L66 72 Z
dots brown: 73 52 9 30 .6 18
svg concrete: M58 16 L66 16 L66 72 L108 72 L108 80 L42 80 L42 72 L54 72 Z
line iron w.8: 63 20, 63 76, 104 76
circle ink flat: 72 68 2.4
line ink w1.6: 68 62, 48 63
flow water w.7: 80 30, 74 50, 72 66, 66 63, 46 63
arrow red w1.4: 100 34, 72 34
arrow red w1.8: 110 46, 72 46
arrow red w2.2: 120 58, 76 58
arrow ink w1.6: 96 26, 96 70
= Wall stem: 60 36
= Toe: 46 76
= Heel: 102 76
= Drain pipe: 72 68
= Gravel drainage: 76 40
= Weep hole: 54 62.6
= Earth pressure: 110 46
= Soil weight: 96 26

@ Gravity dam | dam cross section
about a heavy concrete wall held by its own weight
words dam, reservoir, spillway, gallery, uplift, grout curtain
box sky pale flat: 0 0 160 72 0
box rock flat: 0 72 160 18 0
box water flat: 0 16 62 56 0
svg concrete: M58 8 L74 8 L76 20 Q92 52 118 68 Q124 72 130 68 L132 74 L58 76 Z
box ink flat: 70 60 7 8 2
line ink w1 dash: 66 76, 66 90
line iron w1.4: 62 46, 100 62
box iron: 60.6 43 3 7 0
ellipse water: 144 70 16 3
arrow blue w1.2: 40 28, 58 28
arrow blue w1.8: 30 46, 58 46
arrow blue w2.4: 20 64, 58 64
arrow ink w2: 82 34, 82 62
arrow red w1 x4 12,0: 74 88, 74 79
box grey dark: 56 5 22 3 0
wave water light: 0 16 57 16 1 4
flow white w1: 75 11, 80 28, 94 50, 108 62, 120 69, 134 69
ball iron spin90: 102 62 3
= Reservoir: 18 36
= Dam crest road: 66 6
= Spillway face: 94 49
= Inspection gallery: 73 64
= Outlet pipe: 88 57
= Grout curtain: 66 84
= Stilling pool: 144 70
= Water pressure: 34 64
= Uplift: 98 84

@ Road layers | pavement structure, flexible pavement
about the layers under a road, each spreading the load
words pavement, asphalt, base course, sub-base, subgrade, camber
poly soil: 10 62, 110 62, 142 46, 142 68, 110 84, 10 84
poly sand: 10 52, 110 52, 142 36, 142 46, 110 62, 10 62
poly stone: 10 40, 110 40, 142 24, 142 36, 110 52, 10 52
poly iron: 10 34, 110 34, 142 18, 142 24, 110 40, 10 40
poly ink: 10 30, 110 30, 142 14, 142 18, 110 34, 10 34
poly grey dark: 10 30, 42 14, 142 14, 110 30
dots grey dark: 34 46 7 40 1 4
dots grey dark: 86 46 7 40 1 4
dots brown: 60 57 4 40 .4 30
line white w2 dash: 36 22, 130 22
line white w1.4: 22 27, 118 27
line yellow w1.4: 44 16.6, 136 16.6
{ slide3
svg red: M52 24 L52 18 L60 18 L63 13 L74 13 L78 18 L82 19 L82 24 Z
ball ink: 58 24 3
ball ink: 76 24 3
}
arrow red w1.4: 68 29, 68 38
arrow red w1: 68 42, 56 58
arrow red w1: 68 42, 80 58
size ink "layers": 150 14 150 68
= Wearing course: 24 32
= Binder course: 24 37
= Base course: 24 46
= Sub-base: 24 57
= Subgrade soil: 24 74
= Lane marking: 100 22
= Load spreading: 80 56

@ Railway track | permanent way, track section
about rails on sleepers on a bed of broken stone
words rail, sleeper, ballast, gauge, formation, fastening
box soil light: 4 74 152 14 0
poly soil: 10 74, 26 66, 134 66, 150 74
poly stone: 16 68, 40 48, 120 48, 144 68
dots grey dark: 52 60 8 40 1 8
dots grey dark: 108 60 8 40 1 8
dots grey dark: 80 62 6 30 1 5
box wood dark: 34 44 92 9 1
svg iron mirror80: M50 44 L50 41 L54.6 39 L54.6 28 L51 26 L51 20 L63 20 L63 26 L59.4 28 L59.4 39 L64 41 L64 44 Z
box steel mirror80: 45 41 5 4 .6
box steel mirror80: 64 41 5 4 .6
svg steel dark mirror80: M47 3 L63 3 L63 14 L67.4 17 L67 25 L64 24 L63 20 L49 19 L47 17 Z
box iron mirror80: 30 8 18 4 1
size ink "gauge": 62.4 30 97.6 30
= Rail head: 57 22
= Rail web: 57 33
= Rail fastening: 47 43
= Sleeper: 80 48
= Ballast: 36 60
= Formation: 24 71
= Wheel flange: 94.6 22

@ Tunnel boring machine | tbm, mole
about a machine that digs and lines a tunnel as it goes
words tunnel boring machine, cutter head, segment, conveyor, shield, thrust
box soil flat: 0 4 160 82 0
dots brown: 140 45 18 30 1 38
box ink flat: 0 20 130 50 0
box stone x6 9,0: 0 20 8.4 6 0
box stone x6 9,0: 0 64 8.4 6 0
box yellow: 60 23 62 44 2
box ink flat: 64 27 50 36 1
box iron: 118 21 6 48 0
box steel: 124 18 8 54 2
poly silver: 132 22, 137 26, 132 30
poly silver: 132 36, 137 40, 132 44
poly silver: 132 50, 137 54, 132 58
poly silver: 132 64, 137 68, 132 70
circle brass: 118 45 6
tube steel w3 x2 0,26: 58 32, 84 32
box red x2 0,26: 84 29 18 6 1
tube grey w5: 122 58, 100 56, 80 52, 4 52
dots brown: 90 54 3 20 .8 1
flow sand w1.4: 122 57, 100 55, 80 51, 4 51
box blue: 14 40 22 10 2
box cyan light: 18 42 6 4 .5
ball ink: 20 52 2
ball ink: 30 52 2
box stone light: 54 24 8 12 1
= Cutter head: 128 20
= Cutting discs: 135 40
= Shield: 90 24
= Thrust jacks: 92 32
= Lining segments: 22 23
= Spoil conveyor: 68 51
= Segment erector: 58 30
= Rock face: 146 30

@ House section | parts of a house, building section
about a house cut open from roof to footing
words roof, rafter, joist, wall, floor, foundation, insulation
box sky pale flat: 0 0 160 76 0
box soil flat: 0 76 160 14 0
poly brick: 22 36, 80 4, 138 36, 130 36, 80 10, 30 36
poly cream: 30 36, 80 10, 130 36
line wood w1.6: 80 11, 80 36
line wood w1.6: 56 23, 80 36, 104 23
box pink: 34 36 92 3 0
box wood: 30 39 100 2.4 0
box cream: 34 41.4 92 34 0
box wood: 34 58 92 3 0
box brick: 28 36 6 42 0
box brick: 126 36 6 42 0
box concrete: 22 78 18 6 0
box concrete: 120 78 18 6 0
box concrete: 34 75 92 3 0
box brick: 108 6 8 20 0
curve grey drift w1.4: 112 6, 115 2, 112 0
box sky: 44 44 16 11 0
line white w.8: 52 44, 52 55
box sky: 44 63 16 10 0
line white w.8: 52 63, 52 73
box red light: 88 48 24 9 2
box wood dark: 90 57 2 1 0
box wood: 106 61 12 14 0
line wood dark w1: 70 75, 98 61
line wood dark w.8 x7 4,-2: 70 75, 74 75
box iron: 134 36 2 40 0
box iron: 130 35 8 2 0
= Rafter: 49 24
= Loft insulation: 66 37.6
= Ceiling joist: 116 40
= Upper floor: 104 59.6
= Outer wall: 31 64
= Footing: 31 81
= Chimney: 112 12
= Downpipe: 135 58
= Staircase: 84 68

@ Roof truss | king post truss, roof frame
about a timber triangle that holds up a roof
words truss, rafter, tie beam, king post, strut, purlin
box stone: 14 62 12 26 0
box stone: 134 62 12 26 0
line rock w.5 x3 0,6: 14 68, 26 68
line rock w.5 x3 0,6: 134 68, 146 68
tube wood w5: 6 62, 80 14
tube wood w5: 80 14, 154 62
tube wood dark w5: 8 60, 152 60
tube wood light w4.6: 80 14, 80 60
tube wood light w3.4: 80 56, 46 38
tube wood light w3.4: 80 56, 114 38
box iron mirror80: 26 54 3 11 1
box iron: 75 56 10 7 1
box iron: 77 11 6 9 1
box wood mirror80: 43 31 6 6 0
box wood mirror80: 17 49 6 6 0
ellipse wood dark: 80 9 5 4
line brick w3 mirror80: 4 55, 76 8
arrow ink w1.6 mirror80: 40 8, 46 22
arrow blue w1.2 mirror80: 70 70, 40 70
= Ridge piece: 80 9
= Rafter: 110 33
= Purlin: 114 34
= King post: 80 34
= Strut: 62 47
= Tie beam: 100 60
= Iron strap: 27 57
= Wall: 140 76
= Tie in tension: 56 70

@ Brick bonds | brickwork patterns, english bond
about ways of overlapping bricks so joints do not line up
words bond, stretcher, header, mortar, course
box stone light: 4 14 46 56 0
box brick x3 15.3,0: 4.6 15 13.8 6 0
box brick x2 15.3,0: 12.2 22.4 13.8 6 0
box brick: 4.6 22.4 6.2 6 0
box brick: 42.8 22.4 6.6 6 0
box brick x3 15.3,0: 4.6 29.8 13.8 6 0
box brick x2 15.3,0: 12.2 37.2 13.8 6 0
box brick: 4.6 37.2 6.2 6 0
box brick: 42.8 37.2 6.6 6 0
box brick x3 15.3,0: 4.6 44.6 13.8 6 0
box brick x2 15.3,0: 12.2 52 13.8 6 0
box brick: 4.6 52 6.2 6 0
box brick: 42.8 52 6.6 6 0
box brick x3 15.3,0: 4.6 59.4 13.8 6 0
box stone light: 57 14 46 56 0
box brick x3 15.3,0: 57.6 15 13.8 6 0
box brick dark x6 7.6,0: 58 22.4 6.2 6 0
box brick x3 15.3,0: 57.6 29.8 13.8 6 0
box brick dark x6 7.6,0: 58 37.2 6.2 6 0
box brick x3 15.3,0: 57.6 44.6 13.8 6 0
box brick dark x6 7.6,0: 58 52 6.2 6 0
box brick x3 15.3,0: 57.6 59.4 13.8 6 0
box stone light: 110 14 46 56 0
box brick x2 23,0: 110.6 15 13.8 6 0
box brick dark x2 23,0: 125.8 15 6.2 6 0
box brick x2 23,0: 118.2 22.4 13.8 6 0
box brick dark x2 23,0: 110.6 22.4 6.2 6 0
box brick x2 23,0: 110.6 29.8 13.8 6 0
box brick dark x2 23,0: 125.8 29.8 6.2 6 0
box brick x2 23,0: 118.2 37.2 13.8 6 0
box brick dark x2 23,0: 110.6 37.2 6.2 6 0
box brick x2 23,0: 110.6 44.6 13.8 6 0
box brick dark x2 23,0: 125.8 44.6 6.2 6 0
box brick x2 23,0: 118.2 52 13.8 6 0
box brick dark x2 23,0: 110.6 52 6.2 6 0
box brick x2 23,0: 110.6 59.4 13.8 6 0
box brick dark x2 23,0: 125.8 59.4 6.2 6 0
text ink "Stretcher bond": 27 80 4.2
text ink "English bond": 80 80 4.2
text ink "Flemish bond": 133 80 4.2
= Stretcher (long face): 11 18
= Header (short end): 61 25
= Mortar joint: 18.8 33
= Header course: 92 55
= Stretcher course: 92 62
= Alternating in a course: 129 48

@ Staircase parts | stairs, tread and riser
about the named parts of a flight of stairs
words stair, tread, riser, nosing, stringer, baluster, newel
box stone light flat: 0 82 160 8 0
svg wood light: M24 82 L24 72 L40 72 L40 62 L56 62 L56 52 L72 52 L72 42 L88 42 L88 32 L104 32 L104 22 L150 22 L150 30 L110 30 L42 82 Z
box wood x5 16,-10: 22 71 19 2.6 .8
box wood dark: 104 21 46 3 0
svg wood dark: M42 82 L110 30 L150 30 L150 34 L112 34 L50 82 Z
box wood dark: 25 42 5 30 1
box wood dark: 103 0 5 21 1
ball wood dark: 27.5 41 3.4
line wood w1.6 x4 16,-10: 48 62, 48 37
tube wood dark w3: 28 45, 105 0
box stone: 146 34 8 48 0
size ink "rise": 14 72 14 82
size ink "going": 24 87 40 87
= Tread: 66 52
= Riser: 72 48
= Nosing: 87 33
= Stringer: 78 62
= Newel post: 27 56
= Handrail: 68 22
= Baluster: 80 32
= Landing: 128 23

@ Sash window | sliding window, counterweights
about two sliding frames balanced by hidden weights
words sash, pulley, cord, counterweight, sill, glazing bar
box brick: 30 2 100 86 0
line stone w.6 x10 0,8: 30 8, 130 8
box cream: 44 8 72 72 1
box ink flat: 47 14 8 62 0
box ink flat: 105 14 8 62 0
box white: 58 12 44 30 0
box sky light: 62 16 36 22 0
line white w1.6: 74 16, 74 38
line white w1.6: 86 16, 86 38
{ slide3 @80,60
box white: 56 40 48 32 0
box sky: 60 44 40 24 0
line white w1.6: 73 44, 73 68
line white w1.6: 87 44, 87 68
box brass: 76 38.6 8 2 .6
box brass: 76 68.6 8 2 .6
}
box stone light: 38 78 84 5 1
circle brass mirror80: 54 14 3.4
line grey w.8 mirror80: 51 15, 51 46
line grey w.8 mirror80: 57 15, 57 44
box iron mirror80: 49 46 4 20 1
= Upper sash: 68 20
= Lower sash: 66 56
= Pulley: 106 14
= Sash cord: 109 30
= Counterweight: 109 58
= Sash lock: 80 39.6
= Glazing bar: 87 52
= Sill: 112 81

@ Dome thrust | dome forces, how a dome stands
about a dome squeezing downward and pushing outward
words dome, thrust, hoop tension, lantern, drum, pendentive
box sky pale flat: 0 0 160 82 0
box grass flat: 0 82 160 8 0
svg stone: M38 52 Q40 12 80 12 Q120 12 122 52 L112 52 Q108 22 80 22 Q52 22 48 52 Z
box stone light: 72 3 16 10 1
svg stone dark: M70 3 Q80 -3 90 3 Z
box ink flat x3 5,0: 74 6 2.4 6 1
box stone: 36 52 88 8 0
box ink flat x6 13,0: 46 54 5 6 2
box stone light: 36 60 14 22 0
box stone light: 110 60 14 22 0
poly stone light: 50 60, 80 60, 62 63, 53 70, 50 82
poly stone light: 110 60, 80 60, 98 63, 107 70, 110 82
box iron: 36 50.6 88 2 0
bend red w1.6: 76 17, 48 24, 43 46
bend red w1.6: 84 17, 112 24, 117 46
arrow red w1.8: 40 56, 16 66
arrow red w1.8: 120 56, 144 66
arrow blue w1.4: 56 47, 40 47
arrow blue w1.4: 104 47, 120 47
arrow ink w2: 80 26, 80 44
= Lantern: 84 8
= Dome shell: 56 26
= Iron tie ring: 70 51.6
= Drum with windows: 96 57
= Pendentive: 100 64
= Pier: 43 72
= Outward thrust: 138 63
= Weight pushes down: 112 30

@ Vault types | barrel vault, groin vault, rib vault
about three ways of roofing a space with stone arches
words barrel vault, groin vault, rib vault, pier, arch
svg stone: M4 66 L4 40 A22 22 0 0 1 48 40 L48 66 L42 66 L42 40 A16 16 0 0 0 10 40 L10 66 Z
svg stone dark: M26 18 L38 10 A22 22 0 0 1 60 32 L60 58 L48 66 L48 40 A22 22 0 0 0 26 18 Z
line rock w.6: 16 25, 28 17
line rock w.6: 38 25, 50 17
line rock w.6: 46 32, 58 24
box stone light x2 48,0: 58 40 6 30 0
svg stone light: M58 40 Q60 8 82 8 Q104 8 106 40 L100 40 Q98 26 82 26 Q66 26 64 40 Z
svg stone dark: M58 40 Q60 14 70 11 L82 19 Q68 24 62 38 Z
svg stone dark: M106 40 Q104 14 94 11 L82 19 Q96 24 102 38 Z
svg stone: M70 11 Q82 6 94 11 L82 19 Z
curve ink w.8: 61 40, 68 27, 82 19, 92 12, 96 10
curve ink w.8: 103 40, 96 27, 82 19, 72 12, 68 10
box stone light x2 42,0: 112 40 5 30 0
svg cream: M112 40 Q116 6 136 6 Q156 6 159 40 L154 40 Q148 18 136 30 Q124 18 117 40 Z
curve brown w2: 114 40, 120 18, 136 8, 152 18, 157 40
curve brown w2: 114 40, 126 30, 136 24
curve brown w2: 157 40, 146 30, 136 24
line brown w2: 136 8, 136 24
ball gold: 136 24 2.4
curve brown w1.6: 114 40, 130 16, 136 8
curve brown w1.6: 157 40, 142 16, 136 8
text ink "Barrel": 30 79 4.4
text ink "Groin": 82 79 4.4
text ink "Rib": 137 79 4.4
= Semicircular arch: 12 30
= Long tunnel roof: 52 30
= Groin (crossing edge): 70 25
= Pier: 61 60
= Stone rib: 120 20
= Boss: 136 24
= Thin infill: 128 14

@ Column orders | doric ionic corinthian
about the three Greek styles of column, side by side
words doric, ionic, corinthian, capital, shaft, base, fluting
box stone: 6 80 148 6 1
box cream: 16 22 24 58 0
line stone dark w.6 x5 4,0: 19.6 23, 19.6 79
box stone light: 13 17 30 5 0
box stone: 12 11 32 6 0
box cream: 69 22 22 54 0
line stone dark w.6 x6 3.4,0: 71.4 23, 71.4 75
box stone light: 66 76 28 4 1
box cream: 67 15 26 6 1
circle stone light mirror80: 68 22 5.6
circle cream mirror80: 68 22 2.6
circle stone dark mirror80: 68 22 1
box stone: 62 11 36 4 0
box cream: 121 28 20 48 0
line stone dark w.6 x5 3.6,0: 123.6 29, 123.6 75
box stone light: 117 76 28 4 1
svg cream: M121 28 L116 15 L146 15 L141 28 Z
svg leaf light: M121 28 Q116 24 119 19 Q124 21 124 28 Z
svg leaf light: M127 28 Q126 20 131 18 Q136 20 135 28 Z
svg leaf light: M141 28 Q146 24 143 19 Q138 21 138 28 Z
curve stone dark w1: 126 22, 122 18, 119 17
curve stone dark w1: 136 22, 140 18, 143 17
box stone: 113 11 36 4 0
= Doric capital: 28 19
= Ionic scroll: 68 22
= Acanthus leaves: 131 23
= Abacus: 131 13
= Fluted shaft: 28 50
= Base (none in Doric): 80 78
= Ionic: 80 50
= Corinthian: 131 50

@ Sewage treatment | wastewater plant, effluent treatment
about cleaning dirty water in stages before the river
words screen, grit, settling tank, aeration, sludge, effluent
box stone light: 4 24 18 26 0
box water flat: 6 34 14 14 0
line iron w1.2 x4 3,0: 8 28, 12 46
box concrete: 28 26 32 34 0
poly water: 30 32, 58 32, 58 50, 44 57, 30 50
dots brown: 44 52 3 20 .8 9
box concrete: 66 26 36 34 0
box water flat: 68 32 32 26 0
dots white: 84 46 12 30 .7 9
box iron: 68 56 32 2 0
flow white w.8: 72 55, 74 34
flow white w.8: 84 55, 86 34
flow white w.8: 94 55, 96 34
box concrete: 108 26 30 34 0
poly water light: 110 32, 136 32, 136 48, 123 57, 110 48
dots brown: 123 52 2.4 14 .7 8
box water flat: 142 38 18 8 0
line water w3: 22 38, 28 38
line water w3: 60 36, 66 36
line water w3: 102 36, 108 36
line water w3: 136 40, 142 40
box grey dark: 66 72 30 14 6
bend brown w2: 44 58, 46 76, 66 78
bend brown w2: 123 58, 120 76, 96 78
bend gold w1.4: 81 72, 110 66, 150 66
flame: 152 66 3.4
step Screen
box iron: 7 24 12 2 0
step Settle
box grey dark: 30 26 28 1.4 0
step Aerate
box grey dark: 68 26 32 1.4 0
step Clarify
box grey dark: 110 26 26 1.4 0
= Bar screen: 11 34
= First settling tank: 36 40
= Aeration tank: 80 40
= Air bubbles: 94 48
= Final clarifier: 128 40
= Clean outflow: 152 42
= Sludge digester: 76 80
= Biogas: 140 66

@ Cavity wall | wall section, insulated wall
about two wall skins with a gap that stops damp
words cavity, brick, block, insulation, wall tie, damp course
box soil flat: 0 70 40 20 0
box soil flat: 126 70 34 20 0
box concrete: 40 78 86 10 0
box brick: 56 8 16 70 0
line stone light w1 x11 0,6: 56 14, 72 14
box concrete light: 94 8 20 70 0
line stone dark w.8 x5 0,12: 94 18, 114 18
box white: 72 8 8 70 0
box yellow light: 80 8 14 70 0
line brown w.6 x8 0,8: 80 12, 94 18
line iron w1.2 x3 0,20: 70 24, 96 24
box cream: 114 8 5 62 0
box wood: 114 66 30 4 0
box concrete: 114 70 14 8 0
line ink w1.6: 56 62, 72 62
line ink w1.6: 80 64, 114 64
box ink flat: 57 65 2 4 0
flow water w.8: 46 2, 55 20, 54 60
drop water: 40 24 3
drop water: 30 44 3
= Outer brick leaf: 62 34
= Air cavity: 76 46
= Insulation: 87 34
= Wall tie: 76 24
= Inner blockwork: 104 50
= Plaster: 116.6 30
= Damp proof course: 62 62
= Footing: 50 83
= Weep hole: 58 67

@ Canal lock | pound lock, lock gates
about lifting a boat from low water to high water
words lock, chamber, gate, sluice, paddle, upper pool
box sky pale flat: 0 0 160 70 0
box stone dark flat: 0 72 160 18 0
poly stone dark: 0 46, 44 46, 44 72, 0 72
box water flat: 0 26 44 20 0
box water flat: 48 46 62 26 0
box water flat: 114 46 46 26 0
box wood: 43 20 6 52 1
box wood: 109 36 6 36 1
tube wood dark w2.4: 46 22, 26 16
tube wood dark w2.4: 112 38, 92 32
{ bob1
svg red: M58 40 L100 40 L94 50 L64 50 Z
box cream: 68 32 20 8 1
box ink flat x3 6,0: 71 34 3 3 .5
}
box ink flat: 30 64 26 5 1
box iron: 42 61 8 3 0
line iron w1: 46 61, 46 20
flow white w.8: 30 40, 32 66, 56 66, 60 58
box ink flat: 109 64 6 5 0
wave water light: 0 26 43 26 1 3
wave water light: 49 46 108 46 1 4
= Upper pool: 14 32
= Upper gate: 46 40
= Balance beam: 30 17.4
= Sluice paddle: 46 62
= Filling culvert: 34 66
= Lock chamber: 80 60
= Lower gate: 112 56
= Lower pool: 140 60

@ Cofferdam | temporary dam, sheet piles
about a temporary wall that keeps a building site dry
words cofferdam, sheet pile, pump, strut, pier, excavation
box sky pale flat: 0 0 160 66 0
box soil flat: 0 66 160 24 0
box water flat: 0 28 46 38 0
box water flat: 114 28 46 38 0
box iron mirror80: 44 18 4 66 0
box steel mirror80: 45 18 1 66 0
tube steel w2.6: 48 30, 112 30
tube steel w2.6: 48 50, 112 50
box sand dark: 48 66 64 12 0
box concrete: 62 74 36 6 0
box concrete: 71 40 18 34 1
line stone dark w.6 x3 0,9: 71 49, 89 49
tube wood w1: 68 74, 68 38
tube wood w1: 92 74, 92 38
line wood w1 x4 0,9: 68 44, 92 44
box yellow: 98 68 12 9 1
ball ink: 104 72 2.4
tube grey dark w2: 104 68, 104 16, 130 14, 134 26
flow water w1: 104 66, 104 16, 130 14, 134 28
drop water: 134 31 2.6
ball skin: 80 34 2.6
svg yellow: M77 33 Q80 28 83 33 Z
tube teal w2.6: 80 37, 80 40
wave water light: 0 28 43 28 1.2 3
wave water light: 117 28 160 28 1.2 3
= River water: 18 46
= Sheet pile wall: 45.6 40
= Bracing strut: 58 30
= Pier being built: 80 58
= Sump pump: 100 74
= Discharge pipe: 126 14.5
= Concrete base: 66 77
= River bed: 22 76

@ Injection moulding | injection molding, plastic moulding
about forcing melted plastic into a closed mould
words hopper, barrel, screw, nozzle, mould, ejector
ellipse stone flat clear: 80 82 76 3
box grey dark: 6 66 148 12 2
poly steel light: 110 10, 140 10, 130 32, 120 32
dots gold: 125 17 8 30 0 4
box steel: 120 32 10 8 0
box steel: 70 38 76 22 2
box ink flat: 72 43 70 12 1
tube iron w3: 74 49, 140 49
{ slide1
line silver w2 x10 6.4,0: 80 44, 84 54
}
box orange x7 4,0: 64 35 2.6 28 1
poly steel: 58 40, 70 40, 70 58, 58 58, 50 52, 50 46
line orange w2.4: 50 49, 70 49
box grey: 144 36 12 26 2
box iron: 8 22 8 44 1
box steel: 32 22 18 46 1
box steel light: 16 22 16 46 1
svg orange: M44 40 L50 46 L50 52 L44 58 L40 58 L40 53 L28 53 L28 45 L40 45 L40 40 Z
line silver w2 x2 0,8: 14 45, 28 45
flow gold w1: 125 18, 125 46, 90 49, 50 49, 42 49
box red light: 146 40 8 8 1
= Hopper: 133 14
= Plastic pellets: 125 17
= Screw: 100 49
= Heater bands: 68.6 36
= Nozzle: 55 44
= Mould cavity: 33 49
= Ejector pins: 20 53
= Clamping unit: 12 30
= Drive motor: 150 54

@ Extrusion die | extrusion, extruded profile
about pushing hot metal through a shaped hole
words extrusion, billet, ram, die, container, profile
ellipse stone flat clear: 80 78 76 3
box iron: 26 20 68 12 1
box iron: 26 58 68 12 1
box orange: 46 32 46 26 1
box orange light: 48 36 42 6 1
{ slide3
box steel: 36 33 10 24 1
box steel light: 4 39 32 12 1
}
box steel dark: 92 20 10 24 0
box steel dark: 92 46 10 24 0
poly orange: 86 32, 92 44, 92 46, 86 58, 92 58, 92 32
box orange: 92 42 40 6 0
box orange: 102 42 30 6 0
arrow ink w2.4: 4 30, 22 30
flow yellow w1.4: 50 45, 86 45, 132 45
circle steel: 146 45 13
svg orange: M139 37 L153 37 L153 41 L148 41 L148 49 L153 49 L153 53 L139 53 L139 49 L144 49 L144 41 L139 41 Z
= Ram: 14 45
= Pressure pad: 41 38
= Hot billet: 68 50
= Container: 60 26
= Die: 97 30
= Extruded bar: 118 45
= Cross section: 146 45

@ Welding torch | oxy acetylene, gas welding
about a gas flame melting two pieces into one joint
words welding, torch, oxygen, acetylene, filler rod, weld pool
box steel: 6 66 74 12 0
box steel: 80 66 74 12 0
svg steel light: M6 66 L18 58 L154 58 L154 66 Z
svg orange: M68 58 Q80 52 92 58 Q90 65 80 66 Q70 65 68 58 Z
ellipse yellow: 80 59 8 3
curve steel w4: 6 60, 40 60, 68 60
line iron w.6 x10 6,0: 12 58, 9 64
glow fire: 82 54 14
svg cyan light: M92 40 Q84 46 80 58 Q90 54 96 46 Z
svg blue: M93 40 Q89 43 86 49 Q92 48 95 43 Z
tube brass w5: 94 42, 108 28
tube brass w6: 108 28, 126 18
box iron: 118 15 22 8 2
ball red: 126 25 2.6
ball blue: 134 23 2.6
curve red w2.4: 140 17, 150 14, 156 4
curve blue w2.4: 139 22, 154 22, 158 34
tube copper w1.8: 77 56, 58 36, 40 18
dots fire: 80 56 12 14 1.5 7
curve grey drift w1: 78 46, 70 34, 74 22
= Torch nozzle: 100 36
= Gas valves: 130 19
= Acetylene hose: 150 14
= Oxygen hose: 155 24
= Inner flame cone: 90 46
= Filler rod: 52 30
= Molten weld pool: 80 60
= Finished weld bead: 40 60
= Parent metal: 130 72

@ Sand casting mould | sand casting, foundry mould
about pouring molten metal into a shaped hollow in sand
words casting, mould, pattern, core, sprue, riser, sand
box steel: 18 30 124 26 1
box steel: 18 58 124 26 1
box sand: 24 33 112 23 0
box sand: 24 58 112 23 0
line iron w1: 18 57, 142 57
dots brown: 40 70 9 40 .5 8
dots brown: 120 70 9 40 .5 8
svg orange: M54 57 L54 48 Q66 44 80 46 Q96 44 106 48 L106 57 L106 68 Q94 72 80 70 Q66 72 54 68 Z
ellipse sand dark: 80 58 17 6
poly orange: 34 30, 46 30, 42 37, 42 62, 38 62, 38 37
box orange: 40 58 14 4 0
poly orange: 114 33, 124 33, 121 37, 121 54, 116 54, 116 37
box orange: 106 50 12 4 0
svg iron: M36 4 L56 4 L54 20 Q46 24 38 20 Z
tube iron w1.6: 36 8, 12 2
ellipse orange: 46 5 10 2.4
tube orange w3: 38 16, 39 24, 40 31
flow yellow w1: 38 16, 40 34, 40 60, 54 60
line ink w.6: 128 58, 128 34
= Ladle: 52 14
= Pouring basin: 35 31
= Sprue: 40 48
= Runner: 49 60
= Core (makes hollow): 80 58
= Mould cavity: 66 49
= Riser: 118.5 40
= Cope (top box): 140 42
= Drag (bottom box): 140 74

@ Rolling mill | hot rolling, rolled steel
about squeezing hot metal thinner between heavy rollers
words rolling, roller, slab, strip, grain, reduction
box grey dark: 4 80 152 6 1
box iron: 62 4 8 76 1
box iron: 90 4 8 76 1
box orange: 4 36 66 18 0
poly orange: 70 36, 80 40, 90 40, 90 50, 80 50, 70 54
box orange: 90 40 66 10 0
circle steel spin-60: 80 24 16
circle steel spin60: 80 66 16
line iron w1.4 x6 @80,24: 80 24, 80 10
line iron w1.4 x6 @80,66: 80 66, 80 52
circle iron: 80 24 4
circle iron: 80 66 4
circle grey x3 18,0: 20 58 4
circle grey x3 18,0: 108 55 4
line brown w.6 x8 6,0: 10 40, 14 50
line brown w.8 x10 6.4,0: 96 45, 104 45
flow yellow w1.4: 6 45, 70 45, 90 45, 154 45
arrow ink w1.6: 8 26, 34 26
arrow red w1.6: 116 30, 148 30
= Hot slab: 30 45
= Work roller: 70 20
= Roll gap: 80 45
= Thinner strip: 134 45
= Stretched grains: 114 47
= Run-out rollers: 126 55
= Stand frame: 94 72

@ Crystal grains | grain boundaries, polycrystal
about metal made of many small crystals with different slants
words grain, grain boundary, crystal, lattice, atoms, annealing
circle stone open w2: 56 45 43
svg steel light: M56 2 Q80 3 92 22 L70 36 L50 28 L46 4 Z
svg silver: M46 4 L50 28 L30 42 L14 34 Q22 10 46 4 Z
svg steel: M92 22 Q102 40 98 58 L76 56 L70 36 Z
svg silver light: M14 34 L30 42 L34 64 L22 72 Q10 56 14 34 Z
svg steel dark: M30 42 L50 28 L70 36 L76 56 L56 66 L34 64 Z
svg silver: M98 58 Q92 76 76 84 L56 66 L76 56 Z
svg steel light: M22 72 L34 64 L56 66 L76 84 Q64 90 46 88 Q30 84 22 72 Z
line ink w.6 x6 0,4: 38 40, 62 40
box cream: 106 10 50 70 2
line grey w.6 x5 0,8: 110 16, 128 22
ball iron x4 7,2: 110 16 2.6
ball iron x4 7,2: 110 24 2.6
ball iron x4 7,2: 110 32 2.6
ball iron x4 7,2: 110 40 2.6
ball brass x4 6,-4: 128 58 2.6
ball brass x4 6,-4: 132 64 2.6
ball brass x4 6,-4: 136 70 2.6
curve red w1.4: 108 52, 122 46, 140 48, 154 34
line grey w.6 dash: 78 46, 106 40
= One grain: 34 20
= Grain boundary: 84 29
= Another slant: 58 50
= Atoms in rows: 117 34
= Neighbouring lattice: 140 62
= Mismatch line: 122 46

@ Dislocation | edge dislocation, crystal defect
about an extra half row of atoms that lets metal bend
words dislocation, slip plane, edge, burgers vector, slip
ball steel x9 13,0: 22 12 4.4
ball steel x9 13,0: 22 25 4.4
ball steel x9 13,0: 22 38 4.4
ball gold: 74 12 4.4
ball gold: 74 25 4.4
ball gold: 74 38 4.4
ball silver x8 14.8,0: 22 56 4.4
ball silver x8 14.8,0: 22 69 4.4
ball silver x8 14.8,0: 22 82 4.4
line red w.8 dash: 8 47, 152 47
line ink w2: 68 44, 80 44
line ink w2: 74 44, 74 34
arrow blue w2.2: 6 5, 42 5
arrow blue w2.2: 154 89, 118 89
= Extra half plane: 74 12
= Dislocation core: 74 44
= Slip plane: 144 47
= Squeezed atoms above: 61 38
= Stretched atoms below: 81 56
= Shear stress: 24 5

@ Tensile test specimen | dog bone specimen, stress strain test
about pulling a metal bar until it necks and breaks
words tensile test, specimen, stress, strain, necking, yield
box grey dark: 4 6 16 30 2
box grey dark: 140 6 16 30 2
svg steel: M10 10 L34 10 Q40 16 48 16 L68 16 Q80 21 92 16 L112 16 Q120 16 126 10 L150 10 L150 32 L126 32 Q120 26 112 26 L92 26 Q80 21 68 26 L48 26 Q40 26 34 32 L10 32 Z
line iron w.8: 54 16, 54 26
line iron w.8: 106 16, 106 26
arrow red w2.6: 20 40, 4 40
arrow red w2.6: 140 40, 156 40
size ink "gauge length": 54 36 106 36
line grey w1: 22 84, 70 84
line grey w1: 22 84, 22 48
curve blue w1.6: 22 84, 30 66, 34 60, 40 62, 52 54, 66 52, 82 56, 92 64
line grey w1: 70 84, 104 84
ball red: 32 62 1.6
ball red: 66 52 1.6
star red: 92 64 3 6
text ink "stress": 14 50 3.6
text ink "strain": 112 84 3.6
= Grip: 16 22
= Neck: 80 21
= Gauge mark: 54 18
= Pull: 148 40
= Yield point: 32 62
= Ultimate strength: 66 52
= Fracture: 92 64

@ Composite layers | laminate, fibre composite
about layers of fibres at different angles glued in resin
words composite, fibre, resin, matrix, ply, laminate
poly gold light: 10 62, 90 62, 130 48, 50 48
poly gold: 10 62, 90 62, 90 70, 10 70
poly gold dark: 90 62, 130 48, 130 56, 90 70
line ink w1.4 x9 9,0: 16 61, 54 49
poly teal light: 10 44, 90 44, 130 30, 50 30
poly teal: 10 44, 90 44, 90 52, 10 52
poly teal dark: 90 44, 130 30, 130 38, 90 52
line ink w1.4 x4 0,3.4: 18 42.4, 90 42.4
circle ink flat x10 8,0: 14 48 1.8
poly coral light: 10 26, 90 26, 130 12, 50 12
poly coral: 10 26, 90 26, 90 34, 10 34
poly coral dark: 90 26, 130 12, 130 20, 90 34
line ink w1.4 x9 9,0: 56 13, 18 25
circle steel: 146 68 14
circle ink flat x3 7,0: 139 64 2.6
circle ink flat x3 7,0: 139 72 2.6
line grey w.6 dash: 90 66, 134 64

= Top ply: 40 30
= Middle ply: 30 50
= Bottom ply: 30 68
= Fibres: 57.7 57
= Resin matrix: 112 34
= Fibres cut across: 54 48
= Magnified bundle: 146 68

@ Continuous casting | concast, slab casting
about molten steel cast into one endless slab
words ladle, tundish, mould, strand, cooling spray, slab
box grey dark: 6 82 150 5 1
svg iron: M20 4 L56 4 L52 20 L24 20 Z
ellipse orange: 38 5 17 2.4
tube orange w2: 40 20, 42 28
svg steel dark: M28 26 L60 26 L56 36 L32 36 Z
box orange flat: 31 29 26 5 0
tube orange w2: 45 36, 46 42
box copper: 40 42 3 14 0
box copper: 51 42 3 14 0
box orange: 43 42 8 14 0
curve orange w8: 47 54, 47 66, 54 74, 66 77, 90 77
box orange: 88 73 64 8 0
circle steel: 40 62 3
circle steel: 55 61 3
circle steel: 45 77 3
circle grey x6 11,0: 72 71 2.6
dots water: 35 66 4 16 1 6
dots water: 60 64 4 16 1 6
flow water w1: 30 58, 41 62
flow water w1: 66 56, 54 62
box iron: 116 62 4 20 0
box red: 112 62 12 5 1
flow yellow w1.2: 47 44, 47 66, 54 74, 66 77, 152 77
= Ladle: 28 10
= Tundish: 57 30
= Water-cooled mould: 52 48
= Cooling sprays: 62 63
= Solidifying strand: 53 73
= Guide rollers: 72 71
= Cutting torch: 118 64
= Finished slab: 138 77

@ Electric arc furnace | arc furnace, steel scrap furnace
about three electric arcs melting scrap into steel
words arc furnace, electrode, scrap, slag, tapping, refractory
ellipse stone flat clear: 80 84 62 3
svg steel: M26 32 L134 32 L128 68 Q80 90 32 68 Z
svg brick: M34 34 L126 34 L121 65 Q80 82 39 65 Z
svg orange: M39 55 L121 55 L120 62 Q80 80 40 62 Z
svg sand dark: M39 52 Q60 56 80 52 Q100 56 121 52 L121 56 L39 56 Z
svg iron: M26 32 Q80 10 134 32 Z
tube ink w5: 64 4, 68 44
tube ink w5: 80 2, 80 44
tube ink w5: 96 4, 92 44
bolt cyan: 68 49 3
bolt cyan: 80 49 3
bolt cyan: 92 49 3
glow fire: 80 54 18
poly iron: 44 52, 50 44, 58 53
poly grey dark: 102 53, 108 43, 116 52
poly iron: 110 53, 116 47, 120 53
tube brick w4: 122 59, 140 62, 148 68
flow yellow w1: 122 59, 140 62, 148 68
box grey dark: 140 70 16 14 1
box brick: 22 46 10 12 1
= Electrodes: 80 12
= Roof: 40 27
= Electric arc: 92 49
= Scrap steel: 51 49
= Slag layer: 62 54
= Molten steel: 80 68
= Refractory lining: 37 44
= Tapping spout: 142 64
= Slag door: 26 52

@ Glass float line | float glass process
about flat glass made by floating it on molten tin
words float glass, molten tin, furnace, annealing, cutting, batch
box grey dark: 4 80 152 5 1
poly steel light: 8 10, 26 10, 20 26, 14 26
dots sand: 17 16 6 30 0 4
box brick: 6 28 36 34 2
box orange: 10 44 28 14 1
flame: 16 38 3.4
flame: 30 38 3.4
box brick: 46 28 52 34 2
box ink flat: 48 34 48 22 0
box silver: 48 48 48 8 0
box orange light: 38 44 66 4 0
box grey: 102 36 30 22 2
box cyan light: 98 44 56 4 1
circle grey x4 8,0: 106 51 2.6
circle grey x3 7,0: 135 51 2.6
tube iron w1.6: 142 30, 142 42
svg steel: M138 40 L146 40 L142 44 Z
flow yellow w1: 12 46, 48 46, 92 46
flow white w1: 100 46, 154 46
box iron x4 15,0: 10 62 3 18 0
box iron x4 16,0: 100 58 3 22 0
= Raw materials: 17 14
= Melting furnace: 12 33
= Molten tin bath: 72 53
= Glass ribbon: 80 46
= Annealing oven: 118 38
= Rollers: 114 51
= Cutter: 143 34
= Flat sheet: 150 46
`;
