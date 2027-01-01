/* Exact names of things people learn, each with the line that draws it best. A small model may write only "chain rule" or "Kirchhoff's laws".
   One row: name, other name :: scene line + detail && = formula. The formula steps aside when the board already has maths of its own. */
import { molName } from './chemnames.js';
const T = `
photoelectric effect, work function, photon energy, threshold frequency :: photoelectric sodium
compton effect, compton scattering :: compton 90
x-ray diffraction, bragg's law, bragg law, braggs law, x-ray crystallography, crystal diffraction :: bragg 30
newton's cradle, newtons cradle :: newtonscradle 5 1
static friction, kinetic friction, static and kinetic friction, coefficient of friction, sliding friction :: frictioncurve 100 0.5 0.35 && = f \\le \\mu_s N
feynman diagram, feynman diagrams, virtual photon, electron repulsion :: feynman repel
electron positron annihilation, annihilation :: feynman annihilate
twin paradox, spacetime diagram, minkowski diagram, world line, worldlines :: worldlines 0.8 10
nuclear fusion, hydrogen fusion :: fission fusion
dark matter, dark energy, what the universe is made of, composition of the universe :: pie Dark energy 68 | Dark matter 27 | Ordinary matter 5
cosmic microwave background, cmb, relic radiation :: flow Hot fog -> 380,000 years: atoms form -> Light runs free -> Today: a 2.7 K glow
rate of reaction, rates of reaction, reaction rate, collision theory, maxwell-boltzmann distribution, maxwell boltzmann distribution :: boltzmann 300 400 50 && = k = Ae^{-E_a/RT}
le chatelier's principle, le chatelier, le chateliers principle, chemical equilibrium, dynamic equilibrium, reversible reaction, reversible reactions :: lechatelier add N2
equilibrium constant :: lechatelier add N2 && = K = \\frac{[NH_3]^2}{[N_2][H_2]^3}
isotopes, isotope, mass number, atomic mass, relative atomic mass :: isotopes carbon
electron configuration, electronic configuration, hund's rule, hunds rule, aufbau principle, pauli exclusion principle, orbital diagram, subshells :: electronboxes nitrogen
mole, moles, the mole, avogadro's number, avogadro, avogadro number, avogadro constant, molar mass, amount of substance :: molecount water 36
balancing equations, balancing chemical equations, balance equations, balanced equation, conservation of atoms :: balance CH4 + O2 -> CO2 + H2O
intermolecular forces, van der waals forces, london forces, dispersion forces :: table Force, Found in, Strength; Dispersion, every molecule, weak; Dipole to dipole, HCl, medium; Hydrogen bond, water, strong
chi-square, chi square, chi-squared, chi squared, chi-square test, chi-squared test, goodness of fit :: chisquare 8 12 9 11 6 14
anova, analysis of variance, f-test, f test, one-way anova :: anova 4 5 6 5; 8 9 7 8; 5 7 6 6
logistic regression, logit :: logistic && = p = \\frac{1}{1 + e^{-(a + bx)}}
fermat's little theorem, fermats little theorem, primitive root, euler's theorem :: powercycle 3 7
euler's totient, euler's totient function, totient, totient function, euler phi, coprime numbers, coprime, relatively prime :: coprimes 12
compactness, compact set, compact space, heine-borel theorem, open cover :: opencover
residue theorem, residue, residues, contour integral, contour integration, cauchy integral formula, cauchy's residue theorem :: residues 1 at 0.5i; 2 at 1-0.6i; -1 at -2.4+1i
cauchy-riemann equations, cauchy-riemann, cauchy riemann, cauchy riemann equations, analytic function, holomorphic function :: table f = u + iv, u, v; z², x² − y², 2xy; across, u changes 2x, v changes 2y; up, u changes −2y, v changes 2x && = u_x = v_y,\\quad u_y = -v_x
laplace transform, laplace transforms :: table In time, In s; 1, 1/s; t, 1/s²; e^(at), 1/(s − a); sin bt, b/(s² + b²) && = F(s) = \\int_0^\\infty f(t)e^{-st}\\,dt
instruction pipeline, cpu pipeline, pipeline, pipelining, instruction pipelining :: pipeline 5
bloom filter, bloom filters :: bloomfilter cat, dog; ask owl
union find, disjoint set, disjoint sets, union-find :: unionfind 8; 1-2 3-4 1-3 5-6
lru cache, lru, least recently used, cache eviction, page replacement :: lrucache 3: A B C A D B
mapreduce, map reduce, word count :: mapreduce
consensus, distributed consensus, raft, paxos, leader election, quorum :: quorum 5 2
cap theorem :: venn Consistent: same answer; Available: always answers; both: only while no link is broken
amortised analysis, amortized analysis, amortised cost, dynamic array, dynamic arrays, array doubling :: doubling 17
autoencoder, autoencoders, latent space, variational autoencoder, vae :: squeezenet
diffusion model, diffusion models, image generation, denoising :: denoise
gan, gans, generative adversarial network, generative adversarial networks :: cycle Generator makes a fake -> Judge says real or fake -> Both learn from the answer
lambda calculus, beta reduction :: flow (λx. x + x) 3: a function meets 3 -> 3 + 3: 3 replaces x -> 6: nothing left to do
master theorem :: table T(n), Work at each level, Total; 2T(n/2) + 1, grows, n; 2T(n/2) + n, same, n log n; 2T(n/2) + n², shrinks, n² && = T(n) = aT(n/b) + f(n)
central bank, monetary policy, federal reserve, open market operations :: shift Interest rate, Money: Demand down, Supply vertical; Supply right
fiscal policy, government spending, expansionary fiscal policy :: shift Price level, Output: AD down, SRAS up; AD right
money supply, money multiplier, money creation, fractional reserve banking :: lending 1000 reserve 20
quantity theory of money, velocity of money, hyperinflation :: quantitymoney 100 5 50 grows 2 && = MV = PY // money times turns = prices times goods
aggregate demand, aggregate demand curve :: shift Price level, Output: AD down, SRAS flat, LRAS vertical; AD left
aggregate supply, supply shock, stagflation :: shift Price level, Output: AD down, SRAS up; SRAS left
ad-as model, ad as, aggregate demand and aggregate supply, sticky prices, short run and long run :: shift Price level, Output: AD down, SRAS flat, LRAS vertical; AD left; SRAS down
is-lm model, is lm, is-lm, is-lm curves :: shift Interest rate, Income: IS down, LM up; IS right
is curve :: shift Interest rate, Income: IS down, LM up; IS right
lm curve :: shift Interest rate, Income: IS down, LM up; LM right
phillips curve, inflation and unemployment :: shift Inflation, Unemployment: Short run down, Long run vertical; Short run right
business cycle, recession, boom and bust, economic cycle, great depression economics :: businesscycle
gdp, gross domestic product, national income accounts, components of gdp :: waterfall Consumption 68; Investment 18; Government 17; Net exports -3; GDP && = Y = C + I + G + NX && - Shares of U.S. GDP, rounded, in percent
gdp deflator, real and nominal gdp, real gdp, nominal gdp :: table Year, Apples, Price, Nominal, Real; 1, 100, 1, 100, 100; 2, 110, 1.5, 165, 110
consumer price index, cpi, inflation, inflation rate, cost of living :: basket 10 pizzas 8 to 10; 20 lattes 3 to 3.5; 2 jackets 60 to 57
unemployment, natural rate of unemployment, frictional unemployment, labour force, labor force :: jobs lose 1 find 20
labour market, labor market :: shift Wage, Employment: Demand down, Supply up; Demand right
minimum wage, wage rigidity, structural unemployment :: welfare floor 6.5
production function, diminishing returns, law of diminishing returns, marginal product of labour, marginal product of labor, marginal product :: diminishing 100 power .5 workers 8
cobb-douglas, cobb douglas production function :: diminishing 100 power .7 workers 8 && = Y = AK^(alpha) L^(1 - alpha)
circular flow of income, circular flow, circular flow diagram :: circularflow
loanable funds, market for loanable funds, crowding out, saving and investment :: shift Interest rate, Lending: Investment down, Saving vertical; Saving left
real interest rate, fisher equation, fisher effect, nominal interest rate :: waterfall Real rate 2; Inflation 3; Nominal rate && = i = r + pi // nominal = real + inflation
exchange rate, real exchange rate, foreign exchange market :: shift Exchange rate, Currency traded: Net exports down, Capital outflow vertical; Capital outflow left
balance of payments, trade balance, current account, net exports :: compare Money out: imports, lending abroad | Money in: exports, borrowing abroad && = NX = S - I
mundell-fleming, mundell-fleming model, mundell fleming :: shift Exchange rate, Income: IS* down, LM* vertical; IS* right
liquidity preference, money market, money demand :: shift Interest rate, Money: Demand down, Supply vertical; Supply left
liquidity trap, zero lower bound :: graph y = 0.4 + 5e^(-x) from 0 to 6
consumption function, marginal propensity to consume, keynesian cross, multiplier effect, government multiplier, fiscal multiplier, government purchases multiplier :: keynes 100 spend .75
consumer surplus, producer surplus, total surplus, market efficiency :: welfare free
deadweight loss, tax incidence, burden of a tax, tax burden :: welfare tax 2
price ceiling, rent control, shortage :: welfare ceiling 3
price floor, price support :: welfare floor 7
subsidy, subsidies :: welfare subsidy 2
tariff, tariffs, import tax, import quota, quota :: welfare tariff 1.5
gains from free trade, free trade, world price :: welfare world price
elasticity, price elasticity, price elasticity of demand, elastic demand :: elasticity 10 100; 12 70
inelastic demand :: elasticity 10 100; 12 95
externality, externalities, negative externality, pollution tax, pigouvian tax, social cost :: shift Price, Quantity: Demand down, Private cost up, Social cost up 1.8; also Social cost
positive externality, social benefit :: shift Price, Quantity: Supply up, Private benefit down, Social benefit down 1.8; also Social benefit
public goods, public good, common resources, tragedy of the commons :: table , Can keep people out, Cannot; Used up, Ice cream, Fish in the sea; Not used up, Cable TV, Street lights
oligopoly, cartel, duopoly :: game Firm A, Firm B: hold, cut: 50 50, 10 70; 70 10, 30 30 + equilibrium
nash equilibrium, prisoner's dilemma, dominant strategy, game theory :: game Ann, Bob: silent, betray: -1 -1, -10 0; 0 -10, -5 -5 + equilibrium
marginal cost, average cost, average total cost, cost curves :: costs fixed 40 each 2 rising .4
perfect competition, competitive firm, profit maximisation, profit maximization :: costs fixed 40 each 2 rising .4 price 14
present value, time value of money, discounting, net present value :: presentvalue 100 100 100 100 100 at 5% && = PV = F/(1 + r)^n
bond price, bond pricing, bonds, coupon bond :: presentvalue 50 50 50 50 1050 at 7%
yield curve, term structure of interest rates :: yieldcurve normal + inverted
life-cycle hypothesis, life cycle hypothesis, permanent income, permanent income hypothesis, consumption smoothing :: lifecycle earn 50 work 40 retire 20
bank run, bank failure, financial crisis, banking crisis :: cycle Rumour the bank is weak -> People withdraw -> Bank sells loans cheaply -> Bank gets weaker
adverse selection, market for lemons :: cycle Buyers fear bad cars -> They offer less -> Good sellers leave -> More of the cars are bad
trolley problem, trolley dilemma :: compare Pull the lever: one dies, by your act | Do nothing: five die, by letting it happen
sonata form, sonata :: flow Exposition: two themes, two keys -> Development: themes pulled apart -> Recapitulation: both in the home key
moral hazard, principal agent problem :: compare Before insurance: locks the bike, pays for a loss | After insurance: forgets the lock, someone else pays
time inconsistency, rules versus discretion :: flow Promise low inflation -> People expect it -> Tempting to break it -> Nobody believes the next promise
rational expectations, adaptive expectations :: compare Adaptive: next year is like last year | Rational: uses all the news there is
ricardian equivalence :: flow Taxes cut now -> Debt grows -> People expect higher taxes -> They save the cut
taylor rule :: graph y = 2 + 1.5x from 0 to 6 && = i = 2 + 1.5pi // rates move more than inflation
economies of scale :: graph y = 2 + 6/x from 0.7 to 10
okun's law :: scatter -3 7; -2 5.5; -1 4.8; 0 3.4; 1 1.2; 2 -1.7; 3 -3.3 line
stock market, share prices, stock prices :: shift Share price, Trading: Buyers down, Sellers up; Buyers right
tobin's q, tobins q :: compare q above 1: machines worth buying, firms invest | q below 1: not worth their cost, firms hold back
baumol-tobin, baumol tobin model :: graph y = x + 9/x from 0.8 to 9
menu costs :: compare Change the price: new menus, reset tills, annoyed customers | Leave it: sells a little less, no bother
budget deficit, government debt, national debt :: flow Spends more than it taxes -> Borrows the gap -> Debt grows -> Interest grows too
production possibility frontier, production possibilities frontier, production possibility curve, ppf, opportunity cost :: ppf 100 cars; 400 computers
comparative advantage, absolute advantage, gains from trade, specialisation, specialization :: tradegains Farmer 4 meat 16 potatoes; Rancher 24 meat 48 potatoes
french revolution, the french revolution :: timeline 1789 Bastille stormed; 1792 Republic declared; 1793 King executed; 1794 Terror ends; 1799 Napoleon takes power
cold war, the cold war :: timeline 1947 Truman Doctrine; 1949 NATO formed; 1961 Berlin Wall built; 1962 Cuban crisis; 1989 Wall falls; 1991 USSR ends
place value :: placevalue 3482
decimals, decimal, decimal numbers, decimal places :: placevalue 3.142
rounding, rounding numbers, estimation :: numberline 30 to 40; point 37; point 40 && = 37 ≈ 40 // to the nearest ten
negative numbers, integers, signed numbers :: hops 2 - 5
order of operations, bodmas, pemdas, bidmas :: flow 3 + 4 × 2: times goes first -> 3 + 8: then the plus -> 11: done && = 3 + 4 × 2 = 3 + 8 = 11
powers and exponents, exponents, indices, powers, index notation, exponentiation :: powers 2^5
index laws, laws of exponents, laws of indices :: powers 2^5 && = 2^3 × 2^2 = 2^5
scientific notation, standard form :: placevalue 340000 && = 340000 = 3.4 \\times 10^5
square root, square roots, roots, surds :: rectangle 5 by 5 && = \\sqrt{25} = 5
percentages, percentage, percent :: dots 35 of 100
ratio and proportion, ratios, proportion :: ratio 2:3 of 40 | Flour, Sugar
greatest common divisor, gcd, hcf, highest common factor, euclidean algorithm, euclid algorithm :: euclid 48 18
least common multiple, lcm, lowest common multiple, common multiples :: multiples 4 6
divisibility, factors, divisors, factors and multiples :: factortree 60
linear equation, linear equations :: graph y=2x-4 from -1 to 5 + roots && = 2x - 4 = 0
linear function, linear functions, straight line graph, slope intercept form :: graph y=2x+1 from -2 to 3
quadratic formula, quadratic equation, quadratic equations, quadratics, quadratic function :: graph y=x^2-2x-3 from -2 to 4 + roots && = x = \\frac{-b ± \\sqrt{b^2 - 4ac}}{2a}
completing the square :: areamodel complete x^2+6x
factorising, factoring, factorisation, factoring quadratics, difference of squares :: areamodel x^2+5x+6
expanding brackets, distributive law, foil, binomial expansion :: areamodel (x+2)(x+3)
binomial theorem :: pascaltriangle 6 && = (a+b)^n = \\sum \\binom{n}{k} a^{n-k} b^k
simultaneous equations, linear system, system of equations, systems of equations, systems of linear equations, system of linear equations :: implicit x+y=5; x-y=1 + meet
inequalities, inequality, linear inequality :: numberline -1 to 6; interval 1 to 4 open && = 1 < x < 4
linear programming inequalities :: implicit x+y <= 6; y >= x; x >= 0
absolute value, modulus function :: graph y=abs(x) from -4 to 4
polynomials, polynomial, cubic function, cubic :: graph y=x^3-3x from -2.4 to 2.4 + roots
polynomial division, factor theorem, remainder theorem :: graph y=x^3-7x+6 from -4 to 3 + roots && = x^3 - 7x + 6 = (x-1)(x-2)(x+3)
sigma notation, summation, series, sums, summation notation :: series n^2 4 terms && = \\sum_{k=1}^{4} k^2 = 1 + 4 + 9 + 16 = 30
arithmetic sequence, arithmetic series, arithmetic progression :: terms 3 7 11 15
geometric sequence, geometric series, geometric progression :: terms 1 2 4 8 16 && = S = a \\frac{r^n - 1}{r - 1}
exponential function :: graph y=2^x from -3 to 3
exponential growth :: graph y=2^x from 0 to 5
exponential decay :: graph y=e^(-x) from 0 to 5
logarithm, logarithms, log, logs, logarithmic function :: graph y=e^x from -3 to 3 + another y=ln(x) && = \\log_2 8 = 3 // because 2^3 = 8
inverse function, inverse functions :: graph y=x^3 from -1.5 to 1.5 + another y=cbrt(x)
composite function, composite functions, function composition, composition of functions :: flow x -> double it -> 2x -> add 1 -> 2x + 1 && = f(g(x))
function, functions :: functionmachine 2x + 1; 1 2 3
domain and range, domain :: mapping 1 -> a; 2 -> b; 3 -> b
piecewise function, piecewise functions :: stepgraph
transformations of graphs, graph transformations, function transformations, shifting graphs :: graph y=x^2 from -3 to 5 + another y=(x-2)^2+1
asymptotes, asymptote, rational function, reciprocal function, rational functions :: graph y=1/x from -4 to 4
parallel lines, alternate angles, corresponding angles, parallel lines and a transversal, parallel lines and transversals :: transversal 60
angles in a triangle, triangle angles, angle sum of a triangle, interior angles of a triangle :: anglesum 50 60
interior angles of a polygon, polygon angles :: polygon 6
congruent triangles, congruence :: congruent
congruent triangles by rotation :: moveshape rotate 90
sine rule, law of sines :: abctriangle 50 65 sine
cosine rule, law of cosines :: abctriangle 50 65 cosine
trigonometry, sohcahtoa, trigonometric ratios, sin cos tan, sine cosine tangent :: righttriangle 35 hyp 10
trigonometric functions, sine wave, sine function, sine graph, sine and cosine :: circle 0 to 360
trig identities, trigonometric identities, pythagorean identity :: unitcircle 35 && = \\sin^2 θ + \\cos^2 θ = 1
radians, radian, radian measure :: unitcircle 57.3 && = π \\text{ rad} = 180°
area of a trapezium, area of a trapezoid, trapezium, trapezoid :: trapezium 4 8 3
enlargement, dilation, scale factor, scaling :: moveshape enlarge 2
rotation, rotations, rotating a shape :: moveshape rotate 90
translation of a shape, translations, translation in geometry :: moveshape translate 4 2
reflection, reflections, reflecting a shape :: moveshape reflect x = 0
symmetry, lines of symmetry, line symmetry, rotational symmetry :: symmetry square
symmetry group, dihedral group :: group D3
coordinate plane, coordinates, cartesian plane, cartesian coordinates :: vectors A (3,2)
distance between two points, distance formula :: segment (1,1) (5,4) + distance
midpoint, midpoint formula :: segment (1,1) (5,4) + midpoint
gradient of a line, slope of a line, slope, gradient :: segment (1,1) (5,4) + slope
circle theorems, circle theorem, inscribed angle, angle at the centre :: circletheorem 110
volume, volumes, volume of a solid :: volumeof cuboid 4 3 2
surface area, net of a solid, nets :: skinarea box 4 3 2
surface area of a cylinder :: skinarea cylinder r 2 h 5
continuity, continuous function, discontinuity :: limit x^2; at 2
chain rule :: flow x -> square it -> u = x^2 -> take sine -> sin(x^2) && = \\frac{dy}{dx} = \\frac{dy}{du} \\frac{du}{dx}
quotient rule :: graph y=x/(x^2+1) from -4 to 4 + derivative && = (u/v)' = \\frac{u'v - uv'}{v^2}
differentiation, derivative, derivatives, rate of change, instantaneous rate of change :: tangent x^2; at 1
second derivative, concavity, inflection point, point of inflection :: graph y=x^3-3x from -2.4 to 2.4 + second derivative + inflection
maximum and minimum, maxima and minima, critical points, turning points, stationary points, extrema :: graph y=x^3-3x from -2.2 to 2.2 + max + min
optimisation, optimisation problems :: graph y=x*(10-2x) from 0 to 5 + max
mean value theorem, rolles theorem :: meanvalue x^2; 0 to 2
integration, integral, integrals, definite integral, area under a curve, riemann sum, riemann sums :: area x^2; 0 to 2
fundamental theorem of calculus, antiderivative, antiderivatives, indefinite integral :: accumulate x^2; 0 to 3
integration by parts :: productrule
arc length, length of a curve :: arclength x^2 from 0 to 2 && = L = \\int \\sqrt{1 + (y')^2} dx
volume of revolution, solid of revolution, volumes of revolution, disc method, disk method :: solid y=sqrt(x) from 0 to 4 + discs
improper integral, improper integrals :: graph y=1/x^2 from 1 to 8 + area 1 to 8 && = \\int_1^{\\infty} \\frac{1}{x^2} dx = 1
taylor series, taylor polynomial, maclaurin series, power series :: taylor sin(x) 7
differential equation, differential equations, slope field, direction field, ode, ordinary differential equation :: slopefield x - y; from 0, 2; from -2, -1
partial derivatives, partial derivative, multivariable function, functions of two variables :: surface z=4-x^2-y^2 from -2 to 2 + slice x=1
gradient vector, directional derivative, level curves, contour map, contour lines of a function :: contour x^2 + 2y^2
lagrange multipliers, constrained optimisation :: implicit x+y=4; x^2+y^2=8 + meet && = ∇f = λ∇g
saddle point :: surface z=x^2-y^2 from -2 to 2
double integral, double integrals, multiple integrals, volume under a surface :: columnsum 4-x^2-y^2 && = \\iint f(x, y) dA
line integral, line integrals, work done by a field :: lineintegral -y, x && = \\int_C F · dr
greens theorem :: curltiles 4 && = \\oint_C F · dr = \\iint \\text{curl } F \\, dA
stokes theorem :: curltiles 5 && = \\oint_C F · dr = \\iint (∇ × F) · dS
divergence theorem :: vectorfield x, y + boundary && = \\iint F · dS = \\iiint ∇ · F dV
curl, vorticity :: vectorfield -y, x
divergence, sources and sinks :: vectorfield x, y
vector field, vector fields :: vectorfield -y, x
vectors, vector :: vectors a (3,2) + components a
vector addition, adding vectors :: vectors a (3,1); b (1,2) + sum
matrix multiplication, multiplying matrices, matrix product :: matmul 1 2; 3 4 x 5 6; 7 8
matrix, matrices, linear transformation, linear transformations, linear map :: transform [2 1; 1 2]
singular matrix, singular matrices, non-invertible matrix, zero determinant, determinant zero :: transform 2 1; 4 2 + det && = \\det A = 2 · 2 - 1 · 4 = 0
inverse matrix, matrix inverse, inverse of a matrix :: matmul 2 1; 1 1 x 1 -1; -1 2 && = A A^{-1} = I
gaussian elimination, row reduction, row echelon form, reduced row echelon form, pivots, back substitution :: reduce [1 2 5; 3 -1 1]
basis, basis vectors, standard basis, change of basis :: transform [1 1; 0 1]
span, linear combination, linear combinations :: space a (2,0,1); b (0,2,1) + span
linear independence, linearly independent :: vectors a (3,1); b (1,2)
linear dependence, rank, rank and nullity, null space, kernel, rank nullity theorem :: transform [2 4; 1 2] + det
complex numbers, complex number, complex plane, argand diagram, imaginary numbers, complex multiplication :: argand 2+i; 1+2i
roots of unity, nth roots of unity :: argand roots of unity 5
eulers formula, euler formula, eulers identity :: unitcircle 60 && = e^{iθ} = \\cos θ + i \\sin θ
extreme value theorem, absolute maximum, absolute minimum, closed interval method :: graph y=x^3-3x from -2.2 to 2.2 + max + min
squeeze theorem, sandwich theorem, pinching theorem :: graph y=x^2 from -2 to 2 + another y=-x^2 + another y=x^2*cos(6x) && = -x^2 \\le x^2 \\cos 6x \\le x^2
lhopitals rule, l hopitals rule, l hospitals rule, indeterminate form, indeterminate forms :: graph y=sin(x) from -2 to 2 + another y=x && = \\lim_{x→0} \\frac{\\sin x}{x} = \\lim_{x→0} \\frac{\\cos x}{1} = 1 // same slope at zero
implicit differentiation, implicit derivative, implicit function :: implicit x^2 + y^2 = 25 && = 2x + 2y \\frac{dy}{dx} = 0 // differentiate both sides && = \\frac{dy}{dx} = -\\frac{x}{y}
linear approximation, linearization, linearisation, tangent line approximation, differentials :: graph y=sqrt(x) from 0 to 8 + tangent 4 && = \\sqrt{4.1} ≈ 2 + \\frac{0.1}{4} = 2.025
first derivative test, increasing and decreasing, critical point, local maximum, local minimum :: graph y=x^3-3x from -2.2 to 2.2 + max + min && = f' = 3x^2 - 3 = 0 // at x = -1 and x = 1
second derivative test, concave up, concave down :: graph y=x^3-3x from -2.2 to 2.2 + another y=6x && = f'' = 6x // changes sign at the bend
u substitution, substitution rule, integration by substitution, change of variable :: accumulate 2x*cos(x^2); 0 to 2 && = u = x^2, \\; du = 2x \\, dx && = \\int 2x \\cos x^2 \\, dx = \\sin x^2 + C
washer method, method of washers, volume of revolution with a hole :: solid y=sqrt(x); y=x/2 from 0 to 4 + washers
separable differential equation, separable equation, separation of variables, separable equations :: slopefield x*y; from 0, 1; from 0, -1 && = \\frac{dy}{y} = x \\, dx // each letter on its own side && = y = C e^{x^2/2}
integrating factor, first order linear equation, linear differential equation :: slopefield x - y; from 0, 2; from -2, -1 && = e^x y' + e^x y = x e^x // multiply by the factor && = y = x - 1 + C e^{-x}
homogeneous differential equation, second order differential equation, characteristic equation, auxiliary equation, second order linear equation :: damped 0.15 && = y'' + b y' + k y = 0 && = r^2 + b r + k = 0 // try y = e^{rt}
parametric equations, parametric curve, parametric curves, parametrization, parameterization :: unitcircle 60 && = x = \\cos t, \\; y = \\sin t
sequences, sequence, limit of a sequence, convergent sequence, monotone sequence, cauchy sequence, cauchy sequences :: series sequence 1 + (-1)^n/n
divergence test, nth term test, harmonic series :: series 1/n && = 1 + \\frac12 + \\frac13 + \\frac14 + \\cdots = ∞ // terms shrink, the total does not stop
ratio test, root test :: series n/2^n && = \\lim \\frac{a_{n+1}}{a_n} = \\frac12 < 1 // so it settles
integral test, p series :: accumulate 1/x^2; 1 to 6 && = \\sum \\frac{1}{n^2} \\text{ settles because } \\int_1^∞ \\frac{dx}{x^2} = 1
comparison test, limit comparison test, direct comparison test :: series 1/(2^n+1) && = \\frac{1}{2^n + 1} < \\frac{1}{2^n} // smaller than a sum that settles
radius of convergence, interval of convergence, power series representation :: taylor 1/(1-x) 6 && = \\frac{1}{1-x} = 1 + x + x^2 + \\cdots, \\; |x| < 1
triple integral, triple integrals :: form region x^2 + y^2 <= z, z <= 4 && = \\iiint_E f(x, y, z) dV
unit tangent, unit tangent vector, principal normal, binormal vector, tnb frame, frenet frame, moving frame :: form curve (cos t, sin t, t/5) t 0 to 4pi + frame t=8 && = B = T × N
twisted cubic :: form curve (t, t^2, t^3) t -1.3 to 1.3
quadric surface, quadric surfaces, hyperboloid of one sheet :: form x^2 + y^2 - z^2 = 1
hyperboloid of two sheets :: form z^2 - x^2 - y^2 = 1
elliptic paraboloid :: form z = x^2 + y^2
hyperbolic paraboloid :: form z = x^2 - y^2
parametric surface, parametric surfaces :: form (u cos v, u sin v, v) u 0 to 2, v 0 to 2pi
tangent plane, tangent planes, normal to a surface :: form z = 4 - x^2 - y^2 + tangent (1, 1) && = z = 2 - 2(x-1) - 2(y-1)
conservative field, conservative vector field, potential function, path independence, fundamental theorem for line integrals :: lineintegral 2x, 2y && = \\int_C ∇f \\cdot dr = f(b) - f(a) // only the ends matter
flux, flux integral, surface integral, surface integrals :: vectorfield x, y + boundary && = Φ = \\iint F \\cdot n \\, dS
even and odd functions, even function, odd function, even functions, odd functions :: graph y=x^2 from -2 to 2 + another y=x^3 && = f(-x) = f(x) \\;\\text{even}, \\quad f(-x) = -f(x) \\;\\text{odd}
natural logarithm, natural log, ln :: accumulate 1/x; 1 to 4 && = \\ln x = \\int_1^x \\frac{dt}{t}
double angle formula, double angle formulas, half angle formula, angle addition formula :: unitcircle 30 && = \\sin 2θ = 2 \\sin θ \\cos θ && = \\cos 2θ = \\cos^2 θ - \\sin^2 θ
inverse trig functions, inverse trigonometric functions, arctan, arcsin, arccos, inverse sine, inverse tangent :: graph y=atan(x) from -6 to 6
de moivres theorem, demoivres theorem, de moivre :: argand roots of unity 6 && = (\\cos θ + i \\sin θ)^n = \\cos nθ + i \\sin nθ
cramers rule :: determinant 3 1; 1 2 && = x = \\frac{\\det A_x}{\\det A}, \\quad y = \\frac{\\det A_y}{\\det A}
transpose, matrix transpose, transpose of a matrix :: matmul 1 2; 3 4 x 1 3; 2 4 && = (A^T)_{ij} = A_{ji} // rows become columns
row space, column space, columnspace, four fundamental subspaces, fundamental subspaces, left nullspace :: space a (1,0,1); b (0,1,1) + span
dimension, dimension of a vector space, vector space, vector spaces, subspace, subspaces, linear space :: space a (2,0,1); b (0,2,1) + span
orthogonal matrix, orthogonal matrices, rotation matrix, orthonormal columns :: transform [0.6 -0.8; 0.8 0.6] + det && = Q^T Q = I // lengths and angles stay
symmetric matrix, symmetric matrices, spectral theorem, similar matrices, similarity transformation :: eigen 2 1; 1 2
positive definite, positive definite matrix, positive definite matrices, quadratic form, quadratic forms :: surface z=2x^2+2x*y+2y^2 from -2 to 2 && = x^T A x > 0 // a bowl: up in every direction
pseudoinverse, pseudo inverse, moore penrose inverse, normal equations :: leastsquares 1 2; 2 3; 3 5; 4 4; 5 7 && = \\hat{x} = (A^T A)^{-1} A^T b
jordan form, jordan normal form, jordan canonical form, defective matrix, generalized eigenvector :: transform [2 1; 0 2] + eigen // only one direction keeps its line
markov matrix, stochastic matrix, transition matrix, steady state vector :: markov Sun: Sun .8, Rain .2; Rain: Sun .4, Rain .6
fast fourier transform, fft, discrete fourier transform, dft :: fftnet 8
union, union of sets, union and intersection :: venn A: 1, 2; B: 5, 6; both: 3, 4 + union
cartesian product, cross product of sets, ordered pairs :: pairsgrid 1, 2; a, b, c && = |A × B| = |A| \\cdot |B|
de morgans laws, de morgans law, de morgan :: truth not (P and Q) && = \\neg(P \\wedge Q) = \\neg P \\vee \\neg Q
contrapositive, proof by contrapositive, contraposition :: argument If it rains the road is wet; The road is dry => It is not raining
converse, converse error, affirming the consequent :: argument If it rains the road is wet; The road is wet => It rained? + objection A pipe may have burst
strong induction, well ordering principle, complete induction :: dominoes First case; All cases before; Next case; Every case
direct proof, direct proofs :: argument n is even, so n = 2k; n² = 4k² = 2(2k²) => n² is even
proof by cases, case analysis, proof by exhaustion :: argument If n is even, n² + n is even; If n is odd, n² + n is even => n² + n is always even
injective function, injection, one to one function, injective :: mapping 1 -> a; 2 -> b; 3 -> c; d
bijective function, bijection, bijective, one to one correspondence :: mapping 1 -> a; 2 -> b; 3 -> c
surjective function, surjection, onto function, surjective :: mapping 1 -> a; 2 -> b; 3 -> b
countable set, countable sets, countably infinite, cardinality, same size sets :: mapping 1 -> 2; 2 -> 4; 3 -> 6; 4 -> 8 && = |\\mathbb{N}| = |\\{2, 4, 6, \\ldots\\}| // every number has a partner
fundamental theorem of arithmetic, unique factorization, unique factorisation :: factortree 360
bezouts identity, bezout identity, bezouts lemma, diophantine equation, diophantine equations, linear diophantine equation :: euclid 48 18 && = 48 \\cdot (-1) + 18 \\cdot 3 = 6
subgroup, subgroups, coset, cosets, lagranges theorem, quotient group, quotient groups, normal subgroup, factor group :: sameclass 0..11 mod 4 && = |G| = |H| \\cdot [G : H] // equal pieces, no overlap
cyclic group, cyclic groups, generator of a group :: group Z6
symmetric group, symmetric groups, permutation group :: group D3
ideal, ideals, principal ideal, quotient ring :: sameclass 0..11 mod 3
connectedness, connected space, connected set, path connected :: onepiece
homeomorphism, homeomorphic, topological equivalence, continuous deformation :: torus
curvature, radius of curvature, osculating circle :: osculate x^2/2; at 0 && = κ = \\frac{|y''|}{(1 + y'^2)^{3/2}}
geodesic, geodesics, shortest path on a surface, great circle :: greatcircle Madrid 40 -4; New York 41 -74
bolzano weierstrass, bolzano weierstrass theorem, bounded sequence :: series sequence (-1)^n*(1+1/n)
supremum, infimum, least upper bound, completeness axiom, greatest lower bound :: numberline 0 to 2; interval 0 to 1.41 open; point 1.41
riemann integral, darboux integral, upper and lower sums :: area x^2; 0 to 2
lebesgue integral, lebesgue integration, lebesgue measure, measure theory :: lebesgue 1.6+sin(x)*x/4; 0 to 6
maximum likelihood, maximum likelihood estimation, likelihood function, mle :: graph y=x^7*(1-x)^3 from 0 to 1 + max && = 7 \\text{ heads in } 10: \\; \\hat{p} = 0.7
four color theorem, four colour theorem, graph coloring, graph colouring, map coloring :: mapcolour 12
bipartite graph, bipartite graphs, bipartite matching, matching in graphs :: matching Ann - maths, art; Ben - maths; Cy - art, music
pi, value of pi :: montecarlo && = π = \\frac{\\text{around}}{\\text{across}} = 3.14159\\ldots
irrational numbers, irrational number, root two, square root of 2 :: numberline 1 to 2; point 1.414 && = \\sqrt{2} = 1.41421356\\ldots // never repeats
real numbers, real number line, number line, real numbers system :: numberline -4 to 4; point -1.5; point 1.41; point 3.14
linear programming, linear program, linear optimisation, linear optimization, simplex method, simplex algorithm, feasible region :: linprog max 3x + 2y; x + y <= 4; x + 3y <= 6; x <= 3
laplaces equation, laplace equation, harmonic function, harmonic functions, poissons equation :: surface z=x^2-y^2 from -2 to 2 && = \\frac{∂^2 u}{∂x^2} + \\frac{∂^2 u}{∂y^2} = 0
navier stokes, navier stokes equations, fluid dynamics, laminar flow, viscous flow, poiseuille flow :: pipeflow && = ρ \\left( \\frac{∂v}{∂t} + v \\cdot ∇v \\right) = -∇p + μ ∇^2 v
turbulence, turbulent flow, reynolds number :: turbulence && = Re = \\frac{ρ v L}{μ}
conservation of momentum, momentum conservation, law of conservation of momentum :: collision 2 kg at 3; 1 kg at -1
capillary action, capillarity, capillary rise, meniscus :: capillary 2, 1, 0.5 && = h = \\frac{2 γ \\cos θ}{ρ g r}
resistivity, resistance of a wire, resistivity and conductivity, conductivity :: circuit 12 V; 4 ohm; 8 ohm && = R = ρ \\frac{L}{A} // long and thin resists more
amperes law, ampere law, amperes circuital law, biot savart law, biot savart, magnetic field of a wire :: vectorfield -y, x && = \\oint B \\cdot dl = μ_0 I
thin lens equation, lens equation, lens formula, thin lens, lensmakers equation :: lens focus 10 object 25 && = \\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}
simultaneity, relativity of simultaneity, loss of simultaneity :: simultaneity 0.4
higgs boson, higgs field, higgs mechanism, elementary particles, fundamental particles :: standardmodel
antimatter, antiparticle, positron, pair production :: feynman annihilate && = e^{-} + e^{+} \\to 2γ, \\quad E = 2mc^2
hamiltonian mechanics, hamiltonian, hamiltons equations, phase space :: phaseplane y; -x && = H = \\frac{p^2}{2m} + \\frac12 k x^2
noethers theorem, noether theorem, symmetry and conservation laws :: compare Symmetry: same tomorrow, same over there, same when turned | What is kept: energy, momentum, spin
registers, register, cpu registers, assembly language, assembly, machine code, instruction set, instruction set architecture, opcode :: cpu LOAD; LOAD; ADD; STORE
lexical analysis, lexer, tokenizer, tokens, tokenization, scanner in compilers :: flow x = 3 + y -> x -> = -> 3 -> plus -> y
dijkstras algorithm, dijkstras shortest path :: dijkstra A B 4; A C 2; C B 1; B D 5; C D 8; D E 3; from A to E
floyd warshall, floyd warshall algorithm, all pairs shortest path :: relaxtable A B 4; A C 2; C B 1; B D 3; C D 6
space complexity, auxiliary space, memory complexity :: bigo
reduction, polynomial time reduction, np completeness, np complete, np hard, cook levin theorem :: pnpmap
pushdown automaton, pushdown automata, context free language :: pushdown aaabbb
pumping lemma, pumping lemma for regular languages, regular language, regular languages :: dfa even a odd; odd a even; even b even; odd b odd; accept even; run abba && = xyz \\to x y^n z // a loop can run again
pass by reference, pass by value, call by reference, call by value, reference vs value :: memory x 5; y 7; p -> x
class, object, classes and objects, objects and classes, instance of a class, encapsulation :: classobject Dog: name, age, bark(); Rex, 3; Bella, 5
interface, interfaces, abstract class, inheritance :: classes Shape: area(), draw(); Circle < Shape: radius; Square < Shape: side
closure, closures, lexical scope :: code def adder(n): |   return lambda x: x + n | add5 = adder(5) | print(add5(2))
exception handling, exceptions, try catch, try except, error handling :: flow Try -> It works -> Carry on; Try -> It fails -> Catch it -> Carry on
system call, system calls, syscall, kernel mode, user mode :: exchange Program -> Kernel: open file; Kernel -> Disk: read; Disk -> Kernel: bytes; Kernel -> Program: data
udp, user datagram protocol, connectionless protocol :: exchange Sender -> Receiver: 1; Sender -> Receiver: 2; Sender -> Receiver: 3
tls, ssl, https, tls handshake, transport layer security :: exchange Browser -> Server: hello; Server -> Browser: certificate; Browser -> Server: shared key; Server -> Browser: locked data
router, routers, routing, packet switching, ip routing :: network Laptop -> Router -> Internet -> Server
nat, network address translation, private ip address, port forwarding :: network Phone -> Router -> Internet; Laptop -> Router -> Internet
cdn, content delivery network, edge server, edge caching :: network You -> Nearby copy -> Main server
websocket, websockets, long polling, server push :: exchange Browser -> Server: upgrade; Server -> Browser: ok; Server -> Browser: new message; Browser -> Server: reply
two phase commit, two phase commit protocol, distributed transaction, distributed transactions :: exchange Leader -> Bank A: ready?; Leader -> Bank B: ready?; Bank A -> Leader: yes; Bank B -> Leader: yes; Leader -> Bank A: commit; Leader -> Bank B: commit
cross site scripting, xss, script injection, html injection :: exchange Attacker -> Website: comment with a script; Website -> Visitor: page with the script; Visitor -> Attacker: stolen cookie
supervised learning, labelled data, labeled data, classification problem :: knn 5
naive bayes, naive bayes classifier, spam filter :: bayes 40% spam; 70% found; 5% false alarm
regularization, regularisation, ridge regression, lasso, l2 regularization, weight decay :: overfit && = \\text{loss} = \\text{error} + λ \\sum w^2 // big weights cost extra
cross validation, k fold cross validation, train test split, validation set :: kfold 5; 0.82, 0.79, 0.85, 0.81, 0.83
microservices, microservice architecture, service oriented architecture, monolith vs microservices :: network Phone app -> Gateway -> Orders -> Orders data; Gateway -> Payments -> Payments data
rasterization, rasterisation, scan conversion, triangle rasterization :: pixelgrid 16
lossy compression, jpeg, jpeg compression, lossy and lossless compression :: squeezenet
shannon entropy, information entropy, information content, information theory :: huffman ABRACADABRA && = H = -\\sum p \\log_2 p // rare letters say more
nyquist theorem, nyquist shannon theorem, sampling theorem, nyquist rate, aliasing :: samplewave 16; 3 bits && = f_s > 2 f_{\\max}
eulers polyhedron formula, euler characteristic, planar graph :: planargraph
sets, set theory, set, set operations :: venn Even: 2, 4, 8; Prime: 3, 5, 7; both: 2
logical implication, implication, conditional statement, if then statement :: truth P -> Q
logic, propositional logic, logical connectives, boolean algebra :: truth P and (Q or not P)
quantifiers, universal quantifier, existential quantifier :: mapping 1 -> a; 2 -> b; 3 -> b + every x has some y && = ∀x ∃y: f(x) = y
proof by induction, mathematical induction, induction proof :: dominoes n = 1; n = 2; n = 3; n = 4; every n
proof by contradiction, reductio ad absurdum :: flow Suppose it is false -> Follow the logic -> Reach nonsense -> So it is true
euler path, euler circuit, seven bridges of konigsberg, eulerian path, konigsberg bridges, bridges of konigsberg :: konigsberg
hamiltonian path, hamiltonian cycle :: hamilton
travelling salesman, traveling salesman, travelling salesman problem, tsp :: tour 7
group theory, group, groups, group table, cayley table :: group D3
ring, rings, ring theory, ring in algebra, zero divisor, zero divisors :: group Z6 times && = 3 \\times 4 = 12 \\equiv 0 // a ring adds and multiplies
field in algebra, finite field, finite fields :: group Z5 times && = 2 \\times 3 = 6 \\equiv 1 // every number but 0 can be undone
modular arithmetic, congruence modulo n :: group Z6 && = 4 + 5 = 9 \\equiv 3 // go round past 6
homomorphism, isomorphism, group homomorphism :: mapping 0 -> 0; 1 -> 1; 2 -> 0; 3 -> 1 + adding first or mapping first agree && = f(a+b) = f(a) + f(b)
metric space, metric spaces, norm, norms :: unitball
open set, open sets, closed set, open interval, open and closed sets :: numberline 0 to 5; interval 1 to 4 open
countable infinity, countability, infinity :: mapping 1 -> 2; 2 -> 4; 3 -> 6; 4 -> 8
uncountable, cantor diagonal argument, uncountable infinity :: diagonal
random variable, random variables, probability distribution, discrete distribution :: distribution binomial 6 0.5
expected value, expectation, mathematical expectation :: dice 1 && = E[X] = \\sum x P(x) = 3.5
variance, standard deviation, variance and standard deviation :: deviation 2 4 4 4 5 5 7 9
mean median mode, mean median and mode, average, averages, mean, median, mode, measures of centre, central tendency :: average 2 3 3 5 7
poisson distribution :: distribution poisson 4
binomial distribution :: distribution binomial 10 0.5
geometric distribution :: distribution geometric 0.3
exponential distribution :: distribution exponential 0.5
uniform distribution :: distribution uniform 2 6
law of large numbers :: longrun 0.5
independent events, independence :: chance coin 2
chinese remainder theorem :: table n, n mod 3, n mod 5; 7, 1, 2; 8, 2, 3; 11, 2, 1; 13, 1, 3 && = n ≡ 2 (mod 3), n ≡ 3 (mod 5) → n = 8

displacement and distance, displacement, distance and displacement :: walkpath 4 3
speed and velocity, velocity, speed, distance time graph, average speed, speed distance time :: motion speed 3 acceleration 0 time 6
acceleration, suvat, equations of motion, kinematics, uniform acceleration :: motion speed 2 acceleration 1.5 time 6
newtons laws, newtons laws of motion, inertia, law of inertia :: firstlaw
tension, tension in a rope :: pulley 1 rope; load 200
escape velocity, newtons cannon, orbital velocity :: newtoncannon
power, power in physics, mechanical power :: powerrate 600 J 3 s 12 s && = P = \\frac{W}{t}
keplers laws, planetary motion, kepler second law :: orbit stretch 0.5 + equal areas
centre of mass, centre of gravity :: balancepoint 2 at 0; 1 at 3; 3 at 5
simple harmonic motion, shm, oscillation, oscillations, oscillator, harmonic oscillator :: spring k 20 mass 1 stretch 0.3
transverse wave, transverse waves, wavelength, amplitude, frequency, wave equation, wavelength and frequency, wave speed :: wave length 2 height 1 + wavelength
longitudinal wave, longitudinal waves, sound wave, compression and rarefaction :: wave sound
wave particle duality, matter waves, de broglie wavelength, quantum interference :: interference && = λ = \\frac{h}{p}
hydrogen atom, bohr model, bohr atom :: atom hydrogen
atomic orbitals, orbitals, electron cloud :: orbital p
electron spin, spin, quantum spin, stern gerlach :: spinsplit && = s = ±\\frac{1}{2}
energy levels, quantised energy, energy level diagram :: quantumwell 3
viscosity :: pipeflow
continuity equation, equation of continuity, bernoulli, bernoullis principle, bernoullis equation, venturi effect :: plate venturitube && = A_1 v_1 = A_2 v_2
second law of thermodynamics :: entropy 40
first law of thermodynamics, internal energy :: gas 60 + compress && = ΔU = Q - W
surface tension :: surfaceskin
stress and strain, stress strain curve, stress strain :: stresscurve
kirchhoffs laws, kirchhoffs law, kirchhoff laws, kirchhoffs current law, kirchhoffs voltage law :: circuit 12 V; 4 ohm; 8 ohm parallel && = I = I_1 + I_2
resistance, resistor, resistors, electrical resistance :: circuit 12 V; 4 ohm; 8 ohm
rc circuit, capacitor charging, charging a capacitor, time constant, charging capacitor :: capacitorcharge 12; 2 && = V = V_0 (1 - e^{-t/RC})
rl circuit :: coilcircuit RL && = I = \\frac{V}{R} (1 - e^{-Rt/L})
lc circuit, lc oscillator :: coilandplates && = f = \\frac{1}{2π\\sqrt{LC}}
rlc circuit :: coilcircuit RLC
lenzs law :: induction lenz && = \\varepsilon = -\\frac{d\\Phi}{dt} // the minus sign: it resists
faradays law, electromagnetic induction, electromagnetic induction law :: induction
lorentz force, magnetic force, force on a moving charge, right hand rule, left hand rule, motor effect, flemings left hand rule :: space v (2,0,0); B (0,2,0) + cross && = F = q v × B
maxwells equations, maxwell equations, electromagnetism :: emwave && = ∇ × E = -\\frac{∂B}{∂t}
electric potential, equipotential, voltage, equipotential lines :: twocharges 1 potential one && = V = \\frac{kQ}{r}
electric field, electric fields, electric field lines, electric dipole :: twocharges 1 -1
units and dimensions, si units, units, dimensional analysis, units of measurement, base units :: table Quantity, Unit; length, metre; mass, kilogram; time, second; current, ampere; temperature, kelvin
significant figures, sig figs, precision :: placevalue 3482.5 && = 3482.5 ≈ 3480 // to three figures
drag, air resistance, terminal velocity, terminal speed :: graph y=50*(1-e^(-x)) from 0 to 5
newtons law of cooling :: graph y=20+70*e^(-x) from 0 to 5

bits and bytes, binary numbers, binary, bits, binary number system, number systems, binary counting, binary digits, bit, byte :: bits 77
binary addition, adding binary :: binaryadd 1011 0110
half adder :: gates Sum = A xor B; Carry = A and B
half adder table :: table A, B, Sum, Carry; 0, 0, 0, 0; 0, 1, 1, 0; 1, 0, 1, 0; 1, 1, 0, 1
full adder, adder circuit :: gates Sum = A xor B xor C; Carry = (A and B) or (C and (A xor B))
flip flop, latch, sr latch, sr flip flop, d flip flop :: table Set, Reset, Q next; 0, 0, keeps Q; 0, 1, 0; 1, 0, 1; 1, 1, not allowed
multiplexer, mux :: gates (A and not C) or (B and C)
fetch execute cycle, fetch decode execute, fetch decode execute cycle, instruction cycle, machine cycle :: cpu ADD; LOAD; SUB; STORE
interrupt, interrupts :: exchange Keyboard -> CPU: key pressed; CPU -> Handler: pause and run this; Handler -> CPU: done, carry on
ram, memory, computer memory, memory address, memory addresses, main memory :: memory x 5; y 7; age 42; score 90; day 3; lives 2
array, arrays, list data structure :: arrayboxes 4 8 15 16 23 42
linked list, linked lists, singly linked list :: chainboxes 4 8 15
doubly linked list :: chainboxes 4 8 15; both ways
binary search tree, bst, binary search trees :: bintree 8 3 10 1 6 14 + find 6
red black tree, red black trees :: redblack 5 2 8 1 4 7 9 3 6 10
tree, trees, tree data structure, file system, filesystem, directory tree, folder structure, directories :: tree Home: Photos: Goa, Family; Work: Notes, Plans
inode, inodes, file metadata :: table Inode part, Holds; size, 4,096 bytes; owner, Ana; times, last changed; blocks, numbers 17 18 42
graph data structure, graphs in computer science, graph theory :: graphtable A-B, B-C, A-C, C-D
tree traversal, inorder traversal, preorder traversal, postorder traversal, in order traversal :: bintree 8 3 10 1 6 14 in order
step function, floor function :: stepgraph step
equation of a circle, circle equation :: implicit x^2+y^2=25 + tangent 3 4
counting sort, bucket sort :: countingsort 3 1 4 1 5 2 3 1
b tree, b trees, b+ tree, database index :: btree 5 12 20 8 30 15 40 25 50 35
balanced trees, avl rotation, balanced tree :: levelledtree 1 2 3 4 5 6 7
like charges, two positive charges :: twocharges 1 1
voltage map :: twocharges 1 -1 potential
discharging a capacitor, capacitor discharge :: capacitorcharge discharge 12; 2 && = V = V_0 e^{-t/RC}
thales theorem, angle in a semicircle :: circletheorem 180
radix sort :: countingsort radix
p vs np, p versus np, complexity classes, computational complexity :: pnpmap
halting problem, undecidability, undecidable :: flow Suppose H predicts halting -> Build D: do the opposite of H -> Ask H about D -> Contradiction
context free grammar, context free grammars, parse tree, parse trees, syntax tree, parser, parsing, grammar rules, abstract syntax tree, ast :: parsetree [Sum [Num 3] [+ +] [Product [Num 4] [* ×] [Num 2]]]
interpreter, interpreter vs compiler :: flow Read a line -> Work out its meaning -> Do it now -> Next line
process, processes, process states, process state diagram, process life cycle :: processstates
context switch, multitasking :: roundrobin A 5; B 3; C 4; slice 2
firewall, firewalls, packet filtering :: decisiontree Port open? > yes: Known sender? > yes: Let in; no: Block | no: Block
symmetric encryption, encryption, cryptography, caesar cipher, cipher, aes, secret key :: cipher HELLO; shift 3
public key encryption, public key cryptography, asymmetric encryption, public key :: rsa 3 11 7 4
digital signature, digital signatures :: signedmessage
blockchain, block chain, bitcoin, distributed ledger :: blockchain Ann pays Bo 5; Bo pays Cy 2; Cy pays Di 1
hash function, hash functions, cryptographic hash :: hashtable 7: cat, dog, owl, fox, bee
transaction, transactions, acid, acid properties, database transaction, atomicity :: flow Begin -> Take £50 from A -> Add £50 to B -> Commit all, or undo all
unit test, unit testing, unit tests, test driven development, tdd :: cycle Write a failing test -> Make it pass -> Tidy up
debugging :: cycle Reproduce it -> Find the cause -> Fix it -> Test again
agile, scrum, agile development, sprint :: cycle Plan -> Build -> Test -> Show -> Learn
waterfall model, waterfall method, software development life cycle, sdlc, software life cycle :: flow Requirements -> Design -> Build -> Test -> Release
design patterns, observer pattern, publish subscribe, pub sub :: exchange Fan -> Channel: subscribe; Channel -> Fan: new post; Channel -> Other fan: new post
model view controller, mvc :: web User -> Controller: clicks; Controller -> Model: changes; Model -> View: updates; View -> User: shows
function call, function calls, call stack, stack frame, stack overflow :: recursion fact(4)
activation function, activation functions, sigmoid, sigmoid function, relu, logistic function :: graph y=1/(1+e^(-x)) from -6 to 6
backpropagation, back propagation, neural network, neural networks, deep learning, feedforward network, multilayer perceptron :: neural 3 5 5 2
gradient descent, stochastic gradient descent, learning rate, loss function, minimising loss :: descent x^2; start 3; rate 0.2
convolution, convolutional neural network, cnn, convolutional layer, edge detection, image filter :: convolution 1 2 5 9 9 4 1; 1 1 1
attention, transformer model, self attention, attention mechanism, transformer architecture, transformers in ai, large language model, language model :: attention The animal was tired so it slept; it -> animal 0.7, tired 0.2
word embeddings, word embedding, embeddings, embedding, word2vec, word vectors :: embedding
image pixels, pixels, pixel, bitmap, digital image, image representation, bitmap image :: pixelgrid 16
sound sampling, sampling rate, sampling, analogue to digital, digital sound, digital audio, sample rate :: samplewave 24; 3 bits
data compression, compression :: runlength WWWWWBBBWWR
alkanes, alkane, saturated hydrocarbons, homologous series :: skeletal ethane, propane, butane, pentane
hydrocarbons, hydrocarbon :: skeletal hexane, hex-1-ene, hex-1-yne, benzene
alkenes, alkene, unsaturated hydrocarbons :: skeletal propene, but-1-ene, but-2-ene
alkynes, alkyne :: skeletal propyne, but-1-yne, but-2-yne
alcohols, alcohol functional group, primary secondary and tertiary alcohols, primary secondary tertiary alcohols :: skeletal butan-1-ol, butan-2-ol, 2-methylpropan-2-ol
aldehydes and ketones, aldehydes, ketones, aldehyde, ketone, carbonyl compounds, carbonyl group :: skeletal propanal, propanone
carboxylic acids, carboxylic acid :: skeletal methanoic acid, ethanoic acid, benzoic acid
esters, ester :: skeletal methyl ethanoate, ethyl ethanoate, ethyl propanoate
amines, amine :: skeletal ethylamine, diethylamine, triethylamine
amides, amide, peptide bond, amide bond :: skeletal glycine + alanine -> NCC(=O)NC(C)C(=O)O + water
haloalkanes, halogenoalkanes, alkyl halides, haloalkane, halogenoalkane :: skeletal chloroethane, 2-bromopropane, 2-chloro-2-methylpropane
functional groups, functional group, organic functional groups :: skeletal ethanol, ethanal, propanone, ethanoic acid, ethylamine, ethanamide
structural isomers, structural isomerism, constitutional isomers, chain isomers :: skeletal pentane, 2-methylbutane, 2,2-dimethylpropane
functional group isomers, functional isomers :: skeletal ethanol, methoxymethane
geometric isomers, geometric isomerism, cis trans isomers, cis trans isomerism, e z isomerism, stereoisomers, stereoisomerism :: skeletal cis-but-2-ene, trans-but-2-ene
esterification, fischer esterification, making an ester, condensation reaction :: skeletal ethanoic acid + ethanol ⇌[H2SO4, heat] ethyl ethanoate + water
ester hydrolysis, saponification, hydrolysis of esters :: skeletal ethyl ethanoate + sodium hydroxide -> sodium ethanoate + ethanol
hydrogenation, hydrogenation of alkenes :: skeletal ethene + hydrogen ->[Ni, heat] ethane
hydration of ethene, hydration of alkenes, making ethanol :: skeletal ethene + water ->[H3PO4, 300 °C] ethanol
addition of bromine, electrophilic addition, bromine water test, test for alkenes :: skeletal ethene + bromine -> 1,2-dibromoethane
markovnikovs rule, markovnikov addition, markovnikov :: skeletal propene + hydrogen bromide -> 2-bromopropane
dehydration of alcohols, elimination reaction, elimination reactions :: skeletal ethanol ->[H3PO4, heat] ethene + water
oxidation of alcohols, oxidation of ethanol, alcohol oxidation :: skeletal ethanol ->[oxidise] ethanal ->[oxidise] ethanoic acid
nitration, nitration of benzene, electrophilic aromatic substitution, electrophilic substitution :: skeletal benzene ->[HNO3, H2SO4] nitrobenzene
friedel crafts reaction, friedel crafts, friedel crafts acylation :: skeletal benzene + ethanoyl chloride ->[AlCl3] phenylethanone + hydrogen chloride
nucleophilic substitution, sn2, sn2 reaction, sn1, sn1 reaction :: skeletal bromoethane + ammonia -> ethylamine + hydrogen bromide
free radical substitution, radical substitution, chlorination of methane :: skeletal methane + chlorine ->[UV light] chloromethane + hydrogen chloride
synthesis of aspirin, making aspirin, aspirin synthesis :: skeletal salicylic acid + acetic anhydride -> aspirin + ethanoic acid
aromatic compounds, aromaticity, arenes, aromatic hydrocarbons :: skeletal benzene, naphthalene, anthracene
heterocycles, heterocyclic compounds :: skeletal pyridine, pyrrole, furan, thiophene
amino acids, amino acid, amino acid structure :: skeletal glycine, alanine, serine, cysteine
essential amino acids :: skeletal valine, leucine, lysine, phenylalanine, methionine, tryptophan
nucleobases, dna bases, nitrogenous bases, purines and pyrimidines, nucleobase :: skeletal adenine, guanine, cytosine, thymine
steroids, steroid hormones, steroid :: skeletal cholesterol, testosterone, oestradiol, cortisol
fatty acids, saturated and unsaturated fats, saturated and unsaturated fatty acids, unsaturated fatty acid :: skeletal stearic acid, oleic acid
monosaccharides, monosaccharide, simple sugars :: skeletal glucose, fructose, ribose
disaccharides, disaccharide :: skeletal sucrose, lactose
neurotransmitters, neurotransmitter :: skeletal dopamine, serotonin, acetylcholine, gaba
painkillers, analgesics :: skeletal aspirin, paracetamol, ibuprofen
skeletal formula, skeletal formulae, organic chemistry, line structures, smiles notation, smiles :: skeletal 2-methylbutan-1-ol
krebs cycle, citric acid cycle, tca cycle :: cycle Acetyl joins -> Citrate -> Carbon dioxide leaves -> NADH is made -> ATP is made -> Oxaloacetate
glycolysis :: flow Glucose -> Two 3-carbon sugars -> Two pyruvate (2 ATP gained)
cellular respiration, aerobic respiration, stages of respiration :: flow Glucose -> Glycolysis -> Krebs cycle -> Electron chain -> ATP && = C_6H_12O_6 + 6O_2 -> 6CO_2 + 6H_2O
speciation, allopatric speciation, how new species form :: flow One population -> Split by a barrier -> Each changes alone -> They can no longer breed (two species)
mendelian genetics, mendelian inheritance, monohybrid cross, mendels laws, law of segregation, punnett square, punnett squares :: punnett Bb x Bb
phylogenetic tree, phylogenetic trees, phylogenetics :: cladogram Shark; Frog: four legs; Lizard: dry eggs; Cat: fur; Human: walks upright
trophic levels, trophic level, energy pyramid, pyramid of energy, ecological pyramid :: foodchain Grass 10000; Grasshopper 1000; Frog 100; Hawk 10
food web, food webs :: pondfoodweb
prokaryotic cell, prokaryote, prokaryotes, prokaryotic cells :: bacterium
carrying capacity, logistic population growth, limits to growth :: graph y=100/(1+19*exp(-x)) from 0 to 8
buffer solution, buffer solutions, buffer, henderson hasselbalch equation :: titration weak acid
lac operon, operon, operons, gene regulation :: operon
crispr, crispr cas9, gene editing :: crispr
electron transport chain, oxidative phosphorylation, chemiosmosis :: echain
atp synthase :: atpsynthase
sodium potassium pump, sodium pump, active transport pump :: sodiumpump
molarity, molar concentration, concentration of solution :: bars 0.5 L 2; 1 L 1; 2 L 0.5 && = c = n / V
percent yield, percentage yield :: bars expected 20 g; collected 15 g && = 15/20 = 75%
raoults law, vapour pressure of solution :: graph y=100x from 0 to 1 && = p = x p_0
arrhenius equation, arrhenius law, temperature and reaction rate :: graph y=exp(-5/x) from 0.2 to 8 && = k = A e^(-E/(R T))
nernst equation :: graph y=1.1-0.0592*x from 0 to 5 && = E = E_0 - (R T)/(n F) ln Q
hesss law, hess law, enthalpy cycle :: flow Reactants -> In-between -> Products (same total heat by any path)
redox reaction, redox, redox reactions, oxidation and reduction, oxidation number, oxidation state :: flow Zinc gives 2 electrons (oxidised) -> Copper ion takes them (reduced)
colligative properties, boiling point elevation, freezing point depression :: bars pure water 0; some salt -4; more salt -8
solubility product, common ion effect :: graph y=1/x from 0.2 to 5 && = K = [Ag^+] [Cl^-]
chirality, chiral molecules, enantiomers, optical isomers :: chiral H, OH, CH3, COOH
isomers, isomerism :: skeletal butane, 2-methylpropane
empirical formula, molecular formula :: flow Grams -> Moles -> Divide by the smallest -> Whole numbers
el nino, la nina, southern oscillation :: flow Trade winds weaken -> Warm water slides east -> Rain moves with it -> Drought in the west
richter scale, moment magnitude, earthquake magnitude :: graph y=10^x from 0 to 4
weathering, physical weathering, freeze thaw weathering :: flow Water enters a crack -> It freezes and swells -> The crack widens -> The rock breaks
virus life cycle, viral replication, lytic cycle, how viruses multiply :: cycle Virus lands -> Genes go in -> Cell copies them -> New viruses burst out
blood clotting, clotting cascade, coagulation, haemostasis :: flow Vessel is cut -> Platelets stick -> Fibrin threads form a net -> The clot seals it
cell cycle, phases of cell cycle, interphase :: cycle Grow (G1) -> Copy DNA (S) -> Check and grow (G2) -> Divide (M)
apoptosis, programmed cell death :: flow A death signal -> Cutting enzymes wake -> The cell shrinks -> Neighbours eat the pieces
calvin cycle, light independent reactions, dark reactions, carbon fixation :: cycle CO2 is caught -> ATP and NADPH spent -> Sugar leaves -> RuBP rebuilt
light reactions, light dependent reactions, photolysis :: flow Light hits chlorophyll -> Water is split (oxygen leaves) -> Protons pile up -> ATP and NADPH are made
feedback inhibition, end product inhibition :: cycle Enzyme works -> Product builds up -> Product blocks the enzyme -> Product runs low
mutation, gene mutation, point mutation, types of mutation :: compare Normal: THE CAT ATE | Changed letter: THE CAR ATE | Lost letter: THC ATA TE
sex linkage, sex linked inheritance, x linked inheritance :: table , X (dad), Y (dad); X (mum), girl safe, boy safe; x (mum), girl carries, boy shows it
pedigree, pedigree chart, pedigree analysis :: pedigree Ann* + Bob -> Cara*, Dan; Cara* + Eli -> Fay, Gus*
adaptive radiation, darwins finches :: flow One ancestor arrives -> Empty places to live -> Each group adapts -> Many new species
coevolution, evolutionary arms race :: cycle Prey runs faster -> Slow hunters starve -> Hunters run faster -> Slow prey is caught
double circulation, circulatory system pathway :: cycle Right heart -> Lungs (picks up oxygen) -> Left heart -> Body (drops oxygen)
transpiration, transpiration stream, cohesion tension theory :: flow Roots take in water -> Xylem carries it up -> Leaves lose it as vapour (this pulls more up)
translocation in phloem, phloem transport, pressure flow hypothesis :: flow Leaf loads sugar -> Water follows in -> Pressure pushes sap -> Root unloads sugar
tropism, phototropism, auxin :: flow Light from one side -> Auxin moves to the shade -> Shaded side grows longer -> The stem bends to light
gas exchange, gas exchange in lungs :: diffusion 30 | 4
london dispersion forces :: bars dispersion 2; dipole 5; hydrogen bond 20; covalent bond 350
standard electrode potential, electrode potential, electrochemical series, standard reduction potential :: bars Li -3.04 V; Zn -0.76 V; H 0 V; Cu 0.34 V; Ag 0.80 V; F 2.87 V
polar molecule, polar molecules, molecular polarity, polarity of molecules :: vsepr CO2, H2O, NH3
reaction quotient :: table , What happens next; Q below K, makes more product; Q equals K, balance; Q above K, makes more reactant
condensation polymer, condensation polymerisation, nylon :: flow Two small molecules meet -> A bond forms -> Water leaves -> The chain grows
calorimetry, bomb calorimeter, heat of combustion, calorimeter :: flow Fuel burns in a sealed pot -> Water round it warms -> Heat = mass x 4.18 x rise
mass spectrometry, mass spectrometer reading, mass spectrum :: massspec ethanol
induced fit, induced fit model :: enzyme
linked genes, gene linkage, genetic linkage :: flow Two genes sit close together -> They travel together -> A crossover can part them (rare when close)
rankine cycle, steam power cycle, steam turbine cycle :: cycle Pump (water squeezed) -> Boiler (heat in) -> Turbine (work out) -> Condenser (heat out)
steel phase diagram, phase diagram steel, iron carbon diagram :: ironcarbon 0.4
hardness test, brinell test, vickers hardness, rockwell hardness :: compare Soft metal: deep dent, low number | Hard metal: shallow dent, high number
frequency modulation, amplitude modulation, am and fm, am radio, fm radio, carrier wave :: radio
concrete mix, concrete mix design, concrete :: pie Gravel 45 | Sand 26 | Water 18 | Cement 11
project critical path, critical path method, cpm, pert, pert chart, project network :: gantt Dig 0-3; Foundations 3-7; Walls 7-12; Order windows 3-9; Roof 12-15 | weeks
gantt chart, project schedule :: gantt Plan 0-2; Design 2-5; Build 5-10; Test 8-11; Launch 11-12 | weeks
value stream map, value stream mapping, lean manufacturing :: flow Order (minutes) -> Wait (3 days) -> Make (1 hour) -> Wait (5 days) -> Ship (minutes)
transport problem, transportation problem :: table Cost to send, Delhi, Pune, Have; Factory A, ₹4, ₹8, 60; Factory B, ₹6, ₹3, 40; Need, 50, 50, 100
pipeline hazard, pipeline hazards, data hazard, pipeline stall :: gantt First instruction 0-5; Bubble (must wait) 1-3; Second instruction 3-8 | clock ticks
markov decision process, mdp, bellman equation :: tree Robot, low battery: Charge (safe, no reward); Search: Finds a can (+5); Runs flat (-20)
sql injection, injection attack :: flow Attacker types code -> Site pastes it into a query -> Database obeys (leaks all)
surface of revolution, surfaces of revolution :: solid y=sqrt(x) from 0 to 4
uniform convergence, pointwise convergence :: compare Pointwise: each point settles in its own time | Uniform: the whole curve settles together
trig substitution, trigonometric substitution :: triangle right 3 4 5
normal force, normal reaction, reaction force :: forces block; weight down 20 N; normal up 20 N
church turing thesis, church turing, computability :: web Turing machine -> Computable: same power; Lambda calculus -> Computable: same power; Your laptop -> Computable: same power
cell signalling, signal transduction, second messenger :: flow Hormone lands (outside) -> Receptor changes shape -> Messenger spreads (inside) -> Cell responds
nitrogen fixation, nitrogen fixing bacteria :: flow Nitrogen in air (locked) -> Bacteria in roots -> Ammonium (usable) -> Plant protein
protein folding, protein structure levels, levels of protein structure :: ladder Chain of amino acids; Coils and sheets; One folded shape; Several chains together
blood sugar regulation, insulin and glucagon, glucose regulation :: bloodsugar
heart attack, myocardial infarction, coronary artery disease :: flow Fat builds in artery wall -> Wall cracks -> Clot blocks flow -> Heart muscle dies (minutes count)
stroke, brain attack :: compare Blocked vessel: about 85 in 100, clot can be dissolved | Burst vessel: about 15 in 100, bleeding must be stopped
hypertension, high blood pressure :: gauge 150; 80 to 200; Upper pressure; normal 120; high 140
inflammation, inflammatory response :: flow Cut or germ -> Alarm chemicals -> Vessels widen (red, hot) -> White cells arrive (swelling)
fever, body temperature, pyrexia :: gauge 39; 35 to 42; °C; normal 37; fever 38
pneumonia, lung infection :: compare Healthy air sac: full of air, oxygen passes | Pneumonia: full of fluid, oxygen is blocked
metastasis, cancer spread, cancer spreading, tumour spread :: flow Tumour grows -> Cells break loose -> Ride the blood -> Settle elsewhere (new tumour)
kidney stone, kidney stones, renal stones :: flow Too little water -> Salts crowd together -> Crystal grows -> Stuck in the tube (pain)
cirrhosis, liver scarring, liver failure :: ladder Healthy liver; Fatty liver; Inflamed liver; Scarred for good
hepatitis, viral hepatitis :: table Type, Spread by, Vaccine; A, food and water, yes; B, blood and birth, yes; C, blood, no (but curable)
gastric ulcer, stomach ulcer, peptic ulcer :: scales Protects: mucus 2, new cells 1 | Attacks: acid 2, bacteria 2, painkillers 1
arthritis, osteoarthritis, rheumatoid arthritis :: compare Osteoarthritis: cartilage wears away, use makes it worse | Rheumatoid: body attacks the joint, worst in the morning
osteoporosis, bone loss, bone density :: trend 20 90; 30 100; 50 92; 60 78; 80 60 | bone, % of its peak
epilepsy, seizure, seizures :: compare Normal: cells fire in turn, messages stay clear | Seizure: cells fire all at once, a storm spreads
parkinsons disease, parkinsons :: flow Dopamine cells die -> Less dopamine -> Movement signals weaken -> Shaking and stiffness
alzheimers disease, alzheimers, dementia :: flow Sticky protein builds -> Links between cells fail -> Cells die -> Memory fades (newest first)
multiple sclerosis, ms disease, demyelination :: compare Healthy nerve: coated, signals leap | Damaged nerve: coat stripped, signals slow or stop
migraine, headache :: flow Yawning, cravings (hours before) -> Zigzag lights (1 hour) -> Throbbing pain (up to 3 days) -> Drained (next day)
clinical depression, major depression, causes of depression :: web Genes -> Depression; Stress -> Depression; Loneliness -> Depression; Depression -> Poor sleep; Poor sleep -> Depression: feeds it
half life of a drug, drug half life, elimination half life :: decay start 400; half-life 6; hours
anaesthesia, general anaesthetic, anaesthetic :: ladder Awake; Drowsy; Asleep; No pain, no movement
sepsis, blood poisoning, septic shock :: dominoes Infection; Alarm everywhere; Vessels leak; Pressure falls; Organs fail
circulatory shock, medical shock, types of shock :: tree Too little blood flow: Lost blood; Weak heart; Wide vessels (infection, allergy)
anaemia, iron deficiency, low iron :: compare Healthy blood: many red cells, plenty of oxygen | Anaemia: few or pale red cells, tired and breathless
haemophilia, sex linked disease :: pedigree Father + Carrier mother -> Daughter, Son*, Carrier daughter, Healthy son
sickle cell, sickle cell disease, sickle cell anaemia :: flow One letter of DNA -> One wrong amino acid -> Haemoglobin sticks -> Cells bend and block
malaria, malaria life cycle, plasmodium :: cycle Mosquito bites -> Liver (hides a week) -> Red cells burst (fever) -> Next mosquito drinks
tuberculosis, tb :: flow Breathed in -> Walled up in the lung (years) -> Defences weaken -> Wakes and spreads (cough)
influenza, flu, flu virus :: compare Drift: small changes, new vaccine each year | Shift: whole genes swapped, can start a pandemic
r0, r nought, reproduction number, basic reproduction number :: epidemic spread 2.5 days 120
randomised controlled trial, rct, clinical trial, randomised trial :: flow Volunteers -> Coin toss (chance decides) -> Drug or dummy pill -> Compare (nobody knew which)
cohort study, prospective study :: flow Healthy people -> Smokers and non-smokers -> Follow for years -> Count who falls ill
case control study, retrospective study :: flow Ill people and well people -> Look back -> Who was exposed? -> Compare the odds
bmi, body mass index :: numberline 15 to 40; point 18.5; point 25; point 30 && = BMI = \\frac{kg}{m^2} // weight over height squared
pregnancy, trimesters, stages of pregnancy, foetal development :: timeline Week 6 Heart beats; Week 12 Organs formed; Week 20 Kicks felt; Week 28 Eyes open; Week 40 Birth
menstrual cycle, ovulation, period cycle :: cycle Bleeding (days 1-5) -> Lining regrows -> Egg released (day 14) -> Lining waits (no pregnancy)
fertilisation, conception, human fertilisation :: flow Egg released -> Sperm meets egg (in the tube) -> Cells divide -> Settles in the womb (day 7)
birth, childbirth, labour stages, stages of labour :: ladder Womb opens; Baby is pushed out; Afterbirth follows
puberty, adolescence :: flow Brain sends the signal -> Ovaries or testes wake -> Hormones rise -> Body changes
ageing, ageing process, senescence :: trend 30 100; 40 96; 50 88; 60 78; 70 66; 80 54 | fitness, % of age 30
nutrition, balanced diet, food groups :: pie Vegetables and fruit 40 | Grains 35 | Protein 15 | Dairy 7 | Oils 3
vitamins, vitamin deficiency :: table Vitamin, Found in, Without it; A, carrots, night blindness; B1, whole grains, beriberi; C, citrus, scurvy; D, sunlight, soft bones
metabolism, catabolism, anabolism, catabolism and anabolism :: compare Breaking down: food to energy, releases heat | Building up: small to large, uses energy
thyroid, thyroid gland, thyroid hormone :: cycle Brain asks for more -> Thyroid makes hormone -> Body burns faster -> Enough: brain eases off
adrenal gland, adrenaline, fight or flight, stress response :: flow Threat seen -> Brain alarms -> Adrenaline released -> Heart races (ready to run)
circadian rhythm, body clock, biological clock :: clock 23:00
smell, olfaction, sense of smell :: flow Molecule floats in -> Fits a receptor -> Nerve fires -> Brain names it (coffee)
touch, sense of touch, skin receptors :: table Receptor, Feels; Near the surface, light touch; Deep down, vibration; Bare endings, pain and heat; Around hairs, a breeze
pain, pain pathway, nociception :: flow Injury -> Nerve endings fire -> Spinal cord (gate) -> Brain feels it
gait, gait cycle, walking cycle :: cycle Heel lands -> Foot flat -> Toe pushes off -> Leg swings
triage, emergency triage :: ladder Walking wounded; Can wait; Urgent; Now
cpr, resuscitation, basic life support :: cycle Check breathing -> Call for help -> 30 chest pushes -> 2 breaths
social contract, social contract theory :: compare Hobbes: life without rule is war, obey a strong ruler | Locke: rights come first, rulers serve | Rousseau: we rule ourselves
federalism, federal system, federal government :: compare Centre: army, money, foreign affairs | Shared: courts, taxes | States: police, schools
dictatorship, autocracy, authoritarianism :: pyramid One ruler; Loyal circle; Army and police; Everyone else
constitution, purpose of a constitution :: pillars Limits power | Shares power | Protects rights + top Constitution
bill becomes law, how a bill becomes law, passing a law, lawmaking :: flow Bill written -> First house votes -> Second house votes -> Head of state signs (law)
judicial review, constitutional review :: flow Parliament passes a law -> A citizen objects -> Court reads the constitution -> Law stands or falls
supreme court, court hierarchy, appeal courts :: pyramid Supreme court; High courts; District courts
human rights, universal declaration of human rights, fundamental rights :: pillars Life and liberty | Fair trial | Free speech | Schooling + top Human dignity
united nations, un, structure of the united nations :: tree United Nations: General Assembly (every country, one vote); Security Council (5 can veto); Court; Agencies (health, children, food)
nato, collective defence :: argument An attack on one is an attack on all; One member is attacked => All must answer
european union, eu, eu institutions :: tree European Union: Commission (proposes); Parliament (elected, votes); Council (ministers, votes); Court (settles)
world war 1, world war one, first world war, wwi, ww1 :: timeline 1914 Archduke shot; 1915 Trenches; 1916 Somme; 1917 US joins; 1918 Armistice
causes of world war 1, causes of ww1, causes of the first world war :: dominoes Archduke shot; Austria attacks Serbia; Russia mobilises; Germany attacks France; Britain joins
world war 2, world war two, second world war, wwii, ww2 :: timeline 1939 Poland invaded; 1940 France falls; 1941 Pearl Harbor; 1944 D-Day; 1945 Surrender
industrial revolution, industrialisation :: timeline 1764 Spinning jenny; 1776 Watt's engine; 1825 First railway; 1856 Cheap steel; 1882 Power station
russian revolution, october revolution, bolshevik revolution :: timeline 1905 First revolt; 1914 War; Feb 1917 Tsar falls; Oct 1917 Bolsheviks; 1922 USSR
american civil war, us civil war :: timeline 1860 Lincoln elected; 1861 War begins; 1863 Emancipation; 1865 South surrenders; 1865 Slavery ends
partition of india, indian partition :: timeline 1940 Lahore resolution; 1946 Talks fail; Aug 1947 Two countries; 1948 Gandhi killed; 1971 Bangladesh
mughal empire, mughals, mughal emperors :: timeline 1526 Babur; 1556 Akbar; 1628 Shah Jahan; 1658 Aurangzeb; 1857 Last emperor
roman empire, rome, fall of rome :: timeline 27 BC Augustus; 117 Largest; 313 Christianity allowed; 395 Split in two; 476 West falls
ancient egypt, pharaohs, egyptian civilisation :: timeline 3100 BC One kingdom; 2560 BC Great Pyramid; 1330 BC Tutankhamun; 1279 BC Ramesses II; 30 BC Cleopatra dies
black death, bubonic plague, the plague :: world Crimea -> Constantinople -> Venice -> Paris -> London
renaissance, italian renaissance :: timeline 1436 Florence dome; 1450 Printing press; 1503 Mona Lisa; 1512 Sistine ceiling; 1543 Copernicus
reformation, protestant reformation, martin luther :: flow Church sells pardons -> Luther protests (1517) -> Printing spreads it -> Church splits
enlightenment, age of reason :: table Thinker, Big idea; Locke, rights come first; Voltaire, free speech; Montesquieu, split power; Kant, dare to think
colonialism, imperialism, colonial economy :: cycle Raw cotton taken -> Mills in the empire -> Cloth sold back -> Local weavers ruined
slavery, slave trade, triangular trade, atlantic slave trade :: cycle Europe (guns, cloth) -> West Africa (people taken) -> Americas (sugar, cotton)
decolonisation, end of empire, independence movements :: timeline 1947 India; 1957 Ghana; 1960 Seventeen in Africa; 1962 Algeria; 1975 Angola
great depression, wall street crash, 1929 crash :: dominoes Shares crash; Banks fail; Factories close; Jobs vanish; Nobody buys
holocaust, the holocaust, shoah :: timeline 1933 Hitler in power; 1935 Rights removed; 1938 Kristallnacht; 1942 Death camps; 1945 Camps freed
apartheid, end of apartheid, nelson mandela :: timeline 1948 Apartheid begins; 1960 Sharpeville; 1964 Mandela jailed; 1990 Mandela freed; 1994 First free vote
civil rights movement, american civil rights, civil rights :: timeline 1954 Schools ruling; 1955 Bus boycott; 1963 I have a dream; 1964 Civil Rights Act; 1965 Voting Rights Act
cuban missile crisis, missile crisis :: flow Soviet missiles in Cuba -> US blockade -> Thirteen days -> Secret deal (both withdraw)
berlin wall, fall of the berlin wall :: timeline 1945 City split; 1948 Airlift; 1961 Wall built; 1989 Wall falls; 1990 One Germany
treaty of versailles, versailles treaty :: flow Germany loses -> Pays and gives up land -> Anger at home -> Hitler rises
utilitarianism, bentham, greatest happiness :: scales Happiness: five people 5 | Harm: one person 1
kantian ethics, categorical imperative, deontology, duty ethics :: flow I want to lie -> What if everyone lied? -> Trust would vanish -> So it is wrong
virtue ethics, golden mean, aristotle ethics :: spectrum Coward - Reckless: Courage 50
plato cave, allegory of the cave, platos cave, cave allegory :: thought cave
descartes cogito, cogito, cogito ergo sum, i think therefore i am :: argument I may doubt everything; But doubting is thinking => So I, the thinker, exist
empiricism, john locke empiricism, tabula rasa :: flow Blank page at birth -> The senses write on it -> Ideas combine -> Knowledge
rationalism, innate ideas, rationalism and empiricism, rationalism vs empiricism :: compare Rationalism: reason first, like maths | Empiricism: senses first, like science
existentialism, existence precedes essence, sartre :: compare A paper knife: purpose first, then made | A person: exists first, then chooses a purpose
stoicism, stoics, dichotomy of control :: compare Up to you: judgements, choices, effort | Not up to you: weather, luck, what others think
free will, determinism, free will and determinism :: argument Every event has a cause; My choices are events => My choices have causes
mind body problem, dualism, physicalism, mind and body :: compare Dualism: mind and body are two things | Physicalism: mind is what the brain does
problem of evil, epicurean paradox :: argument God is good and all-powerful; A good and powerful God would stop evil => There should be no evil
ship of theseus, identity over time :: thought ship of Theseus
chinese room, chinese room argument, searle :: thought Chinese room
veil of ignorance, original position, rawls, theory of justice :: thought veil of ignorance
schrodingers cat, cat in a box :: thought Schrodinger cat
logical fallacy, fallacies, logical fallacies :: table Fallacy, Sounds like; Straw man, attack a view nobody holds; Ad hominem, attack the person; Slippery slope, one step means disaster; False choice, only two options
syllogism, syllogisms, deductive argument :: argument All men are mortal; Socrates is a man => Socrates is mortal
haiku, haikus, japanese poetry :: table Line, Syllables; First, 5; Second, 7; Third, 5
metaphor, simile, metaphor and simile, figurative language :: compare Simile: time is like a thief | Metaphor: time is a thief
heros journey, monomyth, hero journey :: cycle Call to adventure -> Tests and allies -> Darkest hour -> Reward -> Home, changed
plot structure, freytag pyramid, freytags pyramid, narrative arc, story structure :: storyarc beginning: a poor clerk | rising: he borrows | climax: he is caught | ending: he confesses
tragedy, tragic hero, greek tragedy, hamartia :: storyarc beginning: a great man | rising: one flaw | climax: a fatal mistake | ending: he sees too late
irony, types of irony, dramatic irony :: compare Verbal: says the opposite of what is meant | Situational: the fire station burns down | Dramatic: we know, the hero does not
narrator, point of view, first person and third person, narrative voice :: compare First person: I opened the door | Third person: She opened the door | All-knowing: She did not know who waited
characters in hamlet, hamlet characters, hamlet :: cast Hamlet (prince), Claudius (king), Gertrude (queen), Ophelia | Hamlet -> Claudius: hates | Claudius -> Gertrude: married | Ophelia -> Hamlet: loves
romanticism, romantic movement, romantic poetry :: compare Enlightenment: reason, order, city | Romanticism: feeling, wildness, nature
modernism, modernist literature :: flow Old certainties break (war) -> Artists drop old forms -> Fragments, inner voices -> Make it new
postmodernism, postmodern :: compare Modernism: seeks one deep truth | Postmodernism: doubts any one truth, plays with styles
cubism, cubist painting :: compare Usual picture: one eye, one moment | Cubism: many sides at once, flat pieces
impressionism, impressionists, impressionist painting :: compare Studio painting: smooth, dark, finished | Impressionism: quick dabs, outdoor light, one moment
scales, musical scales, major scale :: music C major scale
minor scale, natural minor :: music A minor scale
circle of fifths, key signatures, circle of fifth :: circleoffifths C
rhythm, musical rhythm, beat and rhythm :: drumgrid pulse x.x.x.x. ; clap ..x...x. ; drum x..x..x.
polyrhythm, three against two, three against four :: drumgrid three x...x...x... ; four x..x..x..x..
counterpoint, fugue, polyphony :: gantt First voice 0-12; Second voice, same tune 3-12; Third voice 6-12 | bars
gothic architecture, gothic cathedral, flying buttress :: compare Romanesque: round arch, thick wall, small window | Gothic: pointed arch, thin wall, huge window
classical orders, greek columns, doric ionic corinthian, greek orders :: compare Doric: plain top, no base | Ionic: scroll top, slim | Corinthian: leafy top, ornate
bauhaus, bauhaus design, form follows function :: flow Art -> Craft -> Factory -> Good things for everyone
film editing, film montage, kuleshov effect :: compare Face, then soup: he looks hungry | Same face, then coffin: he looks sad
maslow hierarchy, hierarchy of needs, maslows hierarchy of needs, maslow pyramid :: pyramid Become your best; Respect; Love and friends; Safety; Food, water, sleep
piaget stages, piaget, cognitive development, stages of cognitive development :: ladder 0-2: senses and touch; 2-7: pretend, own view only; 7-11: logic with real things; 11+: abstract ideas
attachment theory, attachment styles, strange situation :: compare Secure: upset, soon comforted | Avoidant: turns away | Anxious: clings, hard to calm
cognitive dissonance, festinger :: flow I value health -> But I smoke -> Discomfort -> Change the habit, or the story
bystander effect, diffusion of responsibility :: bars Alone 85%; With one other 62%; With four others 31%
milgram experiment, milgram, obedience to authority :: bars Experts' guess 1%; What happened 65%
stanford prison experiment, zimbardo :: flow Students given roles -> Guards turn cruel -> Prisoners break down -> Stopped after six days
freud, id ego superego, psychoanalysis, ego :: iceberg What we know: ego, daily thoughts | What is hidden: id, wishes, fears, old memories
social class, class structure, social stratification :: pyramid Upper class; Middle class; Working class; Poorest
culture, cultural iceberg, iceberg model of culture :: iceberg What you see: food, dress, language, festivals | What is hidden: beliefs, manners, ideas of time, ideas of fairness
kinship, family tree, kinship diagram :: pedigree Grandfather + Grandmother -> Father, Aunt; Father + Mother -> Me, Sister
ritual, rite of passage, rites of passage :: flow Leave the old role -> In between (neither) -> Return with a new role
globalisation, global supply chain :: world Congo -> China -> Vietnam -> United States
urbanisation, growth of cities, urban population :: trend 1950 30; 1970 37; 1990 43; 2007 50; 2020 56 | % living in cities
demographic transition, demographic transition model :: ladder Many born, many die; Fewer die, numbers soar; Fewer born, growth slows; Few born, few die
migration, push and pull factors, push pull factors, human migration :: compare Push: war, drought, no work | Pull: jobs, safety, family
language family, indo european languages, language families, indo european :: tree Indo-European: Germanic (English, German); Romance (French, Spanish); Indo-Aryan (Hindi, Bengali); Slavic (Russian)
morphology, morphemes, morpheme, word parts :: word un (not) + break (snap) + able (can be) = unbreakable
grammar, parts of a sentence, sentence structure :: sentence: The old fox (subject) | jumped (verb) | over the wall (place)
contract law, elements of a contract, contract :: flow Offer -> Acceptance -> Something each gives -> Binding contract
tort, tort law, civil wrong :: tree Tort: On purpose (assault, trespass); Careless (negligence); Strict (dangerous goods)
negligence, duty of care, donoghue v stevenson :: flow Duty of care -> Duty broken -> That caused it -> Real harm (all four)
criminal trial, jury trial, courtroom :: court judge (keeps order); prosecution; defence; jury (decides the facts); witness
burden of proof, standard of proof, beyond reasonable doubt :: gauge 95; 0 to 100; How sure?; civil case 50; criminal case 90
mens rea, actus reus, mens rea and actus reus, elements of a crime :: venn Guilty act: deed; Guilty mind: intent; both: crime
patent, patents, how a patent works :: flow New invention -> Tell everyone how it works -> 20 years alone -> Free for all
copyright, intellectual property, types of intellectual property :: table Right, Protects, Lasts; Patent, inventions, 20 years; Copyright, books and songs, life + 60 or 70; Trademark, names and logos, while in use
corporate structure, company structure, organisation chart, org chart :: tree Chief executive (chosen by the board): Finance; Making; Selling; People
balance sheet, statement of financial position :: balancesheet Cash 500, Van 300 | Loan 200 | Owner
income statement, profit and loss, profit and loss account :: waterfall Sales 900; Materials -300; Wages -250; Rent -100; Profit
cash flow, cash flow statement :: waterfall Start 200; Customers pay 700; Suppliers -400; New van -250; Loan 100; End
porter five forces, porters five forces, five forces :: web New rivals -> Your firm; Buyers -> Your firm; Suppliers -> Your firm; Substitutes -> Your firm; Old rivals -> Your firm
marketing mix, four ps, 4 ps of marketing, four ps of marketing :: pillars Product (what) | Price (how much) | Place (where) | Promotion (who hears) + top Customer
product life cycle, product lifecycle :: trend 0 2; 1 6; 2 22; 3 55; 4 78; 5 84; 6 80; 7 60; 8 35 | sales, year by year
x ray, x rays, x ray imaging, radiograph :: flow X-ray tube -> Soft tissue (passes through) -> Bone (stops most) -> Film (bone shows white)
reflection of light, law of reflection of light, light reflection :: mirror plane
phase change, phase changes, change of state, changes of state, states of matter change :: flow Ice (locked) -> Water (sliding) -> Steam (flying free)
ultrasound, ultrasound scan, sonography :: flow Probe sends a click -> Bounces off the baby -> Echo returns -> Delay gives depth
wedge, screw, wheel and axle, inclined plane machine :: simplemachines
dna replication, replication of dna, okazaki fragments, semiconservative replication :: replicationfork
eclipse solar :: moon eclipse solar
eclipse lunar :: moon eclipse lunar
nitrogen cycle, the nitrogen cycle :: cycle Nitrogen in air -> Bacteria fix it -> Plants build protein -> Animals eat -> Decay makes ammonia -> Bacteria free it
urban heat island, heat island effect :: bars Countryside 20 °C; Suburbs 22 °C; City park 23 °C; City centre 25 °C
scale of a map, map scale :: compare Large scale: small area, single houses | Small scale: whole region, only cities && 1 : 50\\,000 \\Rightarrow 2\\,\\text{cm} = 1\\,\\text{km} // two times fifty thousand centimetres
desertification :: cycle Trees cut -> Bare soil -> Wind and rain strip it -> Less grows
remittances :: flow Worker abroad -> Money sent home -> Family spends -> School and housing at home
gini coefficient, gini index :: gini 4 9 14 22 51 && G = \\frac{A}{A+B} // gap from the equal line, over the whole triangle
human development index, hdi :: tree Human development index: Health (life expectancy); Education (years of school); Income (per person) && \\text{HDI} = \\sqrt[3]{H \\times E \\times I} // geometric mean of three scores
dependency ratio :: bars Under 15: 25; Working age: 60; Over 64: 15 && \\frac{25+15}{60} \\approx 0.67 // two dependants for every three workers
epicentre, epicenter, hypocentre :: seismograph
acid rain :: flow Coal and cars -> Sulphur and nitrogen gases -> Acid forms in clouds -> Acid rain -> Dead lakes, eaten stone
ecological footprint :: scale What we use: food, fuel, timber | What Earth renews: land, sea, forest
renewable energy, renewables :: tree Renewable energy: Sun (light, heat); Wind (turbines); Water (rivers, tides); Ground (heat); Plants (wood, waste)
geothermal power, geothermal energy :: flow Cold water pumped down -> Hot rock heats it -> Steam rises -> Turbine spins -> Electricity
tidal power, tidal energy :: flow Tide rises -> Gate traps water -> Tide falls -> Water runs out through turbine -> Electricity
green revolution :: compare Gains: more grain, fewer famines | Costs: more water, more fertiliser, fewer crop types
special economic zone, sez, free trade zone :: compare Inside the zone: low tax, fast permits, export factories | Outside: normal tax, normal rules
adding fractions, addition of fractions :: fraction 1/2 + 1/3
subtracting fractions :: fraction 3/4 - 1/3
telling the time, reading a clock, tell the time :: clock 3:45
bar chart, bar graph :: bars Football 12; Cricket 18; Tennis 7; Swimming 9
pie chart, circle graph :: pie Rent 40 | Food 35 | Savings 25
probability scale :: spectrum Impossible - Certain: snow in July 5, coin lands heads 50, sun rises 99
parts of speech, word classes :: table Class, Job, Example; Noun, names a thing, river; Verb, an action, run; Adjective, describes a noun, deep; Adverb, describes a verb, quickly; Preposition, shows place, under
punctuation, punctuation marks :: table Mark, Job; Full stop, ends a sentence; Comma, short pause or list; Question mark, asks; Apostrophe, owns or shortens; Colon, points ahead
synonyms, antonyms, synonyms and antonyms :: compare Synonyms, same meaning: big and large, fast and quick | Antonyms, opposite: big and small, fast and slow
alliteration :: quote Full fathom five thy father lies | Shakespeare
onomatopoeia :: table Word, Sound of; Buzz, a bee; Hiss, a snake; Splash, water; Crack, a branch
personification :: compare Plain: the wind was loud, the sun came out | Personified: the wind howled in anger, the sun smiled
essay structure, structure of an essay :: layers Introduction (question and claim); Point one (evidence); Point two (evidence); Other side (and reply); Conclusion (answer)
paragraph structure, peel paragraph :: layers Point (say it); Evidence (show it); Explain (why it matters); Link (back to the question)
food chain, food chains :: foodchain Grass 10000; Grasshopper 1000; Frog 100; Hawk 10
the five senses, five senses, senses :: tree Five senses: Sight (eyes, light); Hearing (ears, sound); Smell (nose, gases); Taste (tongue, dissolved food); Touch (skin, pressure)
internet, how the internet works, the internet :: network Laptop -> Router -> Provider -> Undersea cable -> Server
email, how email works, e-mail :: flow You write -> Your mail server -> Internet -> Their mail server -> Their inbox
password safety, strong passwords, password strength :: compare Weak: short, a name or date, used twice | Strong: long, random words, one per site && 26^{8} \\approx 2 \\times 10^{11},\\quad 26^{16} \\approx 4 \\times 10^{22} // twice as long is far more than twice as hard
colour harmony, color harmony, complementary colours, complementary colors :: colourwheel complementary blue
warm and cool colours, warm and cool colors, warm colours :: colourwheel warm
negative space :: compare Positive space: the object, what you name | Negative space: the gaps around it, what you should draw
gesture drawing :: flow Line of action -> Head, ribs, hips -> Limbs as sweeps -> Correct -> Next pose
grid layout, layout grid, grid system :: compare Without a grid: edges drift, eye wanders | With a grid: edges line up, eye knows where to go
logo design :: flow Who is it for -> Many sketches -> One simple shape -> Test tiny and in black -> Colour last
180 degree rule, the 180 degree rule :: rule180
storyboard, storyboarding :: flow Wide shot (where are we) -> Medium shot (who is here) -> Close-up (what they feel) -> Cutaway (what they see)
chord progression, chord progressions :: cycle I home -> V away -> vi sad turn -> IV leaning back
bass clef, f clef :: music C3 E3 G3 C4:h
treble clef, g clef, clefs :: music C4 E4 G4 C5:h
rondo form, rondo :: flow A (main tune) -> B (new) -> A (back) -> C (new) -> A (home)
equal temperament, twelve tone equal temperament :: music C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5 && f_n = 440 \\cdot 2^{n/12} // twelve equal steps double the pitch
checks and balances, separation of powers :: tree Power is split: Parliament (makes laws, can dismiss ministers); Government (runs things, picks judges); Courts (can strike down laws)
bicameral legislature, bicameral, two chambers :: flow Lower house (by population) -> Upper house (by state) -> Both agree -> Head of state signs -> Law
electoral college :: flow Voters choose -> State winner -> State electors -> Majority needed (270) -> President
contract formation, forming a contract :: flow Offer -> Acceptance -> Consideration (each gives something) -> Intention (to be bound) -> Contract
offer and acceptance :: talk office | Seller: This car for 5000. | Buyer: I accept.
consideration, consideration in contract law :: compare Buyer gives: money, a promise to pay | Seller gives: goods, a promise to deliver
habeas corpus :: flow Person held -> Judge orders: bring them here -> Jailer must show a lawful reason -> No reason: freed
precedent, stare decisis, legal precedent :: flow First case decided -> Reason recorded -> Similar case arrives -> Lower court must follow
trademark, trade mark :: compare Trademark: names and logos, who made it | Copyright: books, music, film | Patent: inventions, how it works
mind body dualism, cartesian dualism :: compare Mind: thinks, takes no space | Body: takes space, does not think
modus ponens :: argument If it rains, the street is wet; It rains => The street is wet
modus tollens :: argument If it rains, the street is wet; The street is dry => It did not rain
straw man, strawman, straw man fallacy :: talk Ann: We should drive less. | Bob: So you want to ban all cars?
dialectic, hegelian dialectic, thesis antithesis synthesis :: flow Thesis -> Antithesis -> Synthesis -> New thesis
occam's razor, ockham's razor, occams razor :: compare Few assumptions: footprints, a dog walked here | Many assumptions: a hoaxer, a fake paw, a helicopter
brain in a vat, simulation argument :: flow Brain in a jar -> Computer sends signals -> A world is felt -> No test from inside
freud iceberg, freuds iceberg, freud's iceberg :: iceberg Conscious: thoughts, perceptions | Unconscious: fears, urges, buried memories
stages of grief, five stages of grief :: flow Denial -> Anger -> Bargaining -> Depression -> Acceptance
stages of sleep, sleep stages, sleep cycle :: hypnogram
nature vs nurture, nature versus nurture :: compare Nature: genes, eye colour, blood group | Nurture: language, religion, habits | Both: height, temper, skill
conflict theory :: compare Those with power: own, make the rules | Those without: work, push for change
functionalism, structural functionalism :: tree Society: Family (raises); School (trains); Law (keeps order); Religion (binds)
cultural capital, bourdieu :: tree Capital: Economic (money, property); Social (who you know); Cultural (taste, manners, degrees)
participant observation, ethnography :: flow Enter the group -> Join daily life -> Write field notes -> Look for patterns -> Leave and explain
phoneme, phonemes, minimal pair :: compare pat and bat: only the first sound differs, two meanings | So: p and b are two phonemes
international phonetic alphabet, ipa chart, vowel chart :: vowelchart
great vowel shift :: vowelchart shift
language family tree :: tree Indo-European: Germanic (English, German); Romance (French, Spanish); Slavic (Russian, Polish); Indo-Iranian (Hindi, Persian); Hellenic (Greek)
pidgin and creole, pidgin, creole language :: flow Two groups meet -> Pidgin (few words, no native speakers) -> Children grow up with it -> Creole (full language)
speech acts, speech act theory :: compare What is said: it is cold in here | What is meant: please close the window | What happens: you close it
grice maxims, gricean maxims, grice's maxims, cooperative principle :: tree Be helpful: Quantity (enough, not more); Quality (true); Relation (to the point); Manner (clear)
semantics :: compare Semantics: what the words mean | Pragmatics: what the speaker means here
pragmatics :: talk Ann: Can you pass the salt? | Bob: Here you are.
writing systems, types of writing :: table System, One sign is, Example; Alphabet, a sound, Latin; Abjad, a consonant, Arabic; Abugida, consonant with vowel, Hindi; Syllabary, a syllable, Japanese kana; Logographic, a word, Chinese
rosetta stone :: layers Hieroglyphs (priests); Demotic (daily script); Greek (could still be read)
feudal system, feudalism, feudal pyramid :: pyramid King (owns the land); Lords (hold land, send knights); Knights (fight); Peasants (farm)
world war one trenches, trench system, life in the trenches :: trench
schlieffen plan :: flow Hold in the east -> Sweep through Belgium -> Circle Paris -> France falls in six weeks -> Turn on Russia
roman republic, government of the roman republic :: tree Roman Republic: Consuls (two, one year); Senate (advises, holds the purse); Assemblies (vote on laws); Tribunes (can veto)
magna carta :: timeline 1215 King John seals it; 1225 Reissued; 1297 Becomes statute; 1628 Petition of Right; 1791 US Bill of Rights
scramble for africa, berlin conference, partition of africa :: timeline 1870 About a tenth held; 1884 Berlin Conference; 1896 Ethiopia wins at Adwa; 1914 About nine tenths held
indus valley, indus valley civilisation, harappan civilisation, indus valley civilization :: world Pakistan; India; Harappa; Mohenjo-daro
roman road, roman roads, how romans built roads :: layers Paving stones (curved, sheds rain); Gravel and sand; Rubble; Large flat stones; Packed earth
telegraph, morse code, the telegraph :: flow Key pressed -> Circuit closes -> Current runs down the wire -> Electromagnet clicks -> Dots and dashes read
serif and sans serif, serif vs sans serif, typography :: serif
greek temple orders, three orders of columns :: orders
keyboard layout, qwerty :: layers Q W E R T Y U I O P; A S D F G H J K L; Z X C V B N M
dome, how a dome works :: arches
`;
const norm = s => s.toLowerCase().replace(/['’`]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|a|an)\b(?= \S)/g, ' ').replace(/(\w{3,})iz(e|es|ed|ing|ation|er)\b/g, '$1is$2').replace(/\bcenter/g, 'centre').replace(/\bcolor/g, 'colour').replace(/\banalog\b/g, 'analogue').replace(/\s+/g, ' ').trim();
const MAP = {}, NICE = {}; export const ROWS = [];
for (const row of T.split('\n')) { const [n, r] = row.split(' :: '); if (!r) continue; const [s, eq] = r.split(' && '), [l, ...beats] = /^(skeletal|pedigree|word) /.test(s) ? [s] : s.split(/\s\+\s(?=(?:top|meet|roots?|angles?|tangent|distance|midpoint|slope|derivative|max|min|area|discs|slice|boundary|components|sum|span|det|equal|wavelength|cross|compress|find|hide|another|y ?=|[A-Za-z]{4,})\b)/), v = { l: l.trim(), beats: beats.map(z => z.trim()), eq: eq && eq.replace(/^=\s*/, '') }; ROWS.push({ names: n.split(',').map(z => z.trim()), line: s }); for (const z of n.split(',')) { const k = norm(z); if (k && !MAP[k]) { MAP[k] = v; NICE[k] = z.trim(); } } }
const TAIL = / (?:theorem|law|rule|principle|algorithm|diagrams?|graph|problem|formula|method|equation|model|curve|definition|explained|example|examples|basics|introduction|concept|animation|visual|visualisation|picture|drawing)$/, HEAD = /^(?:draw|show|picture of|diagram of|graph of|what is|what are|how does|introduction to|intro to|basics of|explain|visualise|animate) /;
/* the whole line must be the topic's name; anything with numbers of its own is the writer's own example */
export function topic(line) { if (line.length > 60 || /[=;:|<>]|->/.test(line)) return null; let k = norm(line); for (let i = 0; i < 4 && k; i++) { if (Object.hasOwn(MAP, k)) return { ...MAP[k], name: NICE[k] }; const q = k.replace(HEAD, ''); k = q !== k ? q : k.replace(TAIL, '') !== k ? k.replace(TAIL, '') : ''; } const c = molName(line); return c ? { l: 'skeletal ' + c, beats: [], name: c[0].toUpperCase() + c.slice(1) } : null; }
export const TOPICS = Object.keys(MAP);
/* titles too ordinary to be sure of: never add a drawing from these alone */
const VAGUE = new Set('function functions work ring rings group groups set sets power powers process memory tree trees index field slope series roots rotation reflection scaling sums units precision tension spin velocity speed drag logic average mean mode median span basis norm rank kernel matrix graph binary bit bits byte array register sprint encryption sampling compression transaction transactions acid agile attention embedding interrupt infinity independence volume proportion symmetry translations domain vector vectors latch log logs polynomial congruence debugging estimation expectation convolution pixel pixels frequency amplitude voltage resistance inertia'.split(' '));
export const fromTitle = t => { const k = norm(t); return VAGUE.has(k) ? null : topic(t); };
