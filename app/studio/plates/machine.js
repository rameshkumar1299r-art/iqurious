export default String.raw`
@ 3D printer | fused filament printer, additive manufacturing
about plastic thread melted and laid down layer by layer
words filament, nozzle, extruder, layer, build plate, additive
box iron: 24 10 6 72 1
box iron: 112 10 6 72 1
box iron: 22 6 98 6 2
box grey dark: 18 80 108 9 2
box steel: 36 70 70 4 1
box steel dark: 66 74 10 6
svg orange: M56 70 C52 62 60 58 60 52 C60 47 58 45 57 43 L85 43 C84 45 82 47 82 52 C82 58 90 62 86 70 Z
line brown w.4: 56 67, 86 67
line brown w.4: 55 63, 87 63
line brown w.4: 57 59, 85 59
line brown w.4: 60 55, 82 55
line brown w.4: 60 51, 82 51
line brown w.4: 59 47, 83 47
box silver: 30 26 82 4 1
curve orange w1.4: 130 21, 118 2, 92 2, 78 14, 75 22
flow gold: 130 21, 118 2, 92 2, 78 14, 75 22
circle grey: 134 34 17
circle orange: 134 34 13
{ spin30 @134,34
line iron w1.4: 134 22, 134 46
line iron w1.4: 123.6 28, 144.4 40
line iron w1.4: 123.6 40, 144.4 28
}
circle iron: 134 34 4
line iron w2.6: 118 34, 130 34
{ slide3
box blue: 65 20 20 17 2
circle steel: 75 28 5
box brass: 70 36 10 4
poly brass: 71 40, 79 40, 76 43, 74 43
glow fire: 75 43 4
}
= Frame: 27 50
= Filament spool: 144 25
= Filament: 100 2.6
= Print head: 82 23
= Hot nozzle: 75 41
= Printed part: 71 60
= Build plate: 42 72
= Gantry rail: 42 28

@ Robot arm | industrial robot, robotic arm
about a jointed arm that picks and places parts
words robot, joint, servo, gripper, degrees of freedom, automation
box grey dark: 14 80 42 8 2
cylinder iron: 22 66 26 14
tube orange w10: 35 66, 50 28
tube orange w8: 50 28, 96 20
tube orange w5.6: 96 20, 116 34
circle steel: 35 66 8
circle iron: 35 66 3
circle steel: 50 28 7.4
circle iron: 50 28 2.8
circle steel: 96 20 6
circle iron: 96 20 2.2
circle steel: 116 34 4.6
box iron: 111 37 10 8 1
box steel: 104 45 24 4 1
box steel: 104 48 4 14 1
box steel: 124 48 4 14 1
box wood: 108 52 16 16 1
line brown w.8: 116 52, 116 68
box grey: 72 72 84 6 3
circle iron x6 15.6,0: 77 80 4
box wood: 136 58 14 14 1
line iron w2: 80 80, 80 88
line iron w2: 148 80, 148 88
flow grey: 74 71, 154 71
arrow blue w1.2: 30 46, 34 34
bend blue w1.2: 62 8, 80 4, 98 8
= Base: 20 84
= Shoulder joint: 30 66
= Upper arm: 42 49
= Elbow joint: 50 24
= Forearm: 72 24
= Wrist: 118 32
= Gripper: 126 58
= Workpiece: 112 60
= Conveyor: 90 75

@ Car engine | internal combustion engine, four cylinder engine
about four pistons take turns to push one crankshaft round
words piston, cylinder, crankshaft, camshaft, valve, spark plug, combustion
box iron light: 26 26 108 34 3
box grey: 26 60 108 26 8
box steel: 30 10 100 16 3
line silver w3: 30 15, 130 15
box cream flat: 31 27 20 33
box steel dark: 29.5 27 1.5 33
box steel dark: 51 27 1.5 33
{ blink
flame: 41 28.5 6.5
glow fire: 41 29 8
}
box silver: 31 30 20 13 2
line iron w.5: 31 33, 51 33
line iron w.5: 31 35, 51 35
tube steel w3.4: 41 39, 41 64
circle iron: 41 39 2
line brass w1.6: 36 18, 36 27
line brass w1.6: 46 18, 46 27
line brass w2: 33 27, 39 27
line brass w2: 43 27, 49 27
ellipse steel: 36 15 2.4 3.6 0
ellipse steel: 46 15 2.4 3.6 90
box cream: 39.4 5 3.2 14 1
line iron w1: 41 19, 41 27.5
box cream flat: 57 27 20 33
box steel dark: 55.5 27 1.5 33
box steel dark: 77 27 1.5 33
box silver: 57 44 20 13 2
line iron w.5: 57 47, 77 47
line iron w.5: 57 49, 77 49
tube steel w3.4: 67 53, 67 78
circle iron: 67 53 2
line brass w1.6: 62 18, 62 27
line brass w1.6: 72 18, 72 27
line brass w2: 59 27, 65 27
line brass w2: 69 27, 75 27
ellipse steel: 62 15 2.4 3.6 45
ellipse steel: 72 15 2.4 3.6 135
box cream: 65.4 5 3.2 14 1
line iron w1: 67 19, 67 27.5
box cream flat: 83 27 20 33
box steel dark: 81.5 27 1.5 33
box steel dark: 103 27 1.5 33
box silver: 83 44 20 13 2
line iron w.5: 83 47, 103 47
line iron w.5: 83 49, 103 49
tube steel w3.4: 93 53, 93 78
circle iron: 93 53 2
line brass w1.6: 88 18, 88 27
line brass w1.6: 98 18, 98 27
line brass w2: 85 27, 91 27
line brass w2: 95 27, 101 27
ellipse steel: 88 15 2.4 3.6 90
ellipse steel: 98 15 2.4 3.6 180
box cream: 91.4 5 3.2 14 1
line iron w1: 93 19, 93 27.5
box cream flat: 109 27 20 33
box steel dark: 107.5 27 1.5 33
box steel dark: 129 27 1.5 33
box silver: 109 30 20 13 2
line iron w.5: 109 33, 129 33
line iron w.5: 109 35, 129 35
tube steel w3.4: 119 39, 119 64
circle iron: 119 39 2
line brass w1.6: 114 18, 114 27
line brass w1.6: 124 18, 124 27
line brass w2: 111 27, 117 27
line brass w2: 121 27, 127 27
ellipse steel: 114 15 2.4 3.6 135
ellipse steel: 124 15 2.4 3.6 225
box cream: 117.4 5 3.2 14 1
line iron w1: 119 19, 119 27.5
line iron w4: 26 71, 134 71
box steel dark: 34 62 3.4 11 1
box steel dark: 44.6 62 3.4 11 1
line steel w3.6: 36 64, 46 64
circle iron: 41 64 2.2
box steel dark: 60 69 3.4 11 1
box steel dark: 70.6 69 3.4 11 1
line steel w3.6: 62 78, 72 78
circle iron: 67 78 2.2
box steel dark: 86 69 3.4 11 1
box steel dark: 96.6 69 3.4 11 1
line steel w3.6: 88 78, 98 78
circle iron: 93 78 2.2
box steel dark: 112 62 3.4 11 1
box steel dark: 122.6 62 3.4 11 1
line steel w3.6: 114 64, 124 64
circle iron: 119 64 2.2
circle iron: 142 71 13
circle steel: 142 71 4
line iron w4: 134 71, 140 71
= Camshaft: 124 15
= Spark plug: 41 7
= Valve: 46 23
= Burning fuel: 37 29
= Piston: 93 50
= Connecting rod: 67 62
= Crankshaft: 106 71
= Flywheel: 146 80
= Engine block: 29 82

@ Gearbox | manual transmission, gear train
about different gear pairs trade speed for turning force
words gear ratio, torque, shaft, transmission, selector, speed
box grey pale: 16 3 128 84 8
line iron w5: 6 28, 132 28
line iron w5: 30 62, 154 62
box brass: 37 16 10 24 1.5
line iron w.5: 37 18.4, 47 18.4
line iron w.5: 37 21.6, 47 21.6
line iron w.5: 37 24.8, 47 24.8
line iron w.5: 37 28, 47 28
line iron w.5: 37 31.2, 47 31.2
line iron w.5: 37 34.4, 47 34.4
line iron w.5: 37 37.6, 47 37.6
box brass: 37 40 10 44 1.5
line iron w.5: 37 42.4, 47 42.4
line iron w.5: 37 45.6, 47 45.6
line iron w.5: 37 48.8, 47 48.8
line iron w.5: 37 52, 47 52
line iron w.5: 37 55.2, 47 55.2
line iron w.5: 37 58.4, 47 58.4
line iron w.5: 37 61.6, 47 61.6
line iron w.5: 37 64.8, 47 64.8
line iron w.5: 37 68, 47 68
line iron w.5: 37 71.2, 47 71.2
line iron w.5: 37 74.4, 47 74.4
line iron w.5: 37 77.6, 47 77.6
line iron w.5: 37 80.8, 47 80.8
box steel: 65 11 10 34 1.5
line iron w.5: 65 13.4, 75 13.4
line iron w.5: 65 16.6, 75 16.6
line iron w.5: 65 19.8, 75 19.8
line iron w.5: 65 23, 75 23
line iron w.5: 65 26.2, 75 26.2
line iron w.5: 65 29.4, 75 29.4
line iron w.5: 65 32.6, 75 32.6
line iron w.5: 65 35.8, 75 35.8
line iron w.5: 65 39, 75 39
line iron w.5: 65 42.2, 75 42.2
box steel: 65 45 10 34 1.5
line iron w.5: 65 47.4, 75 47.4
line iron w.5: 65 50.6, 75 50.6
line iron w.5: 65 53.8, 75 53.8
line iron w.5: 65 57, 75 57
line iron w.5: 65 60.2, 75 60.2
line iron w.5: 65 63.4, 75 63.4
line iron w.5: 65 66.6, 75 66.6
line iron w.5: 65 69.8, 75 69.8
line iron w.5: 65 73, 75 73
line iron w.5: 65 76.2, 75 76.2
box copper: 115 6 10 44 1.5
line iron w.5: 115 8.4, 125 8.4
line iron w.5: 115 11.6, 125 11.6
line iron w.5: 115 14.8, 125 14.8
line iron w.5: 115 18, 125 18
line iron w.5: 115 21.2, 125 21.2
line iron w.5: 115 24.4, 125 24.4
line iron w.5: 115 27.6, 125 27.6
line iron w.5: 115 30.8, 125 30.8
line iron w.5: 115 34, 125 34
line iron w.5: 115 37.2, 125 37.2
line iron w.5: 115 40.4, 125 40.4
line iron w.5: 115 43.6, 125 43.6
line iron w.5: 115 46.8, 125 46.8
box copper: 115 50 10 24 1.5
line iron w.5: 115 52.4, 125 52.4
line iron w.5: 115 55.6, 125 55.6
line iron w.5: 115 58.8, 125 58.8
line iron w.5: 115 62, 125 62
line iron w.5: 115 65.2, 125 65.2
line iron w.5: 115 68.4, 125 68.4
line iron w.5: 115 71.6, 125 71.6
box blue: 89 55 12 14 1
box blue dark: 93 55 4 14
line iron w2.6: 95 69, 95 84
box iron: 86 82 30 4 1
arrow blue both w1: 104 76, 120 76
flow gold: 6 28, 42 28, 42 62, 154 62
bend ink w1: 9 20, 5 28, 9 36
= Input shaft: 14 28
= Output shaft: 148 62
= Low gear: 42 76
= Middle gear: 70 15
= High gear: 120 10
= Selector collar: 90 66
= Selector fork: 106 84
= Casing: 140 46

@ Tower crane | construction crane, building crane
about a long arm lifts loads, balanced by a heavy counterweight
words crane, jib, counterweight, trolley, hoist, moment
box soil light: 4 84 152 5 1
box concrete: 40 80 24 5 1
line gold w1.4: 48 80, 48 20
line gold w1.4: 56 80, 56 20
line gold w.8: 48 80, 56 72.5, 48 65, 56 57.5, 48 50, 56 42.5, 48 35, 56 27.5, 48 20
line gold w1.2: 16 23, 152 23
line gold w1.2: 56 17, 152 17
line gold w.7: 56 23, 64 17, 72 23, 80 17, 88 23, 96 17, 104 23, 112 17, 120 23, 128 17, 136 23, 144 17, 152 23
line gold w.8: 16 17, 48 17, 48 23
line gold w1.2: 48 23, 52 3, 56 23
line iron w.6: 52 3, 120 17
line iron w.6: 52 3, 20 17
box concrete: 16 23 16 11 1
box blue: 57 24 11 10 1
box sky: 62 26 5 5
box iron: 110 23 10 4 1
{ sway2 @115,27
line ink w.6: 115 27, 115 56
ball red: 115 57 3
line ink w.5: 115 59, 101 70
line ink w.5: 115 59, 129 70
box steel: 96 70 38 5 1
}
= Mast: 48 56
= Jib: 140 17
= Counterweight: 20 29
= Trolley: 118 25
= Hoist cable: 115 42
= Steel load: 126 73
= Driver's cab: 60 31
= Tie cable: 86 10
= Foundation: 60 82

@ Lathe | turning machine, metal lathe
about the work spins while a sharp tool cuts it round
words lathe, chuck, tailstock, carriage, turning, cutting tool
box grey dark: 14 70 14 18 1
box grey dark: 130 70 14 18 1
box iron: 8 62 144 9 1
line steel w.8: 10 64, 150 64
box green dark: 10 18 36 44 3
circle steel: 24 30 6
circle iron: 24 30 2.4
line iron w1: 16 44, 40 44
box steel: 46 22 9 32 1
box iron: 55 22 7 7 1
box iron: 55 47 7 7 1
cylinder silver: 55 31 24 14
box silver light: 79 33.5 40 9
line grey w.5: 58 33, 58 43
flow white w.5: 56 34.5, 76 34.5
flow white w.5: 80 36, 116 36
bend ink w1: 70 25, 75 38, 70 51
poly iron: 119 34, 126 38, 119 42
box steel: 126 34 8 8 1
box green: 132 28 20 34 2
circle steel: 155 38 5
line iron w2: 150 38, 155 38
box brass: 84 56 30 6 1
box steel: 90 48 18 8 1
poly iron: 92 48, 96 42.5, 100 48
dots gold: 90 52 10 8 .6 8
line brass w2.4: 28 76, 138 76
line iron w.5 dash: 28 76, 138 76
box brass: 92 68 14 11 1
circle steel: 99 84 5
line iron w1: 99 79, 99 89
= Headstock: 14 52
= Chuck: 50 26
= Workpiece: 68 38
= Cutting tool: 96 45
= Carriage: 110 59
= Tailstock: 146 54
= Bed: 70 67
= Lead screw: 60 76
= Handwheel: 102 84

@ Centrifugal pump | impeller pump, water pump
about a spinning wheel flings water outward into the outlet
words pump, impeller, volute, centrifugal, flow rate, head
svg iron light: M62 23 L66.76 23 L71.52 23.85 L76.13 25.53 L80.43 28.04 L84.28 31.31 L87.55 35.25 L90.11 39.77 L91.87 44.73 L92.75 50 L92.69 55.41 L91.68 60.8 L89.71 66 L86.83 70.84 L83.1 75.15 L78.63 78.8 L73.51 81.64 L67.92 83.57 L62 84.5 L55.94 84.39 L49.92 83.2 L44.13 80.96 L38.75 77.71 L33.98 73.52 L29.96 68.5 L26.84 62.8 L24.74 56.57 L23.75 50 L23.92 43.29 L25.27 36.63 L27.79 30.25 L31.42 24.34 L36.07 19.1 L41.62 14.71 L47.92 11.32 L54.78 9.05 L62 8 L142 8 L142 23 Z
box iron: 140 5 7 21 1
circle water light flat: 62 50 25
flow water: 62 23.5, 66.64 23.7, 71.21 24.71, 75.56 26.51, 79.57 29.06, 83.1 32.3, 86.03 36.13, 88.27 40.44, 89.74 45.11, 90.38 50, 90.15 54.96, 89.06 59.85, 87.11 64.5, 84.37 68.77, 80.91 72.53, 76.81 75.66, 72.2 78.03, 67.22 79.59, 62 80.25, 56.71 80, 51.51 78.82, 46.56 76.74, 42.02 73.81, 38.03 70.11, 34.72 65.75, 32.2 60.84, 30.57 55.54, 29.88 50, 30.16 44.39, 31.42 38.87, 33.64 33.63, 36.75 28.81, 40.68 24.59, 45.31 21.1, 50.51 18.44
flow water fast: 66 15.5, 100 15.5, 146 15.5
{ spin60 @62,50
curve steel w2.6: 70 50, 72.99 47.86, 75.35 44.61, 76.76 40.41, 76.96 35.55, 75.77 30.34
curve steel w2.6: 66.99 56.25, 70.53 57.26, 74.54 57.08, 78.7 55.56, 82.63 52.69, 85.95 48.5
curve steel w2.6: 60.22 57.8, 61.64 61.19, 64.29 64.22, 68.06 66.52, 72.76 67.8, 78.1 67.8
curve steel w2.6: 54.79 53.47, 53.02 56.7, 52.31 60.65, 52.86 65.04, 54.79 69.51, 58.13 73.69
curve steel w2.6: 54.79 46.53, 51.17 47.16, 47.63 49.07, 44.54 52.23, 42.25 56.53, 41.07 61.74
curve steel w2.6: 60.22 42.2, 57.47 39.76, 53.77 38.18, 49.37 37.74, 44.58 38.63, 39.77 40.95
curve steel w2.6: 66.99 43.75, 67.18 40.07, 66.11 36.2, 63.71 32.48, 60.03 29.29, 55.21 26.98
}
circle blue light: 62 50 9
circle steel: 62 50 3.6
bend ink w1: 76 36, 82 50, 76 64
arrow water w1.4: 148 15.5, 157 15.5
= Water inlet eye: 62 43.5
= Impeller: 58.53 69.7
= Curved vane: 52.91 64.96
= Volute casing: 50.43 81.79
= Outlet pipe: 125 20
= Drive shaft: 62 50
= Narrow tongue: 72 23.5

@ Nuclear power plant | nuclear reactor, pressurised water reactor
about fission heat makes steam that drives a generator
words reactor, fission, control rods, coolant, turbine, condenser
svg concrete: M4 86 L4 38 C4 4 66 4 66 38 L66 86 Z
svg cream flat: M8 82 L8 39 C8 10 62 10 62 39 L62 82 Z
box steel: 13 46 18 34 8
box water light: 15 56 14 20 5
box green x4 3.2,0: 16.6 62 2 12
line iron w1.2 x3 4,0: 18 38, 18 64
box iron: 15 38 14 4 1
box steel: 42 30 15 46 7
curve copper w1.2: 45 70, 45 46, 49.5 40, 54 46, 54 70
tube flesh w2.6: 31 56, 36 56, 45 68
tube blood w2.6: 54 70, 38 76, 29 73
flow red: 29 56, 36 56, 45 68, 45 46, 49.5 40, 54 46, 54 70, 38 76, 29 73
circle copper: 36 65 3
tube silver w2.6: 49.5 30, 49.5 25, 72 25, 72 42, 78 42
flow white: 49.5 25, 72 25, 72 42, 78 42
poly steel: 78 38, 100 30, 100 56, 78 48
line iron w.6: 84 36, 84 50
line iron w.6: 90 34, 90 52
line iron w.6: 96 32, 96 54
line iron w2: 100 43, 108 43
box blue: 108 35 18 16 3
line gold w1: 112 35, 112 51
line gold w1: 117 35, 117 51
line gold w1: 122 35, 122 51
tube silver w3: 92 53, 92 62
box sky: 78 62 30 14 3
tube water w2: 78 70, 68 70, 68 58, 57 58
flow blue: 78 70, 68 70, 68 58, 57 58
tube water w2: 108 66, 134 66
tube water w2: 134 73, 108 73
flow cyan: 108 66, 134 66
flow blue: 134 73, 108 73
svg grey light: M132 82 C139 66 140 50 137 36 L155 36 C152 50 153 66 158 82 Z
cloud: 146 26 9
{ drift
cloud: 150 14 7
}
line gold w1: 117 35, 117 22, 130 8
flow gold fast: 117 35, 117 22, 130 8
line soil w2: 2 86, 158 86
= Containment dome: 20 20
= Reactor core: 21 70
= Control rods: 22 48
= Steam generator: 49 36
= Coolant pump: 36 65
= Turbine: 88 40
= Generator: 120 48
= Condenser: 85 69
= Cooling tower: 145 55

@ Steam turbine | turbine blades, rotor and stator
about steam expands through rows of blades and spins the shaft
words turbine, rotor, stator, blade, expansion, rankine cycle
svg iron light: M22 24 L130 6 L130 14 L22 30 Z
svg iron light: M22 66 L130 84 L130 76 L22 60 Z
box silver: 6 41 150 8 2
svg silver light: M22 41 L130 37 L130 53 L22 49 Z
box grey dark: 6 37 10 16 2
box grey dark: 146 37 10 16 2
box steel: 30 27.72 4 10.48 1
box steel: 30 51.8 4 10.48 1
ellipse gold: 41 34.93 2.4 7.44 8
ellipse gold: 41 55.07 2.4 7.44 -8
box steel: 47 25.2 4 12.37 1
box steel: 47 52.43 4 12.37 1
ellipse gold: 58 33.35 2.4 8.39 8
ellipse gold: 58 56.65 2.4 8.39 -8
box steel: 64 22.69 4 14.26 1
box steel: 64 53.06 4 14.26 1
ellipse gold: 75 31.78 2.4 9.33 8
ellipse gold: 75 58.22 2.4 9.33 -8
box steel: 81 20.17 4 16.15 1
box steel: 81 53.69 4 16.15 1
ellipse gold: 92 30.2 2.4 10.28 8
ellipse gold: 92 59.8 2.4 10.28 -8
box steel: 98 17.65 4 18.04 1
box steel: 98 54.31 4 18.04 1
ellipse gold: 109 28.63 2.4 11.22 8
ellipse gold: 109 61.37 2.4 11.22 -8
box steel: 115 15.13 4 19.93 1
box steel: 115 54.94 4 19.93 1
ellipse gold: 126 27.06 2.4 12.17 8
ellipse gold: 126 62.94 2.4 12.17 -8
tube silver w7: 24 2, 24 26
flow white fast: 24 2, 24 30, 40 36, 80 30, 128 26, 150 24
flow white fast: 24 30, 40 54, 80 60, 128 66, 150 68
bend ink w1: 12 31, 7 45, 12 59
arrow sky w2: 134 24, 154 22
arrow sky w2: 134 66, 154 68
= Steam inlet: 24 8
= Casing: 76 19
= Rotor shaft: 136 45
= Moving blade: 111 28.44
= Fixed blade: 83 29.56
= Bearing: 11 45
= Exhaust steam: 150 68

@ Hydroelectric dam | hydropower station, water power
about stored water falls through a turbine to make electricity
words dam, reservoir, penstock, turbine, generator, potential energy
poly soil: 2 74, 70 74, 84 88, 2 88
poly soil: 84 88, 100 82, 158 82, 158 88
poly water: 2 16, 57 16, 65 74, 2 74
poly water light: 100 72, 158 72, 158 82, 100 82
poly concrete: 56 10, 68 10, 100 82, 100 88, 70 88, 64 74
line stone w.6: 62 24, 74 24
tube iron w7: 60 40, 76 52, 92 72, 104 74
flow water fast: 30 34, 60 40, 76 52, 92 72, 104 74, 112 78, 154 78
box brick light: 100 40 34 32 1
box sky: 126 46 5 8
circle steel: 108 74 7
{ spin60 @108,74
line blue w1.4: 102 74, 114 74
line blue w1.4: 108 68, 108 80
line blue w1: 104 70, 112 78
line blue w1: 104 78, 112 70
}
line iron w2: 108 67, 108 58
box blue: 100 48 18 12 2
line gold w.8: 104 48, 104 60
line gold w.8: 109 48, 109 60
line gold w.8: 114 48, 114 60
box grey: 56 34 4 12
line iron w1: 58 34, 58 6
line iron w1: 144 72, 148 14
line iron w1: 156 72, 152 14
line iron w1: 140 20, 160 20
line iron w.6: 145.5 55, 154.5 45
line iron w.6: 154.5 55, 147 45
curve ink w.6: 118 52, 130 30, 141 20
flow gold fast: 118 52, 130 30, 141 20
wave water light: 4 16 54 16 1 6
= Reservoir: 20 46
= Dam wall: 72 32
= Intake gate: 58 37
= Penstock: 84 62
= Turbine: 113 76
= Generator: 102 54
= Powerhouse: 126 66
= Tailrace: 142 78
= Power lines: 150 20

@ Differential gear | car differential, final drive
about lets two driven wheels turn at different speeds
words differential, pinion, crown wheel, axle, torque, bevel gear
box blue pale: 50 13 62 58 6
box blue open w2.4: 52 15 58 54 5
box grey dark: 4 16 12 52 4
box grey dark: 144 16 12 52 4
box steel: 14 36 5 12
box steel: 141 36 5 12
line steel w5: 16 42, 66 42
line steel w5: 96 42, 144 42
line iron w2.4: 81 17, 81 67
poly brass: 64 26, 72 34, 72 50, 64 58
line iron w.6: 64.57 26.57, 64.57 57.43
line iron w.6: 65.71 27.71, 65.71 56.29
line iron w.6: 66.86 28.86, 66.86 55.14
line iron w.6: 68 30, 68 54
line iron w.6: 69.14 31.14, 69.14 52.86
line iron w.6: 70.29 32.29, 70.29 51.71
line iron w.6: 71.43 33.43, 71.43 50.57
poly brass: 98 58, 90 50, 90 34, 98 26
line iron w.6: 97.43 57.43, 97.43 26.57
line iron w.6: 96.29 56.29, 96.29 27.71
line iron w.6: 95.14 55.14, 95.14 28.86
line iron w.6: 94 54, 94 30
line iron w.6: 92.86 52.86, 92.86 31.14
line iron w.6: 91.71 51.71, 91.71 32.29
line iron w.6: 90.57 50.57, 90.57 33.43
poly copper: 69 22, 93 22, 87 31, 75 31
line iron w.6: 70.71 22, 75.86 31
line iron w.6: 74.14 22, 77.57 31
line iron w.6: 77.57 22, 79.29 31
line iron w.6: 81 22, 81 31
line iron w.6: 84.43 22, 82.71 31
line iron w.6: 87.86 22, 84.43 31
line iron w.6: 91.29 22, 86.14 31
poly copper: 93 62, 69 62, 75 53, 87 53
line iron w.6: 91.29 62, 86.14 53
line iron w.6: 87.86 62, 84.43 53
line iron w.6: 84.43 62, 82.71 53
line iron w.6: 81 62, 81 53
line iron w.6: 77.57 62, 79.29 53
line iron w.6: 74.14 62, 77.57 53
line iron w.6: 70.71 62, 75.86 53
poly gold: 42 6, 50 12, 50 70, 42 78
line iron w.6: 42.29 6.21, 42.29 77.71
line iron w.6: 42.86 6.64, 42.86 77.14
line iron w.6: 43.43 7.07, 43.43 76.57
line iron w.6: 44 7.5, 44 76
line iron w.6: 44.57 7.93, 44.57 75.43
line iron w.6: 45.14 8.36, 45.14 74.86
line iron w.6: 45.71 8.79, 45.71 74.29
line iron w.6: 46.29 9.21, 46.29 73.71
line iron w.6: 46.86 9.64, 46.86 73.14
line iron w.6: 47.43 10.07, 47.43 72.57
line iron w.6: 48 10.5, 48 72
line iron w.6: 48.57 10.93, 48.57 71.43
line iron w.6: 49.14 11.36, 49.14 70.86
line iron w.6: 49.71 11.79, 49.71 70.29
box iron: 49 36 5 12
poly steel: 35 83, 41 74, 49 74, 55 83
line iron w.6: 35.6 82.1, 54.4 82.1
line iron w.6: 36.8 80.3, 53.2 80.3
line iron w.6: 38 78.5, 52 78.5
line iron w.6: 39.2 76.7, 50.8 76.7
line iron w.6: 40.4 74.9, 49.6 74.9
line iron w4: 45 83, 45 90
flow white: 18 42, 62 42
flow white: 144 42, 100 42
bend ink w1: 24 34, 29 42, 24 50
bend ink w1: 136 34, 131 42, 136 50
= Wheel: 10 24
= Half shaft: 126 42
= Crown wheel: 46 18
= Drive pinion: 50 81
= Spider gear: 84 26
= Side gear: 94 48
= Turning cage: 108 66
= Cross pin: 81 47

@ Clutch | friction clutch, clutch plate
about a spring squeezes a disc to join engine and gearbox
words clutch, friction, flywheel, pressure plate, engage, torque
svg grey light: M48 8 L86 8 L112 30 L112 34 L106 34 L84 14 L48 14 Z
svg grey light: M48 82 L86 82 L112 60 L112 56 L106 56 L84 76 L48 76 Z
line iron w9: 6 45, 34 45
box iron: 32 6 16 78 2
box grey: 32 2 16 5
box grey: 32 83 16 5
box brown: 50 14 5 24 1
box brown: 50 52 5 24 1
box steel: 50 36 8 18 1
box silver: 57 16 9 22 1
box silver: 57 52 9 22 1
line silver w5: 54 45, 154 45
line iron w.6: 56 45, 154 45
tube gold w2.4: 66 22, 90 26, 104 39
tube gold w2.4: 66 68, 90 64, 104 51
ball iron: 90 26 2
ball iron: 90 64 2
box blue: 104 36 8 6 1
box blue: 104 48 8 6 1
box blue dark: 112 37 8 16 2
line iron w2.4: 120 45, 130 66
arrow red w1.6: 144 66, 132 66
bend ink w1: 18 36, 13 45, 18 54
bend ink w1: 142 37, 147 45, 142 53
= Crankshaft: 16 45
= Flywheel: 40 22
= Friction disc: 52 68
= Pressure plate: 62 24
= Diaphragm spring: 78 24
= Release bearing: 116 40
= Clutch cover: 76 79
= Gearbox shaft: 138 45
= Pedal push: 138 66

@ Disc brake | brake rotor and caliper, car brake
about fluid pressure squeezes pads onto a spinning disc
words disc brake, caliper, rotor, pad, friction, hydraulic
{ spin40 @46,45
circle steel: 46 45 40
circle silver: 46 45 33
circle iron: 81.26 54.45 1.8
circle iron: 72 45 1.4
circle iron: 71.81 70.81 1.8
circle iron: 68.52 58 1.4
circle iron: 55.45 80.26 1.8
circle iron: 59 67.52 1.4
circle iron: 36.55 80.26 1.8
circle iron: 46 71 1.4
circle iron: 20.19 70.81 1.8
circle iron: 33 67.52 1.4
circle iron: 10.74 54.45 1.8
circle iron: 23.48 58 1.4
circle iron: 10.74 35.55 1.8
circle iron: 20 45 1.4
circle iron: 20.19 19.19 1.8
circle iron: 23.48 32 1.4
circle iron: 36.55 9.74 1.8
circle iron: 33 22.48 1.4
circle iron: 55.45 9.74 1.8
circle iron: 46 19 1.4
circle iron: 71.81 19.19 1.8
circle iron: 59 22.48 1.4
circle iron: 81.26 35.55 1.8
circle iron: 68.52 32 1.4
circle iron: 46 45 17
circle steel: 46 45 7
circle brass: 46 33 2.6
circle brass: 57.41 41.29 2.6
circle brass: 53.05 54.71 2.6
circle brass: 38.95 54.71 2.6
circle brass: 34.59 41.29 2.6
}
svg red: M70 14 C88 22 96 36 92 56 L88 64 L74 58 C80 46 76 32 62 24 Z
circle iron: 80 29 2.6
circle iron: 85 52 2.6
box steel: 128 10 8 70 1
line iron w1: 132 14, 132 76
box steel: 122 74 20 8 1
svg red: M112 8 L152 8 L152 46 L144 46 L144 18 L120 18 L120 46 L112 46 Z
box brown: 124 24 4 20 .5
box brown: 136 24 4 20 .5
box silver: 118 27 6 14 1
box silver: 140 27 6 14 1
tube iron w2.4: 115 34, 103 34, 100 50, 96 84
flow gold: 96 84, 100 50, 103 34, 118 34
arrow ink w1.2: 108 25, 122 30
arrow ink w1.2: 156 30, 148 32
= Spinning rotor: 14 45
= Wheel stud: 53.05 54.71
= Cooling hole: 36.55 80.26
= Caliper: 87 42
= Brake pad: 126 42
= Piston: 143 39
= Fluid line: 97 75
= Rotor edge: 132 64

@ Turbocharger | turbo, forced induction
about exhaust spins a wheel that pushes more air in
words turbocharger, turbine, compressor, exhaust, boost, intake
circle iron light: 42 46 34
box iron light: 36 12 34 14 3
circle grey dark: 42 46 24
circle silver: 118 46 34
box silver: 90 12 34 14 3
circle steel dark: 118 46 24
box steel: 66 34 28 24 3
box silver: 46 42 68 8 2
box brass: 70 39 6 14 1
box brass: 84 39 6 14 1
{ spin120 @42,46
curve copper w2.6: 48 46, 54.61 49.14, 58.99 58.34
curve copper w2.6: 46.6 49.86, 49.64 56.52, 47.08 66.38
curve copper w2.6: 43.04 51.91, 41.09 58.97, 32.79 64.87
curve copper w2.6: 39 51.2, 32.97 55.35, 22.82 54.54
curve copper w2.6: 36.36 48.05, 29.07 47.36, 21.81 40.21
curve copper w2.6: 36.36 43.95, 31.22 38.73, 30.26 28.59
curve copper w2.6: 39 40.8, 38.42 33.5, 44.2 25.12
curve copper w2.6: 43.04 40.09, 47.29 34.12, 57.11 31.41
curve copper w2.6: 46.6 42.14, 53.68 40.3, 62.95 44.54
}
circle steel: 42 46 7
circle iron: 42 46 3
{ spin120 @118,46
curve silver w2.6: 124 46, 130.61 49.14, 134.99 58.34
curve silver w2.6: 122.6 49.86, 125.64 56.52, 123.08 66.38
curve silver w2.6: 119.04 51.91, 117.09 58.97, 108.79 64.87
curve silver w2.6: 115 51.2, 108.97 55.35, 98.82 54.54
curve silver w2.6: 112.36 48.05, 105.07 47.36, 97.81 40.21
curve silver w2.6: 112.36 43.95, 107.22 38.73, 106.26 28.59
curve silver w2.6: 115 40.8, 114.42 33.5, 120.2 25.12
curve silver w2.6: 119.04 40.09, 123.29 34.12, 133.11 31.41
curve silver w2.6: 122.6 42.14, 129.68 40.3, 138.95 44.54
}
circle steel: 118 46 7
circle iron: 118 46 3
flow fire fast: 68 17, 42 18, 22 30, 18 48, 30 60, 42 46
flow orange: 42 46, 20 72, 4 80
flow cyan fast: 156 80, 138 70, 118 46
flow blue fast: 118 46, 140 30, 134 18, 112 17, 92 19
arrow fire w2: 82 19, 68 19
arrow grey w2: 14 76, 3 82
arrow cyan w2: 157 81, 145 73
arrow blue w2: 90 19, 78 7
line gold w1.6: 80 26, 80 34
line gold w1.6: 80 58, 80 68
= Turbine wheel: 34 59.86
= Compressor wheel: 126 59.86
= Shared shaft: 62 46
= Bearing: 87 52
= Exhaust in: 60 19
= Exhaust out: 10 79
= Fresh air in: 150 77
= Boosted air: 86 14
= Oil feed: 80 30

@ Wankel engine | rotary engine, rotary piston engine
about a three cornered rotor does the work of pistons
words rotary engine, rotor, epitrochoid, eccentric shaft, apex seal
blob iron light: 133.45 45, 131.36 57.99, 125.53 69.31, 117.13 77.72, 107.73 82.79, 98.76 84.91, 91.15 85.08, 85.08 84.52, 80 84.21, 74.92 84.52, 68.85 85.08, 61.24 84.91, 52.27 82.79, 42.87 77.72, 34.47 69.31, 28.64 57.99, 26.55 45, 28.64 32.01, 34.47 20.69, 42.87 12.28, 52.27 7.21, 61.24 5.09, 68.85 4.92, 74.92 5.48, 80 5.79, 85.08 5.48, 91.15 4.92, 98.76 5.09, 107.73 7.21, 117.13 12.28, 125.53 20.69, 131.36 32.01
poly cream: 127.3 45, 127.09 48.91, 126.47 52.76, 125.45 56.5, 124.06 60.07, 122.32 63.42, 120.29 66.51, 118 69.31, 115.51 71.8, 112.86 73.96, 110.12 75.78, 107.33 77.27, 104.54 78.45, 101.79 79.33, 99.14 79.94, 96.6 80.32, 94.2 80.51, 91.95 80.54, 89.87 80.47, 87.94 80.32, 86.16 80.15, 84.5 79.97, 82.94 79.83, 81.45 79.73, 80 79.7, 78.55 79.73, 77.06 79.83, 75.5 79.97, 73.84 80.15, 72.06 80.32, 70.13 80.47, 68.05 80.54, 65.8 80.51, 63.4 80.32, 60.86 79.94, 58.21 79.33, 55.46 78.45, 52.67 77.27, 49.88 75.78, 47.14 73.96, 44.49 71.8, 42 69.31, 39.71 66.51, 37.68 63.42, 35.94 60.07, 34.55 56.5, 33.53 52.76, 32.91 48.91, 32.7 45, 32.91 41.09, 33.53 37.24, 34.55 33.5, 35.94 29.93, 37.68 26.58, 39.71 23.49, 42 20.69, 44.49 18.2, 47.14 16.04, 49.88 14.22, 52.67 12.73, 55.46 11.55, 58.21 10.67, 60.86 10.06, 63.4 9.68, 65.8 9.49, 68.05 9.46, 70.13 9.53, 72.06 9.68, 73.84 9.85, 75.5 10.03, 77.06 10.17, 78.55 10.27, 80 10.3, 81.45 10.27, 82.94 10.17, 84.5 10.03, 86.16 9.85, 87.94 9.68, 89.87 9.53, 91.95 9.46, 94.2 9.49, 96.6 9.68, 99.14 10.06, 101.79 10.67, 104.54 11.55, 107.33 12.73, 110.12 14.22, 112.86 16.04, 115.51 18.2, 118 20.69, 120.29 23.49, 122.32 26.58, 124.06 29.93, 125.45 33.5, 126.47 37.24, 127.09 41.09, 127.3 45
box grey dark: 62 0 9 12 1
box grey dark: 89 0 9 12 1
svg silver: M115.51 71.8 Q80 83.08 44.49 71.8 Q51.24 34.69 80 10.3 Q108.76 34.69 115.51 71.8 Z
circle grey pale: 80 51.3 18.9
line iron w1.2: 98.9 51.3, 96.9 51.3
line iron w1.2: 97.76 57.76, 95.88 57.08
line iron w1.2: 94.48 63.45, 92.95 62.16
line iron w1.2: 89.45 67.67, 88.45 65.94
line iron w1.2: 83.28 69.91, 82.93 67.94
line iron w1.2: 76.72 69.91, 77.07 67.94
line iron w1.2: 70.55 67.67, 71.55 65.94
line iron w1.2: 65.52 63.45, 67.05 62.16
line iron w1.2: 62.24 57.76, 64.12 57.08
line iron w1.2: 61.1 51.3, 63.1 51.3
line iron w1.2: 62.24 44.84, 64.12 45.52
line iron w1.2: 65.52 39.15, 67.05 40.44
line iron w1.2: 70.55 34.93, 71.55 36.66
line iron w1.2: 76.72 32.69, 77.07 34.66
line iron w1.2: 83.28 32.69, 82.93 34.66
line iron w1.2: 89.45 34.93, 88.45 36.66
line iron w1.2: 94.48 39.15, 92.95 40.44
line iron w1.2: 97.76 44.84, 95.88 45.52
gear brass: 80 45 12.6 12
circle iron: 80 45 6.5
circle steel: 80 48 2.4
ball red: 115.51 71.8 1.7
ball red: 44.49 71.8 1.7
ball red: 80 10.3 1.7
box cream: 76 81 8 8 1
line iron w1.6: 80 78, 80 89
glow fire: 80 74 7
flow cyan: 66 1, 66 14, 58 22
flow grey: 101 22, 93.5 14, 93.5 1
bend ink w1: 71 39, 80 33, 89 39
= Housing: 32.9 31.49
= Rotor: 58 53.3
= Apex seal: 44.49 71.8
= Ring gear: 96.82 57.42
= Fixed gear: 88 48
= Eccentric shaft: 76 45
= Spark plug: 80 85
= Intake port: 66 6
= Exhaust port: 93.5 6

@ Washing machine | front loading washer, laundry machine
about a motor tumbles a drum of clothes in soapy water
words drum, motor, pump, agitation, spin cycle, detergent
box grey pale: 36 3 88 84 5
box silver: 36 3 88 14 4
box grey light: 42 6 26 8 1
circle steel: 108 10 4.6
line ink w1: 108 10, 108 6.4
box blue: 76 7 22 6 1
curve ink w1.8: 109 69, 92 56, 80 42
curve ink w1.8: 108 77, 90 68, 74 56
circle steel: 74 47 27
circle grey dark: 74 47 23
{ spin70 @74,47
circle steel light: 74 47 21
circle iron: 91 47 1.2
circle iron: 88.72 55.5 1.2
circle iron: 82.5 61.72 1.2
circle iron: 74 64 1.2
circle iron: 65.5 61.72 1.2
circle iron: 59.28 55.5 1.2
circle iron: 57 47 1.2
circle iron: 59.28 38.5 1.2
circle iron: 65.5 32.28 1.2
circle iron: 74 30 1.2
circle iron: 82.5 32.28 1.2
circle iron: 88.72 38.5 1.2
circle iron: 83.53 52.5 1.2
circle iron: 74 58 1.2
circle iron: 64.47 52.5 1.2
circle iron: 64.47 41.5 1.2
circle iron: 74 36 1.2
circle iron: 83.53 41.5 1.2
line iron w1.6: 80 47, 94 47
line iron w1.6: 71 52.2, 64 64.32
line iron w1.6: 71 41.8, 64 29.68
}
blob coral: 58 56, 66 52, 72 60, 64 64
blob blue: 70 58, 80 54, 88 58, 80 66, 72 66
svg water flat clear: M53.5 55 Q64 51 74 55 Q84 59 94.5 55 C91 64 83 68 74 68 C65 68 57 64 53.5 55 Z
arc silver w3: 74 47 27 0 360
box silver: 98 41 6 12 2
circle iron: 74 47 3
box blue dark: 100 66 18 14 3
circle brass: 109 73 4
circle steel: 53 79 5
line water w2.4: 62 69, 53 75
line water w2.4: 48 79, 30 82
flow blue: 62 69, 53 79, 30 82
flow water: 46 14, 46 30, 56 34
= Detergent drawer: 50 10
= Control dial: 111 11
= Drum: 74 29
= Door seal: 47 47
= Clothes: 82 58
= Drive motor: 115 69
= Drive belt: 99 62
= Drain pump: 51 80

@ Microwave oven | microwave cooking, magnetron oven
about waves from a magnetron make water in food jiggle
words microwave, magnetron, waveguide, turntable, dielectric heating
box silver: 8 10 144 72 5
box grey dark: 14 16 96 60 3
box cream: 18 20 88 52 2
box grey: 112 16 36 60 2
box silver light: 116 20 28 40 2
box steel: 118 26 24 20 2
line iron w.8: 118 29, 142 29
line iron w.8: 118 32.5, 142 32.5
line iron w.8: 118 36, 142 36
line iron w.8: 118 39.5, 142 39.5
line iron w.8: 118 43, 142 43
circle brass: 130 36 5
poly brass: 116 24, 104 24, 100 30, 116 30
box iron: 126 50 8 8 1
wave fire: 102 28 68 56 3 3
wave fire: 100 30 44 56 3 4
wave orange: 100 28 30 40 2.5 4
ellipse glass: 60 66 34 4
line iron w2: 60 69, 60 73
box iron: 54 72 12 6 1
svg blue: M46 55 L76 55 C75 63 70 65 61 65 C52 65 47 63 46 55 Z
blob brown light: 49 55, 54 49, 62 51, 70 49, 73 55
{ drift
curve grey w.8: 56 47, 54 43, 58 39
curve grey w.8: 66 47, 64 43, 68 39
}
bend ink w1: 30 66, 60 75, 90 66
box blue dark: 116 64 28 8 1
circle steel: 122 79 1.6
circle steel: 138 79 1.6
box grey dark: 18 82 10 4 1
box grey dark: 132 82 10 4 1
= Magnetron: 122 36
= Waveguide: 108 27
= Microwaves: 84 37
= Food dish: 70 61
= Turntable: 31 66
= Turntable motor: 60 75
= Metal cavity: 24 24
= Control panel: 128 68

@ Elevator | lift, traction elevator
about a motor hauls the car while a counterweight balances it
words elevator, pulley, counterweight, traction, cable, buffer
box concrete: 40 3 5 84 0
box concrete: 115 3 5 84 0
box concrete: 40 86 80 3 0
box concrete: 40 2 80 3 0
box concrete: 22 51 18 3 0
box steel: 40 29 5 22 .5
box concrete: 22 80 18 3 0
box steel: 40 58 5 22 .5
line iron w1.4: 54 8, 54 84
line iron w1.4: 86 8, 86 84
line iron w1: 97 8, 97 84
line iron w1: 111 8, 111 84
box blue dark: 56 8 14 12 2
line iron w.8: 70 14, 80 14
circle steel: 87 14 14
circle grey: 87 14 10
{ spin50 @87,14
line iron w1.2: 77 14, 97 14
line iron w1.2: 87 4, 87 24
}
circle iron: 87 14 2.6
line ink w.9: 73 14, 73 40
line ink w.9: 101 14, 101 52
arc ink w.9: 87 14 14 180 360
box steel: 56 40 34 34 2
box cream: 59 45 28 26 1
line iron w.8: 73 45, 73 71
circle grey dark: 66 54 3.4
svg grey dark: M61 71 L61 62 Q61 58 66 58 Q71 58 71 62 L71 71 Z
box grey dark: 94 52 14 24 1
line iron w.6 x4 0,5: 94 57, 108 57
box brown: 62 81 14 5 1
box brown: 94 81 14 5 1
arrow blue w1.4: 50 62, 50 44
arrow blue w1.4: 113 44, 113 62
= Drive motor: 60 12
= Sheave wheel: 95.49 5.51
= Steel rope: 73 30
= Passenger car: 60 42
= Counterweight: 101 72
= Guide rail: 54 79
= Buffer: 69 83
= Landing door: 42 66

@ Excavator | digger, hydraulic excavator
about hydraulic rams bend a long arm to dig
words excavator, boom, bucket, hydraulic, lever, crawler
poly soil: 2 80, 108 80, 116 88, 2 88
poly soil: 108 80, 126 88, 158 80, 158 88, 116 88
box grey dark: 14 66 68 16 8
circle iron: 23 74 6
circle iron: 73 74 6
circle steel x3 12,0: 36 76 3.4
box iron: 40 60 18 8 1
svg gold: M14 40 Q14 36 20 36 L42 36 L42 60 L14 60 Z
svg gold: M42 22 L60 22 L68 40 L74 44 L74 60 L42 60 Z
poly sky: 45 25, 58 25, 64 40, 45 40
line iron w1: 45 44, 45 57
tube gold w7: 70 50, 94 16, 110 14
tube gold w4.6: 110 14, 130 52
line iron w3.4: 74 58, 85 40
line silver w1.8: 85 40, 92 27
line iron w3: 94 9, 106 8
line silver w1.6: 106 8, 118 27
line iron w2.6: 119 22, 126 36
line silver w1.4: 126 36, 136 55
svg iron light: M128 48 L142 52 C146 64 138 74 124 72 L114 66 Z
circle steel: 70 50 2.6
circle steel: 110 14 3
circle steel: 130 52 2.4
blob soil: 118 66, 126 62, 136 66, 128 69
blob soil: 134 80, 142 73, 154 80
bend ink w1: 150 40, 156 56, 148 68
= Boom: 82 33
= Dipper stick: 122 37
= Bucket: 134 64
= Hydraulic ram: 80 48
= Operator's cab: 52 33
= Crawler track: 28 81
= Counterweight: 20 48
= Swing ring: 49 64

@ Forklift | lift truck, forklift truck
about a rear weight balances the load raised in front
words forklift, mast, fork, counterweight, hydraulic, pallet
box stone light: 6 82 148 4 0
svg orange: M24 44 Q24 40 30 40 L44 40 L48 52 L84 52 L88 46 L94 46 L94 72 L24 72 Z
box grey dark: 16 46 14 26 5
line iron w2.2: 46 52, 46 14
line iron w2.2: 84 46, 78 14
line iron w2.6: 42 14, 82 14
box grey dark: 52 44 12 5 2
line iron w2.4: 53 44, 51 32
line iron w1.4: 80 46, 72 36
circle ink w1.2 open: 71 35 4
circle grey dark: 36 72 10
circle steel: 36 72 4
circle grey dark: 84 72 10
circle steel: 84 72 4
box iron: 97 8 4 70 1
box iron: 105 8 4 70 1
box steel: 101 34 4 42 1
line silver w1.4: 103 34, 103 16
line ink w.8 dash: 110 12, 110 52
box iron: 109 34 5 30 1
box iron: 112 60 36 4 1
line iron w2: 94 66, 97 66
box wood: 116 54 30 3 .5
box wood: 118 57 5 3 0
box wood: 129 57 5 3 0
box wood: 139 57 5 3 0
box brown light: 117 38 14 16 1
box brown light: 132 38 14 16 1
box sand: 124 23 15 15 1
arrow blue w1.6 both: 153 32, 153 62
= Mast: 99 20
= Lift cylinder: 103 44
= Forks: 146 62
= Pallet load: 125 45
= Counterweight: 20 58
= Overhead guard: 62 14
= Driver seat: 57 46
= Drive wheel: 84 78
= Steering wheel: 67 35

@ Laser printer | electrophotography, xerography
about light writes on a drum that picks up toner
words laser, drum, toner, fuser, static charge, paper feed
box grey pale: 14 6 132 82 6
box grey: 22 72 86 12 2
line cream w1.4 x3 0,2.4: 28 76, 102 76
box blue dark: 24 10 42 18 3
{ spin150 @52,19
poly silver: 52 13, 57 19, 52 25, 47 19
}
box coral: 28 16 8 6 1
line red w.7: 36 19, 48 19, 80 40
flow red fast: 36 19, 48 19, 80 40
box iron light: 86 28 30 26 4
dots ink: 101 41 11 40 .7
circle grey dark: 93 47 6.5
circle green light: 78 52 13
circle steel: 78 52 4
circle steel: 74 34 4.4
circle grey dark: 78 69 5
circle flesh: 124 62 6
circle coral: 124 74 6
glow fire: 124 68 7
curve ink w1.4: 26 78, 20 70, 30 66, 66 65, 78 65, 92 64, 116 68, 132 68, 138 52, 132 30, 124 20, 112 18
flow blue: 26 78, 20 70, 30 66, 66 65, 78 65, 92 64, 116 68, 132 68, 138 52, 132 30, 124 20, 112 18
box cream: 92 13 30 3 .5
circle grey dark: 114 21 2.6
bend ink w1: 66 46, 62 54, 68 63
= Laser source: 30 19
= Spinning mirror: 55 19
= Light drum: 70 56
= Charging roller: 74 34
= Toner hopper: 110 32
= Transfer roller: 78 71
= Hot fuser: 124 58
= Paper tray: 40 81
= Output tray: 98 14

@ Computer mouse | optical mouse, pointing device
about a tiny camera watches the desk to track movement
words mouse, optical sensor, led, lens, switch, scroll wheel
box wood light: 4 74 152 8 1
curve ink w2: 30 46, 18 42, 12 30, 16 16, 4 8
svg grey pale: M28 68 C26 44 48 22 82 22 C112 22 132 40 138 68 L134 70 L32 70 Z
box green: 38 56 92 4 1
circle iron: 106 34 11
{ spin45 @106,34
line steel w1: 97 34, 115 34
line steel w1: 106 25, 106 43
}
circle steel: 106 34 3
line iron w1.4: 106 45, 106 56
box blue: 116 49 10 7 1
line iron w1.4: 121 49, 123 36
box silver: 66 50 18 6 1
box grey dark: 70 46 10 4 1
ball red: 52 63 3.4
glow red: 52 63 6
poly glass: 62 63, 88 63, 84 68, 66 68
line red w1: 54 65, 74 74, 76 68, 75 60
flow red fast: 54 65, 74 74, 76 68, 75 60
box steel: 34 70 100 3 1
arrow blue w1.4 both: 62 86, 100 86
svg silver light clear: M102 23 C116 26 128 36 134 52 L120 45 C116 38 112 32 102 30 Z
= Cable: 8 10
= Scroll wheel: 99 28
= Button switch: 121 53
= Image sensor: 68 53
= Light source: 52 62
= Lens: 83 65
= Circuit board: 44 58
= Desk surface: 20 78
= Button cover: 124 40

@ LCD pixel | liquid crystal display, lcd screen layers
about crystals twist light so each colour gets through or not
words liquid crystal, polariser, backlight, subpixel, colour filter
box gold pale: 34 80 78 6 1
poly gold light: 34 80, 56 72, 134 72, 112 80
poly grey light clear: 34 68, 56 60, 134 60, 112 68
line grey dark w.6: 42.7 68, 64.7 60
line grey dark w.6: 51.4 68, 73.4 60
line grey dark w.6: 60.099999999999994 68, 82.1 60
line grey dark w.6: 68.8 68, 90.8 60
line grey dark w.6: 77.5 68, 99.5 60
line grey dark w.6: 86.19999999999999 68, 108.2 60
line grey dark w.6: 94.89999999999999 68, 116.9 60
line grey dark w.6: 103.6 68, 125.6 60
poly glass clear: 34 56, 56 48, 134 48, 112 56
box gold: 48 51.4 4 3 .5
box gold: 61 51.4 4 3 .5
box gold: 74 51.4 4 3 .5
box gold: 87 51.4 4 3 .5
box gold: 100 51.4 4 3 .5
box gold: 113 51.4 4 3 .5
ellipse violet: 52 43 5 1.4 0
ellipse violet: 61 39.6 4 1.2 0
ellipse violet: 62 43 5 1.4 15
ellipse violet: 71 39.6 4 1.2 15
ellipse violet: 72 43 5 1.4 30
ellipse violet: 81 39.6 4 1.2 30
ellipse violet: 82 43 5 1.4 45
ellipse violet: 91 39.6 4 1.2 45
ellipse violet: 92 43 5 1.4 60
ellipse violet: 101 39.6 4 1.2 60
ellipse violet: 102 43 5 1.4 75
ellipse violet: 111 39.6 4 1.2 75
ellipse violet: 112 43 5 1.4 90
ellipse violet: 121 39.6 4 1.2 90
poly glass clear: 34 33, 56 25, 134 25, 112 33
poly red: 34 33, 56 25, 82 25, 60 33
poly green: 60 33, 82 25, 108 25, 86 33
poly blue: 86 33, 108 25, 134 25, 112 33
poly grey light clear: 34 17, 56 9, 134 9, 112 17
line grey dark w.6: 38.4 15.4, 116.4 15.4
line grey dark w.6: 42.8 13.8, 120.8 13.8
line grey dark w.6: 47.2 12.2, 125.2 12.2
line grey dark w.6: 51.6 10.6, 129.6 10.6
flow gold: 60 78, 60 2
arrow gold w1.4: 60 10, 60 1
flow gold: 86 78, 86 2
arrow gold w1.4: 86 10, 86 1
flow gold: 112 78, 112 2
arrow gold w1.4: 112 10, 112 1
= Backlight: 44 83
= Rear polariser: 46 66
= Transistor layer: 50 53
= Liquid crystals: 52 43
= Colour filters: 52 30
= Front polariser: 46 15
= Light out: 112 4

@ Server rack | data centre rack, rack server
about stacked computers share power, network and cool air
words server, rack, data centre, switch, storage, cooling
box grey dark: 46 3 68 84 3
box iron: 50 6 60 78 1
box steel dark: 48 87 8 3 0
box steel dark: 104 87 8 3 0
box blue dark: 52 8 56 9 1
box cream: 55 11 3 3 0
box cream: 60 11 3 3 0
box cream: 65 11 3 3 0
box cream: 70 11 3 3 0
box cream: 75 11 3 3 0
box cream: 80 11 3 3 0
box cream: 85 11 3 3 0
box cream: 90 11 3 3 0
box cream: 95 11 3 3 0
box cream: 100 11 3 3 0
box silver: 52 20 56 7.6 1
line iron w1: 64 22, 64 25.6
line iron w1: 69 22, 69 25.6
line iron w1: 74 22, 74 25.6
line iron w1: 79 22, 79 25.6
line iron w1: 84 22, 84 25.6
line iron w1: 89 22, 89 25.6
{ blink
circle green flat: 101 23.8 1.3
}
circle cyan flat: 57 23.8 1.3
box silver: 52 29 56 7.6 1
line iron w1: 64 31, 64 34.6
line iron w1: 69 31, 69 34.6
line iron w1: 74 31, 74 34.6
line iron w1: 79 31, 79 34.6
line iron w1: 84 31, 84 34.6
line iron w1: 89 31, 89 34.6
{ blink
circle green flat: 101 32.8 1.3
}
circle cyan flat: 57 32.8 1.3
box silver: 52 38 56 7.6 1
line iron w1: 64 40, 64 43.6
line iron w1: 69 40, 69 43.6
line iron w1: 74 40, 74 43.6
line iron w1: 79 40, 79 43.6
line iron w1: 84 40, 84 43.6
line iron w1: 89 40, 89 43.6
{ blink
circle green flat: 101 41.8 1.3
}
circle cyan flat: 57 41.8 1.3
box silver: 52 47 56 7.6 1
line iron w1: 64 49, 64 52.6
line iron w1: 69 49, 69 52.6
line iron w1: 74 49, 74 52.6
line iron w1: 79 49, 79 52.6
line iron w1: 84 49, 84 52.6
line iron w1: 89 49, 89 52.6
{ blink
circle green flat: 101 50.8 1.3
}
circle cyan flat: 57 50.8 1.3
box steel: 52 56 56 14 1
box grey dark: 55 58 7.4 4.6 .5
box grey dark: 55 64 7.4 4.6 .5
box grey dark: 63.6 58 7.4 4.6 .5
box grey dark: 63.6 64 7.4 4.6 .5
box grey dark: 72.2 58 7.4 4.6 .5
box grey dark: 72.2 64 7.4 4.6 .5
box grey dark: 80.8 58 7.4 4.6 .5
box grey dark: 80.8 64 7.4 4.6 .5
box grey dark: 89.4 58 7.4 4.6 .5
box grey dark: 89.4 64 7.4 4.6 .5
box grey dark: 98 58 7.4 4.6 .5
box grey dark: 98 64 7.4 4.6 .5
box grey: 52 72 56 11 1
box green: 57 75 14 5 1
curve blue w1.4: 108 12, 118 18, 118 28, 108 33
curve gold w1.4: 108 14, 124 24, 124 42, 108 51
flow cyan: 16 32, 46 32
flow cyan: 16 50, 46 50
flow cyan: 16 68, 46 68
arrow cyan w2: 26 41, 44 41
flow orange: 114 62, 146 56
flow orange: 114 72, 146 72
arrow orange w2: 118 67, 138 66
= Network switch: 53 12
= Server unit: 60 24
= Status light: 101 41.8
= Drive bays: 95 66
= Battery backup: 90 77
= Network cable: 121 30
= Cold air: 28 41
= Warm air: 132 66.3

@ Stirling engine | hot air engine, external combustion
about the same gas shuttles between hot and cold ends
words stirling, displacer, piston, heat, flywheel, regenerator
box fire: 14 24 26 34 4
box silver light: 28 28 62 26 3
box cream flat: 30 31 58 20 1
box sky: 90 28 24 26 2
line blue w1: 94 26, 94 56
line blue w1: 100 26, 100 56
line blue w1: 106 26, 106 56
line blue w1: 112 26, 112 56
box brick: 46 33 24 16 2
box steel: 100 33 9 16 1
line iron w1.6: 70 41, 92 41, 118 66
line iron w2.2: 109 41, 132 66
circle iron: 128 62 24
circle grey pale: 128 62 19
{ spin60 @128,62
line iron w2: 128 43, 128 81
line iron w2: 111.5 52.5, 144.5 71.5
line iron w2: 111.5 71.5, 144.5 52.5
}
circle steel: 128 62 4
line iron w2.2: 128 62, 118 66
line iron w2.2: 128 62, 132 66
circle iron: 118 66 2.4
circle iron: 132 66 2.4
circle steel: 92 41 2
flow fire: 34 36, 44 36, 74 36, 86 40
flow blue: 86 47, 74 47, 44 47, 34 46
flame: 20 72 8
flame: 30 74 6
box brass: 12 78 30 6 2
bend ink w1: 146 40, 156 56, 150 76
box iron: 20 84 130 3 0
line iron w3: 128 62, 128 84
= Heat source: 20 72
= Hot end: 20 30
= Displacer: 58 41
= Cold end fins: 106 30
= Power piston: 104 45
= Flywheel: 138.5 43.81
= Linking rod: 100 49
= Sealed gas: 78 50

@ Rocket engine | liquid fuel rocket, rocket nozzle
about pumps force fuel and oxidiser into a burning chamber
words rocket, thrust, nozzle, combustion chamber, turbopump, propellant
box silver: 14 6 30 36 14
box silver: 14 48 30 36 14
box orange pale: 18 12 22 26 9
box blue pale: 18 52 22 26 9
tube orange w3: 42 24, 56 24, 62 34, 72 36
tube blue w3: 42 66, 56 66, 62 56, 72 54
circle iron: 54 30 6.6
circle iron: 54 60 6.6
line iron w2: 54 36, 54 54
{ spin150 @54,30
line silver w1: 49 30, 59 30
line silver w1: 54 25, 54 35
}
{ spin150 @54,60
line silver w1: 49 60, 59 60
line silver w1: 54 55, 54 65
}
box grey: 70 30 8 30 1
svg copper: M78 30 L94 30 C100 30 102 38 108 38 C118 36 132 22 154 14 L154 76 C132 68 118 54 108 52 C102 52 100 60 94 60 L78 60 Z
svg cream flat: M80 34 L94 34 C100 34 103 41 108 41 C118 40 132 28 152 20 L152 70 C132 62 118 50 108 49 C103 49 100 56 94 56 L80 56 Z
glow fire: 88 45 13
{ blink
flame: 86 49 7
flame: 94 47 5
}
flow fire fast: 90 41, 108 45, 130 40, 156 30
flow fire fast: 90 45, 108 45, 156 45
flow fire fast: 90 49, 108 45, 130 50, 156 60
flow orange: 42 24, 56 24, 62 34, 80 38
flow blue: 42 66, 56 66, 62 56, 80 52
curve steel w1.6: 110 38, 112 45, 110 52
= Fuel tank: 24 18
= Oxidiser tank: 24 70
= Turbopump: 54 65
= Injector plate: 73 33
= Combustion chamber: 84 32
= Narrow throat: 108 39
= Nozzle bell: 134 24
= Hot exhaust: 150 45

@ Escapement | anchor escapement, clock mechanism
about a swinging anchor lets the wheel advance one tooth
words escapement, pendulum, anchor, clock, pallet, tick
box wood light: 26 3 108 84 6
line ink w.9: 70 54, 34 66, 34 70
box iron: 29 70 10 14 1
{ spin12 @70,54
poly brass: 70 34, 76.53 27.8, 75.85 34.87, 78.13 35.73, 86.62 32.72, 83.12 38.91, 84.86 40.62, 93.84 41.32, 88.13 45.55, 89.02 47.82, 96.93 52.12, 90 53.65, 89.89 56.09, 95.37 63.23, 88.41 61.81, 87.32 64, 89.42 72.76, 83.64 68.63, 81.76 70.18, 80.11 79.03, 76.51 72.91, 74.16 73.56, 69.06 80.98, 68.26 73.92, 65.84 73.56, 58.16 78.27, 60.3 71.49, 58.24 70.18, 49.32 71.36, 54.03 66.04, 52.68 64, 44.05 61.44, 50.51 58.5, 50.11 56.09, 43.26 50.24, 50.37 50.18, 50.98 47.82, 47.1 39.69, 53.62 42.53, 55.14 40.62, 54.9 31.62, 59.7 36.86, 61.87 35.73, 65.31 27.41, 67.56 34.15
circle cream: 70 54 14
line brass w3: 70 54, 70 37
line brass w3: 70 54, 86.17 48.75
line brass w3: 70 54, 79.99 67.75
line brass w3: 70 54, 60.01 67.75
line brass w3: 70 54, 53.83 48.75
}
circle iron: 70 54 4
{ sway10 @70,14
line iron w2.4: 70 14, 70 30
curve steel w4: 51 31, 56 26, 70 23, 84 26, 89 31
poly red: 48 27, 55 27, 54 36
poly red: 92 27, 85 27, 86 36
}
circle iron: 70 14 3.4
{ sway10 @70,14
line iron w1.6: 70 14, 112 16, 112 70
circle gold: 112 74 9
circle brass: 112 74 5
}
= Escape wheel: 84.14 68.14
= Anchor: 70 24
= Entry pallet: 52 30
= Exit pallet: 88 30
= Pendulum rod: 112 48
= Pendulum bob: 112 74
= Anchor pivot: 70 14
= Drive weight: 34 77

@ Gear pump | external gear pump, hydraulic pump
about two meshing gears carry oil round the outside
words gear pump, displacement, inlet, outlet, meshing, hydraulic
box iron light: 34 8 92 74 8
circle grey pale: 66 45 24
circle grey pale: 94 45 24
box grey pale flat: 66 21 28 48 0
box water light flat: 68 5 24 20 0
box water flat: 68 65 24 20 0
{ spin-40 @66,45
gear steel: 66 45 17 12
}
{ spin40 @96,45
gear silver: 96 45 17 12
}
circle iron: 66 45 4
circle iron: 96 45 4
flow blue: 81 6, 80 20, 62 24, 46 34, 43 45, 46 56, 62 66, 80 70, 81 86
flow blue: 81 6, 82 20, 100 24, 114 34, 118 45, 114 56, 100 66, 82 70, 81 86
arrow water w2: 80 1, 80 12
arrow water w2: 80 76, 80 89
= Inlet port: 72 10
= Driving gear: 58 45
= Driven gear: 104 45
= Pump body: 38 14
= Trapped oil: 45 56
= Meshing teeth: 81 45
= Outlet port: 72 80

@ Carburettor | carburetor, fuel mixer
about fast air through a narrow neck sucks in fuel
words carburettor, venturi, throttle, choke, float chamber, mixture
svg silver: M58 8 L96 8 L96 20 C96 30 86 34 86 42 C86 50 96 54 96 64 L96 78 L58 78 L58 64 C58 54 68 50 68 42 C68 34 58 30 58 20 Z
svg cream flat: M62 8 L92 8 L92 20 C92 29 83 33 83 42 C83 51 92 55 92 64 L92 78 L62 78 L62 64 C62 55 71 51 71 42 C71 33 62 29 62 20 Z
box steel: 14 36 38 38 4
box gold pale: 17 52 32 19 2
ball brass: 30 54 6
line iron w1.2: 30 54, 44 46, 44 40
tube brass w2: 4 38, 20 38, 44 39
tube gold w2.2: 49 64, 60 64, 64 44, 74 42
ellipse brass: 77 62 15 2.4 -30
circle iron: 77 62 2
ellipse grey: 77 15 15 1.8 -12
flow sky: 70 2, 70 20, 75 34, 78 46, 74 60, 72 88
flow sky: 84 2, 84 20, 80 34, 79 46, 84 62, 82 88
dots gold: 79 50 8 30 .7 14
flow gold: 49 64, 60 64, 64 44, 74 42
arrow grey w1.4: 104 4, 92 6
arrow blue w1.4: 100 66, 100 86
box grey light: 108 38 40 8 2
line iron w1.4: 77 62, 92 62, 112 42
= Air intake: 64 10
= Choke valve: 66 17
= Venturi neck: 85 42
= Fuel jet: 73 42
= Float: 27 56
= Float chamber: 18 66
= Fuel inlet: 8 38
= Throttle valve: 88 55
= Pedal linkage: 134 42

@ Diesel engine | compression ignition engine
about air squeezed so hot that sprayed fuel ignites itself
words diesel, compression ignition, injector, piston, stroke
box iron light: 44 24 8 44 2
box iron light: 96 24 8 44 2
box cream flat: 52 24 44 44 0
box iron light: 44 12 60 14 3
box grey pale: 14 13 34 11 2
box grey pale: 100 13 36 11 2
box brass: 70 2 8 22 1
poly brass: 71 24, 77 24, 74 29
line iron w1.6: 60 8, 60 26
line iron w1.6: 88 8, 88 26
line iron w3: 54 26, 66 26
line iron w3: 82 26, 94 26
{ blink
glow fire: 74 36 14
flame: 68 39 5
flame: 80 39 5
}
dots gold: 74 34 9 24 .6 6
box silver: 52 42 44 18 2
line iron w.8: 52 46, 96 46
line iron w.8: 52 49, 96 49
circle steel dark: 74 74 15
circle iron: 74 74 4
tube steel w5: 74 53, 84 66
circle iron: 74 53 3
circle steel: 84 66 3.4
line iron w3: 74 74, 84 66
flow sky: 10 18, 46 18, 56 26, 60 34
flow grey: 88 34, 92 26, 102 18, 140 18
bend ink w1: 56 76, 62 88, 78 89
arrow ink w1.4: 110 62, 110 40
= Fuel injector: 74 6
= Intake valve: 57 26
= Exhaust valve: 91 26
= Intake duct: 22 18
= Exhaust duct: 126 18
= Hot compressed air: 60 37
= Piston: 58 55
= Connecting rod: 79 60
= Crankshaft: 68 80

@ Network switch | ethernet switch, lan switch
about forwards each frame only to the port that needs it
words switch, ethernet, port, frame, mac address, lan
box steel: 14 30 132 30 4
box grey dark: 20 36 98 18 2
box ink: 23 40 8 9 1
box gold: 25 41 4 2.4 0
{ blink
circle green flat: 27 52 1
}
box ink: 35 40 8 9 1
box gold: 37 41 4 2.4 0
{ blink
circle green flat: 39 52 1
}
box ink: 47 40 8 9 1
box gold: 49 41 4 2.4 0
{ blink
circle green flat: 51 52 1
}
box ink: 59 40 8 9 1
box gold: 61 41 4 2.4 0
{ blink
circle green flat: 63 52 1
}
box ink: 71 40 8 9 1
box gold: 73 41 4 2.4 0
{ blink
circle green flat: 75 52 1
}
box ink: 83 40 8 9 1
box gold: 85 41 4 2.4 0
{ blink
circle green flat: 87 52 1
}
box ink: 95 40 8 9 1
box gold: 97 41 4 2.4 0
{ blink
circle green flat: 99 52 1
}
box ink: 107 40 8 9 1
box gold: 109 41 4 2.4 0
{ blink
circle green flat: 111 52 1
}
circle cyan flat: 128 40 1.6
circle green flat: 134 40 1.6
box iron: 126 45 14 9 1
curve blue w1.6: 27 40, 27 24, 21 14
flow white w.5: 27 40, 27 24, 21 14
box cream: 25 36.6 4 5 .5
box grey dark: 9 2 24 14 2
box sky: 11 4 20 10 1
box grey: 16 16 10 2 0
curve gold w1.6: 51 49, 51 68, 45 76
flow white w.5: 51 49, 51 68, 45 76
box cream: 49 45.6 4 5 .5
box silver: 38 74 14 15 2
box grey dark: 40 76 10 2 0
circle green flat: 45 84 1.4
curve coral w1.6: 75 40, 75 24, 81 14
flow white w.5: 75 40, 75 24, 81 14
box cream: 73 36.6 4 5 .5
box grey dark: 69 2 24 14 2
box sky: 71 4 20 10 1
box grey: 76 16 10 2 0
curve green w1.6: 99 49, 99 68, 105 76
flow white w.5: 99 49, 99 68, 105 76
box cream: 97 45.6 4 5 .5
box silver: 98 74 14 15 2
box grey dark: 100 76 10 2 0
circle green flat: 105 84 1.4
= Switch box: 18 57
= Port: 111 44
= Link light: 111 52
= Power indicator: 134 40
= Ethernet cable: 27 28
= Computer: 30 6
= Server: 51 86

@ Home router | wifi router, wireless access point
about one box shares a single internet line by radio
words router, wifi, antenna, access point, ip address, broadband
box wood light: 12 80 136 6 1
line grey dark w3: 56 58, 48 16
line grey dark w3: 104 58, 112 16
svg grey dark: M46 58 L114 58 C120 58 124 62 124 68 L122 76 L38 76 L36 68 C36 62 40 58 46 58 Z
line steel w.8: 42 66, 118 66
{ blink
circle green flat: 52 71 1.5
}
{ blink
circle green flat: 61 71 1.5
}
{ blink
circle green flat: 70 71 1.5
}
{ blink
circle cyan flat: 79 71 1.5
}
{ blink
circle cyan flat: 88 71 1.5
}
{ blink
arc blue w1.4: 112 16 10 -40 40
arc blue w1.4: 48 16 10 140 220
}
{ blink
arc blue w1.4: 112 16 17 -40 40
arc blue w1.4: 48 16 17 140 220
}
{ blink
arc blue w1.4: 112 16 24 -40 40
arc blue w1.4: 48 16 24 140 220
}
box silver: 2 52 14 24 3
box sky: 3.6 55 10.8 17 1
box grey dark: 137 62 22 14 1
box sky: 139 64 18 10 0
svg grey: M134 76 L162 76 L159 80 L137 80 Z
curve gold w1.6: 122 72, 130 72, 132 40, 146 36
box iron: 144 28 12 16 2
flow gold: 146 36, 132 40, 130 72, 122 72
= Antenna: 50 24
= Radio waves: 136 16
= Router case: 92 62
= Status lamps: 90 71
= Phone client: 9 58
= Laptop client: 148 69
= Internet line: 131 54
= Wall socket: 150 32

@ Milling machine | vertical mill, machining centre
about a spinning cutter shaves metal from a moving block
words milling, cutter, spindle, table, workpiece, machining
box grey dark: 28 80 104 8 2
svg green dark: M104 80 L104 8 Q104 4 108 4 L126 4 Q130 4 130 8 L130 80 Z
box green: 66 8 40 22 3
box green dark: 72 1 22 9 2
box iron: 74 30 14 8 1
box silver: 78 38 6 10 1
{ slide3
box steel: 40 63 72 6 1
box iron: 56 55 44 8 0
box brass: 64 47 30 9 1
}
box silver: 76.5 45 9 8 1
line iron w.8: 77 46, 85 49
line iron w.8: 77 49, 85 52
box steel dark: 60 69 44 11 1
circle steel: 36 66 5
line iron w1: 36 61, 36 71
line iron w1: 41 66, 56 66
circle steel: 140 48 7
circle iron: 140 48 2
line iron w1: 130 48, 138 48
dots gold: 92 47 8 10 .6 6
bend ink w1: 66 40, 81 45, 96 40
arrow blue w1.4 both: 44 58, 60 58
= Motor: 83 4
= Spindle head: 70 18
= Cutting bit: 79 49
= Workpiece: 89 53
= Sliding table: 47 66
= Column: 118 30
= Feed handwheel: 36 70
= Base: 44 84

@ Submarine | ballast tanks, underwater vessel
about flooding or emptying tanks makes the boat sink or rise
words submarine, ballast, buoyancy, periscope, propeller, hull
box sea flat: 2 8 156 80 4
wave water light: 2 8 158 8 1.5 9
svg grey dark: M20 52 C24 38 48 34 80 34 C116 34 140 42 148 52 C140 62 116 70 80 70 C48 70 24 66 20 52 Z
svg grey dark: M66 36 L70 20 L90 20 L96 36 Z
line iron w1.6: 76 20, 76 4
line iron w1.6: 84 20, 84 10
box iron: 74 2 7 3 0
box blue pale: 34 62 24 5 2
box blue pale: 96 63 28 5 2
box water light: 44 44 1 18 0
box cream: 46 42 62 17 2
line iron w.8: 66 42, 66 59
line iron w.8: 88 42, 88 59
box green dark: 50 50 12 7 1
box blue: 70 50 14 7 1
circle grey dark: 74 45 2.2
svg grey dark: M71 55 L71 49 Q74 46 77 49 L77 55 Z
box silver: 92 47 12 7 2
line silver w1.4: 104 51, 148 52
{ spin120 @152,52
ellipse brass: 152 46 2.4 6
ellipse brass: 152 58 2.4 6
}
circle brass: 151 52 2.2
poly iron: 134 46, 146 36, 146 48
poly iron: 134 58, 146 68, 146 56
poly iron: 36 52, 48 49, 50 53
dots white: 152 50 6 14 .8 10
arrow white w1.4: 14 74, 14 88
arrow white w1.4: 26 88, 26 74
= Periscope: 76 10
= Conning tower: 92 28
= Pressure hull: 100 44
= Ballast tank: 40 64.5
= Battery room: 56 53
= Electric motor: 98 50
= Propeller: 152 44
= Stern rudder: 142 42
= Dive plane: 42 51

@ Vacuum cleaner | suction cleaner, cyclone vacuum
about a fan lowers pressure so air drags dirt inside
words vacuum, suction, fan, filter, pressure difference, motor
box wood light: 4 78 152 6 1
svg grey: M56 72 C50 40 66 22 98 22 C124 22 134 44 134 70 L134 72 Z
svg glass clear: M62 66 C60 40 70 28 92 28 L92 66 Z
ellipse glass clear: 77 48 12 18
dots brown: 77 58 10 30 1.2 6
box cream: 95 34 6 30 1
line grey w.7: 95 37, 101 37
line grey w.7: 95 41, 101 41
line grey w.7: 95 45, 101 45
line grey w.7: 95 49, 101 49
line grey w.7: 95 53, 101 53
line grey w.7: 95 57, 101 57
line grey w.7: 95 61, 101 61
box blue dark: 106 40 20 20 4
{ spin150 @112,50
line silver w1.4: 112 42, 112 58
line silver w1.4: 105 46, 119 54
line silver w1.4: 105 54, 119 46
}
circle grey dark: 118 70 9
circle steel: 118 70 4
circle grey dark: 62 74 4
tube grey dark w4: 62 62, 46 60, 34 66, 28 72
box grey dark: 12 71 32 7 3
tube steel w2.4: 74 28, 66 10, 92 6, 108 22
flow brown: 10 77, 20 75, 34 66, 46 60, 62 62, 74 58
flow sky: 84 46, 98 46, 110 50, 130 44, 150 40
dots brown: 26 76 10 16 .8 2
= Nozzle head: 18 73
= Hose: 44 60
= Dust bin: 70 40
= Collected dirt: 77 59
= Filter: 98 35
= Fan and motor: 122 50
= Clean air out: 144 41
= Wheel: 118 75
= Carry handle: 80 7

@ CPU cooler | heat sink, processor cooling
about metal fins and a fan carry heat off the chip
words heat sink, fan, heat pipe, thermal paste, conduction, convection
box green: 10 76 140 8 2
box grey dark: 46 70 68 6 1
box silver: 58 62 44 8 1
box grey: 64 59 32 3 0
box copper: 56 50 48 9 1
tube copper w3: 62 52, 62 22
tube copper w3: 70 52, 70 22
tube copper w3: 90 52, 90 22
tube copper w3: 98 52, 98 22
box silver light: 50 22 60 2 .5
box silver light: 50 26 60 2 .5
box silver light: 50 30 60 2 .5
box silver light: 50 34 60 2 .5
box silver light: 50 38 60 2 .5
box silver light: 50 42 60 2 .5
box silver light: 50 46 60 2 .5
box iron: 116 14 16 56 3
{ spin150 @124,42
ellipse grey light: 124 28 4 13
ellipse grey light: 124 56 4 13
}
circle iron: 124 42 4
flow sky: 156 24, 134 26, 110 28, 76 28, 30 28
flow sky: 156 36, 134 36, 110 36, 76 36, 30 36
flow sky: 156 56, 134 52, 110 45, 76 44, 30 44
flow fire: 74 59, 70 50, 70 24
flow fire: 86 59, 90 50, 90 24
arrow orange w2: 40 32, 14 32
box gold x8 8,0: 16 84 3 4 0
= Processor: 60 66
= Thermal paste: 66 60.5
= Base plate: 58 54
= Heat pipe: 62 48
= Metal fins: 52 23
= Cooling fan: 124 62
= Warm air out: 18 32
= Motherboard: 20 80
`;
