# Amer Karim · Strain Energy in a Wire

The work a stretched wire stores: from force and extension, from the wire's dimensions and Young modulus, and from the area under a load-extension graph. In Arabic.

**Live:** https://amerkarim8.github.io/Amer-Karim-Strain-Energy-in-a-Wire/

## What it does

1. **Force and extension.** `E = ½ F x`, with the stiffness `k = F/x` and the same energy again as `½ k x²`, so the two forms of the rule check each other. 100 N over 2 mm is 0.1 J at 50 kN/m.
2. **A wire with dimensions.** `E = F² L / (2 A E_y)` for a 100 N load on a 2 m wire of 1 mm² and 200 GPa, which stretches 1 mm and stores 0.05 J, with the stress, the strain and the energy density `½ σ ε` beside it.
3. **The area under the graph.** Three points, integrated by the trapezium rule, next to the `½ F x` a straight line between the first and last points would give, so a curve that stiffens shows up as more stored energy than the straight line.

Refused in Arabic: a negative force or extension, a zero force, extension, length, area or modulus, a graph with fewer than two points, an extension that does not increase, and a result too large for a double.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Strain.energyFromForce(100, 0.002).energy         // 0.1 J
Strain.energyFromWire(100, 2, 1e-6, 2e11).energy  // 0.05 J
Strain.energyDensity(1e8, 5e-4, 2e11).density     // 25000 J/m³
Strain.energyFromGraph(points).energy             // the area under the points
```

The library works in SI units; the page converts mm² to m² and GPa to Pa before calling it.

## Tests

```bash
npm test
```

The 14 tests cover the two forms of `½ F x`, the wire formula both ways, the energy rising with the square of the force and in proportion to the length, the energy density agreeing from stress and strain and from the modulus, the straight and the stiffening graph, every refusal with its Arabic message, overflow, the library in a bare `vm` context, no duplicate id on the page, and the page loading that same library without working any energy out itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
