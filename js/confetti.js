// ============================================
// CONFETTI — Canvas-based particle system
// ============================================

const Confetti = (() => {
  let canvas, ctx, particles = [], animId = null;

  const COLORS = [
    '#e8c06a', '#c9913d', '#f5d67a',   // golds
    '#c0392b', '#e74c3c',              // reds / hearts
    '#8aaa5a', '#5a7a3a',              // greens
    '#f5efe6', '#c49a6c',              // cream / tan
    '#9b59b6', '#3498db',              // purple, blue
  ];

  const SHAPES = ['rect', 'circle', 'heart'];

  function Particle() {
    this.reset(true);
  }

  Particle.prototype.reset = function(fromTop) {
    this.x = Math.random() * canvas.width;
    this.y = fromTop ? Math.random() * -canvas.height * 0.5 : -20;
    this.w = 8 + Math.random() * 10;
    this.h = 5 + Math.random() * 8;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    this.vx = (Math.random() - 0.5) * 3;
    this.vy = 2 + Math.random() * 4;
    this.rot = Math.random() * Math.PI * 2;
    this.vrot = (Math.random() - 0.5) * 0.15;
    this.alpha = 1;
    this.gravity = 0.08 + Math.random() * 0.06;
    this.drift = Math.random() * 0.04 - 0.02;
  };

  Particle.prototype.update = function() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.vx += this.drift;
    this.rot += this.vrot;
    if (this.y > canvas.height + 30) this.reset(false);
    if (this.y > canvas.height * 0.7) this.alpha = Math.max(0, 1 - (this.y - canvas.height * 0.7) / (canvas.height * 0.3));
  };

  Particle.prototype.draw = function() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.fillStyle = this.color;

    if (this.shape === 'rect') {
      ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    } else if (this.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, this.w / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.shape === 'heart') {
      const s = this.w * 0.12;
      ctx.beginPath();
      ctx.moveTo(0, s * 3);
      ctx.bezierCurveTo(-s * 4, s, -s * 6, -s * 3, 0, -s * 2);
      ctx.bezierCurveTo(s * 6, -s * 3, s * 4, s, 0, s * 3);
      ctx.fill();
    }
    ctx.restore();
  };

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(loop);
  }

  return {
    start() {
      canvas = document.getElementById('confetti-canvas');
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
      particles = Array.from({ length: 120 }, () => new Particle());
      if (animId) cancelAnimationFrame(animId);
      loop();
    },
    stop() {
      if (animId) cancelAnimationFrame(animId);
      animId = null;
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
})();
