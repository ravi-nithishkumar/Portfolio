/**
 * 3D ECE (Electronics & Communication Engineering) Animation Scene
 * Renders real-time 3D perspective:
 *  - Rotating 3D Silicon IC / Microprocessor packages with gold bond pins
 *  - Multi-phase 3D RF / EM sinusoidal signal waveforms across Z-depth
 *  - 3D tilted RF communication orbital rings with orbiting signal packets
 *  - Traveling PCB bus signal pulses & 3D depth circuit nodes
 *  - Smooth mouse + scroll 3D camera parallax (HiDPI + reduced-motion aware)
 */
(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = 1;
  const focalLength = 700;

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
    const camX = pointer.smoothX * 70;
    const camY = pointer.smoothY * 45 + (scrollOffset * 0.04) % 90;
    const pz = z + focalLength;
    if (pz <= 20) return null;
    const scale = focalLength / pz;
    return {
      x: width * 0.5 + (x - camX) * scale,
      y: height * 0.5 + (y - camY) * scale,
      scale,
      z: pz
    };
  }

  // 1. 3D Shaded IC / Microprocessor Chip Packages (QFP Geometry)
  const boxVerts = [
    { x: -1, y: -0.22, z: -1 }, { x: 1, y: -0.22, z: -1 },
    { x: 1, y: -0.22, z: 1 }, { x: -1, y: -0.22, z: 1 },
    { x: -1, y: 0.22, z: -1 }, { x: 1, y: 0.22, z: -1 },
    { x: 1, y: 0.22, z: 1 }, { x: -1, y: 0.22, z: 1 }
  ];
  const boxFaces = [
    [0, 3, 2, 1], // top die
    [4, 5, 6, 7], // bottom
    [0, 1, 5, 4], // north
    [1, 2, 6, 5], // east
    [2, 3, 7, 6], // south
    [3, 0, 4, 7]  // west
  ];

  const chips = [
    { x: -410, y: -155, z: 250, size: 54, rx: 0.55, ry: 0.4, rz: 0.2, sx: 0.004, sy: 0.008, accent: [34, 211, 238], phase: 0.2 },
    { x: 430, y: -120, z: 310, size: 48, rx: 0.65, ry: 1.2, rz: -0.25, sx: -0.004, sy: 0.007, accent: [245, 158, 11], phase: 1.9 },
    { x: -450, y: 215, z: 360, size: 60, rx: 0.72, ry: 0.7, rz: 0.15, sx: 0.003, sy: -0.006, accent: [16, 185, 129], phase: 3.4 },
    { x: 380, y: 210, z: 230, size: 42, rx: 0.48, ry: 0.9, rz: 0.32, sx: 0.005, sy: 0.008, accent: [56, 189, 248], phase: 4.8 }
  ];

  function drawChip(chip, tick) {
    const floatY = chip.y + Math.sin(tick * 0.015 + chip.phase) * 16;
    const rx = chip.rx + (prefersReducedMotion ? 0 : tick * chip.sx);
    const ry = chip.ry + (prefersReducedMotion ? 0 : tick * chip.sy);

    const worldVerts = boxVerts.map((v) => {
      const r = rotate3D({ x: v.x * chip.size, y: v.y * chip.size, z: v.z * chip.size }, rx, ry, chip.rz);
      return { x: r.x + chip.x, y: r.y + floatY, z: r.z + chip.z };
    });
    const projVerts = worldVerts.map((v) => project(v.x, v.y, v.z));
    if (projVerts.some((p) => !p)) return;

    // Draw QFP gold IC pins along 4 sides before chip body
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 1.3;
    const pinOffsets = [-0.65, -0.22, 0.22, 0.65];
    for (const offset of pinOffsets) {
      const sides = [
        [{ x: offset, y: 0.08, z: -1 }, { x: offset, y: 0.08, z: -1.26 }],
        [{ x: offset, y: 0.08, z: 1 }, { x: offset, y: 0.08, z: 1.26 }],
        [{ x: -1, y: 0.08, z: offset }, { x: -1.26, y: 0.08, z: offset }],
        [{ x: 1, y: 0.08, z: offset }, { x: 1.26, y: 0.08, z: offset }]
      ];
      for (const [a0, b0] of sides) {
        const a = rotate3D({ x: a0.x * chip.size, y: a0.y * chip.size, z: a0.z * chip.size }, rx, ry, chip.rz);
        const b = rotate3D({ x: b0.x * chip.size, y: b0.y * chip.size, z: b0.z * chip.size }, rx, ry, chip.rz);
        const pa = project(a.x + chip.x, a.y + floatY, a.z + chip.z);
        const pb = project(b.x + chip.x, b.y + floatY, b.z + chip.z);
        if (pa && pb) {
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
      }
    }

    // Painter's algorithm face sorting
    const faces = boxFaces.map((idx, faceId) => {
      const a = worldVerts[idx[0]], b = worldVerts[idx[1]], d = worldVerts[idx[3]];
      const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
      const vx = d.x - a.x, vy = d.y - a.y, vz = d.z - a.z;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      const light = Math.max(0.18, ((-nx * 0.35 - ny * 0.75 - nz * 0.55) / len + 1) * 0.5);
      const avgZ = idx.reduce((sum, i) => sum + worldVerts[i].z, 0) / 4;
      return { idx, faceId, avgZ, light, facingCamera: nz < 0 };
    }).sort((f1, f2) => f2.avgZ - f1.avgZ);

    const [ar, ag, ab] = chip.accent;
    for (const face of faces) {
      const pts = face.idx.map((i) => projVerts[i]);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();

      const alpha = face.facingCamera ? 0.32 * face.light : 0.08;
      ctx.fillStyle = face.faceId === 0
        ? `rgba(${Math.round(24 * face.light)}, ${Math.round(45 * face.light)}, ${Math.round(80 * face.light)}, ${alpha + 0.14})`
        : `rgba(${Math.round(ar * 0.45 * face.light)}, ${Math.round(ag * 0.45 * face.light)}, ${Math.round(ab * 0.45 * face.light)}, ${alpha})`;
      ctx.fill();

      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${face.facingCamera ? 0.62 : 0.2})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }

    // Inner silicon die square on top face
    const dieScale = 0.52;
    const diePts = boxVerts.slice(0, 4).map((v) => {
      const r = rotate3D({ x: v.x * chip.size * dieScale, y: -0.23 * chip.size, z: v.z * chip.size * dieScale }, rx, ry, chip.rz);
      return project(r.x + chip.x, r.y + floatY, r.z + chip.z);
    });
    if (diePts.every(Boolean)) {
      ctx.beginPath();
      ctx.moveTo(diePts[0].x, diePts[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(diePts[i].x, diePts[i].y);
      ctx.closePath();
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.72)`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }

  // 2. 3D RF Communication Orbital Rings with Signal Packets
  const rfRings = [
    { x: 0, y: -25, z: 430, radius: 345, tiltX: 1.15, tiltZ: -0.22, spin: 0, speed: 0.003, color: '34, 211, 238', alpha: 0.26, packets: 3 },
    { x: 0, y: -25, z: 430, radius: 435, tiltX: 1.32, tiltZ: 0.26, spin: 1.2, speed: -0.0022, color: '245, 158, 11', alpha: 0.2, packets: 2 }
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
        ring.tiltX,
        0,
        ring.tiltZ
      );
      const p = project(rot.x + ring.x, rot.y + ring.y, rot.z + ring.z);
      if (!p) continue;
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha})`;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Orbiting RF data packets
    for (let k = 0; k < ring.packets; k++) {
      const theta = spin * 2.2 + (k * Math.PI * 2) / ring.packets;
      const rot = rotate3D(
        { x: Math.cos(theta) * ring.radius, y: 0, z: Math.sin(theta) * ring.radius },
        ring.tiltX,
        0,
        ring.tiltZ
      );
      const p = project(rot.x + ring.x, rot.y + ring.y, rot.z + ring.z);
      if (!p) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2 * p.scale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ring.color}, 0.9)`;
      ctx.fill();
    }
  }

  // 3. 3D Sinusoidal RF / Electromagnetic Carrier Waves
  const waveBands = [
    { yBase: 110, zBase: 320, amp: 36, freq: 0.011, speed: 0.045, color: '34, 211, 238', alpha: 0.28 },
    { yBase: 145, zBase: 460, amp: 28, freq: 0.015, speed: -0.035, color: '16, 185, 129', alpha: 0.22 },
    { yBase: -170, zBase: 520, amp: 24, freq: 0.009, speed: 0.03, color: '245, 158, 11', alpha: 0.18 }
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
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // 4. 3D PCB Bus Pulses & Signal Nodes flying through Z-depth
  const pulses = Array.from({ length: 70 }, () => ({
    x: (Math.random() - 0.5) * 1800,
    y: (Math.random() - 0.5) * 1100,
    z: Math.random() * 1200 + 80,
    speed: Math.random() * 1.4 + 0.7,
    size: Math.random() * 1.8 + 0.9,
    color: ['34,211,238', '16,185,129', '251,191,36', '148,163,184'][Math.floor(Math.random() * 4)]
  }));

  let tick = 0;
  function render() {
    tick++;
    pointer.smoothX += (pointer.nx - pointer.smoothX) * 0.05;
    pointer.smoothY += (pointer.ny - pointer.smoothY) * 0.05;

    ctx.clearRect(0, 0, width, height);

    // 3D Signal Nodes & PCB Z-Pulses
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
      const alpha = Math.min(0.75, (1250 - pl.z) / 500);
      if (pTail) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(pTail.x, pTail.y);
        ctx.strokeStyle = `rgba(${pl.color}, ${alpha * 0.45})`;
        ctx.lineWidth = Math.max(0.8, pl.size * p.scale);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.8, pl.size * p.scale * 1.3), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pl.color}, ${alpha})`;
      ctx.fill();
    }

    // 3D RF Waves, Orbital Rings & Rotating IC Chips
    for (const w of waveBands) drawRfWave(w, tick);
    for (const r of rfRings) drawRfRing(r, tick);
    for (const chip of chips) drawChip(chip, tick);

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  render();
})();
