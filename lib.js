(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Strain = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  function finite(value) {
    if (!Number.isFinite(value)) throw new Error('الناتج خارج نطاق الحساب العددي');
    return value;
  }

  // energy stored when a force stretches a wire by an extension, E = 1/2 F x
  function energyFromForce(force, extension) {
    num(force, 'القوة'); num(extension, 'الاستطالة');
    if (force < 0) throw new Error('القوة لازم تكون موجبة أو صفر');
    if (extension < 0) throw new Error('الاستطالة لازم تكون موجبة أو صفر');
    if (force === 0 || extension === 0) throw new Error('القوة والاستطالة لازم يكونوا أكبر من صفر');
    var energy = finite(0.5 * force * extension);
    var stiffness = finite(force / extension);
    return {
      energy: energy,
      stiffness: stiffness,
      fromStiffness: finite(0.5 * stiffness * extension * extension),
      force: force,
      extension: extension
    };
  }

  // energy stored when a wire of known length, area and Young modulus carries a force
  function energyFromWire(force, length, area, young) {
    positive(force, 'القوة'); positive(length, 'الطول'); positive(area, 'مساحة المقطع'); positive(young, 'معامل يونج');
    var extension = finite(force * length / (area * young));
    var energy = finite(force * force * length / (2 * area * young));
    var stiffness = finite(area * young / length);
    return { extension: extension, energy: energy, stiffness: stiffness, halfForceExtension: finite(0.5 * force * extension) };
  }

  // energy density from stress and strain, and from the Young modulus and the strain
  function energyDensity(stress, strain, young) {
    num(stress, 'الإجهاد'); num(strain, 'الانفعال');
    if (stress < 0) throw new Error('الإجهاد لازم يكون موجب أو صفر');
    if (strain < 0) throw new Error('الانفعال لازم يكون موجب أو صفر');
    if (stress === 0 || strain === 0) throw new Error('الإجهاد والانفعال لازم يكونوا أكبر من صفر');
    var density = finite(0.5 * stress * strain);
    var out = { density: density, stress: stress, strain: strain };
    if (young !== undefined) {
      positive(young, 'معامل يونج');
      out.fromYoung = finite(0.5 * young * strain * strain);
      out.diff = Math.abs(out.fromYoung - density);
    }
    return out;
  }

  // energy from a load-extension graph, as the area under the points by the trapezium rule
  function energyFromGraph(points) {
    if (!Array.isArray(points) || points.length < 2) {
      throw new Error('لازم تدخل نقطتين على الأقل');
    }
    var area = 0, prev = null;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (!p || typeof p !== 'object') throw new Error('قيمة غير صالحة: نقطة رقم ' + (i + 1));
      num(p.extension, 'الاستطالة'); num(p.force, 'القوة');
      if (p.extension < 0 || p.force < 0) throw new Error('قيم الرسم لازم تكون موجبة أو صفر');
      if (prev) {
        if (p.extension <= prev.extension) throw new Error('الاستطالة لازم تزيد من نقطة للتانية');
        area += (p.force + prev.force) / 2 * (p.extension - prev.extension);
      }
      prev = p;
    }
    var last = points[points.length - 1];
    var linear = finite(0.5 * last.force * last.extension);
    return { energy: finite(area), straightLineEnergy: linear, points: points.length };
  }

  return {
    energyFromForce: energyFromForce,
    energyFromWire: energyFromWire,
    energyDensity: energyDensity,
    energyFromGraph: energyFromGraph
  };
}));
