export default String.raw`
@ Atherosclerosis | plaque in arteries, hardening of arteries
about fatty plaque slowly narrowing an artery
words artery, plaque, cholesterol, lumen, lining
box cream: 6 14 148 66 2
box muscle: 6 20 148 54 1
curve muscle dark w.5 x3 0,2.6: 6 23, 80 23, 154 23
curve muscle dark w.5 x3 0,2.6: 6 66, 80 66, 154 66
box rose light: 6 30 148 34 1
box blood light: 6 32 148 30 1
svg fat: M52 32 Q70 32 80 44 Q92 48 104 36 Q112 32 118 32 Z
svg fat: M46 62 Q62 62 76 52 Q94 46 108 62 Z
dots gold: 82 36 9 14 .9 3
dots gold: 82 58 9 14 .9 3
flow red fast: 12 47, 50 47, 80 49, 110 47, 148 47
flow red fast: 12 39, 48 40, 76 47, 100 45, 148 39
flow red fast: 12 56, 48 55, 76 50, 100 50, 148 56
circle red x4 11,0: 18 44 2.4
circle red x3 11,0: 24 53 2.4
circle red x2 12,0: 124 48 2.4
= Outer wall: 20 17
= Muscle layer: 34 24.4
= Inner lining: 46 31
= Fatty plaque: 66 36
= Narrowed channel: 86 48
= Red blood cells: 40 44
= Cholesterol deposits: 90 58

@ Blood clot | clotting, thrombus, coagulation
about a plug that seals a cut vessel
words platelet, fibrin, clot, coagulation, thrombus
box flesh light: 4 8 152 74 6
poly skin: 4 8, 66 8, 72 24, 4 24
poly skin: 156 8, 96 8, 90 24, 156 24
box muscle: 4 30 152 6 1
box blood light: 4 36 152 34 1
box muscle: 4 70 152 6 1
svg blood light flat: M69 37 L71 23 L91 23 L93 37 Z
svg blood: M66.6 7.6 C74 10 88 10 95.4 7.6 C93 14 92 20 91.4 26 C92 31 97 36 96 41 C91 47 72 47 66 41 C65 36 70 31 70.6 26 C70 20 69 14 66.6 7.6 Z
curve cream w.6: 69 11, 78 18, 91 20
curve cream w.6: 93 11, 82 16, 71 24
curve cream w.6: 72 20, 82 27, 93 38
curve cream w.6: 90 24, 78 30, 68 39
curve cream w.6: 80 10, 78 24, 86 44
curve cream w.6: 68 36, 80 38, 95 41
circle red: 75 28 3
circle red: 86 26 3
circle red: 81 17 3
blob cream: 76 33, 79 30, 83 33, 80 37
blob cream: 86 36, 90 34, 92 38, 88 40
blob cream: 68 34, 71 32, 73 36, 70 38
blob cream: 80 38, 83 37, 85 41, 81 43
flow red: 6 52, 40 52, 80 54, 154 52
circle red x6 24,0: 16 48 3
circle red x5 26,0: 30 60 3
circle cream x3 40,0: 40 62 1.6
= Skin cut: 68 12 
= Fibrin threads: 73 21.4
= Trapped red cells: 86 26
= Sticky platelets: 80 40
= Vessel wall: 24 73
= Flowing blood: 130 55
= Skin: 24 16

@ Heart valve | aortic valve, mitral valve
about flaps that let blood pass one way only
words valve, leaflet, cusp, open, closed, backflow
circle muscle: 42 45 34
circle blood: 42 45 27
svg bone light: M42 45 L42 18 A27 27 0 0 1 65.4 58.5 Z
svg bone: M42 45 L65.4 58.5 A27 27 0 0 1 18.6 58.5 Z
svg cream: M42 45 L18.6 58.5 A27 27 0 0 1 42 18 Z
circle open muscle w2: 42 45 27
circle muscle: 118 45 34
circle blood dark: 118 45 27
svg bone light: M118 18 A27 27 0 0 1 141.4 58.5 Q133 36 118 18 Z
svg bone: M141.4 58.5 A27 27 0 0 1 94.6 58.5 Q118 66 141.4 58.5 Z
svg cream: M94.6 58.5 A27 27 0 0 1 118 18 Q103 36 94.6 58.5 Z
flow red fast: 108 40, 120 45, 130 54
flow red fast: 130 30, 118 45, 108 58
ball red: 118 45 4
text ink "closed": 42 86 4.6
text ink "open": 118 86 4.6
= Cusp (leaflet): 54 34
= Tight seam: 54 52
= Valve ring: 42 14
= Open passage: 124 47
= Muscle wall: 148 45

@ Coronary bypass | heart bypass, CABG
about a new path carries blood past a blockage
words bypass, graft, coronary artery, aorta, blockage
tube blood dark w5: 50 42, 38 38
tube blood dark w5: 50 50, 37 50
tube blood w5: 104 38, 122 32
tube blood w5: 106 45, 124 44
tube vein w8: 57 70, 56.4 84
tube vein light w8: 72 26, 60 25, 40 25
tube blood w11: 100 40, 101 24, 97 14
tube blood w4: 76 10, 74 0
tube blood w4: 84 7, 85 -2
tube blood w4: 91 9, 95 0
tube vein w9: 59 4, 58 20, 58 38
svg blood w1: M66 48 L66 22 C66 8 78 3 88 5 C98 7 105 14 106 24 L95 24 C94 18 90 15 86 15 C80 15 77 18 77 24 L78 48 Z
svg muscle: M58 32 C49 32 43 42 43 53 C43 64 47 73 55 75 C62 76 66 66 67 56 C68 46 66 34 58 32 Z
svg muscle dark: M98 40 C104 34 113 37 114 43 C115 48 110 52 103 52 C97 51 95 44 98 40 Z
svg muscle: M63 48 C70 40 84 42 97 45 C111 46 123 56 124 70 C125 83 119 93 110 94 C98 94 74 86 60 78 C53 72 55 58 63 48 Z
svg muscle light flat clear: M100 50 C112 50 120 60 120 72 C120 82 116 90 111 91 C109 78 104 62 100 50 Z
svg vein light: M79 50 C77 38 81 28 92 22 C100 18 110 19 116 22 L115 31 C106 28 97 31 94 38 C92 43 93 47 94 51 C90 54 83 53 79 50 Z
svg muscle light: M58 34 C64 32 72 36 75 42 C76 47 70 50 64 49 C59 47 56 40 58 34 Z
curve fat w3.6: 71 48, 62 56, 59.6 68, 65 77, 78 83, 92 88
curve fat w3.4: 97 47, 101 60, 107 76, 111 91
tube blood w2.2: 71 48, 62 56, 59.6 68, 65 77, 78 83, 92 88
tube blood w1.4: 60 70, 70 72, 82 78
tube blood w2.4: 96 47, 100 58, 105 72, 110 90
tube blood w1.5: 101 60, 111 66, 118 76
tube blood w1.5: 105 72, 112 78, 116 86
tube blood w1.4: 100 57, 94 64, 90 74
tube blood w1.6: 97 48, 108 51, 118 58
tube vein w1.2: 106 68, 109.4 77, 113 87
tube fat w2.4: 98.4 53, 100 58
tube teal w3.4: 77 27, 90 24, 104 33, 110 48, 110 62, 105.6 73
flow red fast: 77 27, 90 24, 104 33, 110 48, 110 62, 105.6 73, 110 90
{ pulse 1.2 @99.2,55.5
circle red open w.9: 99.2 55.5 3.6
}
= Superior vena cava: 58 14
= Aorta: 70 22
= Pulmonary artery: 87 36
= Bypass graft: 109 45
= Blockage: 99.2 55.5
= Coronary artery: 98 51
= Graft joins past it: 105.6 73
= Heart muscle: 78 66

@ Pacemaker | artificial pacemaker, cardiac pacing
about a small device keeps the heartbeat steady
words pacemaker, lead, electrode, battery, rhythm
svg skin pale: M62 0 C62 10 58 14 48 17 C30 21 14 24 8 40 C4 54 4 74 4 92 L156 92 C156 74 156 54 152 40 C146 24 130 21 112 17 C102 14 98 10 98 0 Z
curve bone w3: 70 34, 48 34, 30 50, 26 66
curve bone w3: 90 34, 112 34, 130 50, 134 66
curve bone w3: 68 46, 48 48, 34 62, 30 80
curve bone w3: 92 46, 112 48, 126 62, 130 80
curve bone w3: 66 60, 50 62, 38 76, 36 90
curve bone w3: 94 60, 110 62, 122 76, 124 90
tube bone taper.7 w4.4: 74 25, 58 21, 42 24, 24 26
tube bone taper.7 w4.4: 86 25, 102 21, 118 24, 136 26
{ beat 2 @86,64
tube blood dark w3.1: 65 56, 57.6 53.6
tube blood dark w3.1: 65 61, 56.9 61
tube blood w3.1: 98.5 53.6, 109.6 49.8
tube blood w3.1: 99.7 57.9, 110.9 57.3
tube vein w5: 69.3 73.4, 69 82.1
tube vein light w5: 78.6 46.1, 71.2 45.5, 58.8 45.5
tube blood w6.8: 96 54.8, 96.6 44.9, 94.1 38.7
tube blood w2.5: 81.1 36.2, 79.9 30
tube blood w2.5: 86.1 34.3, 86.7 28.8
tube blood w2.5: 90.4 35.6, 92.9 30
tube vein w5.6: 70.6 32.5, 70 42.4, 70 53.6
svg blood w0.6: M74.9 59.8 L74.9 43.6 C74.9 35 82.4 31.9 88.6 33.1 C94.8 34.3 99.1 38.7 99.7 44.9 L92.9 44.9 C92.3 41.2 89.8 39.3 87.3 39.3 C83.6 39.3 81.7 41.2 81.7 44.9 L82.4 59.8 Z
svg muscle: M70 49.8 C64.4 49.8 60.7 56 60.7 62.9 C60.7 69.7 63.1 75.3 68.1 76.5 C72.4 77.1 74.9 70.9 75.5 64.7 C76.2 58.5 74.9 51.1 70 49.8 Z
svg muscle dark: M94.8 54.8 C98.5 51.1 104.1 52.9 104.7 56.7 C105.3 59.8 102.2 62.2 97.9 62.2 C94.1 61.6 92.9 57.3 94.8 54.8 Z
svg muscle: M73.1 59.8 C77.4 54.8 86.1 56 94.1 57.9 C102.8 58.5 110.3 64.7 110.9 73.4 C111.5 81.5 107.8 87.7 102.2 88.3 C94.8 88.3 79.9 83.3 71.2 78.4 C66.9 74.6 68.1 66 73.1 59.8 Z
svg muscle light flat clear: M96 61 C103.4 61 108.4 67.2 108.4 74.6 C108.4 80.8 105.9 85.8 102.8 86.4 C101.6 78.4 98.5 68.4 96 61 Z
svg vein light: M83 61 C81.7 53.6 84.2 47.4 91 43.6 C96 41.2 102.2 41.8 105.9 43.6 L105.3 49.2 C99.7 47.4 94.1 49.2 92.3 53.6 C91 56.7 91.7 59.1 92.3 61.6 C89.8 63.5 85.5 62.9 83 61 Z
svg muscle light: M70 51.1 C73.7 49.8 78.6 52.3 80.5 56 C81.1 59.1 77.4 61 73.7 60.4 C70.6 59.1 68.7 54.8 70 51.1 Z
svg #8FA6D6 sunk: M70 53 C66 53 63 58 63 63 C63 70 66 74 69 74 C72 73 73 68 73.4 63 C74 57 73 53 70 53 Z
svg #8FA6D6 sunk: M76 62 C82 60 88 62 90 66 C94 72 99 80 100 84 C94 84 80 79 74 75 C72 71 73 65 76 62 Z
}
tube vein light w4.4: 134 34, 124 30, 108 29, 88 30, 74 32, 70 38, 70 50
box silver: 122 34 20 18 7
box steel: 125 30.6 14 6 2
curve grey dark w1.2: 128 32, 122 29.6, 108 28.4, 88 29.4, 74 31.4, 69.4 38, 69 54, 65.6 62
curve grey dark w1.2: 136 32, 124 31, 108 29.8, 88 30.8, 75 32.8, 71 39, 71 56, 76 68, 86 74, 95 80.6
ball gold: 65.6 62 1.5
ball gold: 95.4 80.8 1.5
flow yellow fast: 128 32, 122 29.6, 108 28.4, 88 29.4, 74 31.4, 69.4 38, 69 54, 65.6 62
box white: 8 70 38 18 3
line ink w.8: 10 82, 15 82, 17 79.6, 19 82, 21 82, 22.4 73, 24 85, 25.4 82, 29 82, 32 79, 35 82, 44 82
= Pulse generator: 134 46
= Lead sockets: 130 33
= Collarbone: 40 24.4
= Lead through vein: 104 29.4
= Electrode in atrium: 65.6 62
= Electrode in ventricle: 95.4 80.8
= Heart: 105 76
= Steady rhythm: 22.4 74

@ Stethoscope | auscultation, listening to the chest
about a tube carries body sounds to the ears
words stethoscope, chest piece, diaphragm, bell, tubing
tube steel w2.4: 52 8, 46 16, 48 34, 62 46
tube steel w2.4: 82 8, 88 16, 86 34, 72 46
ball grey dark: 53 7 3.4
ball grey dark: 81 7 3.4
curve steel w1.2: 48 26, 67 20, 86 26
tube grey dark w4: 62 46, 67 52, 72 46
tube grey dark w4: 67 52, 66 68, 76 80, 92 82, 108 74, 116 58, 120 46
circle steel: 124 36 15
circle silver: 124 36 11
circle cream: 124 36 8
box steel: 118 46 6 7 2
{ pulse 2 @124,36
arc blue w.7: 124 36 19 -50 30
arc blue w.7: 124 36 23 -50 30
}
flow gold fast: 120 46, 116 58, 108 74, 92 82, 76 80, 66 68, 67 52, 62 46, 48 34, 46 16, 52 8
flow gold fast: 67 52, 72 46, 86 34, 88 16, 82 8
= Ear tips: 81 7
= Spring headset: 67 21
= Ear tubes: 87 30
= Y junction: 67 52
= Flexible tubing: 92 82
= Diaphragm: 124 36
= Chest piece: 136 30

@ Syringe | injection, hypodermic needle
about a plunger pushes liquid through a fine needle
words syringe, barrel, plunger, needle, dose, bevel
box sky clear: 44 32 78 26 3
box cyan pale flat: 70 33 50 24
line ink w.6 x9 7,0: 52 33, 52 40
{ slide 3
box grey dark: 64 33 7 24 1
box silver: 12 41 52 8 1
box grey: 6 28 7 34 2
}
box steel: 42 26 4 38 2
box grey: 122 38 10 14 2
poly silver: 132 40, 138 43, 138 47, 132 50
line steel w1: 138 45, 156 45
poly steel: 154 44.4, 158 46, 154 45.8
flow sky: 74 45, 122 45, 156 45
drop sky: 157 56 2
arrow ink w1.4: 14 72, 44 72
= Thumb rest: 9 30
= Plunger rod: 34 45
= Rubber seal: 67 52
= Measuring marks: 87 37
= Liquid dose: 100 50
= Finger grip: 44 29
= Hub: 127 41
= Needle: 148 45

@ ECG trace | electrocardiogram, PQRST waves
about one heartbeat drawn as electric waves
words ECG, P wave, QRS complex, T wave, rhythm
box rose pale: 4 6 152 78 3
grid red pale w.3: 4 6 152 78 19 10
line ink w1.4: 8 56, 30 56
curve ink w1.4: 30 56, 36 48, 40 46, 44 48, 50 56
line ink w1.4: 50 56, 62 56, 66 62, 72 14, 78 70, 82 56, 96 56
curve ink w1.4: 96 56, 104 50, 110 38, 117 42, 126 56
line ink w1.4: 126 56, 152 56
flow red: 8 56, 30 56, 36 48, 40 46, 44 48, 50 56, 62 56, 66 62, 72 14, 78 70, 82 56, 96 56, 104 50, 110 38, 117 42, 126 56, 152 56
line blue w.8: 30 70, 66 70
line violet w.8: 66 76, 126 76
text ink "atria fire": 36 34 4
text ink "ventricles fire": 96 16 4
text ink "reset": 122 30 4
= P wave: 40 46
= Q dip: 66 62
= R spike: 72 14
= S dip: 78 70
= T wave: 111 38
= PR interval: 46 70
= QT interval: 100 76

@ Blood pressure cuff | sphygmomanometer, measuring blood pressure
about a squeezing cuff measures the push of blood
words cuff, systolic, diastolic, pressure, artery, gauge
svg skin: M0 28 C20 28 50 27 76 31 C84 33 90 33 98 36 C112 40 122 46 130 51 C134 49 138 45 142 46 C144.6 47.4 142 52 139.6 55 C146 58 154 62 158 66 C159.6 68 157.6 69.6 155.6 69 C156.6 71 155 72.4 152.6 71.6 C153 73.4 150.6 74.4 148 73 C142 72.6 134 69 128 63 C116 62 100 60 88 57 C80 55.4 74 54 66 54 C40 53 20 53 0 52 Z
curve skin dark w.5: 144 62, 150 65, 155.6 69
curve skin dark w.5: 142 65, 147.6 68.4, 152.6 71.6
curve blood w1.6: 2 44, 40 44, 84 48, 124 58
box blue: 34 22 40 38 6
box blue dark: 40 22 7 38 1
line blue pale w.6: 36 30, 72 30
line blue pale w.6: 36 52, 72 52
tube grey dark w1.6: 66 58, 72 70, 88 74, 100 70
blob grey dark: 100 66, 108 66, 114 72, 110 80, 102 78
tube grey dark w1.6: 58 24, 66 12, 92 12, 110 18
circle steel: 122 22 16
circle white: 122 22 13
line ink w.6 x9 @122,22: 122 10.5, 122 13
{ sway 40 @122,22
line red w1: 122 22, 114 15
}
circle ink: 122 22 1.6
{ pulse 1.4
flow red fast: 2 44, 34 44
}
text ink "120/80": 122 30 3.6
= Inflatable cuff: 66 36
= Artery: 92 49.6
= Pressure gauge: 134 16
= Rubber bulb: 107 74
= Air tubes: 80 12
= Upper arm: 14 36
= Hand: 140 62

@ X-ray machine | radiography, x-ray imaging
about rays pass through flesh but bone blocks them
words x-ray, radiation, detector, bone, image
box steel: 8 6 8 78 2
box steel: 8 6 50 7 2
box grey: 36 10 28 16 5
poly grey dark: 44 26, 56 26, 58 31, 42 31
poly yellow clear flat: 45 31, 55 31, 78 76, 22 76
flow gold fast: 48 31, 40 76
flow gold fast: 52 31, 60 76
flow gold fast: 50 31, 50 76
box bone: 20 66 62 3
box steel: 16 76 70 6 2
svg skin: M16 54 C28 53 40 56 50 57.4 C54 55 58 52 62 52.6 C64.4 53.6 62.6 56.4 60 58 C68 57.6 76 58.4 81 60.4 C84 61.8 83 64.6 80 64.8 C72 66 60 66.4 50 65.4 C38 66.4 26 67 16 66.6 Z
tube bone w2.2: 17 57.6, 34 58, 49 59.6
tube bone w1.8: 17 63, 34 63, 49 62.8
circle bone x2 2.4,0: 52.4 61.4 1.4
tube bone w1.4: 57.4 61, 66 61
tube bone w1.2: 67.6 61.2, 73 61.6
tube bone w1.1: 74.6 61.8, 79.4 62.6
box night: 100 20 50 66 3
tube #46527A flat w5.4: 118 52, 109.6 32
tube #46527A flat w5.4: 121 51.4, 116.4 27
tube #46527A flat w5.4: 124 51, 124.6 25
tube #46527A flat w5.4: 127 51.6, 132.4 28.4
tube #46527A flat w6: 129.4 56, 142 42
svg #46527A flat: M114.6 50 C116 47 128 47 130 50 L133 56 C132 60 131.6 66 132.4 85.4 L116 85.4 C117 68 116 60 114.6 50 Z
tube white w3.4: 128.6 84.6, 128 72, 128.4 62.6
tube white w2.6: 120.4 84.6, 120.6 72, 120 63.4
circle white x3 3.3,-.3: 120.4 59.6 1.5
circle white x4 2.9,0: 119.4 55.8 1.3
tube white w1.9: 118 52, 114.8 44.4
tube white w1.7: 114.5 43.6, 112.4 38.6
tube white w1.4: 112 37.8, 110.8 34.8
tube white w1.1: 110.4 34, 109.6 32
tube white w1.9: 121 51.4, 119.3 42.1
tube white w1.7: 119.1 41.2, 117.9 35.1
tube white w1.4: 117.7 34.1, 117 30.4
tube white w1.1: 116.9 29.4, 116.4 27
tube white w1.9: 124 51, 124.2 41.1
tube white w1.7: 124.3 40.1, 124.4 33.6
tube white w1.4: 124.4 32.5, 124.5 28.6
tube white w1.1: 124.5 27.6, 124.6 25
tube white w1.9: 127 51.6, 129.1 42.8
tube white w1.7: 129.3 41.9, 130.6 36.1
tube white w1.4: 130.8 35.1, 131.6 31.6
tube white w1.1: 131.9 30.7, 132.4 28.4
tube white w2: 130.4 55, 135.3 49.5
tube white w1.8: 136 48.8, 139.2 45.1
tube white w1.3: 140 44.2, 142 42
arrow ink w1.6: 86 56, 96 56
= X-ray tube: 56 16
= Rays: 37 52
= Patient's hand: 70 64
= Detector plate: 76 79
= Film image: 146 26
= Bone shows white: 128 72

@ MRI scanner | magnetic resonance imaging
about strong magnets and radio waves picture soft tissue
words magnet, radio waves, coil, slice, resonance, soft tissue
box grey light: 4 80 152 7 2
box silver: 30 8 72 74 16
box white: 36 14 60 62 12
box copper x8 7,0: 41 18 4 12 1
box copper x8 7,0: 41 60 4 12 1
box night: 32 32 68 26 3
box steel: 40 56 108 5 2
box grey: 132 61 6 20
{ slide 3
svg skin: M43 55.4 C40 51 41 45 46 43.4 C47.6 43 48.6 41 49.8 41.4 C50.8 42 50.8 43.2 51.6 43.6 C54.4 44.2 55.4 46.4 56.6 48.4 L61 49 L61 56 L45 56 Z
svg teal light: M59 50 C65 44 77 43 89 46 C97 47.4 103 48.6 109 47.6 C116 47 121 49.4 125 50.4 L125 56 L60 56 C58.6 54 58.4 52 59 50 Z
svg skin: M124.6 50.4 C126.6 50.4 127 47 127.8 44.6 C129.6 43.6 131.4 45 131 48 C130.8 51 131.4 53.6 130.4 56 L124.6 56 Z
tube skin w2.8: 66 50.4, 77 53, 90 52
}
box cyan clear: 39 38.6 18 17.4 4
box cyan light x3 6,0: 41 38.6 2 17.4 1
{ pulse 1.4 @58,45
arc sky w.8: 48 47 14 -40 30
arc sky w.8: 48 47 18 -34 26
}
arrow sky w1.4: 66 36, 97 36
box night: 116 8 34 30 3
ellipse grey light flat: 133 23 10.4 12.6
ellipse night flat: 133 23 9.5 11.7
blob grey flat: 133 12.4, 136.6 12.6, 139 15.4, 141.2 18, 141 21.6, 142 25, 140.4 28.6, 138 31.6, 135 33.6, 133 33, 131 33.6, 128 31.6, 125.6 28.6, 124 25, 125 21.6, 124.8 18, 127 15.4, 129.4 12.6
blob white flat clear: 133 15.6, 136 16, 137.6 19, 138.6 23, 137.4 27, 135 30, 133 29, 131 30, 128.6 27, 127.4 23, 128.4 19, 130 16
svg night flat: M132 19 C130 18.6 129.4 20 131 22.6 C131.6 24 130.4 26.4 129.8 28 C132 27 132.8 24.6 132.6 22 Z
svg night flat: M134 19 C136 18.6 136.6 20 135 22.6 C134.4 24 135.6 26.4 136.2 28 C134 27 133.2 24.6 133.4 22 Z
line night w.5: 133 11.6, 133 18
line night w.5: 133 29, 133 34.4
line ink w.8: 116 38, 102 46
= Superconducting magnet: 43 24
= Radio coil: 42 52
= Magnetic field: 80 36
= Sliding table: 144 58
= Patient: 116 52
= Brain slice image: 141 12
= Bore (tunnel): 36 40

@ CT scanner | computed tomography, CAT scan
about an x-ray beam circles the body to build slices
words tomography, slice, gantry, detector, rotation
box grey light: 4 82 152 6 2
circle silver: 56 45 40
circle grey light: 56 45 32
circle night: 56 45 25
box steel: 20 58 96 4 2
box grey: 50 74 14 10 2
ellipse skin: 56 50 15 8
ellipse bone: 56 54 3 2.6
ellipse rose light: 49 48 5 3.6
ellipse rose light: 63 48 5 3.6
{ sway 14 @56,45
poly yellow clear flat: 56 18, 36 66, 76 66
box grey dark: 50 10 12 9 2
svg iron: M34.4 65 C47 76 65 76 77.6 65 L81 69 C67 81.6 45 81.6 31 69 Z
}
box night: 112 8 40 40 3
ellipse grey: 132 28 16 11
ellipse night: 125 26 5 6
ellipse night: 139 26 5 6
circle white: 132 34 3
arrow ink w1.6: 98 32, 109 28
= X-ray source: 56 14
= Fan beam: 52 34
= Curved detector: 56 76
= Rotating gantry: 24 36
= Patient slice: 68 52
= Table: 104 60
= Computer image: 146 18

@ Ultrasound scan | ultrasound scanner, sonography
about echoes of high sound build a live picture
words ultrasound, probe, echo, sound wave, gel, scan
box grey light: 4 80 152 7 2
box silver: 112 46 36 34 4
box grey dark: 108 6 44 36 3
box night: 112 10 36 28 1
svg grey clear flat: M126 12 L134 12 L146 34 Q130 42 114 34 Z
ellipse grey light: 130 27 7 5
ball grey light: 132 22 3
box steel: 128 42 4 5
svg skin: M4 80 L4 64 Q20 52 40 54 Q60 40 84 56 Q94 64 104 66 L104 80 Z
ellipse flesh: 56 66 13 8
curve coral w1.4: 46 68, 56 64, 66 68
poly grey dark: 50 30, 62 30, 60 46, 52 46
box steel: 51 45 10 6 2
curve grey w1.6: 56 30, 58 14, 84 8, 104 30, 112 60
{ pulse 1.2 @56,48
arc blue w.9: 56 48 7 50 130
arc blue w.9: 56 48 12 55 125
}
flow blue fast: 54 52, 52 64
flow gold fast: 60 64, 58 52
= Probe (transducer): 56 36
= Sound waves out: 50 57.5
= Echoes back: 59 59
= Gel on skin: 68 49
= Organ: 62 68
= Live picture: 138 30
= Cable: 90 11

@ Endoscope | endoscopy, fibre optic camera
about a bendy tube with a light looks inside
words endoscope, camera, fibre optic, light, biopsy, lens
tube grey dark w7: 26 24, 44 40, 36 60, 54 74, 80 70, 92 52, 106 46
box grey: 8 8 26 20 6
circle steel: 18 14 4
circle steel: 28 22 3
box grey dark: 2 16 8 4 1
circle steel: 128 46 30
circle grey dark: 128 46 27
circle white: 115 36 6
circle white: 141 36 6
circle sky: 128 30 5.4
circle night: 128 30 2.4
circle night: 128 60 7
circle grey: 128 60 4.4
circle water: 114 56 3
line ink w.6 dash: 106 46, 110 26
line ink w.6 dash: 106 46, 112 70
ball grey dark: 106 46 4
flow yellow fast: 10 18, 26 24, 44 40, 36 60, 54 74, 80 70, 92 52, 106 46
= Control handle: 14 26
= Steering knobs: 18 14
= Flexible tube: 38 59
= Tip: 106 46
= Camera lens: 128 30
= Light guides: 141 36
= Tool channel: 128 60
= Water nozzle: 114 56

@ Hearing aid | behind the ear hearing aid
about a tiny microphone, amplifier and speaker
words hearing aid, microphone, amplifier, receiver, earmould
svg skin pale flat: M44 2 L108 2 C120 2 126 8 126 20 L126 76 C126 88 120 92 108 92 L44 92 C32 92 24 86 24 74 L24 20 C24 8 32 2 44 2 Z
svg silver: M64 6 C50 5 37 16 36 34 C35 48 40 60 48 70 C52 73 57 70 55 65 C49 55 46 46 47 35 C48 23 55 16 65 15 C71 14 71 7 64 6 Z
curve steel w.6: 61 10.5, 49 15, 41.5 27, 41.5 42, 46 56, 51 66
box grey dark: 37.5 34 5 9 2
circle grey dark: 60 9.6 2
svg skin: M90.8 45 C95.4 33.9 91.7 18.3 74.2 16.4 C57.7 14.6 47.6 26.6 48.5 42.2 C49.4 55.1 56.8 61.5 59.5 70.7 C61.4 80.8 66 90 75.2 90 C83.4 90 87.1 83.6 87.1 76.2 C87.1 70.7 90.8 67 90.8 61.5 Z
svg skin dark flat clear: M87.1 40.4 C90.8 32.1 87.1 22 73.3 21 C60.4 20.1 53.1 28.4 54 41.3 C54.9 52.3 60.4 59.7 64.1 68 C66 70.7 68.7 70.7 67.8 67 C62.3 57.8 58.6 50.5 58.6 41.3 C58.6 31.2 65 25.6 73.3 25.6 C81.6 25.6 85.3 31.2 83.4 38.5 Z
svg skin light flat: M69.6 70.7 C63.2 63.4 59.5 54.2 60.4 45 C61.4 36.7 66 31.2 71.5 28.4 C75.2 27.5 77 30.2 74.2 33 C77.9 32.1 82.5 33.9 84.4 37.6 C77 38.5 69.6 42.2 67.8 49.6 C66 56.9 69.6 64.3 74.2 68.9 Z
svg flesh light flat: M72.4 32.1 C76.1 28.4 81.6 29.3 82.5 34.8 C77.9 33 74.2 33.9 70.6 36.7 Z
svg flesh sunk: M84.4 40.4 C75.2 40.4 69.6 45 68.7 52.3 C67.8 60.6 71.5 67 77.9 70.7 C80.7 71.6 81.6 68.9 82.5 66.1 C86.2 62.4 86.2 52.3 87.1 46.8 Z
svg night sunk: M79.8 54.2 C83.4 52.3 86.2 55.1 85.3 59.7 C84.4 63.4 80.7 63.4 78.8 60.6 C77.9 57.8 77.9 56 79.8 54.2 Z
svg skin: M91.7 43.1 C86.2 42.2 79.8 45.9 75.2 49.6 C73.3 51.4 75.2 53.2 77 52.3 C81.6 50.5 86.2 48.6 91.7 49.6 Z
svg skin: M91.7 51.4 C87.1 51.4 83.4 55.1 83.4 59.7 C83.4 64.3 87.1 67 91.7 66.1 Z
svg skin light flat: M68.7 68 C70.6 65.2 75.2 67 77.9 70.7 C75.2 73.5 70.6 72.6 68.7 68 Z
curve grey w2: 66 10, 80 7, 92 14, 95 27, 90 42, 84 54
blob cyan clear: 77 52, 82 50, 87 53, 86 60, 81 63, 76 59
circle teal dark: 83 57 2.4
{ pulse 1.3 @60,9
arc blue w.8: 58 8 9 180 260
arc blue w.8: 58 8 14 180 260
}
flow gold fast: 66 10, 80 7, 92 14, 95 27, 90 42, 84 54
= Microphone: 60 9.6
= Amplifier chip: 44 20
= Volume control: 40 38
= Battery: 50 66
= Thin sound tube: 95 27
= Earmould in canal: 83 57
= Outer ear: 68 84

@ Cochlear implant | bionic ear
about electrodes in the inner ear stimulate the nerve
words cochlea, implant, electrode, auditory nerve, processor
svg skin: M50 2 C47 12 47 22 49 32 L49 88 L152 88 C156 60 156 30 150 2 Z
svg bone flat: M57 2 C54 12 54 22 56 32 L56 88 L152 88 C156 60 156 30 150 2 Z
svg flesh light: M34 46 C50 44 64 48 82 42 L84 64 C66 64 52 62 34 62 Z
svg skin dark sunk: M36 50 C52 47 66 52 82 46 L84 60 C66 60 52 58 36 58 Z
svg flesh sunk: M84 38 C92 34 102 38 103 48 C104 58 100 66 92 66 C86 66 84 62 84 56 Z
svg rose light: M81 42 C84 48 86 56 86 64 C83 60 80 50 81 42 Z
tube bone w2.2: 85 56, 88 48, 89 42
ball bone: 89.5 41 2.8
svg bone: M91 39 C95 38 97 42 95 45 C95 49 97 51 98 53 L96 54 C94 51 92 47 91 44 Z
svg bone open w1: M98 52.5 L103 50.5 L103 55.5 Z
tube cream w2.8: 108 48, 102 38, 106 26, 116 26, 119 36, 113 46
tube cream w2.8: 112 48, 118 34, 130 32, 134 42, 124 46
tube cream w2.8: 106 46, 108 40, 118 41, 126 45, 116 49
tube nerve w8: 124 58, 138 56, 151 54
tube nerve light w2.6: 116 44, 132 48, 144 53
ellipse cream: 109 50 6 6
poly rose soft2: 102.9 56, 104 51.2, 106.3 46.9, 109.5 43.5, 113.4 41, 117.6 39.8, 122 39.6, 126.1 40.6, 129.8 42.5, 132.7 45.3, 134.8 48.6, 135.9 52.3, 136 56, 135.2 59.5, 133.5 62.7, 131.2 65.2, 128.3 67, 125.2 67.9, 122 68, 119 67.3, 116.3 65.9, 114.1 63.9, 112.6 61.4, 111.8 58.7, 111.7 56, 112.3 53.4, 113.5 51.1, 115.3 49.3, 117.4 48, 119.7 47.3, 122 47.2, 124.2 47.7, 126.2 48.7, 127.8 50.2, 128.9 52, 129.5 54, 129.6 56, 129.1 57.9, 128.2 59.6, 126.9 60.9, 125.4 61.9, 123.7 62.4, 122 62.5, 120.4 62.1, 118.9 61.3, 117.8 60.2, 116.9 58.9, 116.5 57.5, 116.5 56, 116.8 54.6, 117.4 53.4, 118.4 52.4, 119.5 51.7, 120.7 51.3, 122 51.3, 123.2 51.5, 124.3 52.1, 125.1 52.9, 125.7 53.9, 126 54.9, 126.1 56, 124.5 56, 124.5 55.3, 124.3 54.7, 123.9 54.1, 123.4 53.6, 122.7 53.2, 122 53.1, 121.2 53.1, 120.5 53.3, 119.8 53.8, 119.2 54.4, 118.8 55.1, 118.6 56, 118.6 56.9, 118.9 57.8, 119.4 58.6, 120.1 59.3, 121 59.8, 122 60, 123.1 60, 124.1 59.7, 125.1 59.1, 125.8 58.2, 126.4 57.2, 126.7 56, 126.6 54.8, 126.3 53.5, 125.6 52.4, 124.6 51.5, 123.4 50.9, 122 50.5, 120.5 50.6, 119.1 51, 117.8 51.8, 116.8 53, 116 54.4, 115.6 56, 115.7 57.7, 116.2 59.4, 117.1 60.9, 118.5 62.1, 120.1 63, 122 63.4, 124 63.4, 125.9 62.8, 127.7 61.7, 129.2 60.1, 130.2 58.2, 130.7 56, 130.6 53.7, 129.9 51.4, 128.6 49.4, 126.8 47.6, 124.6 46.4, 122 45.8, 119.3 45.9, 116.7 46.7, 114.2 48.2, 112.2 50.4, 110.8 53, 110.1 56
svg skin: M48 44.4 C52 34.8 48.8 21.2 33.6 19.6 C19.2 18 10.4 28.4 11.2 42 C12 53.2 18.4 58.8 20.8 66.8 C22.4 75.6 26.4 83.6 34.4 83.6 C41.6 83.6 44.8 78 44.8 71.6 C44.8 66.8 48 63.6 48 58.8 Z
svg skin dark flat clear: M44.8 40.4 C48 33.2 44.8 24.4 32.8 23.6 C21.6 22.8 15.2 30 16 41.2 C16.8 50.8 21.6 57.2 24.8 64.4 C26.4 66.8 28.8 66.8 28 63.6 C23.2 55.6 20 49.2 20 41.2 C20 32.4 25.6 27.6 32.8 27.6 C40 27.6 43.2 32.4 41.6 38.8 Z
svg skin light flat: M29.6 66.8 C24 60.4 20.8 52.4 21.6 44.4 C22.4 37.2 26.4 32.4 31.2 30 C34.4 29.2 36 31.6 33.6 34 C36.8 33.2 40.8 34.8 42.4 38 C36 38.8 29.6 42 28 48.4 C26.4 54.8 29.6 61.2 33.6 65.2 Z
svg flesh light flat: M32 33.2 C35.2 30 40 30.8 40.8 35.6 C36.8 34 33.6 34.8 30.4 37.2 Z
svg flesh sunk: M42.4 40.4 C34.4 40.4 29.6 44.4 28.8 50.8 C28 58 31.2 63.6 36.8 66.8 C39.2 67.6 40 65.2 40.8 62.8 C44 59.6 44 50.8 44.8 46 Z
svg night sunk: M38.4 52.4 C41.6 50.8 44 53.2 43.2 57.2 C42.4 60.4 39.2 60.4 37.6 58 C36.8 55.6 36.8 54 38.4 52.4 Z
svg skin: M48.8 42.8 C44 42 38.4 45.2 34.4 48.4 C32.8 50 34.4 51.6 36 50.8 C40 49.2 44 47.6 48.8 48.4 Z
svg skin: M48.8 50 C44.8 50 41.6 53.2 41.6 57.2 C41.6 61.2 44.8 63.6 48.8 62.8 Z
svg skin light flat: M28.8 64.4 C30.4 62 34.4 63.6 36.8 66.8 C34.4 69.2 30.4 68.4 28.8 64.4 Z
svg grey dark: M24 16 C14 18 6 28 6 41 C6 53 10 63 16 70 C19 72 22 69 20 66 C15 58 13 50 13 41 C13 30 18 24 26 22 C30 21 29 15 24 16 Z
curve grey dark w1.2: 26 18, 32 10, 42 13
box grey dark: 42 5 5 16 2
box silver: 56 5 5 18 2.4
curve silver w1.6: 59 22, 70 32, 86 34, 100 44, 105 58, 106.5 56
curve gold w1: 106.5 56, 109.3 48.6, 115 43.9, 122 42.7, 128.3 45.1, 132.4 50, 133.4 56, 131.3 61.4, 127.1 64.9, 122 65.7, 117.4 64, 114.4 60.4, 113.7 56, 115.1 52, 118.2 49.5, 122 48.9
circle gold dark flat: 122 42.7 .8
circle gold dark flat: 130.7 47.3 .8
circle gold dark flat: 133.4 56 .8
circle gold dark flat: 129.4 63.4 .8
circle gold dark flat: 122 65.7 .8
circle gold dark flat: 115.6 62.4 .8
circle gold dark flat: 113.7 56 .8
circle gold dark flat: 116.5 50.5 .8
circle gold dark flat: 122 48.9 .8
flow blue fast: 26 18, 32 10, 42 13
flow gold fast: 59 22, 70 32, 86 34, 100 44, 105 58, 106.5 56
flow gold fast: 128 58, 138 56, 150 54
= Sound processor: 8 46
= Transmitter coil: 44.5 10
= Implanted receiver: 58.5 12 right
= Outer ear: 34 82
= Ear canal: 66 56
= Eardrum: 85 61.6 bottom
= Electrode array: 128.3 45.1
= Cochlea: 117.4 64
= Hearing nerve: 146 54.6

@ Hip replacement | artificial hip joint
about a worn joint swapped for a metal one
words hip, socket, ball, stem, femur, implant
svg bone: M52 0 L72 0 C70.6 3 70.6 5 72.4 8 L51.6 8 C53.4 5 53.4 3 52 0 Z
box sky: 53 8 18 2.6 1
svg bone: M45 13 C52 7 58 11 62 11 C66 11 72 7 79 13 C78 26 71 36 66 45 C65 50 63 53 62 53 C61 53 59 50 58 45 C53 36 46 26 45 13 Z
ellipse bone dark flat x4 1.4,7.4: 53 18 1.6 1.3
ellipse bone dark flat x4 -1.4,7.4: 71 18 1.6 1.3
box sky: 60 48 4 13 2
svg bone: M47 14 C42 6 32 2 24 7 C18 11 17 16 20 22 C23 26 25 29 25 33 C24 36 24 42 25 47 C27 52 30 54 31 58 C31 63 33 69 38 70 C43 71 45 67 47 64 C51 62 56 62 60 60 L60 49 C54 46 49 46 45 43 C42 38 43 30 47 24 Z
svg bone dark flat clear: M42 15 C37 8 29 6 24 11 C21 15 24 20 27 25 C30 31 36 35 40 32 C41 26 43 21 42 15 Z
svg white flat: M52 53 C49 49 42 49 39 53 C36 57 38 63 42 63 C47 62 52 58 52 53 Z
svg bone: M77 14 C82 6 92 2 100 7 C106 11 107 16 104 22 C101 26 99 29 99 33 C100 36 100 42 99 47 C97 52 94 54 93 58 C93 63 91 69 86 70 C81 71 79 67 77 64 C73 62 68 62 64 60 L64 49 C70 46 75 46 79 43 C82 38 81 30 77 24 Z
svg bone dark flat clear: M82 15 C87 8 95 6 100 11 C103 15 100 20 97 25 C94 31 88 35 84 32 C83 26 81 21 82 15 Z
svg white flat: M72 53 C75 49 82 49 85 53 C88 57 86 63 82 63 C77 62 72 58 72 53 Z
circle sky pale: 34.5 44 8.8
svg bone: M32.5 37 C27.5 40 25.5 40 22.5 37 C19.5 35 14.5 37 13.5 43 C13.5 50 15.5 53 15.9 59 L16.5 90 L27.5 90 L27 66 C27.5 63 29.9 62 29.5 59 C29.5 55 31.5 52 36.5 51 Z
circle bone light: 34.5 44 7.3
svg bone: M99.5 40 C101 36 104 35 107 36 C110 38 111 41 110.6 46 C110 51 108.6 54 108 59 L107.5 90 L96.5 90 L97 66 C96.5 63 94.4 62 94.6 59 L95.5 53 Z
svg fat light flat: M100 45 C104 44 107 47 106 54 L105 90 L99 90 L99 64 Z
svg steel: M96 49.4 L100.4 46.4 C104 51 104.6 60 104.2 70 L103 82 C102.6 84 101.8 84 101.4 82 L99.6 66 C99 58 97.8 54 96 49.4 Z
tube steel w3: 91 45, 98 48.6
wedge steel: 89.5 44 9.6 135 315 7.6
wedge cream: 89.5 44 7.6 135 315 5.2
ball silver: 89.5 44 5.2
wedge steel: 134 14 13 180 360 10.4
wedge cream: 134 27 10.2 180 360 7
ball silver: 134 35 6.6
svg steel: M131.6 47 L134.6 45.4 L141 53.4 C146 60 146.6 70 145.8 78 L144 95 C143.4 98 142 98 141.6 95 L139 76 C138 66 136.6 62 134.8 58 L137 55 Z
= Pelvis: 26 12
= Sacrum: 57 34
= Natural hip joint: 28.6 41
= Thigh bone (femur): 21.6 76
= Metal socket shell: 143 5.8
= Plastic liner: 141.6 21.8
= New ball head: 138 34
= Stem fixed in femur: 142.6 70

@ Bone fractures | types of fracture, broken bone
about five common ways a bone can break
words fracture, simple, comminuted, greenstick, spiral, compound
svg bone: M12.3 19 C12 14 8.6 13 8.6 8.6 C8.6 4.6 13 3.4 16 5.6 C19 3.4 23.4 4.6 23.4 8.6 C23.4 13 20 14 19.7 19 L19.7 41 L18 40.4 L16.6 41.6 L15 40.8 L13.6 41.8 L12.3 41 Z
svg bone: M19.7 65 C20 70 23.4 71 23.4 75.4 C23.4 79.4 19 80.6 16 78.4 C13 80.6 8.6 79.4 8.6 75.4 C8.6 71 12 70 12.3 65 L12.3 43.6 L13.6 44.4 L15 43.4 L16.6 44.2 L18 43 L19.7 43.6 Z
svg bone: M44.3 19 C44 14 40.6 13 40.6 8.6 C40.6 4.6 45 3.4 48 5.6 C51 3.4 55.4 4.6 55.4 8.6 C55.4 13 52 14 51.7 19 L51.7 33 L49.6 36 L48.4 32 L46.4 37 L44.3 31 Z
svg bone: M51.7 65 C52 70 55.4 71 55.4 75.4 C55.4 79.4 51 80.6 48 78.4 C45 80.6 40.6 79.4 40.6 75.4 C40.6 71 44 70 44.3 65 L44.3 52 L46.2 49 L47.8 53 L49.8 48 L51.7 51 Z
poly bone: 43 34, 46 39, 46.4 45, 42.6 43
poly bone: 47.4 38.4, 49 35.4, 51.6 37, 50.4 43, 47.8 42
poly bone: 52.6 40, 55 43, 53.4 48, 51 45.6
poly bone: 44.6 47.4, 48.6 44.6, 49.8 47.6, 47.4 50.6
svg bone: M76.3 19 C76 14 72.6 13 72.6 8.6 C72.6 4.6 77 3.4 80 5.6 C83 3.4 87.4 4.6 87.4 8.6 C87.4 13 84 14 83.7 19 C84.6 30 87.4 36 87.4 42 C87.4 48 84.6 54 83.7 65 C84 70 87.4 71 87.4 75.4 C87.4 79.4 83 80.6 80 78.4 C77 80.6 72.6 79.4 72.6 75.4 C72.6 71 76 70 76.3 65 C77.2 54 79.8 48 79.8 42 C79.8 36 77.2 30 76.3 19 Z
svg brown dark flat: M87.6 39.8 L85.6 41 L85 40 L83.2 41.8 L82.6 40.6 L81.6 42.6 L82.8 43.6 L82.4 50 L83.8 44 L85.2 43.2 L86 44 L87.6 43.4 Z
svg bone: M108.3 19 C108 14 104.6 13 104.6 8.6 C104.6 4.6 109 3.4 112 5.6 C115 3.4 119.4 4.6 119.4 8.6 C119.4 13 116 14 115.7 19 L115.7 31 L115.6 33 L115.2 35 L114.6 37 L113.8 39 L113 41 L112 43 L111 45 L110.2 47 L109.4 49 L108.8 51 L108.4 53 L108.3 55 Z
svg bone: M115.7 65 C116 70 119.4 71 119.4 75.4 C119.4 79.4 115 80.6 112 78.4 C109 80.6 104.6 79.4 104.6 75.4 C104.6 71 108 70 108.3 65 L108.3 57.2 L108.4 55.2 L108.8 53.2 L109.4 51.2 L110.2 49.2 L111 47.2 L112 45.2 L113 43.2 L113.8 41.2 L114.6 39.2 L115.2 37.2 L115.6 35.2 L115.7 33.2 Z
svg skin clear: M133 2 L155 2 C158 20 160 40 156 60 C155 70 154 78 154 84 L135 84 C134 74 131 66 131 56 C130 40 131 20 133 2 Z
svg muscle clear flat: M137 2 L151 2 C154 22 155 42 152 60 C151 70 150 78 150 84 L139 84 C138 74 135 66 135 56 C134 40 135 20 137 2 Z
svg bone: M147.7 65 C148 70 151.4 71 151.4 75.4 C151.4 79.4 147 80.6 144 78.4 C141 80.6 136.6 79.4 136.6 75.4 C136.6 71 140 70 140.3 65 L140.3 46 L142.6 43.6 L144.4 46.4 L146 42 L147.7 45 Z
svg blood dark flat: M131 38 C134 39 136 43 135 48 C134 50 132 50 131.2 50 Z
{ turn19 @146,8
svg bone: M140.3 19 C140 14 136.6 13 136.6 8.6 C136.6 4.6 141 3.4 144 5.6 C147 3.4 151.4 4.6 151.4 8.6 C151.4 13 148 14 147.7 19 L147.7 41 L145.4 44 L143.4 42 L141.2 47 L140.3 42 Z
}
text ink "transverse": 16 88 4.4
text grey dark "clean break": 16 93.6 3.5
text ink "comminuted": 48 88 4.4
text grey dark "many pieces": 48 93.6 3.5
text ink "greenstick": 80 88 4.4
text grey dark "one side cracks": 80 93.6 3.5
text ink "spiral": 112 88 4.4
text grey dark "twisting break": 112 93.6 3.5
text ink "open": 144 88 4.4
text grey dark "pierces the skin": 144 93.6 3.5
= Bone end: 11 8
= Bone shaft: 14 28
= Fracture gap: 14.6 42.4
= Skin: 156.6 40
= Muscle: 153 26
= Broken tip: 131.4 44

@ Dental filling | tooth cavity, filling a tooth
about decay is drilled out and the hole filled
words enamel, dentine, pulp, cavity, filling, root
svg sand light: M2 48 L158 48 L158 86 C158 89 156 90 154 90 L6 90 C4 90 2 89 2 86 Z
svg flesh: M2 40 C6 36 12 38 16 42 C24 44 36 44 40 42 C46 36 62 36 68 42 C76 44 84 44 92 42 C98 36 114 36 120 42 C128 44 136 44 144 42 C148 38 154 36 158 40 L158 53 L2 53 Z
step Decay
svg snow: M15.6 38 C11 30 12 15 18 11 C22 8 25 12 28 13 C31 12 34 8 38 11 C44 15 45 30 40.4 38 Z
svg bone: M16 38 C14.6 30 15.6 20 20 17 C24 15 26 19 28 19 C30 19 32 15 36 17 C40.4 20 41.4 30 40 38 C40 50 39 62 36.4 75 C35 79 32 78 32 74 C32 63 31 56 28 54 C25 56 24 63 24 74 C24 78 21 79 19.6 75 C17 62 16 50 16 38 Z
svg rose: M22 38 C21 31 22 26 23.4 25 C25 25 26 29 28 29 C30 29 31 25 32.6 25 C34 26 35 31 34 38 C35.4 48 35.6 62 34.4 74 C33.4 62 32 50 28 47.6 C24 50 22.6 62 21.6 74 C20.4 62 20.6 48 22 38 Z
curve blood w.5: 28 34, 32 40, 33.6 52, 34.4 70
curve nerve w.6: 28 36, 24 40, 22.4 52, 21.6 70
svg brown dark: M33 10.4 C36 8.6 40 10.6 41.4 13.6 C41 17 40 20 37.6 23 C35 25 32.6 22 33 18 C33.4 15 32 12 33 10.4 Z
step Drilled clean
svg snow: M67.6 38 C63 30 64 15 70 11 C74 8 77 12 80 13 C83 12 86 8 90 11 C96 15 97 30 92.4 38 Z
svg bone: M68 38 C66.6 30 67.6 20 72 17 C76 15 78 19 80 19 C82 19 84 15 88 17 C92.4 20 93.4 30 92 38 C92 50 91 62 88.4 75 C87 79 84 78 84 74 C84 63 83 56 80 54 C77 56 76 63 76 74 C76 78 73 79 71.6 75 C69 62 68 50 68 38 Z
svg rose: M74 38 C73 31 74 26 75.4 25 C77 25 78 29 80 29 C82 29 83 25 84.6 25 C86 26 87 31 86 38 C87.4 48 87.6 62 86.4 74 C85.4 62 84 50 80 47.6 C76 50 74.6 62 73.6 74 C72.4 62 72.6 48 74 38 Z
curve blood w.5: 80 34, 84 40, 85.6 52, 86.4 70
curve nerve w.6: 80 36, 76 40, 74.4 52, 73.6 70
svg brown light sunk: M84.6 10.2 C88 8.4 92 10.6 93.6 13.8 L91.6 23.6 C90 25 86.4 25 85 23.6 Z
tube steel w4: 112 -3, 101 3
tube silver w1.6: 101 3, 90 17
ball steel: 90 17 1.6
step Filled
svg snow: M119.6 38 C115 30 116 15 122 11 C126 8 129 12 132 13 C135 12 138 8 142 11 C148 15 149 30 144.4 38 Z
svg bone: M120 38 C118.6 30 119.6 20 124 17 C128 15 130 19 132 19 C134 19 136 15 140 17 C144.4 20 145.4 30 144 38 C144 50 143 62 140.4 75 C139 79 136 78 136 74 C136 63 135 56 132 54 C129 56 128 63 128 74 C128 78 125 79 123.6 75 C121 62 120 50 120 38 Z
svg rose: M126 38 C125 31 126 26 127.4 25 C129 25 130 29 132 29 C134 29 135 25 136.6 25 C138 26 139 31 138 38 C139.4 48 139.6 62 138.4 74 C137.4 62 136 50 132 47.6 C128 50 126.6 62 125.6 74 C124.4 62 124.6 48 126 38 Z
curve blood w.5: 132 34, 136 40, 137.6 52, 138.4 70
curve nerve w.6: 132 36, 128 40, 126.4 52, 125.6 70
svg silver: M136.6 10.2 C139 9.6 141 13 145.6 13.8 L143.6 23.6 C142 25 138.4 25 137 23.6 Z
= Enamel: 15 24
= Dentine: 18.4 34
= Pulp with nerve: 28 36
= Cavity: 37 14
= Drill: 108 -1
= Filling: 140 18
= Gum: 152 46
= Jaw bone: 152 72

@ Dialysis | haemodialysis, artificial kidney
about a machine cleans blood when kidneys fail
words dialysis, filter, dialysate, membrane, blood pump, waste
svg skin: M-6 65 C10 62 26 65 41 69 C45 68 47 62.4 51 62 C54.4 62 53 67 50.6 70 C56 70 63 71 67.4 73 C69.4 74.4 68 76.4 65.6 76.2 C67 77.6 65.6 79 63 78.8 C63.6 80.4 61 81.2 58 80.8 C52 82.4 46 82 41 80 C28 82 10 85 -6 84 Z
curve skin dark w.5: 54 74, 60 74.6, 65.6 76.2
curve skin dark w.5: 53 77, 58 77.8, 63 78.8
tube blood w2.4: 24 68, 24 40, 34 30
circle steel: 42 30 10
circle grey: 42 30 6
{ spin90 @42,30
line ink w2: 42 24, 42 36
}
tube blood w2.4: 50 26, 66 12, 88 12, 88 18
box white: 76 18 24 54 8
line blood w1.4 x6 3.6,0: 79 22, 79 68
dots gold: 88 45 11 30 .7 24
tube vein w2.4: 88 72, 88 88, 38 88, 34 74
tube cyan w2.4: 100 62, 120 62, 130 56
tube gold w2.4: 100 28, 120 28, 136 16
box sky light: 120 40 28 40 4
box silver: 122 34 24 8 2
box brass clear: 130 4 20 20 4
flow red fast: 24 68, 24 40, 34 30, 42 20, 50 26, 66 12, 88 12, 88 22, 88 68
flow sky fast: 88 68, 88 88, 38 88, 34 74
flow cyan: 130 56, 120 62, 100 62, 94 55, 94 35, 100 28, 120 28, 136 16
= Blood from arm: 24 52
= Blood pump: 42 30
= Filter (dialyser): 78 24
= Membrane fibres: 93.4 46
= Fresh fluid in: 134 62
= Waste fluid out: 140 14
= Clean blood back: 62 88.4

@ Asthma airway | asthma attack, inhaler
about airways tighten, swell and fill with mucus
words asthma, airway, mucus, inflammation, inhaler, bronchiole
circle muscle: 28 40 24
circle flesh: 28 40 20
circle white: 28 40 15
circle muscle: 84 40 24
circle flesh dark: 84 40 20
circle white: 84 40 7
blob cream: 79 40, 82 35, 85 39, 90 41, 86 46, 82 44
{ pulse .9 @84,40
arrow ink w1.2: 84 10, 84 18
arrow ink w1.2: 112 40, 106 40
arrow ink w1.2: 84 70, 84 62
}
flow sky: 16 40, 28 40, 42 40
box blue: 122 34 16 36 4
box blue dark: 112 56 16 14 4
box silver: 124 16 12 22 3
dots cyan drift: 106 63 5 16 .8 5
text ink "healthy": 28 76 4.6
text ink "asthma": 84 76 4.6
= Muscle band: 28 18
= Lining: 28 22.5
= Open airway: 30 42
= Tight muscle: 70 22
= Swollen lining: 72 48
= Extra mucus: 85 43
= Inhaler canister: 130 24
= Medicine mist: 106 63

@ Insulin and glucose | blood sugar control, pancreas
about a hormone key lets sugar into cells
words insulin, glucose, pancreas, receptor, cell, blood sugar
box blood light: 2 6 156 32 6
svg gold light: M4 -10 C4 -18 12 -22 20 -20 C28 -18 34 -20 44 -23 C54 -26 66 -28 72 -25 C75 -22 70 -18 62 -16 C52 -13 42 -9 32 -7 C28 -6 26 -2 18 -1 C10 0 4 -4 4 -10 Z
curve gold dark w1: 10 -9, 22 -13, 36 -14, 50 -18, 66 -22.6
curve gold dark w.6: 20 -12.4, 17 -17
curve gold dark w.6: 31 -13.6, 33 -17.6
curve gold dark w.6: 42 -15.6, 43 -11.4
curve gold dark w.6: 17 -11, 18 -4.4
circle violet light flat: 26 -9.4 1.6
circle violet light flat: 38 -11 1.4
circle violet light flat: 52 -20.6 1.4
box cell: 56 48 98 38 16
circle violet light: 136 70 10
box teal x2 3,0: 90 44 3 12 1
box coral x2 6,0: 116 43 3 14 1
ball violet x3 10,2: 44 26 2
ball violet: 89 39 2.6
poly gold: 62 14, 65 12, 68 14, 68 18, 65 20, 62 18
poly gold x3 22,3: 76 24, 79 22, 82 24, 82 28, 79 30, 76 28
poly gold x2 20,0: 112 10, 115 8, 118 10, 118 14, 115 16, 112 14
poly gold x3 -12,6: 116 58, 119 56, 122 58, 122 62, 119 64, 116 62
flow violet: 27 -7, 30 14, 50 28, 76 33, 89 38
flow gold fast: 120 22, 120 40, 120 58, 124 72
flow gold: 96 70, 104 76, 114 74
= Pancreas: 12 -14
= Insulin: 44 26
= Insulin receptor: 91 52
= Sugar in blood: 98 27
= Sugar gate opens: 117 52
= Sugar enters cell: 107 67
= Body cell: 66 70
= Nucleus: 136 74

@ Diabetes types | type 1 and type 2 diabetes
about two different reasons sugar stays in the blood
words diabetes, type 1, type 2, insulin, resistance, pancreas
box grey light flat: 79 6 2 78
svg gold light: M8 20 Q18 8 32 18 Q48 22 66 18 Q70 26 58 28 Q40 34 22 36 Q6 32 8 20 Z
dots gold dark: 30 24 14 16 .8 7
line red w1.6: 24 19, 36 29
line red w1.6: 36 19, 24 29
box cell: 14 54 52 30 14
box teal x2 3,0: 36 50 3 10 1
poly gold: 14 42, 17 40, 20 42, 20 46, 17 48, 14 46
poly gold x3 12,-1: 26 44, 29 42, 32 44, 32 48, 29 50, 26 48
poly gold x2 9,2: 58 40, 61 38, 64 40, 64 44, 61 46, 58 44
svg gold light: M90 20 Q100 8 114 18 Q130 22 148 18 Q152 26 140 28 Q122 34 104 36 Q88 32 90 20 Z
dots gold dark: 112 24 14 16 .8 7
box cell: 96 54 52 30 14
box teal dark x2 3,0: 110 50 3 10 1
ball violet x5 10,0: 100 42 2
line red w1.4: 108 46, 118 56
line red w1.4: 118 46, 108 56
poly gold x3 12,0: 122 46, 125 44, 128 46, 128 50, 125 52, 122 50
poly gold x2 14,0: 94 34, 97 32, 100 34, 100 38, 97 40, 94 38
flow gold: 4 46, 40 44, 76 44
flow gold: 84 46, 120 44, 154 44
text ink "type 1": 40 8 5
text ink "type 2": 120 8 5
= No insulin made: 30 24
= Insulin present: 130 42
= Cell ignores it: 113 51
= Gate stays shut: 39 56
= Sugar builds up: 61 42
= Pancreas: 58 22
= Body cell: 140 74

@ Vaccine and antibodies | vaccination, immunity, immune memory
about a safe sample trains the body
words vaccine, antigen, antibody, memory cell, B cell, immunity
step Vaccine
box sky clear: 8 30 16 38 3
box cyan pale: 10 44 12 22 2
box silver: 10 24 12 8 1
ball coral light: 16 50 2.6
ball coral light: 13 59 2.2
ball coral light: 19 60 2
step B cell learns
circle violet light: 60 46 17
ball violet: 63 48 7
line violet dark w1.4 x3 0,9: 43 37, 39 37
ball coral: 38 46 3
arrow ink w1.4: 27 46, 33 46
step Antibodies
{ drift .6
svg blue: M94 24 L98 22 L102 28 L106 22 L110 24 L104 32 L104 40 L100 40 L100 32 Z
svg blue: M90 56 L94 54 L98 60 L102 54 L106 56 L100 64 L100 72 L96 72 L96 64 Z
svg blue: M106 40 L110 38 L114 44 L118 38 L122 40 L116 48 L116 56 L112 56 L112 48 Z
}
arrow ink w1.4: 80 46, 90 46
step Ready next time
circle violet light: 142 26 10
ball violet: 143 27 4
ball coral: 140 64 7
svg blue: M128 52 L131 50 L134 55 L137 50 L139 52 L135 58 L135 63 L132 63 L132 58 Z
svg blue: M148 74 L151 76 L147 79 L151 84 L148 85 L144 80 L139 80 L139 77 L144 77 Z
line coral dark w1.4 x8 @140,64: 147 64, 150 64
= Vaccine: 16 38
= Harmless antigen: 19 60
= B cell: 54 34
= Antibodies: 102 36
= Memory cell: 142 20
= Real germ trapped: 140 64

@ Virus structure | virus particle, virion
about genes in a protein coat with spikes
words virus, capsid, envelope, spike, genome
{ spin6 @72,45
line coral dark w1.8 x14 @72,45: 104 45, 114 45
circle coral x14 @72,45: 115 45 3.4
}
circle violet: 72 45 33
circle violet light: 72 45 29
poly gold light: 72 22, 92 33, 92 57, 72 68, 52 57, 52 33
line gold dark w.7: 72 22, 72 45, 92 57
line gold dark w.7: 72 45, 52 57
curve red w1.4: 62 36, 72 32, 82 38, 72 44, 62 48, 70 54, 84 52, 80 60, 68 60
ball teal x3 6,2: 62 55 1.6
ball cyan: 46 40 2
ball cyan: 96 56 2
ball cyan: 78 76 1.8
= Spike protein: 101 13
= Envelope (fat layer): 54 70
= Capsid (protein coat): 88 34
= Genes (RNA): 72 32
= Enzyme: 68 57
= Membrane protein: 96 56

@ Bacteriophage | phage, virus that infects bacteria
about a virus lands and injects its genes
words bacteriophage, head, tail, fibres, DNA, host
box leaf light: 4 70 152 7 2
box grass light flat: 4 76 152 12
poly violet light: 80 4, 98 14, 98 32, 80 42, 62 32, 62 14
curve red w1.2: 70 16, 80 11, 90 18, 78 22, 70 27, 82 32, 90 27, 84 20
box violet: 74 41 12 4 1
box teal x6 0,3.4: 75 46 10 2.6 1
box violet dark: 68 66 24 4 1
line violet dark w1.6 mirror80: 70 68, 56 54, 44 70
line violet dark w1.6 mirror80: 73 68, 64 58, 58 70
tube violet w2: 80 46, 80 72
line violet dark w1 x3 4,0: 76 70, 76 72
curve red w1.4: 80 72, 80 80, 74 83, 84 86
flow red fast: 80 20, 80 46, 80 76, 84 84
= Head (protein coat): 94 30
= DNA inside: 72 16
= Collar: 85 43
= Tail sheath: 84 57
= Base plate: 90 68
= Tail fibres: 46 67
= Bacterium wall: 30 73
= DNA injected: 76 82

@ Antibiotic resistance | superbugs, resistant bacteria
about survivors of a drug multiply and take over
words bacteria, antibiotic, resistance, mutation, selection
step Many germs, one odd
box sky pale: 4 12 44 66 8
box leaf x3 0,16: 10 20 14 7 3.5
box leaf x2 0,16: 28 26 14 7 3.5
box coral: 28 60 14 7 3.5
step Antibiotic strikes
box sky pale: 58 12 44 66 8
box grey light dash x3 0,16: 64 20 14 7 3.5
box grey light dash x2 0,16: 82 26 14 7 3.5
box coral: 82 60 14 7 3.5
ball blue x3 14,0: 66 16 1.6
ball blue x3 14,0: 68 48 1.6
ball blue x3 12,0: 66 72 1.6
step Survivor multiplies
box sky pale: 112 12 44 66 8
box coral x4 0,15: 117 19 15 7 3.5
box coral x4 0,15: 137 25 15 7 3.5
arrow ink w1.6: 49 45, 57 45
arrow ink w1.6: 103 45, 111 45
= Ordinary bacteria: 17 24
= Resistant mutant: 35 63
= Drug molecules: 80 48
= Dead bacteria: 71 39
= Survivor: 89 63
= Resistant colony: 124 52

@ Tumour growth | cancer growth, malignant tumour
about one faulty cell dividing without stopping
words tumour, cell division, mutation, blood vessels, metastasis
box skin light flat: 4 14 152 62 4
box flesh light: 4 62 152 14 2
tube blood w5: 4 72, 60 70, 110 72, 156 68
box cell x13 12,0: 4 16 11 11 3
circle violet x13 12,0: 9.5 21.5 2.2
line brown w1: 4 29, 156 29
{ pulse .8 @98,48
blob plasma: 74 44, 80 32, 94 30, 108 32, 122 40, 120 56, 106 64, 92 60, 80 62
circle violet light x3 13,0: 85 40 5
circle violet light x3 13,1: 82 52 5
circle violet x3 13,0: 85 40 2.4
circle violet x3 13,1: 82 52 2.6
circle violet x2 12,0: 98 58 2
}
tube blood w1.6: 104 71, 108 64, 104 54
tube blood w1: 108 64, 118 54
circle violet: 24 46 4
circle violet dark: 24 46 2
arrow ink w1.4: 32 46, 46 46
circle violet x2 7,4: 52 44 3.6
arrow ink w1.4: 63 46, 72 46
flow violet: 116 58, 122 68, 156 68
= Healthy cell layer: 21 21
= One changed cell: 24 46
= It divides: 55 46
= Tumour: 116 42
= New blood vessels: 108 64
= Blood vessel: 30 72
= Cells spreading: 140 68

@ Cataract | cloudy lens, cataract surgery
about a cloudy lens blurs light entering the eye
words cataract, lens, cornea, retina, pupil, blur
tube nerve w8: 116 52, 130 57, 148 61
tube nerve light w3: 118 52, 131 57, 148 61
circle white: 84 45 36
circle sky pale flat: 84 45 33
arc blood w1.6: 84 45 33 -132 132
arc orange light w2: 84 45 31.2 -118 118
svg sky light: M59 20 C47 25 41 35 41 45 C41 55 47 65 59 70 C55 62 53 54 53 45 C53 36 55 28 59 20 Z
svg muscle: M61.4 20.6 C66 20 69 22 68 25.4 C66 28.6 62 28.8 58.6 26 C58.8 23.6 60 21.8 61.4 20.6 Z
svg muscle: M61.4 69.4 C66 70 69 68 68 64.6 C66 61.4 62 61.2 58.6 64 C58.8 66.4 60 68.2 61.4 69.4 Z
line cream w.5: 64 26, 66 33
line cream w.5: 62 27, 64 33
line cream w.5: 64 64, 66 57
line cream w.5: 62 63, 64 57
svg brown: M56 25 C59 26 59.4 32 58.4 38 C57 38 55.6 36 55 33 C54.6 30 54.8 27 56 25 Z
svg brown: M56 65 C59 64 59.4 58 58.4 52 C57 52 55.6 54 55 57 C54.6 60 54.8 63 56 65 Z
svg grey light: M65 31 C71 34 73.6 40 73.6 45 C73.6 50 71 56 65 59 C61.4 56 59.6 50 59.6 45 C59.6 40 61.4 34 65 31 Z
ellipse white flat clear: 66.6 45 5 10
dots white: 66.4 45 4.4 26 1 9
flow gold: 8 40, 42 40, 60 42, 84 38, 112 32
flow gold: 8 45, 42 45, 62 45, 86 46, 114 48
flow gold: 8 50, 42 50, 60 48, 84 53, 110 60
= Cornea: 43.4 37
= Iris: 57 30
= Cloudy lens: 66 52
= Light coming in: 20 45
= Vitreous gel: 88 22
= Retina: 114.6 40
= Blurred image: 110 60
= Optic nerve: 138 59

@ Short and long sight | myopia, hyperopia, glasses
about lenses move the focus back onto the retina
words myopia, hyperopia, concave, convex, focus, retina
circle cream: 70 23 19
circle cream: 70 68 19
ellipse sky light: 54 23 3 8
ellipse sky light: 54 68 3 8
curve coral w2: 82 9, 89 23, 82 37
curve coral w2: 82 54, 89 68, 82 82
svg cyan clear: M28 12 L36 12 Q32 23 36 34 L28 34 Q32 23 28 12 Z
svg cyan clear: M32 56 Q42 68 32 80 Q22 68 32 56 Z
line gold dark w1: 6 17, 32 17, 54 15, 89 23
line gold dark w1: 6 29, 32 29, 54 31, 89 23
line gold dark w1: 6 62, 32 62, 54 62.5, 89 68
line gold dark w1: 6 74, 32 74, 54 73.5, 89 68
line red w1 dash: 54 17, 78 23
line red w1 dash: 54 29, 78 23
line red w1 dash: 54 62, 98 68
line red w1 dash: 54 74, 98 68
ball red: 78 23 1.6
ball red: 98 68 1.6
text ink "short sight": 124 23 4.6
text ink "long sight": 124 68 4.6
= Concave lens: 32 14
= Convex lens: 32 58
= Blur before retina: 78 23
= Focus behind eye: 98 68
= Corrected focus: 89 23
= Retina: 87 77
= Eye lens: 54 68

@ Slipped disc | herniated disc, disc prolapse
about a disc bulges out and presses a nerve
words spine, vertebra, disc, nerve, herniation, spinal cord
svg bone: M20 3 C32 1.4 46 1.4 59 3 C57 9 57 16 59.4 22 C46 23.6 32 23.6 19 22 C23 16 23 9 20 3 Z
svg bone light flat: M24.4 5 C34 4 46 4 55 5 C53.6 10 53.6 15 55 20 C46 21 34 21 24 20 C26.6 15 26.6 10 24.4 5 Z
svg bone: M20 33 C32 31.4 46 31.4 59 33 C57 39 57 46 59.4 52 C46 53.6 32 53.6 19 52 C23 46 23 39 20 33 Z
svg bone light flat: M24.4 35 C34 34 46 34 55 35 C53.6 40 53.6 45 55 50 C46 51 34 51 24 50 C26.6 45 26.6 40 24.4 35 Z
svg bone: M20 63 C32 61.4 46 61.4 59 63 C57 69 57 76 59.4 82 C46 83.6 32 83.6 19 82 C23 76 23 69 20 63 Z
svg bone light flat: M24.4 65 C34 64 46 64 55 65 C53.6 70 53.6 75 55 80 C46 81 34 81 24 80 C26.6 75 26.6 70 24.4 65 Z
svg sky: M20 23 C32 24.4 46 24.4 59 23 C61.4 26 61.4 29 59.4 32 C46 30.6 32 30.6 19 32 C17 29 17.6 26 20 23 Z
svg sky: M20 53 C32 54.4 46 54.4 59 53 C61.4 56 61.4 59 59.4 62 C46 60.6 32 60.6 19 62 C17 59 17.6 56 20 53 Z
ellipse coral light: 41 27.6 10 2.4
svg coral light: M31 57.4 C38 54.6 48 55 56 56 C61 55 66 54.4 67.6 57 C68.4 60 65 62 61 61 C52 60.4 38 60.6 31 57.4 Z
svg bone: M76 7 C80 6 88 10 94 13 C98 16 97 23 92 23 C86 22 80 21 76 19 C75 15 75 11 76 7 Z
svg bone: M76 37 C80 36 88 40 94 43 C98 46 97 53 92 53 C86 52 80 51 76 49 C75 45 75 41 76 37 Z
svg bone: M76 67 C80 66 88 70 94 73 C98 76 97 83 92 83 C86 82 80 81 76 79 C75 75 75 71 76 67 Z
svg nerve light: M63 0 L74 0 L74 86 L63 86 C62 76 62 68 65 63.4 C69 61 69.6 56 66.4 53 C62 46 62 20 63 0 Z
curve nerve dark w.8: 66 1, 65.6 30, 66.6 48, 70.8 57, 67 68, 65.6 85
curve nerve dark w.8: 69 1, 68.6 30, 69.6 48, 72 57, 70 68, 68.6 85
curve nerve dark w.8: 72 1, 71.8 30, 72.2 48, 73 57, 72.4 68, 71.8 85
svg bone: M111 53 C114 50 120 53 123 59 C126 65 131 67 135 67 C139 67 144 65 147 59 C150 53 156 50 159 53 C165 54 169 57 168 60 C163 63 157 63 154 66 C150 71 142 73 139.6 76 L139 86 C138 90 132 90 131 86 L130.4 76 C128 73 120 71 116 66 C113 63 107 63 102 60 C101 57 105 54 111 53 Z
svg sky: M135 38 C145 42 159 38 161 24 C162 10 150 3 135 3 C120 3 108 10 109 24 C111 38 125 42 135 38 Z
svg sky light flat: M135 34 C144 37.6 155 34 156.6 23.6 C157 13 147 7 135 7 C123 7 113 13 113.4 23.6 C115 34 126 37.6 135 34 Z
svg sky flat: M135 30.6 C143 33.4 151 30.6 152 23 C152 15 144 11 135 11 C126 11 118 15 118 23 C119 30.6 127 33.4 135 30.6 Z
svg coral light: M135 28 C142 29.6 147 27 147 21.6 C147 16 141 14 135 14 C129 14 123 16 123 21.6 C123 25 124 27 124.6 30 C123 36 119 41 122 44.4 C126 46.6 130 42 130 37 C130 32 132 28.6 135 28 Z
ellipse nerve light: 136 51.6 9 7
circle nerve dark flat x4 3.4,0: 131 51 0.9
circle nerve dark flat x3 3.4,0: 132.6 54 0.9
tube nerve w4: 143 49, 151 45.6, 162 46
tube nerve w4: 129 51, 120 48.6, 108 48
{ pulse 1.6 @122,46.6
circle red open w1: 122 46.6 4
}
text ink "from the side": 46 93 4.2
text ink "from above": 135 93 4.2
= Vertebra: 32 42
= Healthy disc: 24 27.6
= Soft centre: 40 27.6
= Bulging disc: 65 58
= Nerves in the spine: 68 16
= Pinched nerve: 121 48.6
= Healthy nerve: 158 46
= Bony arch: 148 66

@ Blood types | ABO blood groups
about markers on red cells decide safe matches
words antigen, antibody, group A, group B, AB, O
circle red: 22 34 14
circle red: 60 34 14
circle red: 100 34 14
circle red: 138 34 14
circle red dark flat: 22 34 7
circle red dark flat: 60 34 7
circle red dark flat: 100 34 7
circle red dark flat: 138 34 7
poly gold x8 @22,34: 36 31.5, 41 34, 36 36.5
circle blue x8 @60,34: 76 34 2.4
poly gold x4 @100,34: 114 31.5, 119 34, 114 36.5
circle blue x4 @100,34: 110 44 2.4
text ink "A": 22 8 6
text ink "B": 60 8 6
text ink "AB": 100 8 6
text ink "O": 138 8 6
svg blue light: M17 66 L20 64 L22 70 L24 64 L27 66 L23.6 73 L23.6 80 L20.4 80 L20.4 73 Z
svg gold light: M55 66 L58 64 L60 70 L62 64 L65 66 L61.6 73 L61.6 80 L58.4 80 L58.4 73 Z
svg blue light: M126 66 L129 64 L131 70 L133 64 L136 66 L132.6 73 L132.6 80 L129.4 80 L129.4 73 Z
svg gold light: M142 66 L145 64 L147 70 L149 64 L152 66 L148.6 73 L148.6 80 L145.4 80 L145.4 73 Z
text ink "none": 100 72 4.6
= A marker: 12.6 24 left
= B marker: 110 24 right
= Red cell: 12 38 left
= Anti-B antibody: 21 77 left
= Anti-A antibody: 148 77 right
= No markers: 150 27 right

@ Skin wound healing | wound healing stages, scar
about four stages that close a cut in skin
words clot, inflammation, new tissue, scar, healing
step Clot
box fat: 4 68 34 13 1
box flesh light: 4 32 34 37
box skin: 4 25 34 8 1
tube blood w1.2: 5 62, 12 60, 18 57
tube blood w1.2: 37 62, 30 60, 24 57
svg blood: M12 24.6 C17 27 25 27 30 24.6 C27 34 24 46 21 57 C18 46 15 34 12 24.6 Z
curve cream w.5: 14 28, 20 33, 27 30
curve cream w.5: 16 35, 21 38, 25.6 34
curve cream w.5: 18 44, 21 42, 24 43
step Clean up
box fat: 43 68 34 13 1
box flesh light: 43 32 34 37
box skin: 43 25 34 8 1
tube blood w1.2: 44 62, 60 61, 76 62
svg rose light: M51 25 L69 25 C66 34 63 46 60 57 C57 46 54 34 51 25 Z
svg brown dark: M50 25.4 C53 21.6 58 23 60 22 C63 23 67 21.6 70 25.4 C66 29 54 29 50 25.4 Z
circle white: 56.6 33 2.4
circle violet flat: 56.8 33.2 1.1
circle white: 62.6 35.6 2.4
circle violet flat: 62.6 35.8 1.1
circle white: 59.6 42.6 2.4
circle violet flat: 59.4 42.6 1.1
circle white: 60.4 57.4 2
circle violet flat: 60.4 57.4 .9
step New tissue
box fat: 82 68 34 13 1
box flesh light: 82 32 34 37
svg skin: M82 25 L116 25 L116 33 C110 32.6 105 31.4 101.4 29.4 C100 28.6 98 28.6 96.6 29.4 C93 31.4 88 32.6 82 33 Z
svg coral light: M91 27 L107 27 C105 36 102 47 99 57 C96 47 93 36 91 27 Z
tube blood w1.2: 83 62, 99 61, 115 62
tube blood w.9: 97 61, 97 48, 95.4 39, 98 36, 99 46, 99 61
tube blood w.9: 100.6 61, 100.8 46, 101 38, 103.4 38, 102.4 48
svg skin: M82 25 L116 25 L116 33 C110 32.6 105 31.4 101.4 29.4 C100 28.6 98 28.6 96.6 29.4 C93 31.4 88 32.6 82 33 Z
step Scar
box fat: 121 68 34 13 1
box flesh light: 121 32 34 37
tube blood w1.2: 122 62, 138 61, 154 62
svg cream: M132 31 C136 32.4 140 32.4 144 31 C142.6 40 140.6 48 138 56 C135.4 48 133.4 40 132 31 Z
curve flesh dark w.5: 133.6 36, 138 37.4, 142.4 35.6
curve flesh dark w.5: 134.6 41, 138 40, 141.4 41.6
curve flesh dark w.5: 136 46, 138 46.8, 140 45.6
svg skin: M121 25 L130 25 C134 25.4 135 27 138 27 C141 27 142 25.4 146 25 L155 25 L155 33 L121 33 Z
= Blood clot: 21 40
= White cells: 59.6 42.6
= Scab: 66 24.6
= New blood vessels: 97 52
= New skin layer: 99 27
= Scar tissue: 138 50
= Epidermis: 7 29
= Fat layer: 8 75

@ Herd immunity | community immunity, vaccination coverage
about when most are protected, germs cannot travel
words herd immunity, outbreak, vaccinated, protected, transmission
box sky pale: 4 4 74 70 6
box sky pale: 82 4 74 70 6
circle coral x6 12,0: 11 14 4
circle coral x6 12,0: 11 28 4
circle grey light x6 12,0: 11 42 4
circle coral x6 12,0: 11 56 4
circle coral x6 12,0: 11 68 4
circle red: 11 42 4
circle blue x6 12,0: 89 14 4
circle blue x2 12,0: 89 28 4
circle blue x2 12,0: 125 28 4
circle blue x6 12,0: 89 42 4
circle blue x6 12,0: 89 56 4
circle blue x6 12,0: 89 68 4
circle red: 113 28 4
circle grey light: 137 28 4
arrow red w1.2: 16 40, 34 30
arrow red w1.2: 36 30, 58 18
arrow red w1.2: 36 30, 58 54
arrow red w1.2: 16 45, 34 66
line ink w1: 117 24, 121 32
line ink w1: 121 24, 117 32
text ink "few protected": 41 82 4.6
text ink "most protected": 119 82 4.6
= First sick person: 11 42
= Germ spreads: 47 24
= Unprotected: 71 68
= Vaccinated: 89 14
= Chain broken: 119 28
= Shielded non-immune: 137 28

@ Drug receptor | drug at a receptor, agonist antagonist
about a medicine fits a lock on a cell
words receptor, drug, agonist, antagonist, signal, membrane
box cell: 4 56 152 32 4
circle gold x22 7,0: 7 48 3
line gold dark w.8 x22 7,0: 7 51, 7 58
circle gold x22 7,0: 7 66 3
line gold dark w.8 x22 7,0: 7 63, 7 58
svg violet: M20 38 L28 38 L28 46 Q32 52 36 46 L36 38 L44 38 L44 74 L20 74 Z
svg violet: M68 38 L76 38 L76 46 Q80 52 84 46 L84 38 L92 38 L92 74 L68 74 Z
svg violet: M116 38 L124 38 L124 46 Q128 52 132 46 L132 38 L140 38 L140 74 L116 74 Z
ball teal: 80 44 4.6
box coral: 123 38 10 13 5
box coral light: 121 30 14 9 3
{ bob 2
ball teal: 32 24 4.6
arrow ink w1: 32 30, 32 37
}
{ pulse 1.4 @80,80
flow gold fast: 80 74, 80 80, 90 86
flow gold fast: 80 74, 80 80, 70 86
star gold: 80 80 5 8
}
line red w2: 124 76, 132 84
line red w2: 132 76, 124 84
text ink "waiting": 32 10 4.4
text ink "switched on": 80 10 4.4
text ink "blocked": 128 10 4.4
= Cell membrane: 57 66
= Receptor: 24 60
= Drug: 32 24
= Fits and activates: 80 44
= Signal inside cell: 80 80
= Blocker (antagonist): 128 33
= No signal: 128 80

@ Epidemic curve | flattening the curve, outbreak curve
about cases rising and falling, with and without action
words epidemic, peak, cases, distancing, hospital capacity
line ink w1.4: 16 76, 154 76
line ink w1.4: 16 76, 16 8
arrow ink w1.4: 150 76, 156 76
arrow ink w1.4: 16 12, 16 6
svg coral clear: M18 76 Q34 74 42 40 Q50 12 58 12 Q66 12 74 40 Q82 74 98 76 Z
svg blue clear: M18 76 Q44 74 62 56 Q76 46 90 46 Q104 46 118 56 Q134 74 152 76 Z
line red w1.4 dash: 16 40, 154 40
arrow ink w1: 66 18, 84 40
text ink "cases": 26 6 4.4
text ink "time": 144 85 4.4
= No action: 52 16
= High early peak: 58 12
= With distancing: 112 52
= Hospital capacity: 134 40
= First cases: 26 74
= Lower, later peak: 92 46
`;
