export default String.raw`
@ Inside the Sun | layers of the sun, solar interior
about the Sun cut open, from core to corona
words core, radiative zone, convective zone, photosphere, corona, fusion
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
glow orange: 70 45 52
ball orange: 70 45 40
wedge coral flat: 70 45 40 -90 40 0
wedge orange light flat: 70 45 37 -90 40 0
wedge gold flat: 70 45 28 -90 40 0
wedge yellow light flat: 70 45 13 -90 40 0
glow white: 75 42 8
bend red w1: 73 12, 84 11, 82 21
bend red w1: 89 20, 101 25, 95 33
bend red w1: 101 36, 111 46, 101 50
bend red w1: 99 57, 101 67, 91 64
flow orange: 80 41, 87 34, 85 29, 93 27, 91 21, 97 18
dots gold: 55 50 18 14 .6
= Core: 75 42
= Radiative zone: 80 27
= Convective zone: 98 42
= Photosphere: 40 25
= Corona: 26 68

@ Sunspot | sunspots, solar granulation
about two cool dark spots on the boiling solar surface
words sunspot, umbra, penumbra, granulation, magnetic field
box orange flat: 0 0 160 90 3
dots yellow: 80 45 78 260 1.6 43
dots gold: 80 45 76 120 1.2 41
circle #A35A24 flat: 52 52 27
line brown dark x40 @52,52: 52 27, 52 38
blob #3A1F12 flat: 40 50, 44 40, 55 38, 64 45, 63 57, 54 65, 44 62
circle #A35A24 flat: 122 56 15
line brown dark x28 @122,56: 122 42, 122 49
blob #3A1F12 flat: 116 54, 121 49, 129 52, 129 60, 122 64, 117 61
curve cream w.8: 55 46, 62 16, 90 8, 112 22, 121 54
curve cream w.8: 52 48, 56 8, 92 -1, 120 16, 126 56
flow white fast: 55 46, 62 16, 90 8, 112 22, 121 54
= Umbra (coolest): 52 56
= Penumbra: 33 62
= Granules: 92 76
= Magnetic field loop: 90 8
= Opposite pole: 123 57

@ Solar flare | prominence, coronal mass ejection
about a magnetic burst throwing hot gas into space
words flare, prominence, coronal mass ejection, magnetic field, plasma
box night flat: 0 0 160 90 3
dots white: 80 45 76 70 .22 42
glow fire: 54 68 28
svg orange: M0 90 L0 76 Q80 48 160 76 L160 90 Z
svg gold flat: M0 90 L0 82 Q80 58 160 82 L160 90 Z
dots yellow: 80 82 60 60 .8 7
curve coral w2.4: 38 66, 34 46, 46 34, 60 40, 64 63
curve orange w1.4: 41 66, 39 50, 48 40, 57 45, 60 63
curve gold w.8: 44 65, 44 54, 50 47, 54 51, 56 63
flow yellow fast: 38 66, 34 46, 46 34, 60 40, 64 63
glow white: 52 64 7
star white: 52 64 5 8
{ pulse 5 @104,30
blob coral clear: 92 40, 90 24, 104 12, 124 10, 136 22, 128 36, 108 42
blob orange clear: 100 34, 102 22, 116 16, 126 24, 116 34
}
flow gold: 60 56, 82 40, 106 28, 140 14
dots gold: 118 24 20 40 .7 14
= Prominence: 36 50
= Flare: 52 64
= Ejected plasma: 124 14
= Photosphere: 140 80
= Corona: 18 40

@ Inside Earth | earth layers, mantle and core
about Earth cut open, crust to inner core
words crust, mantle, outer core, inner core, convection
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
globe: 76 45 41 -72 14
wedge brown flat: 76 45 41 -90 30 0
wedge rock flat: 76 45 39.4 -90 30 0
wedge coral flat: 76 45 36.7 -90 30 0
wedge orange flat: 76 45 22.4 -90 30 0
wedge yellow flat: 76 45 7.8 -90 30 0
bend yellow w1: 86 17, 101 21, 105 37
bend yellow w1: 98 40, 92 28, 82 27
{ spin 20 @76,45
arc gold w.8: 76 45 15 0 110
}
= Crust: 90 6.5
= Upper mantle: 108 34
= Lower mantle: 96 26
= Outer core (liquid): 90 34
= Inner core (solid): 79 42
= Ocean: 40 45

@ Mercury | planet mercury, caloris basin
about the smallest planet, cratered, with a huge iron core
words mercury, craters, iron core, mantle, smallest planet
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
ball grey: 76 45 40
circle grey light flat: 52 34 11
circle grey open w.8: 52 34 11
circle grey open w.6: 52 34 8
circle grey dark flat: 46 58 5
circle grey light flat: 47 57 3.6
circle grey dark flat: 63 68 3.4
circle grey dark flat: 38 43 2.4
circle grey dark flat: 63 17 2.8
circle grey dark flat: 62 52 2
line grey light w.6 x7 @46,58: 46 52, 46 46
wedge rock flat: 76 45 40 -90 45 0
wedge brown flat: 76 45 38.5 -90 45 0
wedge orange flat: 76 45 33 -90 45 0
wedge gold flat: 76 45 17 -90 45 0
glow yellow: 80 42 10
dots grey: 52 52 24 30 .5 24
= Huge iron core: 98 34
= Solid inner core: 84 40
= Thin mantle: 104 58
= Crust: 108 70
= Caloris basin: 52 34
= Impact crater: 46 58

@ Venus | planet venus, runaway greenhouse
about thick clouds trapping heat on a volcanic world
words venus, carbon dioxide, sulfuric acid, greenhouse, volcano
box #F4E3B5 flat: 0 0 160 90 3
ball yellow: 13 9 6
box sand flat clear: 0 26 160 16
svg cream: M0 30 Q10 20 24 27 Q38 18 56 27 Q72 19 90 27 Q108 19 124 27 Q142 20 160 29 L160 38 Q142 45 124 38 Q108 45 90 39 Q72 45 56 38 Q38 45 24 39 Q10 45 0 39 Z
box orange flat clear: 0 42 160 36
svg rock: M0 90 L0 78 L26 74 L48 77 L70 76 L96 54 L104 54 L132 76 L160 73 L160 90 Z
svg lava flat: M96 54 L104 54 L103 57 L109 66 L106 67 L100 58 L97 68 L94 68 L98 57 Z
{ bob .8
cloud: 100 46 7
}
dots lava: 38 83 16 14 .8 4
arrow yellow w1.6: 26 8, 44 26
arrow yellow w1.6: 42 26, 30 13
arrow yellow w1: 46 30, 58 74
bend red w1.4: 62 75, 68 46, 76 66
bend red w1.4: 78 76, 82 44, 90 62
bend red w1.4: 122 74, 130 45, 140 71
= Acid clouds: 72 29
= Reflected sunlight: 34 17
= Trapped heat: 130 55
= CO2 atmosphere: 24 58
= Volcano: 100 72
= Rocky surface: 40 84

@ Mars | red planet, olympus mons
about the red planet, ice caps, giant volcano and canyon
words mars, olympus mons, valles marineris, polar cap, phobos, deimos
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
ball #C1592F: 74 45 39
blob #9C4326 flat: 108.6 54.5, 101.7 61.6, 93.8 65.7, 83.1 65.0, 74.0 66.2, 65.6 69.4, 58.6 71.2, 53.5 72.8, 63.4 76.7, 74.0 75.3, 85.9 74.2, 97.5 70.6, 105.2 64.5
blob #9C4326 flat: 104.6 26.8, 97.9 21.6, 90.1 16.9, 91.9 13.9, 98.5 16.9
blob white flat: 74.0 7.5, 76.5 7.1, 78.9 7.1, 81.8 7.2, 82.7 7.0, 80.4 6.5, 77.6 6.2, 75.4 6.2, 72.3 6.3, 68.9 6.5, 67.6 6.5, 67.9 6.6, 67.7 6.9, 67.9 7.5, 70.5 7.8
blob white flat: 67.3 83.4, 68.1 83.6, 69.6 83.7, 71.7 83.8, 74.0 83.9, 76.3 83.8, 78.4 83.7, 79.9 83.6, 80.7 83.4, 74.0 83.8
blob #CB6337 flat: 83.4 47.1, 81.6 38.4, 75.1 32.5, 68.0 29.0, 60.1 24.9, 52.2 30.2, 48.5 38.5, 45.6 46.1, 47.3 54.6, 51.7 62.6, 59.7 67.1, 67.3 63.6, 75.1 61.7, 82.9 56.4
blob #DB8053: 53.7 35.4, 53.6 33.8, 53.1 32.6, 52.1 31.9, 50.9 31.8, 49.6 32.2, 48.6 33.5, 48.2 35.0, 48.0 36.5, 48.5 37.7, 49.5 38.5, 50.8 38.6, 51.9 37.8, 53.0 36.8
blob #7E331C flat: 51.2 35.1, 51.2 34.9, 51.1 34.7, 51.0 34.6, 50.8 34.5, 50.5 34.6, 50.4 34.8, 50.3 35.1, 50.3 35.3, 50.4 35.6, 50.5 35.7, 50.7 35.7, 50.9 35.6, 51.1 35.4
blob #DB8053: 70.8 40.4, 70.4 39.2, 69.7 38.3, 68.7 37.9, 67.6 37.8, 66.4 38.2, 65.7 39.2, 65.5 40.3, 65.7 41.5, 66.3 42.4, 67.4 43.0, 68.5 43.0, 69.5 42.3, 70.3 41.5
blob #7E331C flat: 68.5 40.3, 68.4 40.2, 68.3 40.0, 68.1 39.9, 67.9 39.9, 67.8 40.0, 67.6 40.1, 67.6 40.3, 67.6 40.5, 67.7 40.7, 67.9 40.8, 68.1 40.8, 68.3 40.7, 68.4 40.5
blob #DB8053: 64.1 47.7, 63.8 46.8, 63.2 46.1, 62.4 45.6, 61.5 45.6, 60.6 45.9, 60.1 46.7, 60.0 47.6, 60.1 48.6, 60.7 49.3, 61.5 49.8, 62.4 49.8, 63.2 49.3, 63.8 48.7
blob #7E331C flat: 62.3 47.7, 62.3 47.5, 62.2 47.4, 62.0 47.3, 61.9 47.3, 61.7 47.4, 61.6 47.5, 61.6 47.7, 61.6 47.8, 61.7 48.0, 61.9 48.1, 62.0 48.1, 62.2 48.0, 62.3 47.9
blob #DB8053: 59.8 53.8, 59.4 52.7, 58.7 51.9, 57.8 51.4, 56.8 51.3, 55.8 51.6, 55.3 52.5, 55.3 53.6, 55.5 54.7, 56.1 55.5, 57.1 56.1, 58.1 56.1, 58.9 55.6, 59.5 54.8
blob #7E331C flat: 57.8 53.7, 57.7 53.5, 57.6 53.4, 57.4 53.3, 57.3 53.3, 57.1 53.4, 57.0 53.5, 57.0 53.7, 57.1 53.9, 57.2 54.0, 57.3 54.1, 57.5 54.1, 57.6 54.0, 57.7 53.9
curve #6E2A18 w1.2: 69.9 52.4, 72.6 53.1, 76.0 53.8, 79.4 53.4
curve #6E2A18 w2.2: 78.7 53.5, 84.0 54.1, 89.0 55.2, 93.6 56.3, 97.3 56.9, 100.8 56.6, 104.1 54.8
curve #6E2A18 w1.2: 84.7 52.5, 88.5 52.6, 92.1 53.7
curve #6E2A18 w1: 104.1 54.8, 106.5 51.6, 107.4 47.4, 106.9 43.4
blob rock: 124 45, 127 43, 130 45, 128 48, 125 48
ball rock: 146 20 1.8
= Olympus Mons: 50.7 35.1
= Tharsis volcanoes: 61.9 47.7
= Valles Marineris: 92.5 56.2
= North ice cap: 74.0 6.7
= Phobos: 127.0 45.0
= Deimos: 146.0 20.0

@ Jupiter | jupiter bands, great red spot
about the giant planet with striped clouds and a huge storm
words jupiter, belts, zones, great red spot, galilean moons
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
ball #E8D7B9: 72 45 41
svg #B9825A flat: M45.2 14 L98.8 14 A41 41 0 0 1 104.5 20 L39.5 20 A41 41 0 0 1 45.2 14 Z
svg #C4946B flat: M35.7 26 L108.3 26 A41 41 0 0 1 110.9 32 L33.1 32 A41 41 0 0 1 35.7 26 Z
svg #A8704A flat: M31.8 37 L112.2 37 A41 41 0 0 1 112.9 42 L31.1 42 A41 41 0 0 1 31.8 37 Z
svg #A8704A flat: M31.3 50 L112.7 50 A41 41 0 0 1 111.8 55 L32.2 55 A41 41 0 0 1 31.3 50 Z
svg #C4946B flat: M34.3 61 L109.7 61 A41 41 0 0 1 105.9 68 L38.1 68 A41 41 0 0 1 34.3 61 Z
svg #B9825A flat: M43 74 L101 74 A41 41 0 0 1 94.9 79 L49.1 79 A41 41 0 0 1 43 74 Z
curve cream w1: 34 39.5, 50 41, 64 38.5, 80 40.5, 96 38, 111 40
curve cream w1: 33 52.5, 48 51, 66 54, 84 51.5, 100 53, 111 52
ellipse cream flat: 90 58 12 7.6
{ spin 40 @90,58
ellipse #B4452F flat: 90 58 9.4 5.6
arc #D8745A w.9: 90 58 3.6 0 300
}
flow white: 33 45, 112 45
ball #E3C85A: 126 62 2.4
ball cream: 136 52 2
ball grey: 147 68 3
ball rock: 153 40 2.8
= Dark belt: 60 40
= Light zone: 60 46
= Great Red Spot: 90 58
= Io: 126 62
= Europa: 136 52
= Ganymede: 147 68
= Callisto: 153 40

@ Inside Jupiter | jupiter interior, metallic hydrogen
about Jupiter cut open, gas turning into liquid metal
words hydrogen, helium, metallic hydrogen, core, magnetic field
box night flat: 0 0 160 90 3
dots white: 80 45 76 50 .22 42
ball #E8D7B9: 70 45 41
svg #B9825A flat: M43.2 14 L96.8 14 A41 41 0 0 1 102.5 20 L37.5 20 A41 41 0 0 1 43.2 14 Z
svg #A8704A flat: M29.8 37 L70 37 L70 42 L29.1 42 A41 41 0 0 1 29.8 37 Z
svg #A8704A flat: M29.3 50 L70 50 L70 55 L30.2 55 A41 41 0 0 1 29.3 50 Z
svg #C4946B flat: M36.1 68 L103.9 68 A41 41 0 0 1 99 74 L41 74 A41 41 0 0 1 36.1 68 Z
wedge sand flat: 70 45 41 -90 40 0
wedge #BFD3EA flat: 70 45 39 -90 40 0
wedge #6C86B8 flat: 70 45 32 -90 40 0
wedge brown light flat: 70 45 17 -90 40 0
wedge brown flat: 70 45 9 -90 40 0
{ spin 25 @70,45
arc cyan light w.8: 70 45 24 0 70
arc cyan light w.8: 70 45 24 180 250
}
flow cyan: 70 8, 124 6, 146 45, 124 84, 70 82
curve cyan light w.6: 70 6, 126 4, 150 45, 126 86, 70 84
= Cloud bands: 40 17
= Gas hydrogen: 103 40
= Metallic hydrogen: 92 34
= Fuzzy core: 80 46
= Magnetic field: 150 45

@ Uranus tilt | uranus, axial tilt
about Uranus rolling round the Sun on its side
words uranus, axial tilt, seasons, rings, rotation axis
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
glow orange: 12 55 16
ball gold: 12 55 7
line grey w.5 dash: 12 55, 60 55
line grey w.5 dash: 60 55, 154 55
globe turn23: 46 55 8 0 0
line white w.7: 42.8 63.6, 49.2 46.4
arc yellow w.7: 46 55 12 270 293
curve cyan light w1: 111.9 27.3, 110.5 28.0, 108.9 30.6, 107.3 34.9, 105.7 40.5, 104.2 47.2, 103.0 54.3, 102.2 61.5, 101.8 68.3, 101.7 74.1, 102.1 78.7, 103.0 81.6, 104.1 82.7
curve cyan light w.5: 112.3 24.3, 110.7 25.1, 109.0 28.0, 107.1 32.7, 105.4 39.0, 103.8 46.3, 102.5 54.2, 101.5 62.2, 101.0 69.7, 101.0 76.2, 101.5 81.2, 102.4 84.5, 103.7 85.7
ball #9FE0E6: 108 55 17
curve cyan light w1: 111.9 27.3, 113.0 28.4, 113.9 31.3, 114.3 35.9, 114.2 41.7, 113.8 48.5, 113.0 55.7, 111.8 62.8, 110.3 69.5, 108.7 75.1, 107.1 79.4, 105.5 82.0, 104.1 82.7
curve cyan light w.5: 112.3 24.3, 113.6 25.5, 114.5 28.8, 115.0 33.8, 115.0 40.3, 114.5 47.8, 113.5 55.8, 112.2 63.7, 110.6 71.0, 108.9 77.3, 107.0 82.0, 105.3 84.9, 103.7 85.7
line white w.9: 77 50.6, 91.2 52.6
line white w.9: 124.8 57.4, 139 59.4
bend yellow w.9: 133 66, 142 59.5, 134 51
line grey w.6 dash: 108 55, 108 13
arc yellow w1: 108 55 25 270 368
text yellow "98°": 131 30 5
text white "23°": 50 38 4
= Sun: 12 55
= Earth, nearly upright: 46 60
= Uranus: 101 47
= Rings: 113.9 31.3
= Spin axis: 80 51
= Orbit plane: 66 55

@ Pluto and Charon | pluto, barycentre
about two bodies circling a point between them
words pluto, charon, barycentre, dwarf planet, kuiper belt
box night flat: 0 0 160 90 3
dots white: 80 45 76 80 .22 42
circle white open w.5 dash: 44 45 17
arc white w.5 dash: 44 45 101 -24 24
line grey w.5 dash: 27 45, 145 45
{ spin 0
ball #D8C2A0: 27 45 9
blob #F6E9D2 flat: 27 47, 29 43, 32 44, 32 47, 29 51
blob #8A5A3C flat: 19.5 48, 24 48.5, 27 52, 22 51.5
ball grey: 145 45 4.6
circle brown flat: 145 42 1.6
}
star yellow flat: 44 45 3 4
bend cyan w.8: 137 62, 142 55, 143 51
bend cyan w.8: 45 25, 33 24, 26 33
line white w.6 both: 27 72, 145 72
arrow white w.6: 80 72, 27 72
arrow white w.6: 92 72, 145 72
= Pluto: 27 39
= Charon: 145 47
= Barycentre: 44 45
= Pluto's small circle: 56 57
= Charon's orbit: 137 77
= About 19,600 km: 110 72

@ Moon surface | lunar surface, maria and craters
about the near side, dark seas and bright craters
words mare, highlands, crater, ejecta rays, near side, tycho
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42

ball silver: 72 45 42
blob grey light flat: 55.8 9.8, 61.5 8.6, 68.5 8.3, 75.6 8.6, 82.4 9.4, 88.1 10.6, 84.6 11.5, 76.2 10.6, 67.8 10.6, 60.3 10.2
blob grey flat: 45.5 32.5, 47.9 22.5, 50.4 15.7, 50.3 13.0, 48.3 12.9, 45.6 13.6, 38.5 22.2, 34.6 32.3, 32.9 43.0, 34.4 52.0, 37.3 57.8, 39.6 57.6, 39.9 48.9, 42.1 42.7
blob grey flat: 46.2 43.6, 46.0 37.6, 44.4 33.8, 42.7 31.6, 40.9 28.9, 38.0 32.6, 36.2 38.3, 35.1 43.6, 35.6 49.3, 37.3 54.8, 40.0 57.7, 41.8 54.9, 44.0 53.6, 46.2 50.0
blob grey flat: 76.9 23.6, 74.8 18.9, 71.5 15.6, 68.3 11.9, 61.6 12.3, 56.3 15.4, 51.8 18.8, 50.0 23.3, 49.2 28.5, 52.0 32.7, 58.4 32.2, 63.8 32.8, 70.2 32.3, 74.4 28.2
blob grey flat: 90.1 25.6, 88.4 22.8, 87.0 19.6, 83.3 18.2, 79.9 18.8, 77.0 20.1, 75.7 22.7, 74.4 25.7, 75.2 29.3, 79.0 30.7, 82.1 32.1, 85.6 33.0, 88.5 31.4, 90.7 29.1
blob grey flat: 101.0 39.0, 101.4 34.7, 98.4 31.1, 94.2 29.8, 90.0 29.9, 87.1 32.4, 83.4 34.8, 81.6 39.1, 85.0 42.8, 87.8 45.8, 91.4 48.2, 95.7 48.3, 99.8 47.2, 101.3 42.9
blob grey flat: 109.5 32.9, 108.6 30.3, 107.1 28.4, 105.4 27.4, 104.3 28.1, 102.7 28.5, 101.6 30.2, 102.6 32.9, 103.7 35.1, 105.1 37.1, 106.7 38.2, 108.5 39.0, 109.3 37.2, 109.3 34.9
blob grey flat: 108.3 50.8, 108.3 45.2, 107.0 40.8, 105.2 40.4, 103.4 39.0, 101.2 39.9, 100.5 45.5, 99.8 50.8, 99.6 55.8, 99.8 59.8, 100.1 63.9, 102.6 62.6, 104.9 59.0, 107.0 56.1
blob grey flat: 98.7 55.8, 98.7 54.0, 97.4 53.1, 96.4 52.1, 95.0 51.5, 93.5 52.7, 92.4 54.1, 92.0 55.8, 92.1 57.4, 92.2 59.3, 93.7 59.9, 95.3 59.3, 96.8 58.9, 97.9 57.5
blob grey flat: 68.5 59.1, 65.9 55.9, 64.2 52.8, 61.5 49.8, 58.2 50.4, 55.4 52.1, 54.2 55.6, 54.2 59.2, 54.0 63.3, 56.8 66.2, 60.1 66.8, 63.1 67.3, 65.7 65.7, 68.0 63.1
blob grey flat: 51.4 62.0, 50.6 60.2, 49.5 58.3, 47.6 57.6, 45.9 57.4, 44.9 58.7, 44.5 60.3, 43.9 61.9, 45.0 64.0, 46.7 65.2, 48.4 66.2, 49.9 66.0, 51.5 65.6, 52.4 64.1
blob grey flat: 77.8 35.6, 77.8 34.4, 76.9 33.5, 75.6 32.8, 74.1 33.1, 73.1 33.8, 71.7 34.4, 71.3 35.6, 72.0 36.7, 72.9 37.6, 74.2 37.9, 75.6 38.2, 77.2 37.9, 77.6 36.6
blob grey flat: 60.8 51.5, 60.2 49.6, 59.1 47.7, 56.7 47.4, 54.7 47.9, 52.5 48.0, 51.1 49.5, 51.0 51.5, 51.6 53.4, 53.4 54.5, 55.0 55.8, 57.5 56.4, 59.0 54.8, 60.1 53.3
blob grey flat: 56.3 39.9, 56.8 37.3, 54.6 35.6, 52.0 35.4, 49.8 34.5, 47.3 35.5, 45.7 37.5, 45.0 39.9, 46.1 42.0, 47.0 44.1, 48.9 46.0, 51.6 45.1, 53.8 44.0, 55.6 42.2
line white w.35: 67.7 73.9, 80.0 75.6
line white w.35: 67.4 74.6, 73.2 79.2
line white w.35: 66.7 75.1, 71.0 85.7
line white w.35: 65.9 75.2, 64.6 84.5
line white w.35: 65.2 74.9, 58.8 83.1
line white w.35: 64.7 74.2, 56.9 77.4
line white w.35: 64.6 73.4, 50.3 71.4
line white w.35: 64.9 72.7, 45.7 57.6
line white w.35: 65.5 72.2, 62.8 65.3
line white w.35: 66.4 72.1, 67.9 60.8
line white w.35: 67.1 72.4, 77.8 58.7
line white w.35: 67.6 73.0, 75.4 69.9
line white w.3 x10 @57.9,37.7: 57.9 36.5, 57.9 32.5
line white w.3 x10 @46.4,39.2: 46.4 38.0, 46.4 36.0
line white w.3 x10 @43.9,27.9: 43.9 26.7, 43.9 24.9
circle silver light: 66.1 73.6 1.7
circle white flat: 66.1 73.6 .6
circle silver light: 57.9 37.7 1.5
circle silver light: 46.4 39.2 .8
circle white flat: 43.9 27.9 .8
ellipse grey dark flat: 67.9 12.1 1.3 .8
ellipse #A9ADB4 flat: 66.6 80.6 1.4 2.8 99
ellipse #E9EBEE open w.3: 66.6 80.6 1.4 2.8 99
ellipse #A9ADB4 flat: 70.6 51.6 1.8 1.8 102
ellipse #E9EBEE open w.3: 70.6 51.6 1.8 1.8 102
ellipse #A9ADB4 flat: 69.9 54.4 1.3 1.3 103
ellipse #E9EBEE open w.3: 69.9 54.4 1.3 1.3 103
ellipse #A9ADB4 flat: 69.9 58.0 1.1 1.2 99
ellipse #E9EBEE open w.3: 69.9 58.0 1.1 1.2 99
ellipse #A9ADB4 flat: 72.6 67.9 2.4 2.8 88
ellipse #E9EBEE open w.3: 72.6 67.9 2.4 2.8 88
ellipse #A9ADB4 flat: 75.3 72.6 1.1 1.5 83
ellipse #E9EBEE open w.3: 75.3 72.6 1.1 1.5 83
ellipse #A9ADB4 flat: 79.1 75.2 1.2 1.8 77
ellipse #E9EBEE open w.3: 79.1 75.2 1.2 1.8 77
ellipse #A9ADB4 flat: 90.1 53.0 1.1 1.2 24
ellipse #E9EBEE open w.3: 90.1 53.0 1.1 1.2 24
ellipse #A9ADB4 flat: 108.3 51.6 0.8 1.6 10
ellipse #E9EBEE open w.3: 108.3 51.6 0.8 1.6 10
ellipse #A9ADB4 flat: 88.2 58.0 1.0 1.2 39
ellipse #E9EBEE open w.3: 88.2 58.0 1.0 1.2 39
ellipse #A9ADB4 flat: 90.7 74.7 0.8 1.5 58
ellipse #E9EBEE open w.3: 90.7 74.7 0.8 1.5 58
ellipse #A9ADB4 flat: 54.6 77.2 1.0 2.1 118
ellipse #E9EBEE open w.3: 54.6 77.2 1.0 2.1 118
ellipse #A9ADB4 flat: 102.2 66.0 0.7 1.5 35
ellipse #E9EBEE open w.3: 102.2 66.0 0.7 1.5 35
ellipse #A9ADB4 flat: 48.1 73.1 1.1 2.3 130
ellipse #E9EBEE open w.3: 48.1 73.1 1.1 2.3 130
ellipse #A9ADB4 flat: 92.3 14.8 0.6 1.0 -56
ellipse #E9EBEE open w.3: 92.3 14.8 0.6 1.0 -56
ellipse #A9ADB4 flat: 103.4 25.9 0.7 1.5 -31
ellipse #E9EBEE open w.3: 103.4 25.9 0.7 1.5 -31
globe: 143 18 8 20 10
= Oceanus Procellarum: 37.8 34.8
= Mare Imbrium: 62.3 22.1
= Sea of Tranquility: 93.4 39.2
= Mare Crisium: 106.4 32.7
= Highlands: 81.9 72.0
= Copernicus crater: 57.9 37.7
= Tycho and rays: 66.1 73.6
= Earth: 143.0 18.0

@ Asteroid belt | asteroids, kirkwood gaps
about rocky leftovers circling between Mars and Jupiter
words asteroid, ceres, mars, jupiter, trojans, orbit
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
circle white open w.3: 80 45 13
circle white open w.3: 80 45 43
{ spin 6 @80,45
dots sand: 80 45 30 24 .8 30
}
circle night flat: 80 45 19
circle white open w.3: 80 45 13
{ spin 9 @80,45
ball rock x26 @80,45: 80 20 1
ball grey x17 @80,45: 93 23.5 .8
ball brown x11 @80,45: 74 17 1.3
}
glow orange: 80 45 11
ball gold: 80 45 5
ball water: 80 36.5 1.6
ball #C1592F: 93 45 1.8
ball silver: 80 71 2.4
ball #D9BC92: 123 45 4.6
dots rock: 101 9 6 16 .8 5
dots rock: 101 81 6 16 .8 5
= Sun: 80 45
= Earth: 80 36.5
= Mars: 93 45
= Ceres: 80 71
= Jupiter: 123 45
= Trojan asteroids: 101 9
= Asteroid belt: 56 29

@ Oort cloud | comet reservoir, kuiper belt
about a vast icy shell far beyond the planets
words oort cloud, kuiper belt, comets, solar system
box night flat: 0 0 160 90 3
dots white: 80 45 76 30 .15 42
dots ice: 70 45 41 130 .5 41
circle night flat: 70 45 27
dots ice: 70 45 29 36 .35 29
dots cyan: 70 45 18 70 .5 6.4
circle night flat: 70 45 5
glow orange: 70 45 6
ball gold: 70 45 2.2
ellipse white open w.35: 70 45 9 3
curve gold w.7 dash: 104 17, 94 30, 80 41, 70 48, 65 45, 70 41, 92 40, 126 46
{ bob .5
svg ice clear flat: M94 29 L110 14 L113 18 Z
ball white: 94 30 1.4
}
arrow white w.6: 90 87, 70 87
arrow white w.6: 90 87, 111 87
= Sun: 70 45
= Planet orbits: 61 45
= Kuiper belt: 53 45
= Oort cloud: 37 25
= Long-period comet: 94 30
= Comet's path: 126 46
= About 100,000 AU: 100 87

@ Meteorite | meteor, meteoroid, shooting star
about a space rock burning through air to the ground
words meteoroid, meteor, meteorite, atmosphere, impact crater
box night flat: 0 0 160 90 3
dots white: 80 18 76 45 .25 18
svg sky clear flat: M0 36 Q80 24 160 36 L160 76 L0 76 Z
svg sky clear flat: M0 52 Q80 42 160 52 L160 76 L0 76 Z
svg soil: M0 90 L0 76 L104 76 Q112 75 116 72 Q126 86 138 72 Q142 75 150 76 L160 76 L160 90 Z
blob rock: 14 10, 19 8, 23 11, 21 16, 16 16
arrow white w.7: 26 16, 40 23
step Meteoroid
circle black flat: 17 12 .9
step Meteor
svg orange clear flat: M48 24 L68 44 L72 39 Z
svg yellow flat: M58 34 L70 45 L72 42 Z
glow fire: 71 43 7
blob brown dark: 68 42, 72 39, 76 42, 75 46, 70 46
flow gold fast: 46 22, 68 40
step Meteorite
blob iron: 122 78, 127 75, 132 78, 130 82, 124 82
dots rock: 126 68 12 14 .7 6
line grey dash w.6: 78 48, 116 70
= Meteoroid: 19 12
= Meteor (glowing): 72 43
= Atmosphere: 30 60
= Meteorite: 127 79
= Crater: 114 74
= Space: 100 10

@ Star life cycle | stellar evolution, life of stars
about two paths a star follows, set by its mass
words nebula, main sequence, red giant, white dwarf, supernova, black hole
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .2 42
blob violet clear flat: 4 46, 8 34, 18 32, 26 40, 24 54, 14 60, 6 56
blob pink clear flat: 8 46, 14 38, 22 44, 18 54, 10 54
dots white: 15 46 9 14 .4 10
arrow white w.7: 25 39, 36 29
arrow white w.7: 25 53, 36 63
ball yellow: 46 22 6
arrow white w.7: 55 22, 68 22
ball coral: 84 22 12
arrow white w.7: 99 22, 111 22
circle cyan open clear w2: 122 22 8
circle pink open clear w1: 122 22 10.5
ball white: 122 22 1.6
arrow white w.7: 135 22, 143 22
ball grey dark: 150 22 2.4
ball ice: 46 68 9
arrow white w.7: 58 68, 66 68
ball red: 84 68 16
arrow white w.7: 103 68, 110 68
{ pulse 6 @122,68
star orange: 122 68 12 12
star yellow: 122 68 7 10
glow white: 122 68 7
}
arrow white w.7: 134 64, 143 56
arrow white w.7: 134 72, 143 80
ball silver: 148 52 3
ball black: 150 80 4.5
ellipse orange open w.8: 150 80 8 2.6
text white "Sun-like": 46 36 3.6
text white "Massive": 46 83 3.6
= Nebula: 8 46
= Main sequence: 46 22
= Red giant: 80 18
= Planetary nebula: 114 16
= White dwarf: 122 22
= Red supergiant: 80 62
= Supernova: 122 68
= Neutron star: 148 52
= Black hole: 150 80

@ Red giant | dying sun, helium core
about an old star swollen, burning hydrogen in a shell
words red giant, helium core, hydrogen shell, convection, expansion
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
glow red: 58 45 54
ball coral: 58 45 42
wedge red flat: 58 45 42 -50 50 0
wedge orange flat: 58 45 39 -50 50 0
wedge yellow flat: 58 45 15 -50 50 0
wedge white flat: 58 45 11 -50 50 0
bend red dark w1: 77 29, 92 33, 82 40
bend red dark w1: 82 50, 92 57, 77 61
glow gold: 62 45 6
arrow cream w1.2: 58 8, 58 1
arrow cream w1.2: 22 45, 9 45
arrow cream w1.2: 58 82, 58 89
ball gold: 142 45 3
circle white open w.4 dash: 142 45 7
= Helium core: 63 45
= Hydrogen-burning shell: 70 52
= Convective envelope: 85 38
= Cool red surface: 33 20
= Swelling outward: 14 45
= Our Sun today: 142 45

@ White dwarf | dead star core
about an Earth-sized ember of a star, very dense
words white dwarf, carbon, oxygen, degenerate, cooling
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
glow cyan: 52 45 40
ball ice: 52 45 30
wedge white flat: 52 45 30 -50 50 0
wedge cyan light flat: 52 45 28 -50 50 0
wedge silver flat: 52 45 26 -50 50 0
wedge grey light flat: 52 45 16 -50 50 0
dots grey dark: 67 45 8 20 .6 14
wave yellow w.5: 22 45 4 45 3 3
wave yellow w.5: 28 24 14 12 3 2.5
wave yellow w.5: 28 66 14 78 3 2.5
globe: 122 45 29 18 10
= Carbon-oxygen core: 62 39
= Helium layer: 72 30
= Thin hydrogen skin: 71 68
= Glowing surface: 34 30
= Earth, about as wide: 122 45

@ Supernova | stellar explosion, core collapse
about a massive star's core collapsing and blowing it apart
words supernova, shock wave, iron core, neutron star, remnant
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
step Onion layers
ball red: 30 45 25
circle orange flat: 30 45 20
circle gold flat: 30 45 15.5
circle yellow light flat: 30 45 11
circle green light flat: 30 45 7.5
circle iron flat: 30 45 4
step Core collapse
arrow white w1.2: 61 45, 72 45
arrow iron dark w1: 30 34, 30 40
arrow iron dark w1: 30 56, 30 50
arrow iron dark w1: 19 45, 25 45
arrow iron dark w1: 41 45, 35 45
step Explosion
{ pulse 4 @112,45
blob coral clear: 80 40, 86 20, 102 14, 110 6, 126 12, 142 20, 140 34, 150 46, 140 60, 142 74, 124 76, 112 86, 98 76, 82 70, 86 56
blob orange clear: 92 45, 98 28, 112 22, 128 28, 134 45, 126 62, 110 68, 96 60
star yellow: 112 45 20 14
circle cyan open w1.2: 112 45 28
glow white: 112 45 14
ball white: 112 45 2.6
}
dots gold: 112 45 40 50 .7 38
= Hydrogen envelope: 30 23
= Iron core: 30 45
= Fusion shells: 40 55
= Shock wave: 132 25
= Debris: 144 70
= Neutron star left: 112 45

@ Pulsar | spinning neutron star, lighthouse
about a spinning neutron star sweeping beams like a lighthouse
words pulsar, neutron star, magnetic axis, radio beam, pulse
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
curve violet light w.6: 80.9 35.1, 82.4 32.8, 84.4 30.7, 86.7 29.1, 89.4 28.0, 92.2 27.6, 94.8 27.9, 97.2 28.9, 99.1 30.6, 100.5 32.7, 101.1 35.2, 101.0 37.8, 100.1 40.4, 98.6 42.7, 96.5 44.7, 94.0 46.2, 91.4 47.2, 88.7 47.7
curve violet light w.6: 79.8 33.1, 81.4 29.4, 83.8 25.7, 86.9 22.4, 90.7 19.8, 94.9 18.2, 99.2 17.5, 103.5 18.0, 107.3 19.6, 110.3 22.2, 112.4 25.5, 113.4 29.4, 113.2 33.6, 111.8 37.7, 109.4 41.4, 106.1 44.5, 102.2 46.9, 98.0 48.5, 93.8 49.2, 89.8 49.2
curve violet light w.6: 78.5 32.7, 79.7 27.5, 82.0 22.0, 85.5 16.6, 90.2 11.7, 95.7 7.9, 101.9 5.4, 108.4 4.5, 114.6 5.2, 120.2 7.5, 124.7 11.3, 127.8 16.3, 129.2 22.0, 128.9 28.2, 126.9 34.2, 123.3 39.7, 118.5 44.3, 112.7 47.9, 106.5 50.2, 100.3 51.2, 94.5 51.1, 89.4 50.2
curve violet light w.6: 70.4 42.4, 67.7 43.1, 65.1 44.2, 62.8 45.9, 60.9 48.0, 59.5 50.5, 58.9 53.1, 59.0 55.7, 59.9 58.1, 61.4 60.0, 63.5 61.5, 66.0 62.2, 68.8 62.3, 71.5 61.7, 74.1 60.4, 76.4 58.6, 78.2 56.4, 79.5 54.1
curve violet light w.6: 68.9 40.7, 64.8 40.9, 60.6 41.9, 56.4 43.8, 52.7 46.4, 49.7 49.8, 47.6 53.7, 46.6 57.8, 46.8 61.9, 48.2 65.7, 50.6 68.8, 53.9 71.1, 57.9 72.3, 62.2 72.4, 66.6 71.4, 70.6 69.4, 74.2 66.5, 77.1 63.1, 79.2 59.4, 80.6 55.7
curve violet light w.6: 69.0 39.4, 63.7 38.7, 57.7 39.0, 51.4 40.5, 45.3 43.2, 39.8 47.1, 35.3 52.1, 32.2 57.8, 30.8 63.9, 31.1 69.9, 33.1 75.5, 36.7 80.1, 41.6 83.4, 47.4 85.2, 53.8 85.4, 60.2 83.9, 66.2 80.9, 71.5 76.7, 75.8 71.7, 78.9 66.2, 80.8 60.7, 81.7 55.6
poly cyan clear flat: 74.4 39.1, 46.3 8.8, 57.5 0.9, 76.4 37.8
poly cyan clear flat: 83.6 52.2, 102.5 89.1, 113.7 81.2, 85.6 50.9
line cyan w.7 dash: 51.3 4.0, 108.7 86.0
flow cyan fast: 74.3 36.8, 53.6 7.3
flow cyan fast: 85.7 53.2, 106.4 82.7
line white w.7 dash: 80 4, 80 86
ball ice: 80 45 9
glow white: 80 45 12
bend yellow w.9: 70 9, 80 14, 90 9
wave gold w.8: 122 14 154 14 4 3
= Neutron star: 86 45
= Spin axis: 80 70
= Magnetic axis: 97.2 69.6
= Radio beam: 59.5 10.5
= Magnetic field lines: 48.9 66.8
= Pulses received: 138 14

@ Accretion disc | black hole disc, x-ray binary
about gas spiralling into a black hole, heating up
words black hole, event horizon, accretion disc, jets, x-rays
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
ball ice: 136 30 17
svg ice clear flat: M122 38 Q112 46 104 48 L106 52 Q118 52 128 44 Z
curve ice w2: 123 39, 112 48, 100 52, 84 57
flow white: 128 40, 112 49, 96 54, 74 57, 46 52, 42 45, 52 38, 70 37
ellipse red flat: 68 47 50 15
ellipse orange flat: 68 47 40 11.6
ellipse gold flat: 68 47 29 8.4
ellipse yellow light flat: 68 47 18 5.2
{ spin 0
svg cyan clear flat: M66 40 L60 2 L76 2 L70 40 Z
svg cyan clear flat: M66 54 L60 88 L76 88 L70 54 Z
}
flow cyan fast: 68 40, 68 3
flow cyan fast: 68 54, 68 87
circle black flat: 68 45 8
circle gold open w.8: 68 45 9
curve cream w.6 dash: 34 47, 46 55, 68 58, 92 54, 102 47
= Event horizon: 68 45
= Hot inner disc: 82 47
= Cooler outer disc: 30 47
= Jet: 68 14
= Companion star: 140 26
= Stolen gas: 112 48

@ Planetary nebula | dying star shell
about a dying Sun-like star shedding glowing shells
words planetary nebula, white dwarf, ionised gas, ultraviolet, shells
box night flat: 0 0 160 90 3
dots white: 80 45 76 80 .22 42
{ pulse 2 @80,45
ellipse red clear flat: 80 45 64 39
ellipse night flat: 80 45 54 32
ellipse red clear flat: 80 45 54 32
ellipse gold clear flat: 80 45 46 27
ellipse green clear flat: 80 45 38 22
ellipse cyan clear flat: 80 45 28 16
blob red clear flat: 24 44, 34 24, 40 30, 34 46, 42 62, 32 66
blob red clear flat: 136 44, 126 24, 120 30, 126 46, 118 62, 128 66
ellipse coral open clear w1.6: 80 45 46 27
ellipse cyan open clear w1: 80 45 30 17
dots gold: 80 45 44 60 .5 25
}
glow white: 80 45 9
ball white: 80 45 2.4
arrow violet light w.7: 84 45, 104 45
arrow violet light w.7: 76 45, 56 45
arrow violet light w.7: 80 41, 80 31
arrow violet light w.7: 80 49, 80 59
= White dwarf: 80 45
= Ultraviolet light: 100 45
= Hot inner gas: 64 36
= Outer red shell: 80 9
= Gas moving out: 130 36

@ Galaxy types | spiral elliptical irregular, hubble fork
about the main shapes of galaxies on the tuning fork
words elliptical, lenticular, spiral, barred spiral, irregular, hubble
box night flat: 0 0 160 90 3
dots white: 80 45 76 40 .2 42
line grey w.5 dash: 21 45, 62 45
curve grey w.5 dash: 62 45, 76 24, 134 22
curve grey w.5 dash: 62 45, 76 66, 134 68
glow cream: 16 45 11
ball cream: 16 45 7
glow cream: 40 45 11
ellipse cream flat: 40 45 9 5
ellipse white clear flat: 64 45 12 3.6
ball cream: 64 45 3.6
ellipse violet clear flat: 98 22 15 12
curve ice w1.3: 101.0 22.0, 101.3 24.3, 98.8 26.6, 94.0 26.7, 89.8 23.8, 89.1 18.5, 93.7 13.7, 102.1 12.4, 110.1 16.4
curve ice w1.3: 95.0 22.0, 94.7 19.7, 97.2 17.4, 102.0 17.3, 106.2 20.2, 106.9 25.5, 102.3 30.3, 93.9 31.6, 85.9 27.6
ball gold: 98 22 3
ellipse violet clear flat: 132 22 15 12
curve ice w1.3: 135.0 22.0, 136.0 23.5, 135.7 25.5, 133.8 27.5, 130.5 28.7, 126.3 28.5, 122.3 26.5, 119.4 22.9, 118.8 18.2
curve ice w1.3: 129.0 22.0, 128.0 20.5, 128.3 18.5, 130.2 16.5, 133.5 15.3, 137.7 15.5, 141.7 17.5, 144.6 21.1, 145.2 25.8
ball gold: 132 22 3
ellipse violet clear flat: 98 68 15 12
line gold w2.2: 92 68, 104 68
curve ice w1.3: 104.0 68.0, 103.6 71.4, 100.1 74.2, 94.6 74.7, 89.3 72.0, 87.1 66.9, 89.5 61.2, 96.3 57.7, 105.0 58.3
curve ice w1.3: 92.0 68.0, 92.4 64.6, 95.9 61.8, 101.4 61.3, 106.7 64.0, 108.9 69.1, 106.5 74.8, 99.7 78.3, 91.0 77.7
ball gold: 98 68 3
ellipse violet clear flat: 132 68 15 12
line gold w2.2: 126 68, 138 68
curve ice w1.3: 138.0 68.0, 138.5 70.0, 137.9 72.3, 136.0 74.5, 132.9 76.0, 128.9 76.4, 124.7 75.6, 120.9 73.4, 118.2 69.9
curve ice w1.3: 126.0 68.0, 125.5 66.0, 126.1 63.7, 128.0 61.5, 131.1 60.0, 135.1 59.6, 139.3 60.4, 143.1 62.6, 145.8 66.1
ball gold: 132 68 3
blob ice clear flat: 146 40, 153 36, 157 44, 151 50, 155 54, 147 56, 144 48
dots white: 150 46 6 14 .6 7
= Round elliptical: 16 45
= Flattened elliptical: 40 45
= Lenticular: 64 45
= Spiral: 98 22
= Open spiral: 132 22
= Barred spiral: 98 68
= Irregular: 150 46

@ Gravitational lens | einstein ring, bending of light
about a heavy cluster bending distant light
words gravitational lens, einstein, cluster, image, spacetime
box night flat: 0 0 160 90 3
dots white: 80 45 76 60 .22 42
curve yellow w1: 18.0 45.0, 40.0 38.3, 62.0 31.5, 72.0 28.8, 80.0 27.7, 88.0 28.5, 98.0 31.3, 121.0 38.2, 143.0 44.7
flow white: 18.0 45.0, 40.0 38.3, 62.0 31.5, 72.0 28.8, 80.0 27.7, 88.0 28.5, 98.0 31.3, 121.0 38.2, 143.0 44.7
curve yellow w1: 18.0 45.0, 40.0 51.7, 62.0 58.5, 72.0 61.2, 80.0 62.3, 88.0 61.5, 98.0 58.7, 121.0 51.8, 143.0 45.3
flow white: 18.0 45.0, 40.0 51.7, 62.0 58.5, 72.0 61.2, 80.0 62.3, 88.0 61.5, 98.0 58.7, 121.0 51.8, 143.0 45.3
line yellow w.6 dash: 98 31.3, 24 9.3
line yellow w.6 dash: 98 58.7, 24 80.7
curve ice w1.8: 17.5 11.2, 20.6 9.7, 24 9.2, 27.4 9.7, 30.5 11.2
curve ice w1.8: 17.5 78.8, 20.6 80.3, 24 80.8, 27.4 80.3, 30.5 78.8
ellipse violet clear flat: 18 45 8 4
ball violet light: 18 45 2.6
glow gold: 80 45 17
ball gold: 78 43 4.4
ball cream: 85 47 3
ball orange light: 79 51 2.4
ball gold: 73 48 2
globe: 146 45 3.4 20 10
= Distant galaxy: 18 45
= Galaxy cluster: 85 47
= Bent light: 80 27.7
= Earth: 146 45
= Apparent image: 24 9.2
= Second image: 24 80.8

@ Exoplanet transit | transit method, light curve
about a planet dimming its star as it crosses
words exoplanet, transit, light curve, orbit, brightness, telescope
box night flat: 0 0 160 90 3
dots white: 80 24 76 40 .22 22
glow gold: 80 25 34
ball gold: 80 25 21
line white w.3 dash: 24 30, 136 30
circle black flat: 30 30 4.6
circle black flat: 76 30 4.6
circle black flat: 130 30 4.6
arrow white w.8: 40 34, 58 34
box white flat: 12 52 136 34 2
line ink w.7: 22 57, 22 80, 142 80
curve blue w1.3: 24 62, 40 62, 54 62
line blue w1.3: 54 62, 64 72, 96 72, 106 62
line blue w1.3: 106 62, 140 62
flow coral: 24 62, 54 62, 64 72, 96 72, 106 62, 140 62
line grey w.4 dash: 30 36, 30 62
line grey w.4 dash: 76 36, 76 72
line grey w.4 dash: 130 36, 130 62
text ink "time": 132 84 3.4
text ink "brightness": 53 78 3.4
= Star: 88 16
= Planet: 76 30
= Orbit path: 116 30
= Full brightness: 120 62
= The dip: 90 72

@ Reflecting telescope | newtonian reflector
about a curved mirror focusing starlight
words mirror, concave, focus, eyepiece, aperture, secondary mirror
box iron flat: 18 22 112 2.6 1
box iron flat: 18 62 112 2.6 1
box iron: 128 22 5 42.6 1
box sky flat clear: 18 25 110 37
svg silver: M121 25 Q132 43.5 121 62 L127 62 L127 25 Z
line steel w1: 46 25, 46 40
line steel w2.6: 42.5 40, 49.5 47
box iron: 41 6 10 16 1
ellipse sky: 46 7 3.6 1.6
box steel: 70 65 14 7 2
tube wood w3: 76 72, 56 89
tube wood w3: 78 72, 98 89
tube wood w3: 77 72, 77 89
line yellow w.8: 2 31, 122.5 31, 47.3 44.8, 46 6
line yellow w.8: 2 56, 122.5 56, 44.7 42.2, 46 6
flow gold: 2 31, 122.5 31, 47.3 44.8, 46 6
flow gold: 2 56, 122.5 56, 44.7 42.2, 46 6
= Starlight: 8 31
= Primary concave mirror: 125 50
= Flat secondary mirror: 46 43
= Eyepiece: 42 10
= Open end: 19 62
= Tube: 96 23
= Mount: 77 69

@ Radio telescope | dish antenna, radio astronomy
about a curved dish focusing faint radio waves
words radio waves, dish, receiver, parabola, focus, interferometer
box sky flat clear: 0 0 160 76 3
box grass flat: 0 76 160 14
poly steel: 68 78, 74 54, 86 54, 92 78
line iron w.8: 70 72, 88 60
line iron w.8: 90 72, 72 60
circle iron: 80 52 5
{ sway 2 @80,52
svg silver: M42 20 Q56 74 122 52 Z
svg silver light flat: M42 20 Q62 60 122 52 Z
line iron w1.1: 42 20, 100 14
line iron w1.1: 122 52, 100 14
line iron w1.1: 76 49, 100 14
box iron: 96 9 9 8 1.6
}
line violet w.5: 140 2, 80 46.5, 100 16
line violet w.5: 124 0, 57 37, 98 15
wave violet w.8: 152 2 122 24 3 4
flow violet: 124 0, 57 37, 100 14
flow violet: 140 2, 80 46.5, 100 14
curve ink w1: 104 14, 130 40, 130 70, 134 76
box steel: 128 68 22 14 1.4
curve teal w.7: 132 76, 135 72, 138 78, 141 74, 146 76
= Radio waves: 146 7
= Parabolic dish: 54 44
= Receiver at focus: 101 12
= Support struts: 111 33
= Steering mount: 80 52
= Signal cable: 130 52
= Computer: 144 80

@ Space telescope | hubble, orbiting observatory
about a mirror telescope working above the blurring air
words space telescope, mirror, solar panels, orbit, infrared, aperture
box night flat: 0 0 160 90 3
dots white: 80 36 76 70 .22 34
svg water: M0 90 L0 80 Q80 64 160 80 L160 90 Z
curve sky w2 clear: 0 77, 40 70, 80 68, 120 70, 160 77
{ bob .8
box silver: 46 30 66 20 3
box silver dark: 90 27 26 26 3
ellipse black: 46 40 4 10
tube silver w1.4: 46 30, 30 18
ellipse steel: 30 18 2 6 40
box iron flat: 70 14 2.4 16
box iron flat: 70 50 2.4 16
box blue dark: 56 6 30 14 1
grid sky: 56 6 30 14 6 2
box blue dark: 56 60 30 14 1
grid sky: 56 60 30 14 6 2
tube steel w1: 104 53, 104 62
ellipse silver light: 104 65 7 3
line steel light w.6 x3 8,0: 58 31, 58 49
}
line yellow w.7: 4 34, 46 36
line yellow w.7: 4 46, 46 44
flow yellow: 4 34, 46 36
flow yellow: 4 46, 46 44
= Starlight: 14 35
= Aperture door: 30 18
= Tube and mirrors: 68 40
= Instruments: 104 40
= Solar panel: 82 10
= Radio antenna: 104 65
= Earth: 36 82

@ Space station | iss, orbital laboratory
about a laboratory in orbit, built from joined modules
words space station, module, solar arrays, orbit, microgravity, docking
box night flat: 0 0 160 90 3
dots white: 80 36 76 70 .22 34
svg water: M0 90 L0 82 Q80 68 160 82 L160 90 Z
{ bob .6
box steel: 8 40 144 3.4 1
line iron w.5 x23 6,0: 12 40, 18 43.4
{ mirror80
box brass dark: 9 6 11 32 .6
grid brass light: 9 6 11 32 2 10
box brass dark: 23 6 11 32 .6
grid brass light: 23 6 11 32 2 10
box brass dark: 9 46 11 30 .6
grid brass light: 9 46 11 30 2 10
box brass dark: 23 46 11 30 .6
grid brass light: 23 46 11 30 2 10
box white: 50 44 7 20 .6
}
box silver light: 75 16 11 16 4
box silver: 75 31 11 16 4
box silver light: 75 46 11 18 4
box silver: 75 63 11 12 4
box silver light: 62 49 13 9 3
box silver light: 86 49 16 9 3
poly iron: 77 75, 84 75, 82 80, 79 80
circle sky: 80.5 39 2
box white: 76 80 9 8 3
}
= Solar arrays: 15 20
= Truss: 62 41.5
= Laboratory module: 94 53
= Living module: 80 22
= Radiator panel: 107 56
= Docking port: 80 77
= Visiting spacecraft: 80 85
= Earth: 34 84

@ Saturn V | moon rocket, three stages
about the three-stage rocket that took people moonward
words saturn v, stage, command module, lunar module, engine, thrust
box sky flat clear: 0 0 160 90 3
{ bob .5
poly white: 36 37, 63 37, 63 63, 36 63
box white: 62 37 30 26 0
poly white: 92 37, 101 41, 101 59, 92 63
box white: 100 41 22 18 0
poly silver: 122 41, 133 46, 133 54, 122 59
box silver: 133 46 9 8 0
cone silver light: 141 46 1 1
poly grey light: 142 46, 149 49, 149 51, 142 54
line red dark w1.2: 149 50, 158 50
box red flat: 156 49 3 2 0
box ink flat: 42 37 4 26 0
box ink flat: 58 37 4 26 0
box ink flat: 92 41 4 18 0
box ink flat: 118 41 3 18 0
box white: 17 37 20 26 1
poly iron: 36 37, 24 37, 29 31
poly iron: 36 63, 24 63, 29 69
poly iron: 17 39, 10 37, 10 45, 17 43
poly iron: 17 48, 10 46, 10 54, 17 52
poly iron: 17 57, 10 55, 10 63, 17 61
{ blink
flame: 8 41 3
}
}
flow fire fast: 9 41, 0 41
flow fire fast: 9 50, 0 50
flow fire fast: 9 59, 0 59
text ink "USA": 76 51.5 6
line ink w.5: 17 74, 62 74
line ink w.5: 62 74, 101 74
line ink w.5: 101 74, 122 74
line ink w.5 x4 0,0: 17 71, 17 77
line ink w.5: 62 71, 62 77
line ink w.5: 101 71, 101 77
line ink w.5: 122 71, 122 77
text ink "Stage 1": 39 80 4
text ink "Stage 2": 81 80 4
text ink "Stage 3": 111 80 4
= Five F-1 engines: 12 41
= Fins: 28 33
= Liquid fuel tanks: 52 50
= Lunar module inside: 127 47
= Service module: 137 50
= Command module: 144 53
= Escape tower: 157 49

@ Lunar module | apollo lander, eagle
about the two-part Apollo Moon lander
words lunar module, ascent stage, descent stage, footpad, thruster
box night flat: 0 0 160 90 3
dots white: 80 30 76 60 .22 28
globe: 140 16 7 -60 10
svg grey: M0 90 L0 76 Q30 72 60 78 Q100 84 130 76 Q148 74 160 78 L160 90 Z
ellipse grey dark flat: 24 82 9 2
ellipse grey dark flat: 134 84 7 1.6
tube brass w1.6: 62 54, 42 76
tube brass w1.6: 98 54, 118 76
line brass w.9: 62 64, 48 70
line brass w.9: 98 64, 112 70
ellipse brass: 41 77 6 1.8
ellipse brass: 119 77 6 1.8
poly brass: 58 48, 102 48, 106 54, 104 66, 56 66, 54 54
line brass dark w.6 x5 9,0: 62 49, 60 65
poly iron: 74 66, 86 66, 91 74, 69 74
line steel w.8 x4 0,3: 74 67, 74 67
line steel w1: 100 62, 112 76
line steel w.7 x5 2,2.6: 100 62, 104 60
poly silver: 60 48, 58 30, 68 20, 94 20, 104 32, 100 48
box silver dark: 96 30 14 16 2
poly sky: 66 27, 75 27, 72 36
poly sky: 92 27, 83 27, 86 36
box iron: 74 37 10 11 1.5
poly iron: 58 34, 50 31, 50 39, 58 38
poly iron: 104 34, 112 31, 112 39, 104 38
tube steel w.8: 66 20, 58 10
ellipse steel light: 56 9 6 3 -30
line steel w.8: 90 20, 92 9
circle steel light: 92 8 2
= Ascent stage: 66 42
= Descent stage: 68 60
= Windows: 89 29
= Crew hatch: 79 42
= Descent engine: 80 71
= Footpad: 41 77
= Ladder: 106 69
= Radar antenna: 56 9

@ Mars rover | rover, robotic explorer
about a six-wheeled robot studying rocks on Mars
words rover, mast camera, robotic arm, rocker bogie, mars
box #F0C9A6 flat: 0 0 160 90 3
svg #D08A5E flat: M0 68 Q30 54 58 66 Q90 52 124 64 Q142 58 160 62 L160 90 L0 90 Z
svg #A9552F flat: M0 90 L0 80 Q40 74 80 80 Q120 84 160 76 L160 90 Z
blob rock: 134 76, 140 68, 148 69, 152 76, 146 80, 137 80
line iron w2.2: 44 72, 58 58, 80 72
line iron w2.2: 58 58, 72 52, 100 72
{ spin 40 @44,72
circle iron dark: 44 72 9
circle steel: 44 72 4
line iron w.8 x6 @44,72: 44 68, 44 64
}
{ spin 40 @80,72
circle iron dark: 80 72 9
circle steel: 80 72 4
line iron w.8 x6 @80,72: 80 68, 80 64
}
{ spin 40 @100,72
circle iron dark: 100 72 9
circle steel: 100 72 4
line iron w.8 x6 @100,72: 100 68, 100 64
}
box silver: 46 38 60 15 3
box silver dark flat: 50 46 52 4 1
poly iron: 46 40, 30 32, 34 26, 48 38
line iron w.5 x4 3,1.7: 32 33, 37 28
box steel: 66 16 4 23 1
box white: 60 9 17 10 2
circle black flat: 72 14 2.6
circle black flat: 64 14 1.6
ellipse gold: 92 26 9 9
line steel w1: 92 34, 92 39
line steel w.8: 52 38, 46 14
{ sway 3 @106,44
tube steel w2.4: 105 44, 122 34, 134 54
circle iron: 122 34 2.4
box iron: 130 53 9 9 2
}
= Mast camera: 72 12
= High-gain antenna: 94 24
= Power unit: 36 31
= Body with instruments: 78 41
= Robotic arm: 117 37
= Drill and tools: 134 58
= Rocker-bogie legs: 66 54
= Wheels: 100 75
= Martian rock: 144 75

@ Lagrange points | five balance points, L1 to L5
about five spots where a craft keeps pace with Earth
words lagrange point, orbit, sun, earth, gravity, trojans
box night flat: 0 0 160 90 3
dots white: 80 45 76 50 .2 42
circle white open w.4 dash: 74 45 36
line grey w.4 dash: 74 45, 92 13.8
line grey w.4 dash: 74 45, 92 76.2
line grey w.4 dash: 92 13.8, 110 45
line grey w.4 dash: 92 76.2, 110 45
line grey w.4: 38 45, 128 45
glow orange: 74 45 15
ball gold: 74 45 8
globe: 110 45 4.6 0 90
ball silver: 98 45 1.7
ball silver: 123 45 1.7
ball silver: 38 45 1.7
ball green: 92 13.8 2.4
ball green: 92 76.2 2.4
arrow cyan w.9: 113 39, 109 28
arc yellow w.6: 74 45 12 300 360
text yellow "60°": 89 39 3.6
= Sun: 74 45
= Earth: 110 46
= L1: 98 45
= L2: 123 45
= L3: 38 45
= L4 (leads Earth): 92 13.8
= L5 (trails Earth): 92 76.2
= Earth's orbit: 48 70

@ Hohmann transfer | transfer orbit, earth to mars
about the fuel-saving path between orbits
words transfer orbit, ellipse, burn, perihelion, aphelion, launch window
box night flat: 0 0 160 90 3
dots white: 80 45 76 50 .2 42
circle cyan open w.6: 70 45 18
circle coral open w.6: 70 45 38
glow orange: 70 45 12
ball gold: 70 45 6
svg gold w1.2 open: M88 45 A28 26.2 0 0 0 32 45
svg gold w.5 open dash: M32 45 A28 26.2 0 0 0 88 45
flow yellow: 88 45, 85.3 33.8, 74.2 23.2, 60 18.8, 45.8 23.2, 35.8 33, 32 45
globe: 88 45 3.4 0 90
ball #C1592F: 32 45 3
ball #C1592F dark: 97.3 18.6 2.2
arrow white w1.2: 88 41, 88 28
arrow white w1.2: 32 48, 32 62
= Sun: 70 45
= Earth at launch: 88 46
= Mars on arrival: 32 45
= Mars at launch: 97.3 18.6
= First burn: 88 32
= Second burn: 32 58
= Transfer path: 60 19
= Mars orbit: 92 76

@ Tidal locking | synchronous rotation, same face
about one spin per orbit, one face inward
words tidal locking, rotation, revolution, near side, far side
box night flat: 0 0 160 90 3
dots white: 80 45 76 50 .2 42
circle white open w.4 dash: 80 45 33
arrow gold w.9 sharp: 108.0 27.5, 106.7 25.6, 105.3 23.8, 103.7 22.1, 102.1 20.5, 100.3 19.0, 98.5 17.6
arrow gold w.9 sharp: 62.5 17.0, 60.6 18.3, 58.8 19.7, 57.1 21.3, 55.5 22.9, 54.0 24.7, 52.6 26.5
arrow gold w.9 sharp: 52.0 62.5, 53.3 64.4, 54.7 66.2, 56.3 67.9, 57.9 69.5, 59.7 71.0, 61.5 72.4
arrow gold w.9 sharp: 97.5 73.0, 99.4 71.7, 101.2 70.3, 102.9 68.7, 104.5 67.1, 106.0 65.3, 107.4 63.5
globe: 80 45 13 0 90
ball grey light: 113 45 8
ball grey light: 80 12 8
ball grey light: 47 45 8
ball grey light: 80 78 8
circle red flat: 106.5 45 2
circle red flat: 80 18.5 2
circle red flat: 53.5 45 2
circle red flat: 80 71.5 2
= Earth: 80 45
= Moon: 116 42
= Face toward Earth: 80 18.5
= Far side: 39.5 45
= Orbit, 27 days: 103 68
= One spin, 27 days: 80 84

@ Stellar parallax | parallax, parsec, star distance
about a near star seeming to shift as Earth moves
words parallax, parsec, baseline, astronomical unit, distant stars
box night flat: 0 0 160 90 3
dots white: 140 45 17 36 .45 43
ellipse cyan open w.5 dash: 24 45 8 27
glow gold: 24 45 9
ball gold: 24 45 4.6
line yellow w.6: 24 18, 140 74
line cyan w.6: 24 72, 140 16
line grey w.5 dash: 24 45, 82 45
line white w.8: 24 18, 24 72
globe: 24 18 3.4 0 20
globe: 24 72 3.4 0 20
ball coral: 80 45 3.4
star white: 140 74 2.4 5
star white: 140 16 2.4 5
arc white w.6: 80 45 18 154 180
text white "p": 58 39.5 4.4
text white "1 AU": 16 32 3.4
= Earth in January: 24 18
= Earth in July: 24 72
= Sun: 24 45
= Nearby star: 80 45
= Parallax angle: 62.6 49
= Seen in January: 140 74
= Seen in July: 140 16
= Distant stars: 146 45
`;
