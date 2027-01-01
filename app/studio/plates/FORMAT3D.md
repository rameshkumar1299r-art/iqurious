# 3D plates: a real solid from a few lines of text
A plate with a `view` line is a solid. Units are free (the model is fitted to the sheet). x right, y AWAY from the viewer, z up. The viewer stands in front (negative y).

```
@ Bearing in 3D | ball bearing in 3d
about steel balls rolling between two rings        (under 9 words)
words bearing, balls, friction
view 30 20                 turn to the right, look down (degrees). Use 15-40 and 12-30
floor                      soft shadow; only for things that stand on something
cut quarter                quarter | half | top | left | right [x y z]; opens by itself. The quarter removes the front right part
pipe steel shiny alongy: 0 0 0 3 1.2 .5
{ spin10y                  a group shares its words (move, turn, copies)
ball iron x10y @0,0,0: 2.12 .6 0 .37
}
step Name                  shapes after it appear with that stage
= Outer ring: 2.4 0 1.5    label: a point ON or IN the part, on the side facing the viewer
```
## Solids (`kind words: numbers`)
ball x y z r [ry rz] / dome x y z r [height] / box x y z width depth height / cylinder x y z r height [top r] / cone x y z r height / pipe x y z r height wall / ring x y z R thickness [arc degrees] / gear x y z r height teeth / spring x y z r height turns / prism x y z r height sides / pyramid x y z r height sides
(box, cylinder, cone, pipe, gear, prism and pyramid stand ON the point; ball and ring are centred on it)
tube, rod, arrow: points x y z, x y z, ... (tube is a smooth curve, rod is straight) with w.1 for half its thickness
lathe: r z, r z, ... an outline spun round the upright line (vases, bottles, bones, bells); `smooth` rounds it; move with @x,y,z
slab: x y, x y, ... a flat outline made tall.5, lifted up.2; `smooth` rounds it
hull: the solid round any points (crystals, rocks, roofs)
flow: points; small balls travel along it (blood, current, water) / cloud: x y z r count
## Words
Colours as in FORMAT.md, light pale dark, #rrggbb. clear or glass (see-through), glow, shiny, matte, rough (rock, tissue), bands, continents (a ball at 0 0 0 wearing the true map of the Earth).
whole (not cut), hollow (thin skin, no filled cut face), smooth, sharp, closed, round.1 (box edges).
alongx alongy (lay it down), tiltx20 tilty20 turn45. x6 @0,0,0 = six copies round a point (x6y round the y direction); x5 0,1,0 = five copies in a row. mirrorx mirrory.
spin30 spin30y orbit sway6 bob.1 slide.5 pulse beat, fast, slow. @x,y,z is the point to turn about. away 0,0,2 = where it goes when taken apart.
## In a score
`+ Part name` points at it, `+ cut open`, `+ take apart`, `+ turn 180`, `+ together`, `+ hide names`.
## Good models
10-25 lines. True proportions. Build big forms from lathe, slab and tube; then the telling details. Things inside need a cut or a clear shell. Neighbouring parts need different colours.
