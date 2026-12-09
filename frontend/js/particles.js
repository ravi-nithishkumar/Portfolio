/**
 * 3D ECE (Electronics & Communication Engineering) Animation Scene
 * Renders real-time 3D perspective hardware & RF components:
 *  - Rotating 3D QFP IC / Microprocessor packages with gold pins
 *  - 3D Axial Color-Coded Resistors with leads
 *  - 3D Electrolytic Capacitors with dual leads
 *  - 3D Helical Copper Inductor Coils
 *  - 3D Glowing LEDs (Cyan, Emerald, Amber)
 *  - 3D RF Dipole Antennas with concentric signal pulses
 *  - 3D Extruded Logic Gate / Digital IC Blocks
 *  - 3D RF Orbital Rings, Sinusoidal Carrier Waves & PCB Bus Pulses
 */
(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = 1;
  const focalLength = 720;

  const pointer = { nx: 0, ny: 0, smoothX: 0, smoothY: 0 };
  let scrollOffset = window.scrollY || 0;

  window.addEventListener('mousemove', (e) => {
    pointer.nx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
    pointer.ny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
  });

  window.addEventListener('mouseout', () => {
    pointer.nx = 0;
    pointer.ny = 0;
  });

  window.addEventListener('scroll', () => {
    scrollOffset = window.scrollY || 0;
  }, { passive: true });

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  function rotate3D(p, rx, ry, rz) {
    let { x, y, z } = p;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y1 = y * cx - z * sx;
    let z1 = y * sx + z * cx;
    y = y1; z = z1;

    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x2 = x * cy + z * sy;
    let z2 = -x * sy + z * cy;
    x = x2; z = z2;

    const cz = Math.cos(rz), sz = Math.sin(rz);
    return { x: x * cz - y * sz, y: x * sz + y * cz, z };
  }

  function project(x, y, z) {
    const camX = pointer.smoothX * 72;
    const camY = pointer.smoothY * 46 + (scrollOffset * 0.04) % 90;
    const pz = z + focalLength;
    if (pz <= 25) return null;
    const scale = focalLength / pz;
    return {
      x: width * 0.5 + (x - camX) * scale,
      y: height * 0.5 + (y - camY) * scale,
      scale,
      z: pz
    };
  }

  function transformPoint(local, comp, rx, ry, floatY) {
    const r = rotate3D(
      { x: local.x * comp.size, y: local.y * comp.size, z: local.z * comp.size },
      rx,
      ry,
      comp.rz
    );
    return { x: r.x + comp.x, y: r.y + floatY, z: r.z + comp.z };
  }

  function drawLine3D(aLocal, bLocal, comp, rx, ry, floatY, stroke, lineWidth = 1.4) {
    const wa = transformPoint(aLocal, comp, rx, ry, floatY);
    const wb = transformPoint(bLocal, comp, rx, ry, floatY);
    const pa = project(wa.x, wa.y, wa.z);
    const pb = project(wb.x, wb.y, wb.z);
    if (!pa || !pb) return;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function drawShadedPrism(verts, faces, comp, rx, ry, floatY, fillFn, strokeColor) {
    const worldVerts = verts.map((v) => transformPoint(v, comp, rx, ry, floatY));
    const projVerts = worldVerts.map((v) => project(v.x, v.y, v.z));
    if (projVerts.some((p) => !p)) return;

    const sorted = faces.map((idx, faceId) => {
      const a = worldVerts[idx[0]], b = worldVerts[idx[1]], d = worldVerts[idx[idx.length - 1]];
      const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
      const vx = d.x - a.x, vy = d.y - a.y, vz = d.z - a.z;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      const light = Math.max(0.2, ((-nx * 0.35 - ny * 0.75 - nz * 0.55) / len + 1) * 0.5);
      const avgZ = idx.reduce((s, i) => s + worldVerts[i].z, 0) / idx.length;
      return { idx, faceId, avgZ, light, facing: nz < 0 };
    }).sort((f1, f2) => f2.avgZ - f1.avgZ);

    for (const f of sorted) {
      const pts = f.idx.map((i) => projVerts[i]);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fillStyle = fillFn(f);
      ctx.fill();
      ctx.strokeStyle = strokeColor(f);
      ctx.lineWidth = 1.05;
      ctx.stroke();
    }
  }

  // Helper to build a 3D octagonal cylinder along X or Y axis
  function makeCylinder(radius, length, sides, axis = 'y') {
    const half = length / 2;
    const verts = [];
    const faces = [];
    for (let ring = 0; ring < 2; ring++) {
      const pos = ring === 0 ? -half : half;
      for (let i = 0; i < sides; i++) {
        const t = (i / sides) * Math.PI * 2;
        const c = Math.cos(t) * radius;
        const s = Math.sin(t) * radius;
        if (axis === 'x') verts.push({ x: pos, y: c, z: s });
        else verts.push({ x: c, y: pos, z: s });
      }
    }
    const topCap = [];
    const botCap = [];
    for (let i = 0; i < sides; i++) {
      topCap.push(i);
      botCap.push(sides + (sides - 1 - i));
      const next = (i + 1) % sides;
      faces.push([i, next, sides + next, sides + i]);
    }
    faces.push(topCap, botCap);
    return { verts, faces };
  }

  // 1. QFP Microprocessor IC Packages
  const icVerts = [
    { x: -1, y: -0.22, z: -1 }, { x: 1, y: -0.22, z: -1 },
    { x: 1, y: -0.22, z: 1 }, { x: -1, y: -0.22, z: 1 },
    { x: -1, y: 0.22, z: -1 }, { x: 1, y: 0.22, z: -1 },
    { x: 1, y: 0.22, z: 1 }, { x: -1, y: 0.22, z: 1 }
  ];
  const icFaces = [
    [0, 3, 2, 1], [4, 5, 6, 7],
    [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]
  ];

  function drawChip(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.015 + c.phase) * 14;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);
    const [ar, ag, ab] = c.accent;

    for (const off of [-0.65, -0.22, 0.22, 0.65]) {
      drawLine3D({ x: off, y: 0.06, z: -1 }, { x: off, y: 0.06, z: -1.28 }, c, rx, ry, floatY, 'rgba(251,191,36,0.55)', 1.2);
      drawLine3D({ x: off, y: 0.06, z: 1 }, { x: off, y: 0.06, z: 1.28 }, c, rx, ry, floatY, 'rgba(251,191,36,0.55)', 1.2);
      drawLine3D({ x: -1, y: 0.06, z: off }, { x: -1.28, y: 0.06, z: off }, c, rx, ry, floatY, 'rgba(251,191,36,0.55)', 1.2);
      drawLine3D({ x: 1, y: 0.06, z: off }, { x: 1.28, y: 0.06, z: off }, c, rx, ry, floatY, 'rgba(251,191,36,0.55)', 1.2);
    }

    drawShadedPrism(
      icVerts, icFaces, c, rx, ry, floatY,
      (f) => f.faceId === 0
        ? `rgba(${Math.round(22 * f.light)}, ${Math.round(45 * f.light)}, ${Math.round(80 * f.light)}, ${f.facing ? 0.44 : 0.14})`
        : `rgba(${Math.round(ar * 0.4 * f.light)}, ${Math.round(ag * 0.4 * f.light)}, ${Math.round(ab * 0.4 * f.light)}, ${f.facing ? 0.32 : 0.1})`,
      (f) => `rgba(${ar}, ${ag}, ${ab}, ${f.facing ? 0.65 : 0.2})`
    );
  }

  // 2. Axial Color-Coded Resistors
  const resGeo = makeCylinder(0.32, 1.35, 8, 'x');
  function drawResistor(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.017 + c.phase) * 14;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);

    drawLine3D({ x: -1.35, y: 0, z: 0 }, { x: -0.68, y: 0, z: 0 }, c, rx, ry, floatY, 'rgba(203,213,225,0.65)', 1.6);
    drawLine3D({ x: 0.68, y: 0, z: 0 }, { x: 1.35, y: 0, z: 0 }, c, rx, ry, floatY, 'rgba(203,213,225,0.65)', 1.6);

    drawShadedPrism(
      resGeo.verts, resGeo.faces, c, rx, ry, floatY,
      (f) => `rgba(${Math.round(180 * f.light)}, ${Math.round(140 * f.light)}, ${Math.round(92 * f.light)}, ${f.facing ? 0.34 : 0.1})`,
      (f) => `rgba(251, 191, 36, ${f.facing ? 0.55 : 0.18})`
    );

    // Color-code rings (Red, Violet, Orange, Gold)
    const bands = [
      [-0.42, 'rgba(244,63,94,0.75)'],
      [-0.14, 'rgba(168,85,247,0.75)'],
      [0.14, 'rgba(249,115,22,0.75)'],
      [0.44, 'rgba(250,204,21,0.8)']
    ];
    for (const [bx, col] of bands) {
      drawLine3D({ x: bx, y: -0.32, z: 0 }, { x: bx, y: 0.32, z: 0 }, c, rx, ry, floatY, col, 2.2);
    }
  }

  // 3. Electrolytic Capacitors
  const capGeo = makeCylinder(0.45, 1.25, 10, 'y');
  function drawCapacitor(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.016 + c.phase) * 14;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);
    const [ar, ag, ab] = c.accent;

    drawLine3D({ x: -0.18, y: 0.62, z: 0 }, { x: -0.18, y: 1.3, z: 0 }, c, rx, ry, floatY, 'rgba(226,232,240,0.68)', 1.5);
    drawLine3D({ x: 0.18, y: 0.62, z: 0 }, { x: 0.18, y: 1.15, z: 0 }, c, rx, ry, floatY, 'rgba(226,232,240,0.68)', 1.5);

    drawShadedPrism(
      capGeo.verts, capGeo.faces, c, rx, ry, floatY,
      (f) => `rgba(${Math.round(ar * 0.55 * f.light)}, ${Math.round(ag * 0.55 * f.light)}, ${Math.round(ab * 0.55 * f.light)}, ${f.facing ? 0.36 : 0.1})`,
      (f) => `rgba(${ar}, ${ag}, ${ab}, ${f.facing ? 0.6 : 0.2})`
    );
  }

  // 4. Helical Copper Inductor Coils
  function drawInductor(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.014 + c.phase) * 15;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);

    drawLine3D({ x: -1.35, y: 0, z: 0 }, { x: -0.9, y: 0, z: 0 }, c, rx, ry, floatY, 'rgba(251,191,36,0.75)', 1.6);
    drawLine3D({ x: 0.9, y: 0, z: 0 }, { x: 1.35, y: 0, z: 0 }, c, rx, ry, floatY, 'rgba(251,191,36,0.75)', 1.6);

    ctx.beginPath();
    let started = false;
    const turns = 5;
    const steps = 75;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      const lx = -0.9 + t * 1.8;
      const ly = Math.cos(angle) * 0.36;
      const lz = Math.sin(angle) * 0.36;
      const wp = transformPoint({ x: lx, y: ly, z: lz }, c, rx, ry, floatY);
      const p = project(wp.x, wp.y, wp.z);
      if (!p) continue;
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.lineWidth = 2.0;
    ctx.stroke();
  }

  // 5. Glowing 3D LEDs
  const ledBody = makeCylinder(0.38, 0.85, 8, 'y');
  function drawLED(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.018 + c.phase) * 14;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);
    const [ar, ag, ab] = c.accent;
    const pulse = prefersReducedMotion ? 0.8 : 0.55 + 0.45 * Math.sin(tick * 0.06 + c.phase);

    drawLine3D({ x: -0.15, y: 0.42, z: 0 }, { x: -0.15, y: 1.25, z: 0 }, c, rx, ry, floatY, 'rgba(226,232,240,0.6)', 1.4);
    drawLine3D({ x: 0.15, y: 0.42, z: 0 }, { x: 0.15, y: 1.05, z: 0 }, c, rx, ry, floatY, 'rgba(226,232,240,0.6)', 1.4);

    drawShadedPrism(
      ledBody.verts, ledBody.faces, c, rx, ry, floatY,
      (f) => `rgba(${ar}, ${ag}, ${ab}, ${(f.facing ? 0.35 : 0.12) * pulse})`,
      (f) => `rgba(${ar}, ${ag}, ${ab}, ${f.facing ? 0.75 : 0.25})`
    );

    const wp = transformPoint({ x: 0, y: -0.42, z: 0 }, c, rx, ry, floatY);
    const p = project(wp.x, wp.y, wp.z);
    if (p) {
      const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 26 * p.scale);
      grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${0.55 * pulse})`);
      grad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 26 * p.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. 3D RF Dipole / Yagi Antenna with Expanding Signal Rings
  function drawAntenna(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.013 + c.phase) * 12;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);
    const [ar, ag, ab] = c.accent;

    // Boom + director elements
    drawLine3D({ x: 0, y: 1.1, z: 0 }, { x: 0, y: -1.1, z: 0 }, c, rx, ry, floatY, `rgba(${ar},${ag},${ab},0.7)`, 1.8);
    drawLine3D({ x: -0.9, y: -0.8, z: 0 }, { x: 0.9, y: -0.8, z: 0 }, c, rx, ry, floatY, 'rgba(251,191,36,0.75)', 1.6);
    drawLine3D({ x: -0.65, y: -0.3, z: 0 }, { x: 0.65, y: -0.3, z: 0 }, c, rx, ry, floatY, `rgba(${ar},${ag},${ab},0.65)`, 1.4);
    drawLine3D({ x: -0.45, y: 0.2, z: 0 }, { x: 0.45, y: 0.2, z: 0 }, c, rx, ry, floatY, `rgba(${ar},${ag},${ab},0.55)`, 1.3);

    // Expanding RF emission pulse from antenna tip
    const tipW = transformPoint({ x: 0, y: -1.1, z: 0 }, c, rx, ry, floatY);
    const tipP = project(tipW.x, tipW.y, tipW.z);
    if (tipP) {
      for (let waveIdx = 0; waveIdx < 2; waveIdx++) {
        const prog = ((tick * 0.014 + waveIdx * 0.5) % 1);
        const rad = (8 + prog * 36) * tipP.scale;
        ctx.beginPath();
        ctx.arc(tipP.x, tipP.y, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${(1 - prog) * 0.5})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
  }

  // 7. 3D Logic Gate / Digital Block (Extruded AND/Buffer Block)
  const gateVerts = [
    { x: -0.8, y: -0.65, z: -0.25 }, { x: 0.2, y: -0.65, z: -0.25 },
    { x: 0.85, y: -0.25, z: -0.25 }, { x: 0.85, y: 0.25, z: -0.25 },
    { x: 0.2, y: 0.65, z: -0.25 }, { x: -0.8, y: 0.65, z: -0.25 },
    { x: -0.8, y: -0.65, z: 0.25 }, { x: 0.2, y: -0.65, z: 0.25 },
    { x: 0.85, y: -0.25, z: 0.25 }, { x: 0.85, y: 0.25, z: 0.25 },
    { x: 0.2, y: 0.65, z: 0.25 }, { x: -0.8, y: 0.65, z: 0.25 }
  ];
  const gateFaces = [
    [0, 1, 2, 3, 4, 5],
    [11, 10, 9, 8, 7, 6],
    [0, 5, 11, 6], [2, 3, 9, 8], [0, 1, 7, 6], [4, 5, 11, 10]
  ];
  function drawLogicGate(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.015 + c.phase) * 14;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);
    const [ar, ag, ab] = c.accent;

    // 2 inputs + 1 output pins
    drawLine3D({ x: -1.35, y: -0.32, z: 0 }, { x: -0.8, y: -0.32, z: 0 }, c, rx, ry, floatY, 'rgba(34,211,238,0.75)', 1.5);
    drawLine3D({ x: -1.35, y: 0.32, z: 0 }, { x: -0.8, y: 0.32, z: 0 }, c, rx, ry, floatY, 'rgba(34,211,238,0.75)', 1.5);
    drawLine3D({ x: 0.85, y: 0, z: 0 }, { x: 1.4, y: 0, z: 0 }, c, rx, ry, floatY, 'rgba(16,185,129,0.85)', 1.6);

    drawShadedPrism(
      gateVerts, gateFaces, c, rx, ry, floatY,
      (f) => `rgba(${Math.round(ar * 0.35 * f.light)}, ${Math.round(ag * 0.35 * f.light)}, ${Math.round(ab * 0.35 * f.light)}, ${f.facing ? 0.3 : 0.1})`,
      (f) => `rgba(${ar}, ${ag}, ${ab}, ${f.facing ? 0.62 : 0.22})`
    );
  }

  // 0. 3D Extruded "ECE" Background Watermark framed cleanly in the open orbital zone
  function drawEceWatermark() {
    const center = project(15, -165, 520);
    if (!center) return;

    const fontSize = Math.round(Math.min(width, 1440) * 0.135 * center.scale * 1.45);
    const subSize = Math.max(9, Math.round(fontSize * 0.088));
    const depthLayers = 6;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;

    // Subtle 3D extrusion layers shifting opposite camera parallax
    for (let d = depthLayers; d >= 1; d--) {
      const dx = -pointer.smoothX * d * 2.2;
      const dy = -pointer.smoothY * d * 1.5 + d * 1.8;
      ctx.fillStyle = `rgba(14, 165, 233, ${0.018 + (depthLayers - d) * 0.004})`;
      ctx.fillText('ECE', center.x + dx, center.y + dy);
    }

    // Front face fill + crisp oscilloscope cyan/gold stroke
    const grad = ctx.createLinearGradient(center.x - fontSize, center.y - fontSize * 0.4, center.x + fontSize, center.y + fontSize * 0.4);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.075)');
    grad.addColorStop(0.5, 'rgba(16, 185, 129, 0.06)');
    grad.addColorStop(1, 'rgba(245, 158, 11, 0.07)');
    ctx.fillStyle = grad;
    ctx.fillText('ECE', center.x, center.y);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.13)';
    ctx.lineWidth = 1.25;
    ctx.strokeText('ECE', center.x, center.y);

    // Technical subtitle under "ECE"
    ctx.font = `600 ${subSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.fillText('ELECTRONICS & COMMUNICATION ENGINEERING', center.x, center.y + fontSize * 0.56);
    ctx.restore();
  }

  // Scene layout: balanced around outer edges & mid-depth so center hero text stays crisp
  const components = [
    { kind: 'chip', label: 'MCU-QFP', x: -690, y: -255, z: 260, size: 46, rx: 0.55, ry: 0.4, rz: 0.2, sx: 0.004, sy: 0.008, accent: [34, 211, 238], phase: 0.2 },
    { kind: 'resistor', label: 'R1 10kΩ', x: 540, y: -225, z: 270, size: 42, rx: 0.3, ry: 0.8, rz: -0.35, sx: 0.005, sy: -0.007, accent: [245, 158, 11], phase: 1.1 },
    { kind: 'capacitor', label: 'C1 100µF', x: -640, y: 245, z: 300, size: 40, rx: 0.4, ry: 0.2, rz: 0.25, sx: -0.004, sy: 0.009, accent: [56, 189, 248], phase: 2.2 },
    { kind: 'inductor', label: 'L1 47µH', x: 510, y: 205, z: 250, size: 44, rx: 0.5, ry: 0.5, rz: 0.3, sx: 0.004, sy: 0.007, accent: [245, 158, 11], phase: 3.1 },
    { kind: 'led', label: 'LED-G', x: -160, y: -275, z: 360, size: 36, rx: 0.35, ry: 0.7, rz: -0.25, sx: 0.005, sy: 0.008, accent: [16, 185, 129], phase: 0.9 },
    { kind: 'antenna', label: 'RF 2.4GHz', x: 220, y: -255, z: 390, size: 44, rx: 0.25, ry: 0.4, rz: 0.18, sx: 0.002, sy: 0.009, accent: [34, 211, 238], phase: 2.7 },
    { kind: 'logic', label: 'AND GATE', x: -240, y: 265, z: 340, size: 42, rx: 0.45, ry: 0.3, rz: -0.15, sx: -0.003, sy: 0.007, accent: [16, 185, 129], phase: 4.1 },
    { kind: 'chip', label: 'VLSI-DSP', x: 205, y: 275, z: 390, size: 42, rx: 0.62, ry: 1.0, rz: -0.2, sx: 0.004, sy: -0.007, accent: [245, 158, 11], phase: 5.0 },
    { kind: 'led', label: 'TX-LED', x: 640, y: -15, z: 370, size: 34, rx: 0.4, ry: 1.1, rz: 0.28, sx: -0.005, sy: 0.008, accent: [245, 158, 11], phase: 1.6 },
    { kind: 'resistor', label: 'R2 4.7kΩ', x: -740, y: 255, z: 340, size: 36, rx: 0.6, ry: 0.3, rz: 0.4, sx: 0.004, sy: 0.008, accent: [34, 211, 238], phase: 3.9 }
  ];

  // 3D RF Communication Orbital Rings
  const rfRings = [
    { x: 0, y: -20, z: 450, radius: 360, tiltX: 1.16, tiltZ: -0.22, spin: 0, speed: 0.003, color: '34, 211, 238', alpha: 0.24, packets: 3 },
    { x: 0, y: -20, z: 450, radius: 455, tiltX: 1.32, tiltZ: 0.26, spin: 1.2, speed: -0.0022, color: '245, 158, 11', alpha: 0.18, packets: 2 }
  ];

  function drawRfRing(ring, tick) {
    const spin = ring.spin + (prefersReducedMotion ? 0 : tick * ring.speed);
    const segments = 80;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2 + spin;
      const rot = rotate3D(
        { x: Math.cos(theta) * ring.radius, y: 0, z: Math.sin(theta) * ring.radius },
        ring.tiltX, 0, ring.tiltZ
      );
      const p = project(rot.x + ring.x, rot.y + ring.y, rot.z + ring.z);
      if (!p) continue;
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha})`;
    ctx.lineWidth = 1.05;
    ctx.stroke();

    for (let k = 0; k < ring.packets; k++) {
      const theta = spin * 2.2 + (k * Math.PI * 2) / ring.packets;
      const rot = rotate3D(
        { x: Math.cos(theta) * ring.radius, y: 0, z: Math.sin(theta) * ring.radius },
        ring.tiltX, 0, ring.tiltZ
      );
      const p = project(rot.x + ring.x, rot.y + ring.y, rot.z + ring.z);
      if (!p) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2 * p.scale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ring.color}, 0.9)`;
      ctx.fill();
    }
  }

  // 3D Sinusoidal RF Carrier Waves
  const waveBands = [
    { yBase: 115, zBase: 340, amp: 34, freq: 0.011, speed: 0.045, color: '34, 211, 238', alpha: 0.25 },
    { yBase: 150, zBase: 470, amp: 26, freq: 0.015, speed: -0.035, color: '16, 185, 129', alpha: 0.2 },
    { yBase: -165, zBase: 520, amp: 22, freq: 0.009, speed: 0.03, color: '245, 158, 11', alpha: 0.16 }
  ];

  function drawRfWave(wave, tick) {
    const phase = prefersReducedMotion ? 0 : tick * wave.speed;
    ctx.beginPath();
    let started = false;
    for (let x = -850; x <= 850; x += 28) {
      const y = wave.yBase + Math.sin(x * wave.freq + phase) * wave.amp * Math.cos(x * 0.0022 + phase * 0.4);
      const z = wave.zBase + Math.cos(x * wave.freq * 0.7 + phase) * 55;
      const p = project(x, y, z);
      if (!p) continue;
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(${wave.color}, ${wave.alpha})`;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  // 3D PCB Bus Pulses flying through Z-depth
  const pulses = Array.from({ length: 65 }, () => ({
    x: (Math.random() - 0.5) * 1800,
    y: (Math.random() - 0.5) * 1100,
    z: Math.random() * 1200 + 80,
    speed: Math.random() * 1.4 + 0.7,
    size: Math.random() * 1.8 + 0.9,
    color: ['34,211,238', '16,185,129', '251,191,36', '148,163,184'][Math.floor(Math.random() * 4)]
  }));

  const drawers = {
    chip: drawChip,
    resistor: drawResistor,
    capacitor: drawCapacitor,
    inductor: drawInductor,
    led: drawLED,
    antenna: drawAntenna,
    logic: drawLogicGate
  };

  let tick = 0;
  function render() {
    tick++;
    pointer.smoothX += (pointer.nx - pointer.smoothX) * 0.05;
    pointer.smoothY += (pointer.ny - pointer.smoothY) * 0.05;

    ctx.clearRect(0, 0, width, height);

    for (const pl of pulses) {
      if (!prefersReducedMotion) {
        pl.z -= pl.speed;
        if (pl.z < 50) {
          pl.z = 1250;
          pl.x = (Math.random() - 0.5) * 1800;
          pl.y = (Math.random() - 0.5) * 1100;
        }
      }
      const p = project(pl.x, pl.y, pl.z);
      const pTail = project(pl.x, pl.y, pl.z + 24);
      if (!p) continue;
      const alpha = Math.min(0.7, (1250 - pl.z) / 500);
      if (pTail) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(pTail.x, pTail.y);
        ctx.strokeStyle = `rgba(${pl.color}, ${alpha * 0.42})`;
        ctx.lineWidth = Math.max(0.8, pl.size * p.scale);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.8, pl.size * p.scale * 1.25), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pl.color}, ${alpha})`;
      ctx.fill();
    }

    drawEceWatermark();
    for (const w of waveBands) drawRfWave(w, tick);
    for (const r of rfRings) drawRfRing(r, tick);

    // Draw all 3D ECE components sorted back-to-front
    const sortedComponents = [...components].sort((a, b) => b.z - a.z);
    for (const comp of sortedComponents) {
      const fn = drawers[comp.kind];
      if (fn) fn(comp, tick);
      if (comp.label) {
        const floatY = comp.y + Math.sin(tick * 0.015 + comp.phase) * 14;
        const lp = project(comp.x, floatY + comp.size * 1.35, comp.z);
        if (lp) {
          ctx.font = `600 ${Math.max(9, Math.round(11 * lp.scale))}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.fillStyle = `rgba(${comp.accent[0]}, ${comp.accent[1]}, ${comp.accent[2]}, 0.36)`;
          ctx.fillText(comp.label, lp.x, lp.y);
        }
      }
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  render();
})();
