/* The words a book uses around an idea when it does not say the idea's name. One row: scene or ready topic :: words.
   seek.js adds them to the names, trigger words, signatures and picture labels it already knows. */
export const CUES = `
graph :: curve function plot axis intercept rises falls steep parabola
riemann :: slice region under curve thin strips add up accumulate rectangles
riemann :: slice thin rectangles region under curve approximate sum width finer
integration :: area under curve accumulate total thin slices
epsilon :: approaches close as we like never reaches defined near gets closer
epsilon :: arbitrarily close tolerance within delta challenge band
tangent :: touches curve slope instant instantaneous rate steepness zoom secant
differentiation :: rate of change instant slope derivative instantaneous
chain rule :: inside function outside composite nested rate multiplied
productrule :: product two functions growing rectangle sides change
maximum and minimum :: peak highest lowest turning point flat derivative zero
optimisation :: largest smallest best cheapest fence cost least material
meanvalue :: average speed at some instant equals somewhere between
fundamental theorem of calculus :: differentiation undoes integration antiderivative accumulates inverse
taylor :: approximate polynomial near point match derivatives more terms better
slopefield :: rate depends on value follow little slopes solution curves
differential equation :: rate of change proportional unknown function solution
series :: infinite sum terms partial sums converge diverge half quarter eighth
fourier :: any periodic signal built from sines frequencies harmonics sum of waves
contour :: level curves map same height hill steepest
surface :: two variables height hill saddle bowl
gradient vector :: steepest ascent uphill direction perpendicular level curves
lagrange multipliers :: constraint touch level curve maximise subject to budget
eigen :: directions only stretched never turned unchanged direction scaled matrix
transform :: matrix moves space grid stretches shears rotates basis vectors land
determinant :: area scaled factor squashed flat volume parallelogram matrix
vectors :: arrow direction magnitude tip tail add components
projection :: shadow closest point perpendicular drop onto line
gaussian elimination :: subtract multiple row eliminate unknown pivot back substitution equations
span :: all combinations reach plane every vector combination
linear independence :: redundant combination of the others none can be written
svd :: rotate stretch rotate any matrix singular values rank
leastsquares :: best line closest errors squared residual minimise data
mainaxes :: principal components direction most variance reduce dimensions
complex numbers :: imaginary square root of minus one plane real part
eulers formula :: exponential imaginary circle cosine sine rotate
proof by induction :: true for one next case follows assume k prove domino
proof by contradiction :: suppose opposite assume false impossible absurd contradiction
venn :: overlap both common belong sets intersection union
truth :: true false and or not implies premise
quantifiers :: for every there exists some all
mapping :: each element paired exactly one onto one-to-one input output
cantor :: infinite list real numbers cannot be listed bigger infinity diagonal
countable infinity :: pair off natural numbers same size infinite even numbers
pigeonhole :: more objects than boxes two must share
euclid :: divide remainder repeat largest number divides both
sieve :: primes cross out multiples remaining
factortree :: primes product unique broken down divide
modular arithmetic :: remainder clock wraps around after twelve
group theory :: symmetries combine undo identity inverse associative operation
bayes :: given positive test probability disease rare prior evidence update belief false positive
bell :: heights cluster around mean standard deviation percent within normally distributed
clt :: averages samples look bell shaped whatever original distribution
law of large numbers :: average settles many trials long run tosses approaches
deviation :: spread how far from mean typical distance squared
confidence :: interval ninety-five percent sample estimate margin error
pvalue :: null hypothesis chance as extreme significant reject evidence
scatter :: correlation relationship two quantities related points cloud
boxplot :: median quartile outlier spread
expected value :: average payoff long run weighted by probability
dice :: roll chance outcome six
chance :: probability branches first then second draw without replacement
arrangements :: how many ways order choose permutations combinations
markov :: tomorrow depends only on today state probability moves
randomwalk :: step left or right at random drunk wander
montecarlo :: random points estimate simulate many times
triangle :: hypotenuse right angle squares sides sum
righttriangle :: hypotenuse opposite adjacent right angle
unitcircle :: angle cosine sine point radius one turn
conic :: cone sliced ellipse parabola hyperbola focus
golden :: divide longer part whole same ratio
fractal :: same pattern smaller scale repeats itself zoom
photoelectric effect :: light frequency threshold ejects electrons metal surface dim bright work function photon
quantumwell :: confined particle box discrete allowed energies levels
uncertainty :: position momentum cannot both be known precisely
tunnelling :: passes through barrier without enough energy
interference :: two slits pattern bright dark fringes overlap waves
blackbody :: hot object glows spectrum temperature colour radiation peak
spectrallines :: electron jumps level emits photon exact colours lines
atom :: nucleus electrons shells orbit protons
fission :: nucleus splits neutron chain reaction uranium
decay :: half-life half of the atoms remaining radioactive time
bindingcurve :: energy per nucleon iron fusion releases
radiationtypes :: alpha beta gamma paper aluminium lead stopped
massenergy :: mass turned into energy speed of light squared
spacetime :: gravity bends curved mass sheet
lengthcontraction :: moving object shorter near light speed
lightclock :: moving clock runs slow tick light bounces mirrors time dilation
blackhole :: not even light escape horizon collapsed star
expansion :: galaxies moving apart space itself stretches redshift
pendulum :: swings back and forth string length period
spring :: stretched pulls back force proportional extension oscillates
projectile :: thrown ball arc horizontal vertical gravity path lands range
freefall :: dropped falls same rate gravity accelerates seconds
incline :: slope ramp slides component weight
forces :: weight normal friction push pull balanced act on
firstlaw :: keeps moving unless force acts rest motion inertia
secondlaw :: force mass acceleration harder push heavier
thirdlaw :: push back equal opposite reaction pair
incline :: rough surfaces resist sliding
circularmotion :: turns circle constantly accelerating toward centre string
collision :: hit bounce stick together momentum before after
impulse :: catch longer time softer force change momentum airbag
workdone :: force through distance energy transferred lift
energyswap :: potential kinetic turns into roller coaster total stays same
lever :: pivot long arm small force lift heavy
torque :: turning effect spanner distance from pivot
spinup :: skater pulls arms in spins faster angular momentum
gyroscope :: spinning wheel resists tipping precesses
orbit :: planet sweeps equal areas equal times ellipse sun moves faster closer
newtoncannon :: fired fast enough falls around the earth never lands
gravitation :: every mass attracts square of distance
tides :: moon pulls ocean bulge twice a day
seasons :: tilted axis summer winter sunlight hemisphere
moon :: phase lit half month new full crescent
float :: displaced water weight pushes up sinks buoyant ship
depthpressure :: deeper more pressure weight of water above
hydraulic :: small piston large piston fluid pressure transmitted
wing :: air faster over lift pressure difference airplane
gas :: molecules collide walls pressure volume temperature container
states :: solid liquid gas particles melt freeze
heatingcurve :: temperature stays constant while melting boiling latent heat
entropy :: disorder spreads never unmixes arrangements more ways
engine :: hot reservoir cold work heat cycle efficiency
conduction :: heat flows metal hot end cold end
carnot :: most efficient engine two temperatures
wave :: crest trough wavelength frequency travels vibration
standingwave :: string fixed ends nodes harmonics guitar
doppler :: siren higher approaches lower moves away source moving
resonance :: pushed natural frequency amplitude grows large
superpose :: waves add cancel overlap
loudness :: decibels intensity sound tenfold
lens :: parallel rays converge meet focal point image
mirror :: reflected image angle incidence
refraction :: bends entering water glass slower medium straw
prism :: white light splits colours
rainbow :: raindrops sunlight colours arc
opticalfibre :: light trapped inside glass bounces along total internal reflection
polariser :: sunglasses filter one direction vibration
circuit :: battery current resistor parallel series share voltage bulb total resistance
capacitorcharge :: stores charge plates fills slowly through resistor
induction :: moving magnet coil current changing magnetic flux
electric field :: charge pushes on another at a distance lines
coulomb :: charges attract repel distance squared
gauss :: flux through closed surface charge enclosed
emwave :: electric magnetic fields oscillate travel light
transistor :: small current controls large switch gate
alternating :: current reverses direction mains fifty times a second
field :: poles attract north south
ph :: acid alkali neutral hydrogen ions
titration :: neutralise burette indicator drop by drop
balancing equations :: same number atoms both sides
atoms :: react produce combine reactants products
energy :: activation barrier reactants products releases heat exothermic
enzyme :: active site substrate speeds up reaction fits
lattice :: ions regular crystal repeating
periodic :: elements table group column similar properties
electrolysis :: current splits electrodes ions
intermolecular forces :: water molecules attract slightly positive slightly negative
molecule :: bonded shape angle atoms
polymer :: long chain repeating units
functional groups :: hydroxyl carbonyl carboxylic amine ester ketone attached benzene ring carbon
oxidation of alcohols :: ethanol oxidised ethanal ethanoic aldehyde acid
esterification :: alcohol carboxylic acid ester water fruity smell
structural isomers :: same formula different arrangement atoms
aromatic compounds :: benzene ring delocalised electrons six carbons
nucleophilic substitution :: attacks carbon leaving group halide
markovnikovs rule :: hydrogen adds carbon more hydrogens carbocation
amino acids :: protein building blocks amine side chain
fatty acids :: fats saturated double bond kink oil
monosaccharides :: sugar glucose fructose ring
skeletal formula :: molecule carbon chain organic drug structure ring
mitosis :: chromosomes line up middle pulled apart two identical daughter cells divides
meiosis :: four cells half chromosomes crossing over eggs sperm
cell :: nucleus membrane organelle mitochondria cytoplasm
membrane :: lipid bilayer pump channel crosses
dna :: double helix base pairs strands genetic code
protein :: transcribed translated ribosome messenger codon amino folds
punnett :: alleles dominant recessive offspring inherit parents pea
pedigree :: family inherited generations son daughter
selection :: survive reproduce better adapted offspring variation environment
cladogram :: common ancestor branched descended species related
heart :: blood atrium ventricle pumped lungs valve
lungs :: breathe oxygen alveoli diaphragm
eye :: retina lens pupil light focused
ear :: eardrum cochlea vibrations hear
brain :: cortex memory hippocampus lobes
neuron :: signal axon dendrite synapse fires
actionpotential :: sodium potassium rush voltage spike threshold nerve
nephron :: kidney filter urine
homeostasis :: body keeps steady temperature sweat feedback insulin
immune :: antibodies virus infection white blood cells vaccine
phage :: virus injects bacteria copies burst
leaf :: photosynthesis chlorophyll sunlight carbon dioxide sugar
foodchain :: eaten energy lost each level producers consumers
predatorprey :: foxes rabbits population rises falls cycles
epidemic :: infected spreads each person recover
sarcomere :: muscle contracts filaments slide
pcr :: copies dna heating cooling doubles
plates :: oceanic crust sinks beneath continent subduction volcano earthquake
volcano :: magma erupts lava ash
strata :: layers rock oldest bottom fossils
rockcycle :: igneous sedimentary metamorphic melted buried
watercycle :: evaporates condenses rain rivers sea
carboncycle :: carbon atmosphere ocean forests fossil fuels
greenhouse :: traps heat carbon dioxide warming infrared
front :: warm air cold air meets rises rain
hurricane :: warm ocean spinning storm eye
coriolis :: earth rotates winds curve deflected
river :: meander erosion bend delta source mouth
glacier :: ice carved valley slowly flows
stack :: last pushed first popped function calls unwind reverse
queue :: first come first served waiting line
hashtable :: key turned into index collisions chained bucket lookup
bintree :: smaller left larger right node children
heap :: priority largest on top parent
linked list :: each node points to the next
search :: halve sorted middle discard half
sort :: compare neighbours swap order smallest
mergesort :: split half sort each combine sorted halves
bigo :: running time grows input size doubles steps
hanoi :: discs move peg spare smaller larger
recursion :: calls itself smaller problem base case
dptable :: subproblems stored reused overlapping table
dijkstra :: nearest unvisited node shortest path distance
toposort :: must come before dependencies order tasks
maxflow :: pipes capacity bottleneck source sink
tour :: visit every city once shortest route
network :: computers connected packets nodes
exchange :: client server request reply message sends
keyexchange :: shared secret public agree eavesdropper
rsa :: public private key encrypt primes multiply factor
cipher :: shift letters secret message
blockchain :: block contains hash of previous tampering ledger
bits :: ones zeros binary byte
floatbits :: exponent mantissa rounding decimal cannot stored exactly
gates :: input output and or not logic circuit
cpu :: fetch decode execute instruction register
cache :: recently used fast memory close by hit miss
memory :: address stored variable points
racecondition :: two threads same time overwrite lock
turing :: tape head reads writes state
dfa :: state machine transitions accepts string
halting problem :: no program can decide whether every program stops
p vs np :: easy to check hard to solve
huffman :: frequent symbols shorter codes
hammingcode :: detect correct flipped bit parity
neural :: layers weights neurons output learn
descent :: downhill slope loss step minimum learning rate
backpropagation :: error passed backwards weights adjusted
attention :: words look at each other context transformer
overfit :: memorises training fails new data
kmeans :: clusters nearest centre group similar
decisiontree :: yes no question split
learnbytrial :: reward action agent tries
market :: price rises producers sell more buyers less balance equilibrium demand supply
tax :: buyers pay sellers receive wedge government burden
monopoly :: single seller no competition sets price
indifference :: consumer budget equally happy combinations goods
comparative advantage :: trade specialise opportunity cost gives up
commons :: shared pasture everyone overuses each herdsman
game :: suspect confess whatever the other does both worse off rivals players
gini :: income inequality richest share
solow :: capital growth saving output worker
ledger :: debit credit account entries
balancesheet :: assets liabilities owner equity
waterfall :: revenue minus costs profit

compound :: interest on interest grows savings years
talk :: asks answers replies said dialogue argues
quote :: wrote famous words
argument :: therefore premises conclusion follows because all men mortal
cave :: prisoners shadows wall chained fire
thought :: imagine suppose trolley experiment
spectrum :: between two extremes views
timeline :: century year later began ended war reign
battle :: army troops attacked flank cavalry
pillars :: branches power separated parliament judges
election :: votes seats candidate majority
cast :: characters brother married rival
storyarc :: rising action climax hero tension resolution
sentence :: subject verb object noun clause grammar
word :: prefix suffix root meaning latin greek
music :: note scale chord melody
perspective :: vanishing point parallel lines meet painting depth
iceberg :: hidden beneath surface visible small part
ladder :: levels needs basic before higher
cycle :: again returns to start repeats
domino :: one event triggers the next
compare :: whereas unlike difference on the other hand
scales :: weigh advantages disadvantages
logistic :: population levels off carrying capacity limited resources grows quickly at first largest number support crowded
aggregate demand :: households spend less spending falls confidence short run output prices sticky lay off workers
ad-as model :: shock recession prices adjust long run normal output returns
shift :: curve moves left right new equilibrium initial old demand supply
taylor rule :: fed raises rate inflation above target output gap percentage point responds real federal funds
is-lm model :: government purchases income interest rate crowds out investment goods market money market
phillips curve :: fewer people out of work unemployment accept faster rising prices inflation tradeoff
bank run :: depositors queue withdraw savings panic rush worried bank fails
externality :: pay for smoke pollution neighbours harm others cost not paid factory third party
rank :: pivots independent columns number of pivots nonzero rows
null space :: solutions of ax equal to zero special solutions free variables plane through origin
determinant :: stretches area volume zero when no inverse single number invertible singular
gram-schmidt :: subtract component projection along earlier vectors perpendicular orthonormal directions
eigen :: multiplied by a direction does not change stay on same line exceptional vectors stretched
svd :: rotation stretch rotation any matrix split singular
newton's method :: guess next guess tangent lands on axis root closer iterate
intermediate value theorem :: continuous starts below ends above must cross somewhere
integration by parts :: product rule backwards hard integral easier u dv
curl :: paddle wheel spin fluid rotate whirl circulation
correlation :: tend taller heavier points scatter not exactly on a line related
hypothesis test :: if coin were fair extreme result happen by chance reject significance times in a hundred
equivalence relation :: reflexive symmetric transitive splits classes groups same
pigeonhole :: two must share more than boxes people birthday month at least
binary search :: middle half throw away sorted dictionary page
overfitting :: remembers memorises training examples badly on new ones noise generalise
collision :: skaters push apart total momentum stays before after lighter heavier
frictioncurve :: grip block slide steep rough surface resist start moving
torque :: door hinge far push turn wrench spanner twist
entropy :: never separates by itself stirred mixed disorder spread out milk coffee
uncertainty principle :: exactly know where position less fast momentum electron spread
natural selection :: moths darker eaten survive offspring generation trait predators
lattice :: hands over transfer outer electron sodium chlorine opposite charges hold together
newtonsmethod :: tangent line crosses axis better guess repeat converge root
bisection :: halve interval sign change midpoint root bracket narrower
strips :: trapezoid trapezoids parabolas numerical approximate area error estimate
discontinuity :: break gap jump hole undefined left and right limits disagree
eulermethod :: small step follow slope approximate solution numerically differential equation step size
phaseplane :: trajectories equilibrium stable unstable spiral saddle system two equations
bifurcation :: chaos chaotic logistic population doubling sensitive initial conditions unpredictable
gridwarp :: jacobian change of variables transformation tiny square stretched area scale
coordinates3d :: spherical cylindrical coordinates angle distance radius height three dimensions
interpolate :: polynomial passing through points fit exactly spline smooth between data
hasse :: partial order divides subset ordering comparable lattice elements
sameclass :: equivalent remainder modulo classes partition grouped together
factormatrix :: factor lower upper triangular orthogonal diagonal product of matrices elimination
partialfractions :: rational function split into simpler fractions denominators factors integrate
inclusion :: counted twice subtract overlap both add either survey
coupled :: two masses springs oscillate normal modes together opposite energy passes
leastaction :: path action kinetic minus potential lagrangian stationary nature chooses
foucault :: earth rotates pendulum plane swing turns latitude day
interferometer :: beam split arms recombine fringes michelson path difference mirror
halleffect :: charge carriers pushed sideways magnetic field voltage across strip conductor
wheatstone :: bridge balanced unknown resistance galvanometer no current ratio
bankedcurve :: road tilted bend car racetrack turn without friction
thermalexpansion :: heated metal longer gaps rails bridges joints warm expands
gasprocess :: isothermal adiabatic compressed expand temperature constant no heat enters piston
nucleardecay :: unstable nucleus emits helium electron radioactive uranium radiation
bandgap :: semiconductor insulator conductor valence conduction electrons jump silicon
entangled :: particles measured far apart instantly correlated quantum spooky
gametree :: opponent best move minimise maximise chess look ahead prune
segmenttree :: range query sum update logarithmic interval nodes
merkletree :: hash of hashes tamper block root verify record
roc :: true positive false positive threshold classifier trade cut-off sensitivity
unrolled :: recurrent network sequence hidden state memory previous word sentence
evolve :: genetic algorithm mutation crossover fitness population generation solutions
mapfilter :: apply function each element list keep satisfy combine functional
philosophers :: deadlock fork eat wait circular resource processes stuck
sharding :: partition data across machines servers key hash scale database
bufferoverflow :: input longer than space overwrite memory return address attacker
congestion :: packets lost sender window slows network rate halves
dropout :: randomly switch off neurons training network prevents relying
simultaneity :: events same time observer moving train lightning frames relative
turbulence :: smooth flow chaotic eddies swirls reynolds viscosity speed
capillary :: thin tube liquid rises climbs surface tension narrow paper towel
mapcolour :: map countries neighbours share border different colours four enough
lebesgue :: measure horizontal layers values range instead of domain integral
fftnet :: fourier transform faster halves even odd recursive signal samples
onepiece :: connected space separated disjoint open sets path joined
kfold :: hold out folds train on the rest average score validation
pairsgrid :: ordered pairs first from second from product of sets
matching :: assign workers jobs pair vertices two sides maximum
greatcircle :: shortest route sphere aeroplane flight earth surface straight
pushdown :: context-free balanced brackets nested pile grammar recognise
osculate :: curvature circle radius bend sharply curve best fitting
orbital :: electron cloud shape probability region atom dumbbell shells
galton :: balls pegs bounce left or right pile up bell
maze :: find the way out walls backtrack dead end path
convolution :: slide window over image filter overlap multiply add
climate :: average temperature carbon dioxide warming decades greenhouse
crossroads :: choice dilemma decide between two paths moral
illusion :: eye fooled looks longer same length perception brain
mountain :: peaks ridge valley snow range folded crust
rocket :: launch thrust exhaust gases stage lift off burn fuel
atmosphere :: troposphere stratosphere ozone air thins altitude layers
galaxy :: spiral arms billions of stars milky way dust centre
telescope :: distant stars mirror collects light astronomer observed heavens
flower :: petals stamen pistil pollen bees pollination seed
group :: closed identity inverse operation combine elements associative
tsunami :: undersea earthquake wave shallow coast grows taller
linprog :: maximise profit subject to constraints corner feasible region
distribution :: probability spread density outcomes likely values shape
embedding :: words as vectors similar meanings close together king queen
queueing :: arrivals waiting time server busy checkout nearly full
parsetree :: sentence grammar noun phrase verb phrase expression structure
traffic :: cars jam brake wave road slows for no reason
life :: cells live die neighbours grid simple rules patterns emerge
flock :: birds steer together align neighbours fish school emergent
lorenz :: butterfly weather tiny difference unpredictable attractor chaos
doublependulum :: two rods swinging chaotic unpredictable start
retrograde :: planet appears to move backwards against stars overtakes mars
pagerank :: important pages links pointing search engine votes random surfer
knot :: loop rope crossing untangle cannot undo
laser :: photons in step stimulated emission mirrors coherent beam
modulation :: radio carrier wave amplitude frequency broadcast signal
reactor :: neutrons split uranium chain reaction control rods fission power
dam :: water stored falls turbine electricity reservoir hydroelectric river
steamengine :: boiler steam pushes piston industrial revolution watt coal
refrigerator :: pump heat out coolant compressor cold inside
camera :: lens film sensor aperture shutter image upside down
sundial :: shadow tells hour sun moves across sky
convection :: warm fluid rises cool sinks circulates boiling pot mantle
windturbine :: blades wind spins generator renewable
solarpanel :: sunlight knocks electrons photovoltaic cell electricity
dune :: sand wind desert crest drifts
tornado :: funnel spinning column of air thunderstorm supercell
trebuchet :: siege castle counterweight hurls stone medieval
comet :: icy tail streams away from sun long orbit
magnetosphere :: solar wind earth magnetic field aurora deflects particles
gps :: satellites timing signals position distance receiver where you are
echo :: sound bounces back bat sonar depth delay
milankovitch :: ice ages orbit tilt wobble slow cycles
microscope :: tiny cells magnified lenses hooke specimen
printingpress :: gutenberg movable type books spread pamphlets reformation
mri :: strong magnet hospital scan protons body slices
implicit :: equation relates x and y curve not a function
fraction :: part of whole equal pieces numerator denominator half quarter
ratio :: for every compared share proportion mix parts
column :: carry borrow add digits written method units tens
hops :: number line jump forward back count on
terms :: next number in the pattern difference each time rule
pascaltriangle :: each number sum of the two above binomial coefficients choose
angle :: degrees turn between two lines acute obtuse
polygon :: sides corners regular shape interior angles hexagon
functionmachine :: input goes in rule output comes out
histogram :: how many fall in each range frequency bins data
emspectrum :: radio microwaves infrared visible ultraviolet x-rays gamma wavelength
volumeof :: how much space fills cylinder cone sphere base height
placevalue :: digit worth ten times hundreds tens ones
powers :: multiplied by itself exponent grows repeated
areamodel :: multiply split rectangle expand brackets parts
matmul :: rows times columns product of matrices entries
transversal :: parallel lines crossed equal angles alternate corresponding
moveshape :: reflect rotate translate slide flip turn image
symmetry :: mirror line folds onto itself looks the same after turning
slidingladder :: related rates ladder wall sliding down foot
manifold :: looks flat close up curved surface chart local
balancepoint :: centre of mass balances average position weight
rollingrace :: hoop disc sphere roll down slope moment of inertia faster
damped :: oscillation dies away shock absorber friction amplitude shrinks
standardmodel :: quarks leptons bosons elementary particles forces carriers
gravitationalwave :: ripples in spacetime merging black holes detector stretch
pvgraph :: pressure volume work done by gas path area loop
superconductor :: zero resistance below critical temperature levitate magnet
twoscomplement :: negative numbers in binary invert add one signed
hexgroup :: hexadecimal four bits base sixteen digits
textcodes :: letters stored as numbers ascii unicode character
rgbmix :: red green blue light screen colour mix
paritycheck :: detect error extra bit transmitted flipped odd even
runlength :: repeated values stored as count shorter compress
kmap :: simplify boolean expression group ones circuit minimise
trie :: prefix words share letters autocomplete dictionary
levelledtree :: balanced rotate height search tree avl
queens :: chessboard none attack backtracking place
relaxtable :: shortest distances negative edges updated round after round
graphtable :: adjacency vertices edges stored matrix list
knn :: nearest neighbours vote classify similar
widestroad :: support vector margin separates two classes boundary
confusionmatrix :: true false positives negatives accuracy precision recall predicted
targets :: accurate precise bias variance close together off centre
forestvote :: many decision trees vote random ensemble
beziercurve :: control points smooth curve font drawing design
raytrace :: rays bounce scene realistic reflections shadows pixel
roundrobin :: scheduler each process time slice takes turns
raidarray :: disks mirrored redundancy one fails data survives
subnet :: address network part host part mask bits
garbagecollection :: memory no longer reachable freed automatically mark sweep
classobject :: blueprint instances attributes methods object oriented
erdiagram :: entities relationships customer orders database design one to many
normalforms :: duplicate data split tables redundancy update anomaly
anglesum :: angles of a triangle straight line add up to 180
circletheorem :: angle at the centre twice circumference chord semicircle
congruent :: same size and shape triangles sides match
diagonal :: cantor uncountable list of real numbers new number not on list
konigsberg :: seven bridges cross each once euler degree vertices walk
stresscurve :: stretch metal yields breaks elastic plastic strain load
pipeflow :: narrow pipe faster lower pressure fluid continuity
spinsplit :: silver atoms beam splits in two quantised spin
twocharges :: like charges repel opposite attract electric force distance
coilandplates :: energy sloshes between capacitor and inductor oscillate
arrayboxes :: elements side by side index memory constant time access
chainboxes :: each node stores address of next node insert without shifting
binaryadd :: carry bits adder ones and zeros sum
btree :: database index many keys per node few disk reads
redblack :: self-balancing colour rules rotate search tree
countingsort :: tally how many of each value no comparisons
signedmessage :: private key signs public key checks authentic tampered
samplewave :: measure sound thousands of times a second digital analogue
pixelgrid :: image made of tiny squares resolution
processstates :: ready running blocked operating system scheduler waiting
fibtable :: remember answers subproblems avoid recomputing memo
skinarea :: area of outside faces unfold wrap box
arclength :: length along curve small straight pieces
lineintegral :: work along a path field add up push
columnsum :: double integral volume under surface
multiples :: times table common multiple count in
coilcircuit :: current builds slowly inductor opposes change
hamilton :: visits every vertex once tour
powerrate :: energy per second watts joules machine works faster
compton :: photon hits electron loses energy longer wavelength scattered
bragg :: x-rays crystal planes reflect spacing diffraction
newtonscradle :: balls collide swing one out momentum passes
feynman :: particles exchange photon interaction diagram vertex
worldlines :: spacetime path light cone event observer
boltzmann :: molecules range of speeds temperature few very fast
lechatelier :: equilibrium shifts pressure concentration added opposes change
isotopes :: same protons different neutrons mass number
beamload :: beam shear bending moment load support cantilever span deflection
bode :: gain phase decibels frequency response margin crossover
nyquist :: nyquist encircle loop stability contour
polezero :: poles zeros half-plane stable settles
rootlocus :: locus gain poles wander closed-loop
pid :: controller proportional integral derivative overshoot setpoint tuning
blockdiagram :: feedback controller plant sensor loop
linkage :: crank rocker coupler four-bar linkage
camfollower :: cam follower lift dwell
buckling :: column buckles slender compressive
fatigue :: cycles crack repeated stress endurance
creep :: creep hot slowly stretches rupture
ironcarbon :: austenite pearlite ferrite cementite carbon steel
mohr :: mohr principal stresses shear plane
boundarylayer :: laminar turbulent wall viscous plate
heatexchanger :: exchanger counterflow parallel hot cold tube
hydraulicjump :: jump supercritical subcritical spillway
pumpcurve :: pump head flow operating
smithchart :: impedance reflection matching coefficient
quadrants :: strengths weaknesses opportunities threats swot quadrant
controlchart :: limits sigma variation control process
pareto :: causes defects vital few eighty percent
fishbone :: root causes problem people machines
kanban :: cards board progress backlog
eoq :: inventory holding ordering stock reorder
doseresponse :: dose potency efficacy toxic response
druglevel :: dose plasma concentration steady-state half-life therapeutic
kaplanmeier :: survival censored patients median
forestplot :: meta-analysis studies pooled confidence
screening :: sensitivity specificity false positives cutoff
hypnogram :: sleep rem deep stages
synapse :: neurotransmitter vesicles cleft receptors presynaptic postsynaptic
vowelchart :: vowels tongue front back articulated
rhymescheme :: rhyme stanza quatrain couplet sonnet
gascycle :: compression combustion expansion exhaust otto diesel
shiftregister :: flip-flops serial shift clock bits
amplifier :: amplifier gain transistor clipping
transmissionline :: impedance line reflected load pulse
circleoffifths :: fifths keys sharps flats minor
drumgrid :: beat rhythm syncopation bar
nested :: subset contained belongs every
fluview :: exposed odds risk unexposed
electronboxes :: configuration shells spin orbitals filled aufbau
molecount :: moles avogadro grams particles amount of substance
chisquare :: observed expected counts dice categories fit
anova :: compare several group means differ between within
coprimes :: totient no common factor remainders relatively prime
opencover :: compact finitely many open sets cover
residues :: contour integral poles complex plane around
pipeline :: instructions overlap stages processor clock hazard
bloomfilter :: possibly in set definitely not bits hashes membership
unionfind :: merge groups same component joined root
lrucache :: least recently used thrown out keep recent
mapreduce :: huge data split across machines combine counts
quorum :: majority of servers agree replicas vote
squeezenet :: autoencoder compress reconstruct bottleneck
denoise :: noise removed step by step generates image diffusion model
ppf :: guns butter trade-off maximum possible output opportunity cost economy
welfare :: surplus buyers sellers tax deadweight loss gain
keynes :: spending aggregate demand recession government multiplier output
lending :: banks lend deposits reserves money created
circularflow :: households firms wages spending goods income
businesscycle :: boom recession recovery growth economy ups downs
basket :: price level inflation cost of living prices rise typical family buys
quantitymoney :: money supply velocity printing money prices rise inflation faster than output
jobs :: unemployed workers lose find jobs rate steady
diminishing :: extra worker adds less output marginal product fixed
costs :: average total marginal fixed variable firm output
presentvalue :: worth today future payment interest discount
lifecycle :: save working years retire spend savings
yieldcurve :: bonds long short interest rates maturity recession
elasticity :: responsive quantity demanded price rise substitutes buyers cut
bifurcation :: tiny change start wildly different later
solar eclipse :: moon passes between us and sun shadow races across ground
subduction :: slab of crust slides beneath another melts volcanoes trench
separation of powers :: legislature makes laws executive carries out judiciary judges check each other
carnot :: hot cold body heat into work engine efficiency limit
trolley problem :: pull the lever killing one person save five utilitarian duty
sonata form :: themes keys developed return home key movement exposition
citymodel :: city rings zones centre factories suburbs commuters grows outward
centralplace :: villages towns market hexagons goods travel threshold range
gravitymodel :: two cities pull trips population distance between
climategraph :: monthly rainfall temperature average year wettest month station
weathermap :: isobars low pressure high winds circulate depression anticyclone front
monsoon :: summer winds sea land rain reverse season
latlong :: position north south equator Greenwich degrees globe
timezones :: hours ahead behind clock longitude sun noon
volcanotypes :: runny sticky lava ash cone erupts shield
foldmountain :: rock layers squeezed crumple collision anticline syncline
topoprofile :: contour map height steep gentle hill slope
oxbow :: river bend cut off neck loop lake meander
waterfallformation :: hard rock soft rock undercut plunge pool gorge retreat
floodplain :: river overflows silt banks levee
drainagebasin :: tributaries streams join river watershed divide
artesian :: aquifer clay rain hills well rises pump
arches :: stones wedge keystone load push sideways span
orders :: columns capital scroll leaves temple doric ionic corinthian
exposure :: aperture shutter sensor light brighter darker photograph
depthoffield :: focus blurred background sharp aperture lens portrait
threepoint :: lighting key fill back lamp face shadow film
rule180 :: camera side actors screen direction line cut
faceproportions :: eyes halfway nose mouth head draw portrait
bodyproportions :: heads tall figure draw navel hips
tonesphere :: highlight shadow light falls round shading reflected
guitarchord :: strings frets fingers strum
gerrymander :: district boundaries voters drawn party seats
votesandseats :: share votes seats party winner constituency proportional
forgettingcurve :: remember forget days review learned memory fades
conformity :: group wrong answer lines participants agreed Asch
panopticon :: tower cells prisoners watched guard surveillance Foucault Bentham
trench :: soldiers mud parapet wire dugout front war
simplemachines :: lever pulley wedge screw ramp effort load force
replicationfork :: strands unwind helicase polymerase copied leading lagging fragments
vowelchart :: tongue mouth vowels high low front back
serif :: letters typeface strokes feet baseline
pointillism :: dots pure colour paint eye blends distance
jetstream :: fast winds high altitude polar bends weather
`;
