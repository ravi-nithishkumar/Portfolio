/**
 * Anime Twilight Sky Canvas
 * Renders a twinkling anime starfield, periodic Makoto Shinkai-style shooting stars,
 * and softly drifting sakura blossom petals with gentle cursor breeze interaction.
 */
(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;

  const stars = [];
  const petals = [];
  const shootingStars = [];
  const starCount = 85;
  const petalCount = 24;

  const mouse = { x: null, y: null };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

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

  class Star {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height * 0.78;
      this.radius = Math.random() * 1.4 + 0.5;
      this.phase = Math.random() * Math.PI * 2;
      this.speed = Math.random() * 0.025 + 0.01;
      const tints = ['255, 255, 255', '224, 242, 254', '254, 240, 138', '245, 208, 254'];
      this.color = tints[Math.floor(Math.random() * tints.length)];
    }

    draw(t) {
      const alpha = prefersReducedMotion ? 0.55 : 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.phase + t * this.speed));
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${alpha})`;
      ctx.fill();

      // Crisp 4-point anime sparkle on brighter stars
      if (this.radius > 1.45 && alpha > 0.6) {
        const s = this.radius * 3.2;
        ctx.strokeStyle = `rgba(${this.color}, ${alpha * 0.55})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(this.x - s, this.y);
        ctx.lineTo(this.x + s, this.y);
        ctx.moveTo(this.x, this.y - s);
        ctx.lineTo(this.x, this.y + s);
        ctx.stroke();
      }
    }
  }

  class SakuraPetal {
    constructor(randomY = true) {
      this.reset(randomY);
    }

    reset(randomY = false) {
      this.x = Math.random() * (width + 120) - 60;
      this.y = randomY ? Math.random() * height : -20;
      this.size = Math.random() * 5 + 4;
      this.vx = Math.random() * 0.6 + 0.25;
      this.vy = Math.random() * 0.7 + 0.45;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.025;
      this.swayPhase = Math.random() * Math.PI * 2;
      this.alpha = Math.random() * 0.35 + 0.25;
      this.hue = Math.random() > 0.35 ? '251, 182, 206' : '253, 213, 232';
    }

    update(t) {
      if (prefersReducedMotion) return;
      this.y += this.vy;
      this.x += this.vx + Math.sin(this.swayPhase + t * 0.02) * 0.45;
      this.angle += this.spin;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 1) {
          const push = (130 - dist) / 130;
          this.x += (dx / dist) * push * 1.4;
          this.y += (dy / dist) * push * 0.6;
        }
      }

      if (this.y > height + 24 || this.x > width + 60) {
        this.reset(false);
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.beginPath();
      ctx.moveTo(0, -this.size * 0.5);
      ctx.bezierCurveTo(
        this.size * 0.75, -this.size * 0.3,
        this.size * 0.6, this.size * 0.7,
        0, this.size * 0.85
      );
      ctx.bezierCurveTo(
        -this.size * 0.6, this.size * 0.7,
        -this.size * 0.75, -this.size * 0.3,
        0, -this.size * 0.5
      );
      ctx.fillStyle = `rgba(${this.hue}, ${this.alpha})`;
      ctx.fill();
      ctx.restore();
    }
  }

  class ShootingStar {
    constructor() {
      this.x = Math.random() * width * 0.75 + width * 0.1;
      this.y = Math.random() * height * 0.32;
      this.len = Math.random() * 110 + 90;
      this.speed = Math.random() * 9 + 11;
      this.angle = (Math.PI / 180) * (25 + Math.random() * 12);
      this.life = 0;
      this.maxLife = 42;
    }

    update() {
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed;
      this.life++;
      return this.life < this.maxLife;
    }

    draw() {
      const progress = this.life / this.maxLife;
      const alpha = Math.sin(progress * Math.PI) * 0.85;
      const tailX = this.x - Math.cos(this.angle) * this.len;
      const tailY = this.y - Math.sin(this.angle) * this.len;

      const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.35, `rgba(196, 181, 253, ${alpha * 0.6})`);
      grad.addColorStop(1, 'rgba(244, 114, 182, 0)');

      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(tailX, tailY);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < starCount; i++) stars.push(new Star());
  for (let i = 0; i < petalCount; i++) petals.push(new SakuraPetal(true));

  let tick = 0;
  function render() {
    tick++;
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) star.draw(tick);

    if (!prefersReducedMotion && tick % 240 === 90 && shootingStars.length < 2) {
      shootingStars.push(new ShootingStar());
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      shootingStars[i].draw();
      if (!shootingStars[i].update()) shootingStars.splice(i, 1);
    }

    for (const petal of petals) {
      petal.update(tick);
      petal.draw();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  render();
})();
