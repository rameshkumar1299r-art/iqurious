export default String.raw`
@ Earth in 3D | earth layers in 3d, inside of the earth in 3d
about the layers of the Earth, cut open
words crust, mantle, outer core, inner core
view 32 20
cut quarter
ball sea continents: 0 0 0 3
ball orange dark: 0 0 0 2.86
ball coral light: 0 0 0 2.3
ball gold: 0 0 0 1.62
ball yellow light whole glow: 0 0 0 .6
= Crust: -1.5 -2 1.66
= Upper mantle: 0 -2.55 .6
= Lower mantle: 1.95 0 .3
= Outer core: 0 -1.15 -.4
= Inner core: .3 -.4 .3

@ Bearing in 3D | ball bearing in 3d
about steel balls rolling between two rings
words bearing, friction, race, cage
view 28 34
floor
pipe steel shiny alongy: 0 0 0 3 1.2 .5
{ spin24y
pipe silver shiny alongy: 0 0 0 1.75 1.2 .5
}
{ spin10y
ball iron shiny x10y @0,0,0 alongy: 2.12 .6 0 .37
ring brass alongy: 0 .28 0 2.12 .07
ring brass alongy: 0 .92 0 2.12 .07
}
= Outer ring: 2.4 0 1.5
= Inner ring: -1.2 0 .95
= Ball: 2.12 .5 0
= Cage: -1.5 .28 -1.5

@ Water molecule in 3D | h2o in 3d
about two hydrogens held at 104.5 degrees
words water, molecule, oxygen, hydrogen, bond angle
view 20 14
ball red shiny: 0 0 0 1.05
ball white shiny: 1.52 0 -1.18 .66
ball white shiny: -1.52 0 -1.18 .66
rod grey w.16: 0 0 0, 1.52 0 -1.18
rod grey w.16: 0 0 0, -1.52 0 -1.18
cloud blue w.03: 0 0 .55 1.25 60
= Oxygen: 0 -.9 .4
= Hydrogen: 1.6 -.5 -1.2
= Shared electrons: -.95 0 -.74
= Extra electrons: .3 -.2 1.5

@ Salt crystal in 3D | sodium chloride in 3d, ionic crystal in 3d
about sodium and chloride ions taking turns in a cube
words ionic, lattice, sodium, chloride, salt
view 28 20
rod grey w.05 x3 0,1.4,0: -1.4 -1.4 -1.4, 1.4 -1.4 -1.4
rod grey w.05 x3 0,1.4,0: -1.4 -1.4 0, 1.4 -1.4 0
rod grey w.05 x3 0,1.4,0: -1.4 -1.4 1.4, 1.4 -1.4 1.4
rod grey w.05 x3 1.4,0,0: -1.4 -1.4 -1.4, -1.4 1.4 -1.4
rod grey w.05 x3 1.4,0,0: -1.4 -1.4 0, -1.4 1.4 0
rod grey w.05 x3 1.4,0,0: -1.4 -1.4 1.4, -1.4 1.4 1.4
rod grey w.05 x3 1.4,0,0: -1.4 -1.4 -1.4, -1.4 -1.4 1.4
rod grey w.05 x3 1.4,0,0: -1.4 0 -1.4, -1.4 0 1.4
rod grey w.05 x3 1.4,0,0: -1.4 1.4 -1.4, -1.4 1.4 1.4
{ x3 0,1.4,0
}
ball green x2 2.8,0,0: -1.4 -1.4 -1.4 .56
ball green x2 2.8,0,0: -1.4 -1.4 1.4 .56
ball green x2 2.8,0,0: -1.4 1.4 -1.4 .56
ball green x2 2.8,0,0: -1.4 1.4 1.4 .56
ball green x2 0,0,2.8: 0 0 -1.4 .56
ball green x2 0,2.8,0: 0 -1.4 0 .56
ball green x2 2.8,0,0: -1.4 0 0 .56
ball violet light: 0 0 0 .34
ball violet light x2 0,0,2.8: 0 -1.4 -1.4 .34
ball violet light x2 0,0,2.8: 0 1.4 -1.4 .34
ball violet light x2 2.8,0,0: -1.4 0 -1.4 .34
ball violet light x2 2.8,0,0: -1.4 0 1.4 .34
ball violet light x2 2.8,0,0: -1.4 -1.4 0 .34
ball violet light x2 2.8,0,0: -1.4 1.4 0 .34
= Chloride ion: 0 -1.9 0
= Sodium ion: 0 -1.7 1.4
= Bond: .7 -1.4 -1.4

@ Electric motor in 3D | dc motor in 3d
about a coil that turns between two magnets
words motor, commutator, brush, coil, magnet, armature
view 30 24
floor
box red round.2: -2.7 0 -1.3 1 2.4 2.6
box blue round.2: 2.7 0 -1.3 1 2.4 2.6
{ spin60y
rod copper shiny w.12: -1.5 -1.3 0, -1.5 1.3 0, 1.5 1.3 0, 1.5 -1.3 0, .16 -1.3 0, .16 -2 0
rod copper shiny w.12: -1.5 -1.3 0, -.16 -1.3 0, -.16 -2 0
cylinder steel shiny alongy: 0 -3.2 0 .13 5.6
pipe brass shiny alongy: 0 -2.6 0 .42 .7 .2
}
box iron: .72 -2.25 -.16 .5 .3 .3
box iron: -.72 -2.25 -.16 .5 .3 .3
tube red w.07: .95 -2.25 0, 1.8 -2.5 -.1, 2.4 -3 -1.3
tube ink w.07: -.95 -2.25 0, -1.8 -2.5 -.1, -2.4 -3 -1.3
= North pole: -2.6 -1.2 .8
= South pole: 3.1 -1.2 .6
= Coil: 1.4 -1.3 0
= Commutator: 0 -2.6 .4 top
= Brush: .8 -2.4 -.1
= Shaft: 0 -3.1 .1

@ Volcano in 3D | volcano inside in 3d
about a volcano cut in half, from chamber to crater
words magma, crater, vent, lava, chamber
view 24 20
cut half
lathe rock rough: 3.9 -2.2, 3.9 0, 2.6 .5, 1.5 1.5, .75 2.7, .5 2.75, .34 2.4
lathe brown: 3 -.02, 2 .56, 1.15 1.5, .6 2.4, .3 2.36
lathe fire whole smooth: .1 -2, 1.2 -1.75, 1.25 -1.3, .4 -.95, .16 -.5, .15 1.5, .3 2.42
cloud grey light w.12 slow: 0 0 3.6 .75 70
= Ash cloud: .3 0 3.7
= Crater: -.4 .1 2.7
= Vent: 0 -.1 .8
= Magma chamber: .3 -1 -1.5
= Old ash and lava: 1.3 0 1
= Rock: 2.8 0 -1

@ Battery in 3D | aa battery in 3d, dry cell in 3d
about an alkaline cell cut open along its length
words battery, anode, cathode, separator, electrolyte
view 26 16
cut quarter
cylinder steel shiny: 0 0 -2.6 1.25 5.2
cylinder iron dark: 0 0 -2.45 1.14 4.8
cylinder white: 0 0 -2.4 .78 4.6
cylinder blue light: 0 0 -2.3 .68 4.4
cylinder brass shiny whole: 0 0 -2.6 .13 4.3
cylinder steel shiny: 0 0 2.6 .42 .3
= Positive end: -.1 .2 2.85
= Steel can: -.8 -.95 .8
= Cathode: 0 -.95 -.6
= Separator: .73 0 .3
= Anode paste: .45 0 1
= Collector pin: .08 -.08 -.4

@ Slice of a cone in 3D | conic sections in 3d, conic section in 3d
about a tilted plane that cuts a cone in an ellipse
words conic, ellipse, cone, plane, parabola, hyperbola
view 28 24
cone blue clear: 0 0 -2.6 2 5.2
box gold clear tiltx24 round.1: 0 0 -.4 4.2 4.2 .04
tube red closed glow w.05: 1.15 0 -0.4, 1.17 -0.31 -0.54, 1.09 -0.63 -0.68, 0.93 -0.93 -0.81, 0.68 -1.17 -0.92, 0.36 -1.34 -0.99, 0 -1.39 -1.02, -0.36 -1.34 -0.99, -0.68 -1.17 -0.92, -0.93 -0.93 -0.81, -1.09 -0.63 -0.68, -1.17 -0.31 -0.54, -1.15 0 -0.4, -1.07 0.29 -0.27, -0.92 0.53 -0.16, -0.73 0.73 -0.08, -0.5 0.87 -0.01, -0.26 0.96 0.03, 0 0.99 0.04, 0.26 0.96 0.03, 0.5 0.87 -0.01, 0.73 0.73 -0.08, 0.92 0.53 -0.16, 1.07 0.29 -0.27
= Cone: -.35 -.35 1.6
= Plane: 1.8 -1.3 -.96
= Ellipse: -0.36 -1.34 -0.99
`;
