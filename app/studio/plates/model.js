export default String.raw`
@ Nephron | kidney filter, renal tubule
about one tiny filter of the kidney, from blood to urine
words nephron, glomerulus, bowman's capsule, loop of henle, collecting duct, urine
tube blood w3.4: 4 22, 16 22, 24 26, 30 28
tube vein w2.6: 30 20, 24 14, 14 12, 4 12
circle cream w.7: 34 25 13
{ @34,24
curve blood w1.9: 28 26, 26 20, 32 16, 36 21, 31 25, 35 30, 41 26, 38 19, 43 21, 42 29, 36 33
}
tube gold w4: 46 27, 54 22, 50 14, 60 10, 66 18, 60 24, 68 28, 76 24, 78 34, 78 74, 82 82, 88 82, 92 74, 92 34, 98 26, 92 18, 100 10, 108 16, 104 24, 114 26, 122 22
tube brass w6: 124 6, 124 60, 122 88
flow white w.5: 46 27, 54 22, 50 14, 60 10, 66 18, 60 24, 68 28, 76 24, 78 34, 78 74, 82 82, 88 82, 92 74, 92 34, 98 26, 92 18, 100 10, 108 16, 104 24, 114 26, 122 22, 124 40, 122 88
flow white w.5: 4 22, 16 22, 24 26, 30 28
= Blood in: 8 22
= Blood out: 8 12
= Glomerulus: 34 24
= Bowman's capsule: 40 35
= First bends: 60 10
= Loop of Henle: 85 82
= Last bends: 100 10
= Collecting duct: 124 50

@ Animal cell | cell parts, organelles
about a cell cut open, with its organelles
words organelle, nucleus, mitochondria, ribosome, golgi, cytoplasm
blob cell: 20 44, 28 18, 56 6, 92 5, 126 14, 142 38, 136 66, 112 84, 72 87, 38 78
blob skin light: 62 44, 66 28, 82 22, 98 30, 100 48, 88 60, 72 58
circle violet light: 82 42 14
dots violet: 82 42 11 40 .5
ball violet dark: 85 40 5
curve w1.3 coral: 57 28, 52 40, 54 54, 62 64, 74 68
curve w1.3 coral: 52 26, 47 40, 49 57, 59 69, 74 73
curve w1.3 coral: 47 26, 42 40, 44 60, 56 74, 72 78
dots ink: 52 48 9 26 .4 20
{ sway 3 x1
ellipse orange: 114 30 10 5.4 -20
curve w.8 cream: 106 34, 108 29, 111 33, 113 27, 116 31, 119 25, 122 28
}
{ sway 3
ellipse orange: 100 74 9 5 12
curve w.8 cream: 93 72, 95 76, 98 71, 101 77, 104 73, 107 77
}
{ bob .6
curve w1.7 gold: 116 50, 122 48, 128 51
curve w1.7 gold: 114 54, 122 52, 130 55
curve w1.7 gold: 115 58, 122 56, 129 59
curve w1.7 gold: 118 62, 122 60, 126 63
ball gold: 133 53 1.4
ball gold: 132 60 1.2
}
ball green drift: 36 34 3.6
ball green drift: 40 66 3
dots grey: 80 46 50 60 .3 34
= Cell membrane: 28 18
= Nucleus: 76 34
= Nucleolus: 85 40
= Mitochondrion: 114 30
= Endoplasmic reticulum: 47 40
= Golgi body: 122 57
= Lysosome: 36 34
= Ribosomes: 50 60

@ Saturn | rings of saturn, cassini division
about the ringed planet, its rings and gap
words saturn, rings, cassini
box night flat: 0 0 160 90 3
dots white: 80 45 76 90 .22 42
{ turn-14 @80,45
wedge sand flat clear: 80 45 1 180 360
svg #C9B48A flat: M18 45 A62 15 0 0 1 142 45 L132 45 A52 11.5 0 0 0 28 45 Z
svg #E3CF9F flat: M30 45 A50 11 0 0 1 130 45 L112 45 A32 6.5 0 0 0 48 45 Z
ball #E3BE80: 80 45 25
svg #C99F62 clear flat: M56 39 Q80 47 104 39 L105 43 Q80 51 55 43 Z
svg #F3DDB0 clear flat: M57 53 Q80 61 103 53 L101 57 Q80 65 59 57 Z
svg #C9B48A flat: M18 45 A62 15 0 0 0 142 45 L132 45 A52 11.5 0 0 1 28 45 Z
svg #E3CF9F flat: M30 45 A50 11 0 0 0 130 45 L112 45 A32 6.5 0 0 1 48 45 Z
}
ball silver: 142 14 2.6
= Outer ring A: 24 63
= Cassini gap: 33 60
= Bright ring B: 48 60
= Cloud bands: 84 40
= Titan, its largest moon: 142 14

@ Jet engine | turbofan, gas turbine
about air in, squeezed, burned and thrown out
words jet engine, turbine, compressor, combustion, thrust
svg steel: M10 14 Q50 6 100 16 L128 26 L128 30 L100 24 Q50 16 12 22 Z
svg steel: M10 76 Q50 84 100 74 L128 64 L128 60 L100 66 Q50 74 12 68 Z
svg silver light: M34 32 Q70 26 104 34 L140 41 L104 40 Q70 34 34 36 Z
svg silver light: M34 58 Q70 64 104 56 L140 49 L104 50 Q70 56 34 54 Z
box iron: 18 43 112 4 1
svg iron: M8 45 Q14 36 22 36 L22 54 Q14 54 8 45 Z
box blue light x2 24,0: 24 23 3 44
box cyan x6 6,0: 40 35 2.2 20
{ blink
flame: 82 34 5
flame: 90 34 5
}
glow fire: 86 45 16
box coral x3 7,0: 102 35 2.4 20
svg iron: M124 41 L146 45 L124 49 Z
flow blue: 2 30, 30 28, 60 25, 100 28, 150 32
flow blue: 2 60, 30 62, 60 65, 100 62, 150 58
flow cyan: 24 40, 60 40, 80 40
flow fire fast: 90 42, 116 41, 152 44
= Fan: 25 28
= Compressor: 58 37
= Burner: 86 42
= Turbine: 110 38
= Shaft: 76 45
= Bypass air: 60 65
= Exhaust: 146 44

@ Flower parts | flower anatomy, stamen, pistil
about a flower cut in half, male and female parts
words flower, petal, stamen, pistil, anther, stigma, ovary, sepal, pollen
tube leaf w4: 80 89, 80 66
blob leaf: 80 80, 96 72, 112 74, 98 82
blob rose light mirror80: 76 60, 50 58, 24 38, 20 18, 40 14, 62 30, 74 48
blob pink mirror80: 77 58, 58 44, 44 18, 54 4, 68 14, 76 38
blob leaf mirror80: 78 64, 62 64, 50 56, 62 56, 76 60
blob leaf light: 80 40, 87 50, 86 60, 80 65, 74 60, 73 50
dots cream: 80 55 4 7 1.2
tube leaf light w2.4: 80 42, 80 18
ellipse gold: 80 16 5 2.6
{ sway 2 @78,60 mirror80
curve cream w1: 77 58, 70 40, 66 22
ellipse gold: 66 20 2.4 4.2 -15
dots orange: 66 20 2 12 .3 3.5
}
= Petal: 48 20
= Anther (makes pollen): 65 20
= Filament: 70 40
= Stigma (catches pollen): 82 16
= Style: 80 30
= Ovary: 84 50
= Ovules: 80 56
= Sepal: 98 61
`;
