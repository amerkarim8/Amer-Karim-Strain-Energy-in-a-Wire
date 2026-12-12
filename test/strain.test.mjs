import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('half the force times the extension', () => {
  const r = S.energyFromForce(100, 0.002);
  near(r.energy, 0.1);
  near(r.stiffness, 50000);
  near(r.fromStiffness, r.energy);
});

test('the same wire gives the same energy both ways', () => {
  const r = S.energyFromWire(100, 2, 1e-6, 2e11);
  near(r.extension, 1e-3);
  near(r.energy, 0.05);
  near(r.halfForceExtension, r.energy);
  near(r.stiffness, 1e5);
});

test('doubling the force quadruples the stored energy', () => {
  const one = S.energyFromWire(100, 2, 1e-6, 2e11);
  const two = S.energyFromWire(200, 2, 1e-6, 2e11);
  near(two.energy / one.energy, 4);
  near(two.extension / one.extension, 2);
});

test('a longer wire stores more energy for the same force', () => {
  const short = S.energyFromWire(100, 1, 1e-6, 2e11);
  const long = S.energyFromWire(100, 3, 1e-6, 2e11);
  near(long.energy / short.energy, 3);
});

test('energy density agrees from stress and strain and from the modulus', () => {
  const r = S.energyDensity(1e8, 5e-4, 2e11);
  near(r.density, 25000);
  near(r.fromYoung, 25000);
  near(r.diff, 0, 1e-12);
});

test('the area under a straight load-extension graph is half the last force times the extension', () => {
  const r = S.energyFromGraph([{ extension: 0, force: 0 }, { extension: 0.001, force: 100 }, { extension: 0.002, force: 200 }]);
  near(r.energy, 0.2);
  near(r.straightLineEnergy, 0.2);
  near(r.energy, r.straightLineEnergy);
});

test('a graph that curves upward stores more than the straight line would', () => {
  const r = S.energyFromGraph([{ extension: 0, force: 0 }, { extension: 0.001, force: 100 }, { extension: 0.002, force: 150 }]);
  near(r.energy, 0.175);
  near(r.straightLineEnergy, 0.15);
  assert.ok(r.energy > r.straightLineEnergy);
});

test('the graph refuses a single point and a shrinking extension', () => {
  assert.throws(() => S.energyFromGraph([{ extension: 0, force: 0 }]), /نقطتين على الأقل/);
  assert.throws(() => S.energyFromGraph([{ extension: 0.002, force: 10 }, { extension: 0.001, force: 20 }]), /لازم تزيد/);
  assert.throws(() => S.energyFromGraph([{ extension: 0, force: -1 }, { extension: 1, force: 2 }]), /موجبة أو صفر/);
});

test('the force and extension refusals carry their Arabic messages', () => {
  assert.throws(() => S.energyFromForce(-1, 0.001), /القوة لازم تكون موجبة أو صفر/);
  assert.throws(() => S.energyFromForce(10, -0.001), /الاستطالة لازم تكون موجبة أو صفر/);
  assert.throws(() => S.energyFromForce(0, 0.001), /لازم يكونوا أكبر من صفر/);
  assert.throws(() => S.energyFromForce(10, 0), /لازم يكونوا أكبر من صفر/);
});

test('the wire refusals name the quantity that is not positive', () => {
  assert.throws(() => S.energyFromWire(10, 0, 1e-6, 2e11), /الطول لازم يكون أكبر من صفر/);
  assert.throws(() => S.energyFromWire(10, 1, 0, 2e11), /مساحة المقطع لازم يكون أكبر من صفر/);
  assert.throws(() => S.energyFromWire(10, 1, 1e-6, 0), /معامل يونج لازم يكون أكبر من صفر/);
  assert.throws(() => S.energyDensity(0, 1e-3, 2e11), /لازم يكونوا أكبر من صفر/);
  assert.throws(() => S.energyFromForce('100', 0.001), /قيمة غير صالحة/);
});

test('a result too large for a double is reported, not printed as infinity', () => {
  assert.throws(() => S.energyFromWire(1e200, 1, 1e-6, 1e-200), /خارج نطاق الحساب العددي/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Strain.energyFromForce, 'function');
  near(sandbox.Strain.energyFromForce(100, 0.002).energy, 0.1);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not work the energy out itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Strain\.energyFromForce/);
  assert.match(page, /Strain\.energyFromWire/);
  assert.match(page, /Strain\.energyDensity/);
  assert.match(page, /Strain\.energyFromGraph/);
  assert.doesNotMatch(page, /0\.5 \*/);
});
