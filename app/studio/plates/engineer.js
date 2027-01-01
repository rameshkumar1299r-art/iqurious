export default String.raw`
@ Ball bearing | ball bearings, rolling bearing
about hard balls rolling between two rings, so little is rubbed
words bearing, race, cage, friction, shaft
circle steel: 80 45 43
circle silver light: 80 45 34
circle brass open w2.4: 80 45 27.5
{ spin40 @80,45
ball silver x9 @80,45: 80 17.5 6.4
}
circle steel: 80 45 21
circle white: 80 45 12
{ spin90 @80,45
circle iron: 80 45 11.6
box steel light: 78 31.8 4 5 1
}
bend ink w.9: 108 8, 126 20, 130 40
= Outer ring: 80 6
= Inner ring: 68 56
= Rolling ball: 80 17.5
= Cage: 99.5 64.5
= Shaft: 80 50

@ Planetary gears | epicyclic gear train, sun and planet
about small gears circling a centre gear inside a ring
words sun gear, planet gear, ring gear, carrier, gear ratio
circle steel: 80 45 43.5
circle cream flat: 80 45 36
poly steel flat x36 @80,45: 78.2 8.6, 81.8 8.6, 80.8 12, 79.2 12
gear gold spin30 @80,45: 80 45 12.4 14
gear silver spin-30 @80,22: 80 22 12.4 14
gear silver spin-30 @99.9,56.5: 99.9 56.5 12.4 14
gear silver spin-30 @60.1,56.5: 60.1 56.5 12.4 14
tube brass w3.4: 80 22, 80 45
tube brass w3.4: 99.9 56.5, 80 45
tube brass w3.4: 60.1 56.5, 80 45
ball iron: 80 22 2.6
ball iron: 99.9 56.5 2.6
ball iron: 60.1 56.5 2.6
ball iron: 80 45 3.6
= Ring gear: 119 45
= Sun gear: 85 40
= Planet gear: 72 20
= Carrier: 90 50.7
= Planet pin: 60.1 56.5

@ Universal joint | hooke joint, cardan joint
about two shafts at an angle passing on their turning
words universal joint, yoke, cross, drive shaft, angle
line grey dash: 6 45, 150 45
box steel: 6 39 46 12 2
tube brass w6: 80 21, 80 69
ball brass: 80 45 6
svg steel light: M48 37 L58 37 L70 18 Q80 12 90 18 Q92 26 86 29 Q80 32 74 28 L64 45 L74 62 Q80 58 86 61 Q92 64 90 72 Q80 78 70 72 L58 53 L48 53 Z
circle brass: 80 22 4.4
circle brass: 80 68 4.4
svg iron: M80 37 Q72 45 80 53 L102 60 L107 66 L114 66 L120 49 L113 47 L105 50 Z
tube iron w12: 114 57, 150 70
circle brass: 80 45 5.4
circle ink flat: 80 45 1.6
bend ink w1: 24 32, 34 45, 24 58
bend ink w1: 133 52, 133 64, 140 76
= Input shaft: 14 45
= Yoke: 68 22
= Cross: 80 33
= Bearing cap: 80 68
= Output shaft: 144 68

@ Hydraulic jack | bottle jack
about small strokes on a little piston raise a big load
words hydraulic jack, piston, oil, valve, pressure, ram
box iron: 24 76 112 10 2
box steel: 34 46 24 30 1
box cream flat: 39 46 14 30
box gold flat: 39 62 14 14
box steel: 80 34 44 42 1
box cream flat: 86 34 32 42
box gold flat: 86 52 32 24
box gold flat: 53 70 33 5
flow brass fast: 46 68, 46 72.5, 70 72.5, 96 72.5
{ slide0
box silver: 39.4 54 13.2 8 1
box silver: 43 26 6 28 1
}
tube iron w4: 46 27, 8 14
ball black: 8 14 3.6
circle iron: 46 27 2.2
box silver: 86.4 43 31.2 9 1
box silver: 94 20 16 23 1
box coral: 70 8 64 12 2
ball iron: 68 72.5 3
ball iron: 58 72.5 0.1
arrow ink w1.6: 22 6, 22 17
arrow ink w1.6: 144 26, 144 8
= Handle: 16 17
= Small piston: 40 58
= One-way valve: 68 72.5
= Oil: 108 64
= Big ram: 102 30
= Heavy load: 126 14

@ Distillation column | fractionating column
about boiling a mixture apart by boiling point, tray by tray
words distillation, column, tray, reflux, condenser, reboiler
box steel light: 58 10 30 74 14
line iron w1.4 x7 0,8: 58.6 22, 78 22
line iron w1.4 x6 0,8: 68 26, 87.4 26
dots white: 73 50 12 26 .7 28
box coral flat clear: 58.6 72 28.8 8
tube grey w3: 8 46, 58 46
flow brass: 8 46, 58 46
tube grey w3: 73 10, 73 3, 112 3, 112 14
circle cyan: 112 22 9
wave blue: 104 22 120 22 4 2
tube grey w3: 112 31, 112 38
ellipse steel: 118 44 14 7
tube grey w2.4: 105 44, 87 24
flow cyan: 105 44, 87 24
tube grey w2.4: 132 44, 152 44
flow cyan: 118 44, 154 44
tube grey w3: 73 83, 73 88, 108 88, 108 78
circle coral: 108 70 9
wave fire: 100 70 116 70 4 2
tube grey w2.4: 104 62, 88 68
flow fire: 73 86, 108 87, 108 74, 88 68
tube grey w2.4: 117 72, 150 72
flow brick slow: 117 72, 152 72
= Feed in: 22 46
= Trays: 62 38
= Condenser: 112 16
= Reflux drum: 122 46
= Light product: 148 44
= Reboiler: 108 75
= Heavy product: 146 72

@ Rotor head | helicopter rotor head, swashplate
about rods tilt each blade's angle as the rotor turns
words rotor, blade, swashplate, pitch link, mast, hub
box iron: 66 78 28 12 2
box steel: 75 18 10 62 2
ellipse grey: 80 67 27 6
ellipse steel light: 80 59 27 6
tube brass w2.6: 56 59, 58 41
tube brass w2.6: 104 59, 102 41
tube iron w2.4: 62 68, 55 86
tube iron w2.4: 98 68, 105 86
ball silver: 56 59 2.6
ball silver: 104 59 2.6
ball silver: 58 40 2.6
ball silver: 102 40 2.6
box iron: 46 27 68 12 4
ellipse steel: 80 33 16 10
ball iron: 80 22 6
box steel light: 34 26 20 14 3
box steel light: 106 26 20 14 3
circle iron: 44 33 3.4
circle iron: 116 33 3.4
line iron w2: 54 34, 58 40
line iron w2: 106 34, 102 40
poly iron: 34 27, 2 25, 2 37, 34 39
poly iron: 126 27, 158 25, 158 37, 126 39
box coral flat: 2 25 6 12
box coral flat: 152 25 6 12
bend ink w1.2: 62 12, 80 4, 98 12
= Blade: 18 32
= Blade grip: 116 28
= Hub: 80 33
= Pitch link: 57 50
= Swashplate: 92 61
= Mast: 80 48
= Control rod: 101 77

@ Wing flaps | slats and flaps, high lift devices
about slat and flap spread the wing for slow landing
words wing, flap, slat, spoiler, lift, airflow
flow cyan slow: 2 27, 16 24, 34 18, 60 16, 90 22, 120 40, 140 62, 156 76
flow cyan slow: 2 40, 10 36, 22 24, 44 23, 72 23, 100 31, 122 48, 140 70, 152 82
flow cyan slow: 2 60, 18 56, 40 55, 70 52, 96 52, 112 62, 128 80
poly steel light: 29.8 33.0, 34.5 31.3, 39.2 30.0, 43.8 29.1, 48.5 28.5, 53.2 28.1, 57.8 27.8, 62.5 27.8, 67.2 28.0, 71.8 28.3, 76.5 28.6, 81.2 29.1, 85.8 29.7, 90.5 30.3, 95.2 31.0, 99.8 31.8, 104.5 32.7, 109.2 33.6, 113.8 34.6, 107.1 35.3, 101.5 36.9, 98.7 40.0, 98.2 42.3, 92.5 42.7, 86.8 43.1, 81.1 43.4, 75.4 43.8, 69.7 44.1, 64.0 44.3, 58.3 44.6, 52.6 44.9, 46.9 45.0, 41.2 45.1, 35.5 45.0, 29.8 44.5, 27.0 42.7, 26.5 37.8, 27.8 35.0
box iron: 43.1 30.2 2.6 13.7 .6
box iron: 87.9 31.3 2.6 10.4 .6
poly steel: 25.0 32.4, 22.7 34.3, 20.7 36.1, 18.9 37.9, 17.4 39.6, 16.2 41.4, 15.3 43.0, 14.8 44.7, 15.0 46.5, 15.9 47.7, 17.1 48.2, 18.4 48.4, 20.0 48.4, 21.7 48.2, 17.6 44.5, 18.2 41.0, 21.4 36.9
poly steel: 108.8 42.5, 110.0 41.9, 111.3 41.9, 112.8 42.4, 114.4 43.1, 116.2 44.0, 118.0 45.2, 119.9 46.6, 121.9 48.2, 124.1 49.9, 126.2 51.8, 128.4 53.9, 130.7 56.1, 133.0 58.5, 135.4 61.1, 132.3 59.7, 129.3 58.0, 126.6 56.5, 123.9 55.1, 121.5 53.7, 119.1 52.2, 117.0 50.8, 115.0 49.4, 113.3 48.1, 111.8 46.9, 110.5 45.7, 109.5 44.5, 108.9 43.5
line iron w1: 32.1 44.7, 18.4 48.4
line iron w1.4: 99.3 39.0, 111.8 45.0
poly grey: 91.4 30.5, 102.6 20.4, 103.9 21.9, 94.0 31.7
line iron w1: 97.4 34.5, 98.4 26.6
= Slat: 16.2 43.4
= Main spar: 44.4 36.0
= Spoiler: 97.0 25.4
= Flap: 119.4 50.0
= Airflow: 60 16

@ Rocket stage | liquid rocket, rocket cutaway
about two big tanks feed pumps and a burning chamber
words rocket, fuel, oxidiser, turbopump, nozzle, thrust
{ turn0
svg silver: M56 4 L104 4 L104 62 L56 62 Z
box cyan light: 60 6 40 27 12
box gold light: 60 36 40 25 9
box cyan flat: 60 15 40 9
box gold flat: 60 45 40 8
tube cyan w3: 68 32, 68 66, 72 68
tube gold w3: 92 60, 92 66, 88 68
circle iron: 72 68 5
circle iron: 88 68 5
box iron: 74 66 12 4 1
tube copper w3: 72 70, 78 74
tube copper w3: 88 70, 82 74
box copper: 73 72 14 8 3
svg copper: M75 79 L85 79 Q86 84 96 89 L64 89 Q74 84 75 79 Z
}
poly steel: 56 52, 44 66, 56 62
poly steel: 104 52, 116 66, 104 62
flame: 66 90 0.1
flow cyan: 68 30, 68 66, 76 74
flow gold: 92 58, 92 66, 84 74
glow fire: 80 87 8
arrow ink w2: 130 60, 130 22
size ink "stage": 36 4 36 89
= Oxidiser tank: 70 12
= Fuel tank: 70 56
= Turbopumps: 88 68
= Combustion chamber: 80 76
= Nozzle: 70 87
= Fin: 111 61
= Thrust: 130 30

@ Truss joint | gusset plate, bolted node
about members meet on a plate and their pulls balance
words truss, joint, gusset plate, bolt, tension, compression
poly steel light: 40 76, 50 46, 72 32, 90 32, 112 46, 122 76
box steel: 4 62 152 14 1
line iron: 4 65.5, 156 65.5
line iron: 4 72.5, 156 72.5
tube steel w10: 81 58, 81 6
tube steel w10: 74 62, 28 16
tube steel w10: 88 62, 134 16
ball iron x3 6,6: 61 49 2
ball iron x3 -6,6: 101 49 2
ball iron x3 0,7: 81 37 2
ball iron x6 14,0: 46 69 2
line coral dash w.8: 81 69, 81 4
line coral dash w.8: 81 69, 22 10
line coral dash w.8: 81 69, 140 10
line coral dash w.8: 2 69, 158 69
arrow coral w2: 46 20, 32 6
arrow coral w2: 146 16, 132 30
arrow blue w2: 30 84, 6 84
arrow blue w2: 130 84, 154 84
= Gusset plate: 107 58
= Bottom chord: 22 72
= Vertical post: 81 16
= Diagonal pulls: 44 32
= Diagonal pushes: 120 30
= Bolts: 67 55
= Forces meet: 81 69

@ Sluice gate | sluice, control gate
about water forced out under a lifted gate, fast and shallow
words sluice gate, head, flow, hydraulic jump, channel
box concrete: 2 78 156 10
poly water flat: 4 24, 60 24, 60 78, 4 78
poly water flat: 60 68, 70 70.5, 106 71, 106 78, 60 78
svg #7EC8E3 flat: M106 71 Q114 70 118 60 Q124 52 130 59 Q134 55 142 58 L156 58 L156 78 L106 78 Z
wave white: 4 24 58 24 1.4 4
wave white: 120 58 156 58 1.6 3
dots white: 118 62 8 24 .8 6
box concrete: 58 4 3 8
box concrete: 71 4 3 8
box iron: 58 8 16 4
box steel: 61 14 9 54 1
line iron w1.2 x5 0,10: 61 22, 70 22
box steel light: 64 1 3 14
gear iron spin25 @65.5,7: 65.5 7 5 12
flow white: 10 40, 40 52, 58 70, 70 74, 106 74
flow white slow: 10 62, 40 66, 58 74
flow white slow: 122 70, 140 66, 154 66
size ink "head": 14 24 14 78
= Gate: 65 34
= Hoist wheel: 65.5 7
= Deep water: 34 36
= Fast thin jet: 88 74
= Hydraulic jump: 124 58
= Concrete bed: 36 83

@ Weld types | welded joints, kinds of weld
about five ways two metal pieces are welded together
words weld, butt, fillet, lap, corner, edge
box steel: 6 24 22 9
box steel: 34 24 22 9
poly coral: 26 22, 36 22, 32 33, 30 33
box steel: 62 24 30 8
box steel: 78 33 30 8
poly coral: 71 32, 78 32, 78 40
poly coral: 92 25, 99 33, 92 33
box steel: 114 34 40 9
box steel: 130 8 9 26
poly coral: 122 34, 130 34, 130 25
poly coral: 139 25, 147 34, 139 34
box steel: 28 64 34 9
box steel: 62 73 9 16
svg coral: M62 64 Q73 62 71 73 L62 73 Z
box steel: 100 64 9 25
box steel: 109 64 9 25
svg coral: M102 64 Q109 54 116 64 Z
text ink "Butt": 31 46 5
text ink "Lap": 85 49 5
text ink "Tee": 134 51 5
text ink "Corner": 46 82 4.4
text ink "Edge": 138 80 5
= Weld metal: 31 26
= Fillet weld: 143 31
= Parent plate: 14 28
= Root: 31 32

@ Differential | differential gear, axle differential
about lets the two driven wheels turn at different speeds
words differential, ring gear, pinion, side gear, axle, spider gear
box steel light open w3: 56 18 48 54 8
box iron: 104 6 9 78 2
poly iron x12 0,6: 113 8, 118 9, 118 11.6, 113 12.6
tube steel w7: 104 74, 144 74
gear silver: 113 74 0.1 8
poly steel: 111 66, 118 68, 118 80, 111 82
tube iron w8: 118 74, 156 74
tube brass w3: 80 18, 80 72
poly brass: 68 26, 92 26, 87 34, 73 34
poly brass: 73 56, 87 56, 92 64, 68 64
poly silver: 62 31, 62 59, 71 53, 71 37
poly silver: 98 31, 98 59, 89 53, 89 37
line iron w.8 x5 0,5: 63 35, 70 39
line iron w.8 x5 0,5: 90 39, 97 35
line iron w.8 x4 5,0: 72 27, 75 33
line iron w.8 x4 5,0: 75 57, 72 63
tube steel w9: 6 45, 62 45
tube steel w9: 98 45, 150 45
box black x2 0,0: 4 28 10 34 4
box black: 146 28 10 34 4
bend ink w1.2: 30 34, 38 45, 30 56
bend ink w1.2: 130 34, 138 45, 130 56
= Axle shaft: 34 45
= Side gear: 66 45
= Spider gear: 80 60
= Cage: 58 20
= Ring gear: 108 18
= Drive pinion: 114 74
= Drive shaft: 140 74

@ CNC router | cnc, computer numerical control
about a computer steers a spinning cutter along the drawn path
words cnc, cutter, spindle, axis, controller, workpiece
box iron: 16 74 108 8 2
box iron: 22 82 8 7
box iron: 110 82 8 7
box wood light: 30 66 76 8 1
curve wood dark w1.2: 40 70, 50 67.6, 60 71, 70 68
box steel: 20 14 8 60 1
box steel: 112 14 8 60 1
box steel: 16 20 108 9 2
line silver w1.4: 20 24.5, 120 24.5
{ slide5
box blue: 56 17 24 26 3
box iron: 62 36 12 16 2
box silver: 64 52 8 6 1
box silver: 66.4 58 3.2 9
line iron w.8: 66.4 60, 69.6 63
line iron w.8: 66.4 64, 69.6 66.6
}
dots wood: 73 66 7 14 .8 3
box steel light: 132 36 24 38 3
box night flat: 136 41 16 12 1
curve green w.8: 138 50, 142 44, 146 49, 150 43
ball green: 139 61 2
ball coral: 149 61 2
tube black w1: 132 66, 126 70, 120 60, 116 40
= Gantry: 34 24
= Carriage: 60 29
= Spindle motor: 68 44
= Cutting tool: 68 62
= Workpiece: 44 72
= Machine bed: 98 78
= Controller: 144 68

@ Conveyor belt | belt conveyor
about a loop of belt carries goods between two drums
words conveyor, belt, roller, drive motor, idler, load
tube steel w3: 30 58, 30 84
tube steel w3: 80 58, 80 84
tube steel w3: 122 58, 122 84
line iron w3: 14 85, 146 85
tube black w3.6: 24 36, 134 36
tube black w3.6: 24 58, 134 58
curve black w3.6: 24 36, 16 39, 13 47, 16 55, 24 58
curve black w3.6: 134 36, 142 39, 145 47, 142 55, 134 58
{ spin120 @24,47
circle steel: 24 47 9
line iron w1: 24 39, 24 55
line iron w1: 16 47, 32 47
}
{ spin120 @134,47
circle iron: 134 47 9
line silver w1: 134 39, 134 55
line silver w1: 126 47, 142 47
}
circle silver x4 22,0: 46 40 3.4
circle silver x3 33,0: 46 60.5 0.1
box wood light: 32 20 18 14 1
box wood light: 64 24 16 10 1
box wood light: 96 18 20 16 1
line wood w1.2: 41 20, 41 34
line wood w1.2: 106 18, 106 34
box blue: 138 66 18 15 3
line black w1.6: 138 68, 130 50
line black w1.6: 148 66, 142 52
arrow ink w1.6: 60 9, 100 9
= Belt: 56 58
= Load: 72 28
= Idler roller: 90 40
= Tail drum: 24 47
= Drive drum: 134 47
= Motor: 147 74
= Frame leg: 80 76

@ Wind turbine nacelle | nacelle, inside a wind turbine
about slow blades gear up to spin a generator fast
words wind turbine, rotor, gearbox, generator, yaw, nacelle
svg silver light: M46 24 Q48 18 58 18 L138 18 Q146 20 146 30 L146 58 Q144 62 136 62 L52 62 Q46 58 46 50 Z
box cream flat: 52 23 88 34 3
poly steel: 80 62, 102 62, 106 88, 76 88
box iron: 76 58 30 6 1
svg silver: M46 30 Q24 32 18 41 Q24 50 46 52 Z
svg silver light: M32 31 Q28 18 31 2 Q40 16 40 31 Z
svg silver light: M32 51 Q28 66 31 82 Q40 68 40 51 Z
tube steel w7: 44 41, 68 41
box iron: 56 34 6 18 1
box green: 66 28 26 28 4
gear silver spin30: 75 41 7 10
gear gold spin-90: 85 45 4 8
tube silver w3: 92 45, 104 45
box brass: 98 39 3 12 1
box blue: 108 31 28 24 5
line copper w1.4 x6 4,0: 112 33, 112 53
flow gold: 128 55, 128 62, 96 66, 94 88
tube iron w1: 132 18, 132 8
{ spin200 @132,8
line iron w1.2: 126 8, 138 8
}
ball grey: 126 8 2
ball grey: 138 8 2
= Blade: 33 12
= Hub: 26 41
= Main shaft: 50 41
= Gearbox: 70 52
= Brake: 99.5 49
= Generator: 130 36
= Yaw drive: 80 61
= Tower: 88 82
= Wind gauge: 132 13

@ Jib crane | crane, lifting crane
about a long arm with a pulley and hook lifts loads
words crane, jib, hook, pulley, cable, counterweight
box concrete: 4 80 152 8
box iron: 30 70 46 10 4
circle black x3 17,0: 36 80 5
box gold: 28 50 30 20 3
box sky: 46 53 9 9 1
box iron: 20 56 10 16 2
tube gold w3: 52 50, 124 8
tube gold w2.2: 62 54, 124 14
line gold w1.4: 62 54, 72 39, 76 46, 86 31, 90 38, 100 23, 104 30, 114 17, 116 22, 124 8
tube steel w2: 40 50, 46 22
line ink w.8: 46 22, 124 9
line ink w.8: 46 22, 26 56
tube silver w4: 58 62, 76 42
circle steel: 125 11 5
circle iron: 125 11 1.6
{ sway4 @129,11
line ink w.8: 129.6 11, 129.6 52
box steel: 126 50 8 8 2
svg iron: M128.4 58 L131 58 L131 64 Q136 66 134 70 Q129 74 126 68 L128 67 Q130 70 132 68 Q133 66 128.4 65 Z
line ink w.6: 130 70, 116 74
line ink w.6: 130 70, 144 74
box brick: 114 74 32 6 1
}
circle steel: 40 52 3.4
= Jib: 94 26
= Pulley: 125 11
= Hoist cable: 129.6 30
= Hook: 131 67
= Load: 140 77
= Counterweight: 24 64
= Cab: 36 58
= Lifting ram: 66 53

@ Car suspension | macpherson strut, suspension
about a spring and damper let the wheel ride over bumps
words suspension, spring, damper, control arm, wheel, strut
box steel light: 6 8 40 60 4
box concrete: 4 82 152 7
blob concrete: 98 82, 108 78, 116 77, 126 82
{ bob1.4
circle black: 120 52 27
circle silver: 120 52 16
circle iron: 120 52 6
ball steel x5 @120,52: 120 42 1.8
box iron: 94 46 14 16 3
tube iron w4: 100 46, 82 28
spring steel: 90 36 70 16 9 6
tube silver w3: 82 28, 66 12
tube iron w6: 96 42, 84 30
tube steel w5: 98 62, 42 66
ball brass: 98 62 3.2
}
box iron: 56 6 24 7 3
ball brass: 42 66 4
ball brass: 68 12 2.6
tube steel w2.6: 40 44, 96 54
ball iron: 40 44 3
= Body frame: 22 30
= Top mount: 58 9
= Coil spring: 72 28
= Damper: 90 36
= Control arm: 66 64.6
= Track rod: 58 47
= Wheel hub: 120 52
= Tyre: 138 68

@ Water treatment works | water purification, waterworks
about river water cleaned stage by stage for the tap
words coagulation, sedimentation, filtration, chlorination, reservoir
step Screen
box concrete: 4 46 18 26
box water flat: 6 50 14 20
line iron w1.4 x5 2.4,0: 10 46, 14 70
step Mix
box concrete: 26 46 26 26
box water flat: 28 50 22 20
tube iron w1.6: 39 34, 39 64
{ sway6 @39,62
ellipse steel: 39 62 8 2.4
}
drop coral: 33 40 3
step Settle
poly concrete: 56 46, 92 46, 92 70, 74 82, 56 70
poly water flat: 58 50, 90 50, 90 69, 74 79, 58 69
dots brown: 74 70 8 30 .9 7
step Filter
box concrete: 96 46 24 32
box water flat: 98 50 20 8
box sand flat: 98 58 20 10
box stone flat: 98 68 20 8
dots rock: 108 72 3.6 14 1
step Disinfect
box concrete: 126 46 30 32
box sky flat: 128 56 26 20
wave white: 128 56 154 56 1 3
circle gold: 132 34 5
tube gold w1.4: 132 39, 136 56
flow blue: 2 49, 20 52, 30 52, 48 52, 58 52, 90 52, 100 52, 108 74, 128 74, 156 66
text ink "Cl": 132 34 4
= Screen: 12 64
= Coagulant added: 33 39
= Flocs settle: 70 72
= Sand filter: 102 63
= Gravel: 116 72
= Chlorine: 134 45
= Clean water store: 148 68

@ Sewer manhole | manhole, inspection chamber
about a shaft down to the sewer so workers can get in
words manhole, sewer, chamber, ladder, cover, benching
box soil: 4 14 152 74
box grey: 4 8 152 8
box stone flat: 4 16 152 6
box concrete: 62 22 36 18
poly concrete: 62 40, 98 40, 114 54, 46 54
box concrete: 46 54 68 30
box cream flat: 67 16 26 24
poly cream flat: 67 40, 93 40, 108 54, 52 54
box cream flat: 52 54 56 24
box iron: 62 6 36 5 1
line silver w.8 x8 4,0: 66 6.5, 68 10
line steel w1.6 x8 0,7: 70 24, 78 24
box concrete: 4 66 48 4
box concrete: 4 80 48 4
box concrete: 108 66 48 4
box concrete: 108 80 48 4
box cream flat: 4 70 148 10
poly concrete: 52 70, 66 72, 66 78, 52 78
poly concrete: 108 70, 94 72, 94 78, 108 78
poly water flat: 4 74, 156 74, 156 80, 4 80
flow white slow: 4 77, 156 77
= Road: 30 12
= Iron cover: 92 8
= Access shaft: 95 30
= Step irons: 72 38
= Chamber: 100 60
= Benching: 58 74
= Sewer pipe: 140 68
= Sewage flow: 126 77
= Soil: 26 44

@ Drum brake | brake drum, brake shoes
about two curved shoes push out to rub a turning drum
words drum brake, shoe, lining, cylinder, spring, friction
{ spin20 @80,45
circle iron: 80 45 43
line silver w1.4 x8 @80,45: 80 3.4, 80 6
}
circle steel light: 80 45 37
svg steel: M72 13 Q44 18 45 45 Q44 72 72 77 L73 70 Q54 66 54 45 Q54 24 73 20 Z
svg steel: M88 13 Q116 18 115 45 Q116 72 88 77 L87 70 Q106 66 106 45 Q106 24 87 20 Z
curve brick w3: 66 13.6, 50 24, 44 45, 50 66, 66 76.4
curve brick w3: 94 13.6, 110 24, 116 45, 110 66, 94 76.4
box brass: 72 11 16 11 3
box silver: 67 14 6 5 1
box silver: 87 14 6 5 1
spring iron: 57 30 103 30 2.4 12
spring iron: 62 66 98 66 2 10
box iron: 70 70 20 9 2
circle silver: 80 45 10
ball iron x4 @80,45: 80 38.6 1.6
flow gold: 80 2, 80 16
= Drum: 107.5 15.5
= Lining: 115 45
= Brake shoe: 51 45
= Wheel cylinder: 80 19
= Return spring: 94 30
= Adjuster: 86 75
= Axle hub: 80 45

@ Four stroke engine | four stroke cycle, otto cycle
about intake, squeeze, burn and push out, in turn
words intake, compression, power, exhaust, piston, valve
step Intake
box steel light open w2: 6 16 30 54
box sky flat: 8 18 26 30
box silver: 8 48 26 12 1
line iron w2: 21 58, 21 74
line brass w2: 13 8, 13 24
line brass w2: 29 8, 29 18
poly brass: 8 24, 18 24, 16 21, 10 21
poly brass: 24 18, 34 18, 32 15, 26 15
arrow blue w2: 4 8, 13 18
arrow ink w1.4: 21 76, 21 88
step Compression
box steel light open w2: 46 16 30 54
box blue pale flat: 48 18 26 12
box silver: 48 30 26 12 1
line iron w2: 61 40, 61 74
line brass w2: 53 8, 53 18
line brass w2: 69 8, 69 18
poly brass: 48 18, 58 18, 56 15, 50 15
poly brass: 64 18, 74 18, 72 15, 66 15
arrow ink w1.4: 61 88, 61 76
step Power
box steel light open w2: 86 16 30 54
box fire flat: 88 18 26 26
glow gold: 101 26 10
box silver: 88 44 26 12 1
line iron w2: 101 54, 101 74
line brass w2: 93 8, 93 18
line brass w2: 109 8, 109 18
poly brass: 88 18, 98 18, 96 15, 90 15
poly brass: 104 18, 114 18, 112 15, 106 15
box iron: 99 9 4 8 1
bolt gold: 101 24 5
arrow ink w1.4: 101 76, 101 88
step Exhaust
box steel light open w2: 126 16 30 54
box grey flat: 128 18 26 18
box silver: 128 36 26 12 1
line iron w2: 141 46, 141 74
line brass w2: 133 8, 133 18
line brass w2: 149 8, 149 24
poly brass: 128 18, 138 18, 136 15, 130 15
poly brass: 144 24, 154 24, 152 21, 146 21
arrow grey w2: 149 18, 158 6
arrow ink w1.4: 141 88, 141 76
= Inlet valve: 10 22.5
= Cylinder: 6 40
= Piston: 56 36
= Spark plug: 101 11
= Burning gas: 93 36
= Exhaust valve: 150 22.5
= Connecting rod: 141 64

@ Two stroke engine | two stroke cycle
about the piston itself opens ports, firing every turn
words two stroke, port, transfer, crankcase, spark plug
svg steel light: M58 6 L102 6 L102 52 Q118 58 116 70 Q112 88 80 88 Q48 88 44 70 Q42 58 58 52 Z
box cream flat: 64 12 32 44
circle cream flat: 80 69 17
line steel w3 x4 0,7: 50 14, 58 14
line steel w3 x4 0,7: 102 14, 110 14
poly cream flat: 96 30, 122 26, 122 34, 96 40
poly cream flat: 64 38, 56 42, 54 62, 64 66, 62 58, 62 46, 64 46
box cream flat: 38 58 28 8
box fire flat: 65 13 30 16
box iron: 78 1 4 11 1
bolt gold: 80 19 5
box silver: 64.5 30 31 18 1
line iron w1 x2 0,4: 64.5 33, 95.5 33
tube iron w3.4: 80 40, 88 76
{ turn0
circle steel clear: 80 69 14
ball iron: 88 76 4
}
circle brass: 80 69 3
circle brass: 80 40 2.6
flow grey: 96 35, 122 30
flow blue: 36 62, 66 62
flow blue: 66 70, 59 62, 58 46, 68 26
= Spark plug: 80 3
= Exhaust port: 114 30
= Piston: 72 44
= Transfer port: 58 50
= Inlet port: 46 62
= Connecting rod: 84 58
= Crankcase: 104 80
= Cooling fins: 50 21

@ Cooling tower | natural draught cooling tower
about warm water falls, air rises and carries heat away
words cooling tower, evaporation, draught, fill, basin
cloud: 80 7 9
svg concrete: M52 14 L108 14 Q94 36 128 78 L32 78 Q66 36 52 14 Z
svg cream flat: M57 14 L103 14 Q92 38 118 70 L42 70 Q68 38 57 14 Z
line concrete w3: 34 78, 40 86
line concrete w3 x5 18,0: 50 78, 46 86
line concrete w3 x5 18,0: 50 78, 56 86
box water: 24 84 112 5 1
tube coral w3: 6 56, 50 56, 110 56
line iron w1 x9 7,0: 52 57, 52 60
dots sky: 80 63 24 40 .8 4
grid brown: 48 67 64 6 16 1
flow coral: 6 56, 52 56
flow blue: 80 86, 140 86, 154 86
flow sky slow: 16 76, 46 76, 70 62, 76 36, 74 14, 70 2
flow sky slow: 144 76, 114 76, 90 62, 84 36, 86 14, 90 2
= Water vapour: 80 7
= Concrete shell: 101 30
= Warm water in: 18 56
= Spray nozzles: 87 59
= Fill packing: 58 70
= Air enters: 140 76
= Cool water basin: 128 86

@ Roller bearing | tapered roller bearing
about slanted rollers carry both side and end loads
words roller bearing, taper, cone, cup, thrust load
box steel: 6 39 148 12 2
poly silver light: 40 6, 120 6, 120 24, 40 14
poly steel: 40 31, 120 41, 120 39, 40 39
poly gold: 46 16, 114 24, 114 37, 46 32
poly silver light: 40 84, 120 84, 120 66, 40 76
poly steel: 40 59, 120 49, 120 51, 40 51
poly gold: 46 74, 114 66, 114 53, 46 58
box brass: 40 20 4 8 1
box brass: 116 30 4 6 1
box brass: 40 62 4 8 1
box brass: 116 54 4 6 1
line grey dash: 4 45, 156 45
arrow coral w2.4: 80 0, 80 10
arrow coral w2.4: 150 28, 126 28
= Outer cup: 60 10
= Taper roller: 80 26
= Inner cone: 100 41
= Cage: 118 57
= Shaft: 18 45
= Radial load: 80 3
= Thrust load: 142 28

@ Worm gear | worm drive, worm and wheel
about a screw turns a wheel very slowly with great force
words worm, worm wheel, gear ratio, self locking, thread
gear gold spin9 @80,56: 80 56 31 28
circle brass: 80 56 19
circle iron: 80 56 7
box iron: 78 47 4 5
tube iron w5: 6 16, 154 16
box steel: 44 8 72 16 4
line iron w2.4 x10 7,0: 47 8.5, 53 23.5
box steel light: 26 7 9 18 2
box steel light: 125 7 9 18 2
bend ink w1.2: 144 6, 156 16, 144 27
bend ink w1.2: 40 44, 36 56, 40 70
= Worm: 80 16
= Worm wheel: 60 70
= Input shaft: 144 16
= Bearing: 30 10
= Output shaft: 80 56

@ Rack and pinion | steering rack
about a turning gear slides a toothed bar to steer
words rack, pinion, steering, tie rod, wheel, column
box black: 4 46 14 40 6
box black: 142 46 14 40 6
circle silver: 11 66 3
circle silver: 149 66 3
tube steel w3: 11 66, 32 66
tube steel w3: 128 66, 149 66
{ slide4
box steel: 32 61 96 10 3
poly steel x15 5,0: 43 61.4, 45 57, 47 57, 49 61.4
ball brass: 32 66 3.6
ball brass: 128 66 3.6
}
box iron clear: 46 62 9 13 2
box iron clear: 108 62 9 13 2
tube iron w5: 80 44, 98 6
{ spin40 @80,44
gear gold: 80 44 14.6 14
circle iron: 80 44 4
line iron w1.4: 80 40, 80 34
}
{ turn0
ellipse black open w3.4: 100 7 18 6 25
}
arrow ink w1.6: 56 82, 104 82
= Steering wheel: 116 13
= Column: 91 20
= Pinion: 72 46
= Rack: 64 68
= Tie rod: 22 66
= Rack housing: 112 74
= Road wheel: 149 52

@ Crankshaft | crank and connecting rods
about pistons going up and down make one shaft turn
words crankshaft, piston, connecting rod, flywheel, journal, throw
box steel light open w1.6 x2 96,0: 14 2 24 54
box steel light open w1.6 x2 32,0: 46 2 24 54
line iron w4: 4 58, 16 58
tube steel w7: 16 58, 141 58
box iron x2 16,0: 18 41 5 26 2
box iron x2 16,0: 50 55 5 30 2
box iron x2 16,0: 82 55 5 30 2
box iron x2 16,0: 114 41 5 26 2
tube silver w6: 23 45, 34 45
tube silver w6: 55 71, 66 71
tube silver w6: 87 71, 98 71
tube silver w6: 119 45, 130 45
box white flat: 23.4 52 10 12
box white flat: 55.4 52 10 12
box white flat: 87.4 52 10 12
box white flat: 119.4 52 10 12
tube steel w3.4: 28.5 45, 26 13
tube steel w3.4: 60.5 71, 58 39
tube steel w3.4: 92.5 71, 90 39
tube steel w3.4: 124.5 45, 122 13
box silver: 16 6 20 14 2
box silver: 48 32 20 14 2
box silver: 80 32 20 14 2
box silver: 112 6 20 14 2
ball brass: 28.5 45 3
ball brass: 60.5 71 3
ball brass: 92.5 71 3
ball brass: 124.5 45 3
box iron: 141 32 9 52 3
circle silver: 6 58 7
= Piston: 22 9
= Connecting rod: 59 56
= Crank pin: 98 71
= Crank web: 116 62
= Main journal: 76 58
= Flywheel: 145 40
= Pulley: 6 58

@ Sand casting | casting, foundry mould
about molten metal poured into a cavity packed in sand
words casting, mould, sprue, riser, cope, drag
box wood dark: 14 30 132 56 2
box sand flat: 19 34 122 23
box sand dark flat: 19 58 122 24
line wood dark w2: 14 57.5, 146 57.5
svg fire flat: M36 34 L32 28 L50 28 L44 34 L43 68 L60 68 L60 57 Q62 48 80 46 L106 46 Q116 48 116 58 L116 66 L106 72 L70 72 L60 72 L38 72 L38 34 Z
tube fire w7: 108 50, 108 34
ellipse fire: 108 31 8 3
blob stone: 74 56, 86 53, 100 55, 102 62, 88 66, 76 63
{ sway4 @30,4
svg iron: M6 4 L32 4 L40 12 L28 20 L10 18 Z
ellipse fire: 24 8 9 3
line iron w2: 8 5, 0 0
}
tube fire w3: 36 12, 40 27
flow gold: 36 12, 41 31, 41 70, 68 70, 86 50
dots brown: 126 46 9 26 .5
= Ladle: 14 14
= Pouring basin: 46 30
= Sprue: 40.5 48
= Runner: 52 70
= Riser: 108 40
= Core: 88 60
= Cope (top half): 130 40
= Drag (bottom half): 130 76

@ Forging | drop forging, hammer forging
about hot metal squeezed into shape between two dies
words forging, die, hammer, anvil, billet, flash
box iron: 30 82 100 7 1
box steel dark: 42 68 76 14 2
box steel light open w3: 26 4 6 78
box steel light open w3: 128 4 6 78
{ slide0
box iron: 54 4 52 20 3
box steel: 46 24 68 16 1
svg cream flat: M62 40 Q66 32 80 32 Q94 32 98 40 Z
tube silver w8: 80 2, 80 6
}
box steel: 46 56 68 14 1
svg cream flat: M62 56 Q66 64 80 64 Q94 64 98 56 Z
svg fire: M40 52 Q56 52 58 49 Q64 43 80 43 Q96 43 102 49 Q104 52 120 52 Q106 56 100 56 Q94 63 80 63 Q66 63 60 56 Q54 56 40 52 Z
glow gold: 80 52 20
dots gold drift: 80 50 56 14 .7 12
arrow coral w3: 16 10, 16 40
arrow coral w3: 144 10, 144 40
= Ram (hammer): 66 12
= Upper die: 52 30
= Hot billet: 82 52
= Flash: 44 52
= Lower die: 52 62
= Anvil block: 108 76
= Guide column: 29 20

@ Drill press | pillar drill, drilling machine
about a turning bit fed down to bore a straight hole
words drill, chuck, spindle, table, column, feed handle
box iron: 34 80 76 8 2
tube silver w8: 56 82, 56 12
box steel: 48 6 60 24 4
box blue: 22 8 27 22 4
line iron w1.2 x5 4,0: 27 11, 27 27
box steel light: 58 2 42 6 2
line black w1.4: 62 4, 96 4
box silver: 88 30 14 10 1
tube steel w4: 95 40, 95 46
poly iron: 90 46, 100 46, 98 55, 92 55
{ slide0
line silver w2.2: 95 55, 95 66
line iron w.8 x3 0,3: 93.8 57, 96.2 60
}
tube steel w2: 108 22, 124 36
ball black: 125 37 3
tube steel w2: 108 22, 126 16
ball black: 127 15.6 3
circle iron: 108 22 4
box steel dark: 58 68 56 6 1
box iron: 50 66 14 10 2
box wood light: 82 61 28 7 1
dots silver: 95 61 5 10 .6 2
bend ink w1: 80 46, 84 51, 80 56
= Motor: 28 20
= Drive belt: 80 4
= Feed handle: 125 37
= Chuck: 95 50
= Drill bit: 95 58
= Workpiece: 86 65
= Table: 72 71
= Column: 56 48

@ Pelton wheel | impulse turbine, water turbine
about a fast water jet strikes cups round a wheel
words pelton, turbine, bucket, nozzle, jet, head
box steel light open w2: 46 3 108 84 14
{ spin40 @94,42
svg brass x16 @94,42: M90 9 Q94 4 101 8 Q104 13 99 17 L93 16 Q90 13 90 9 Z
circle steel: 94 42 27
circle silver light: 94 42 17
circle iron: 94 42 6
ball iron x6 @94,42: 94 31 2.2
}
tube iron w10: 4 74, 34 74
svg iron: M32 68 L54 71.5 L54 76.5 L32 80 Z
svg silver: M34 72.5 L56 74 L34 75.5 Z
tube water w4: 55 74, 92 74
flow white fast: 56 74, 92 74
dots sky: 102 79 8 30 .9 5
poly water flat: 62 85, 140 85, 140 87, 62 87
line iron w2: 14 74, 14 56
circle iron open w2: 14 54 5
= Bucket (cup): 121 46
= Runner wheel: 94 56
= Water jet: 70 74
= Nozzle: 46 72
= Spear valve wheel: 14 52
= Pipe from dam: 24 74
= Casing: 150 20

@ Francis turbine | reaction turbine
about water spirals in and turns a vaned runner
words francis, spiral casing, guide vane, runner, penstock
svg steel: M4 62 L4 84 L86 87 C118 86 126 62 126 44 C126 18 106 3 82 3 C56 3 40 22 40 44 C40 62 52 76 74 76 L74 62 Z
svg water flat: M6 65 L6 81 L86 83 C112 82 121 62 121 44 C121 22 104 8 82 8 C60 8 46 24 46 44 C46 60 58 70 74 70 L74 65 Z
circle water light flat: 82 44 30
ellipse brass x16 @82,44: 82 18 1.6 5.4 40
{ spin60 @82,44
circle steel: 82 44 19
svg silver x9 @82,44: M82 36 Q92 34 92 26 Q96 34 85 40 Z
circle iron: 82 44 8
circle silver: 82 44 3
}
flow white: 6 73, 60 74, 86 76, 110 66, 116 44, 106 22, 82 13, 60 22, 52 44, 62 58
flow white fast: 82 14, 68 30, 74 44
flow white fast: 112 44, 96 30, 82 36
= Water inlet: 20 73
= Spiral casing: 100 82
= Guide vane: 82 70
= Runner blade: 91 30
= Outlet centre: 82 44

@ Shock absorber | damper, hydraulic damper
about oil forced through small holes soaks up bouncing
words damper, piston, oil, valve, rod, gas
circle steel: 14 45 9
circle cream: 14 45 3.6
circle steel: 146 45 9
circle cream: 146 45 3.6
box steel: 22 27 90 36 6
box sky light flat: 26 31 22 28
box gold flat: 48 31 60 28
dots white: 37 45 9 22 .5 12
box silver: 45 31 8 28 2
box iron: 72 31 9 28 1
box cream flat: 73 36 7 3
box cream flat: 73 51 7 3
box black: 108 37 6 16 1
{ slide3
tube silver w6: 81 45, 138 45
}
flow white slow: 92 37.5, 76 37.5, 60 37.5
flow white slow: 60 52.5, 76 52.5, 92 52.5
arrow coral w2: 150 22, 122 22
= Cylinder: 62 28.5
= Oil: 62 45
= Piston with holes: 76.5 33
= Floating piston: 49 56
= Gas cushion: 34 45
= Piston rod: 124 45
= Seal: 111 39
= Mounting eye: 146 52

@ Cyclone separator | dust cyclone
about spinning air flings dust out so it falls
words cyclone, dust, vortex, inlet, hopper, clean air
box steel: 4 16 48 14 1
svg steel light: M46 12 L114 12 L114 40 L87 78 L73 78 L46 40 Z
svg cream flat: M50 16 L110 16 L110 39 L85 74 L75 74 L50 39 Z
box steel: 71 4 18 30 1
box cream flat: 74 4 12 30
box iron: 62 78 36 12 3
poly brown flat: 66 88, 80 81, 94 88
flow brown: 6 23, 46 23, 56 25, 104 30, 56 36, 102 44, 62 50, 96 56, 70 62, 88 68, 80 76, 80 84
flow sky fast: 80 72, 76 62, 84 52, 76 40, 80 30, 80 2
dots brown: 56 48 6 14 .7
dots brown: 104 42 5 12 .7
arrow sky w3: 80 14, 80 1
= Dusty gas in: 12 23
= Clean gas out: 86 6
= Barrel: 112 20
= Cone: 94 66
= Vortex finder: 72 30
= Dust bin: 66 84

@ Catalytic converter | exhaust catalyst
about metal on a honeycomb turns bad gases into safer ones
words catalyst, honeycomb, exhaust, platinum, oxygen sensor
tube iron w12: 2 46, 30 46
tube iron w12: 130 46, 158 46
svg steel: M26 40 L44 18 Q46 16 50 16 L112 16 Q116 16 118 18 L134 40 L134 52 L118 72 Q116 74 112 74 L50 74 Q46 74 44 72 L26 52 Z
svg cream flat: M32 42 L47 22 L115 22 L128 42 L128 50 L115 68 L47 68 L32 50 Z
box gold light: 54 22 22 46 2
grid brown w.4: 54 22 22 46 4 10
box silver: 84 22 22 46 2
grid iron w.4: 84 22 22 46 4 10
box iron: 116 8 6 16 1
box brass: 115 22 8 5 1
line black w1.2: 119 8, 130 2
flow brown: 2 46, 30 46, 46 32, 54 32, 76 32
flow brown: 30 46, 46 58, 54 58, 76 58
flow sky: 106 34, 116 36, 132 46, 158 46
flow sky: 106 56, 116 54, 132 46
= Exhaust from engine: 10 46
= Steel shell: 80 72
= Reduction catalyst: 60 45
= Oxidation catalyst: 98 45
= Oxygen sensor: 119 14
= Cleaner gas out: 150 46

@ Fluidised bed | fluidized bed reactor
about air blown up through grains makes them behave like liquid
words fluidised bed, distributor, particles, bubbles, freeboard
svg steel light: M52 10 Q52 3 80 3 Q108 3 108 10 L108 74 L88 86 L72 86 L52 74 Z
box cream flat: 56 10 48 62
poly sky pale flat: 56 72, 104 72, 86 82, 74 82
box sand light flat: 56 38 48 32
dots sand dark: 80 54 22 160 1 15
dots brown: 80 54 20 50 .9 14
circle cream flat x2 22,8: 68 56 3.4
circle cream flat: 82 44 4.4
circle cream flat: 72 45 2.2
box iron: 56 70 48 3
line cream w1.4 x8 6,0: 59 71.5, 61 71.5
tube coral w3: 40 60, 68 60, 68 50, 92 50, 92 60, 120 60
tube sand w5: 30 24, 56 40
tube steel w4: 108 14, 140 14
tube steel w4: 80 86, 80 89
flow sky fast: 80 90, 80 80, 62 74, 64 56, 68 40, 72 20
flow sky fast: 80 80, 98 74, 96 56, 92 40, 90 20, 108 14, 140 14
dots sand: 80 28 18 16 .6 8
= Gas out: 134 14
= Freeboard: 98 26
= Fluid bed: 100 42
= Bubble: 82 44
= Solid feed: 36 28
= Cooling tubes: 116 60
= Distributor plate: 100 72
= Air in: 80 87
`;
