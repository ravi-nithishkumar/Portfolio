/**
 * 3D Anime Twilight Scene Engine
 * Combines real-time 3D perspective projection (floating shaded anime crystals,
 * tilted 3D orbital rings, deep Z-axis starfield, 3D tumbling sakura petals,
 * shooting stars, and mouse + scroll 3D camera parallax) with zero external deps.
 */
(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = 1;
  const focalLength = 680;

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
    // Rotate X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y1 = y * cx - z * sx;
    let z1 = y * sx + z * cx;
    y = y1; z = z1;
    // Rotate Y
    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x2 = x * cy + z * sy;
    let z2 = -x * sy + z * cy;
    x = x2; z = z2;
    // Rotate Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return {
      x: x * cz - y * sz,
      y: x * sz + y * cz,
      z
    };
  }

  function project(x, y, z) {
    const camX = pointer.smoothX * 65;
    const camY = pointer.smoothY * 42 + (scrollOffset * 0.04) % 90;
    const pz = z + focalLength;
    if (pz <= 15) return null;
    const scale = focalLength / pz;
    return {
      x: width * 0.5 + (x - camX) * scale,
      y: height * 0.5 + (y - camY) * scale,
      scale,
      z: pz
    };
  }

  // 1. 3D Deep Starfield
  const stars = Array.from({ length: 120 }, () => ({
    x: (Math.random() - 0.5) * 2200,
    y: (Math.random() - 0.5) * 1400,
    z: Math.random() * 1400 + 80,
    size: Math.random() * 1.8 + 0.6,
    phase: Math.random() * Math.PI * 2,
    tint: ['255,255,255', '224,242,254', '245,208,254', '254,240,138'][Math.floor(Math.random() * 4)]
  }));

  // 2. Floating 3D Shaded Anime Crystals (Octahedrons)
  const octVerts = [
    { x: 0, y: -1.35, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 },
    { x: -1, y: 0, z: 0 },
    { x: 0, y: 0, z: -1 },
    { x: 0, y: 1.35, z: 0 }
  ];
  const octFaces = [
    [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
    [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
  ];

  const crystals = [
    { x: -390, y: -160, z: 240, size: 48, rx: 0.4, ry: 0.2, rz: 0.2, sx: 0.004, sy: 0.008, hue: [167, 139, 250], phase: 0 },
    { x: 420, y: -110, z: 320, size: 42, rx: 0.2, ry: 1.1, rz: -0.3, sx: -0.005, sy: 0.007, hue: [244, 114, 182], phase: 1.7 },
    { x: -460, y: 210, z: 380, size: 54, rx: 0.8, ry: 0.5, rz: 0.1, sx: 0.003, sy: -0.006, hue: [96, 165, 250], phase: 3.1 },
    { x: 370, y: 220, z: 210, size: 36, rx: 0.1, ry: 0.9, rz: 0.4, sx: 0.006, sy: 0.009, hue: [192, 132, 252], phase: 4.5 },
    { x: 60, y: -270, z: 540, size: 32, rx: 0.5, ry: 0.4, rz: -0.2, sx: -0.004, sy: 0.006, hue: [249, 168, 212], phase: 2.3 }
  ];

  // 3. 3D Tilted Orbital Rings
  const rings = [
    { x: 0, y: -40, z: 420, radius: 340, tiltX: 1.18, tiltZ: -0.22, spin: 0, speed: 0.0025, color: '167, 139, 250', alpha: 0.18 },
    { x: 0, y: -40, z: 420, radius: 420, tiltX: 1.32, tiltZ: 0.28, spin: 1.4, speed: -0.0018, color: '244, 114, 182', alpha: 0.13 }
  ];

  // 4. 3D Tumbling Sakura Petals
  const petals = Array.from({ length: 28 }, () => ({
    x: (Math.random() - 0.5) * 1600,
    y: (Math.random() - 0.5) * 1100,
    z: Math.random() * 700 + 60,
    vx: Math.random() * 0.7 + 0.3,
    vy: Math.random() * 0.75 + 0.45,
    vz: (Math.random() - 0.5) * 0.6,
    rx: Math.random() * Math.PI * 2,
    ry: Math.random() * Math.PI * 2,
    rz: Math.random() * Math.PI * 2,
    srx: (Math.random() - 0.5) * 0.03,
    sry: (Math.random() - 0.5) * 0.03,
    size: Math.random() * 6 + 5,
    tint: Math.random() > 0.35 ? '251, 182, 206' : '253, 213, 232'
  }));

  // 5. Shooting Stars
  const shootingStars = [];

  function drawCrystal(c, tick) {
    const floatY = c.y + Math.sin(tick * 0.015 + c.phase) * 18;
    const rx = c.rx + (prefersReducedMotion ? 0 : tick * c.sx);
    const ry = c.ry + (prefersReducedMotion ? 0 : tick * c.sy);

    const worldVerts = octVerts.map((v) => {
      const r = rotate3D({ x: v.x * c.size, y: v.y * c.size, z: v.z * c.size }, rx, ry, c.rz);
      return { x: r.x + c.x, y: r.y + floatY, z: r.z + c.z };
    });

    const projVerts = worldVerts.map((v) => project(v.x, v.y, v.z));
    if (projVerts.some((p) => !p)) return;

    // Sort faces back-to-front (Painter's algorithm)
    const facesWithDepth = octFaces.map((idx) => {
      const a = worldVerts[idx[0]];
      const b = worldVerts[idx[1]];
      const d = worldVerts[idx[2]];
      const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
      const vx = d.x - a.x, vy = d.y - a.y, vz = d.z - a.z;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      const light = Math.max(0.12, ((-nx * 0.4 - ny * 0.7 - nz * 0.6) / len + 1) * 0.5);
      const avgZ = (a.z + b.z + d.z) / 3;
      return { idx, avgZ, light, facingCamera: nz < 0 };
    }).sort((f1, f2) => f2.avgZ - f1.avgZ);

    for (const face of facesWithDepth) {
      const p0 = projVerts[face.idx[0]];
      const p1 = projVerts[face.idx[1]];
      const p2 = projVerts[face.idx[2]];

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();

      const [r, g, b] = c.hue;
      const fillAlpha = (face.facingCamera ? 0.16 : 0.06) * face.light;
      ctx.fillStyle = `rgba(${Math.round(r * face.light)}, ${Math.round(g * face.light)}, ${Math.round(b * face.light)}, ${fillAlpha})`;
      ctx.fill();

      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${face.facingCamera ? 0.36 : 0.12})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }

  function drawRing(ring, tick) {
    const spin = ring.spin + (prefersReducedMotion ? 0 : tick * ring.speed);
    const segments = 72;
    ctx.beginPath();
    let started = false;
    let nodePoint = null;

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2 + spin;
      const local = {
        x: Math.cos(theta) * ring.radius,
        y: 0,
        z: Math.sin(theta) * ring.radius
      };
      const rot = rotate3D(local, ring.tiltX, 0, ring.tiltZ);
      const p = project(rot.x + ring.x, rot.y + ring.y, rot.z + ring.z);
      if (!p) continue;
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
      if (i === 0) nodePoint = p;
    }

    ctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha})`;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    if (nodePoint) {
      ctx.beginPath();
      ctx.arc(nodePoint.x, nodePoint.y, 3 * nodePoint.scale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${ring.alpha * 2.4})`;
      ctx.fill();
    }
  }

  let tick = 0;
  function render() {
    tick++;
    pointer.smoothX += (pointer.nx - pointer.smoothX) * 0.05;
    pointer.smoothY += (pointer.ny - pointer.smoothY) * 0.05;

    ctx.clearRect(0, 0, width, height);

    // Stars moving softly in 3D space
    for (const s of stars) {
      if (!prefersReducedMotion) {
        s.z -= 0.45;
        if (s.z < 60) {
          s.z = 1450;
          s.x = (Math.random() - 0.5) * 2200;
          s.y = (Math.random() - 0.5) * 1400;
        }
      }
      const p = project(s.x, s.y, s.z);
      if (!p || p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) continue;
      const twinkle = prefersReducedMotion ? 0.6 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase + tick * 0.03));
      const depthFade = Math.min(1, (1450 - s.z) / 500);
      const r = Math.max(0.5, s.size * p.scale * 1.4);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.tint}, ${twinkle * depthFade})`;
      ctx.fill();
    }

    // 3D Orbital Rings & Crystals
    for (const ring of rings) drawRing(ring, tick);
    for (const c of crystals) drawCrystal(c, tick);

    // Shooting Stars
    if (!prefersReducedMotion && tick % 230 === 75 && shootingStars.length < 2) {
      shootingStars.push({
        x: Math.random() * width * 0.75 + width * 0.1,
        y: Math.random() * height * 0.3,
        len: Math.random() * 110 + 90,
        speed: Math.random() * 9 + 11,
        angle: (Math.PI / 180) * (25 + Math.random() * 10),
        life: 0,
        maxLife: 40
      });
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += Math.cos(st.angle) * st.speed;
      st.y += Math.sin(st.angle) * st.speed;
      st.life++;
      const alpha = Math.sin((st.life / st.maxLife) * Math.PI) * 0.85;
      const tx = st.x - Math.cos(st.angle) * st.len;
      const ty = st.y - Math.sin(st.angle) * st.len;
      const g = ctx.createLinearGradient(st.x, st.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${alpha})`);
      g.addColorStop(0.4, `rgba(196,181,253,${alpha * 0.55})`);
      g.addColorStop(1, 'rgba(244,114,182,0)');
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = g;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (st.life >= st.maxLife) shootingStars.splice(i, 1);
    }

    // 3D Tumbling Sakura Petals
    for (const pt of petals) {
      if (!prefersReducedMotion) {
        pt.x += pt.vx + Math.sin(tick * 0.02 + pt.z) * 0.4;
        pt.y += pt.vy;
        pt.z += pt.vz;
        pt.rx += pt.srx;
        pt.ry += pt.sry;
        if (pt.y > 580 || pt.x > 900) {
          pt.x = (Math.random() - 0.5) * 1600 - 200;
          pt.y = -580;
          pt.z = Math.random() * 700 + 60;
        }
      }
      const p = project(pt.x, pt.y, pt.z);
      if (!p) continue;
      const s = pt.size * p.scale * 1.15;
      const tiltScale = Math.max(0.25, Math.abs(Math.cos(pt.rx)));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(pt.ry);
      ctx.scale(1, tiltScale);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.75, -s * 0.3, s * 0.6, s * 0.7, 0, s * 0.85);
      ctx.bezierCurveTo(-s * 0.6, s * 0.7, -s * 0.75, -s * 0.3, 0, -s * 0.5);
      ctx.fillStyle = `rgba(${pt.tint}, 0.42)`;
      ctx.fill();
      ctx.restore();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  render();
})();
