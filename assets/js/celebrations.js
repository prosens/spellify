/**
 * Spellify Celebrations & Gesture Engine
 * Kid-friendly confetti, stars, fireworks, and animated gesture celebrations
 * for single correct words, consecutive streaks, and session completion.
 */
(function (global) {
  'use strict';

  const COLORS = [
    '#4f46e5', '#6366f1', '#f59e0b', '#fbbf24',
    '#10b981', '#ec4899', '#06b6d4', '#f97316', '#8b5cf6'
  ];

  const SINGLE_GESTURES = [
    { emoji: '👍', title: 'Awesome!', sub: 'Spot-on spelling!', spoken: 'Awesome!' },
    { emoji: '👏', title: 'Way to go!', sub: 'You nailed that word!', spoken: 'Way to go!' },
    { emoji: '⭐', title: 'Super Star!', sub: 'Clean and accurate!', spoken: 'Super star!' },
    { emoji: '🙌', title: 'High Five!', sub: 'Brilliant spelling!', spoken: 'High five!' },
    { emoji: '💪', title: 'Nailed It!', sub: 'Keep that momentum!', spoken: 'Nailed it!' },
    { emoji: '🎯', title: 'Bullseye!', sub: 'Every letter right!', spoken: 'Bullseye!' },
    { emoji: '✨', title: 'Sparkling!', sub: 'You made that look easy!', spoken: 'Great job!' }
  ];

  const MID_STREAK_GESTURES = [
    { emoji: '🌟', title: 'On Fire!', spoken: 'You are on fire!' },
    { emoji: '⚡', title: 'Lightning Fast!', spoken: 'Lightning streak!' },
    { emoji: '🐝', title: 'Buzzing Brilliant!', spoken: 'Buzzing brilliant!' },
    { emoji: '🎉', title: 'Unstoppable!', spoken: 'Unstoppable!' }
  ];

  const Celebrations = {
    enabled: true,
    canvas: null,
    ctx: null,
    particles: [],
    rafId: null,
    _singleIdx: 0,
    _midIdx: 0,
    _timers: [],

    init(canvasEl, enabled) {
      this.canvas = canvasEl;
      this.enabled = enabled !== false;
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this._resize();
      window.addEventListener('resize', () => this._resize());
    },

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!this.enabled) this.clear();
    },

    _prefersReducedMotion() {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },

    _resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(window.innerWidth * dpr);
      this.canvas.height = Math.floor(window.innerHeight * dpr);
      if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    clear() {
      this._timers.forEach(t => clearTimeout(t));
      this._timers = [];
      this.particles = [];
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.ctx && this.canvas) {
        this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    },

    /**
     * Returns celebratory gesture copy & tier for a given streak count.
     */
    getGestureForStreak(streak) {
      if (streak >= 10 && streak % 5 === 0) {
        return {
          tier: 'legend',
          emoji: '👑',
          title: 'LEGENDARY! ' + streak + ' in a Row!',
          badge: streak + '× LEGEND',
          sub: 'Spelling Bee royalty — unstoppable streak!',
          spoken: 'Legendary! ' + streak + ' in a row!',
          chime: 'milestone'
        };
      }
      if (streak === 5) {
        return {
          tier: 'superstar',
          emoji: '🏆',
          title: '5-Streak Superstar!',
          badge: '5× SUPERSTAR',
          sub: 'Five straight words mastered without a slip!',
          spoken: 'Five in a row! Superstar!',
          chime: 'milestone'
        };
      }
      if (streak === 4) {
        return {
          tier: 'hot',
          emoji: '🚀',
          title: 'Blasting Off! 4 in a Row!',
          badge: '4× ROCKET',
          sub: 'One more for a 5-Streak Superstar!',
          spoken: 'Four in a row! Blasting off!',
          chime: 'combo'
        };
      }
      if (streak === 3) {
        return {
          tier: 'hot',
          emoji: '🔥',
          title: 'Hat Trick! 3 in a Row!',
          badge: '3× HOT STREAK',
          sub: 'You are heating up!',
          spoken: 'Hat trick! Three in a row!',
          chime: 'combo'
        };
      }
      if (streak === 2) {
        return {
          tier: 'double',
          emoji: '🙌',
          title: 'Double Win! 2 in a Row!',
          badge: '2× COMBO',
          sub: 'Back-to-back correct spellings!',
          spoken: 'Two in a row!',
          chime: 'combo'
        };
      }
      if (streak > 5) {
        const g = MID_STREAK_GESTURES[this._midIdx % MID_STREAK_GESTURES.length];
        this._midIdx++;
        return {
          tier: streak >= 10 ? 'legend' : 'superstar',
          emoji: g.emoji,
          title: g.title + ' ' + streak + ' in a Row!',
          badge: streak + '× STREAK',
          sub: 'Incredible focus — keep going!',
          spoken: g.spoken,
          chime: streak % 5 === 0 ? 'milestone' : 'combo'
        };
      }

      // Single word correct (streak === 1)
      const s = SINGLE_GESTURES[this._singleIdx % SINGLE_GESTURES.length];
      this._singleIdx++;
      return {
        tier: 'single',
        emoji: s.emoji,
        title: s.title,
        badge: 'CORRECT',
        sub: s.sub,
        spoken: s.spoken,
        chime: 'correct'
      };
    },

    /**
     * Triggers canvas particles matching the celebration tier.
     */
    celebrateCorrect(streak) {
      const gesture = this.getGestureForStreak(streak);
      if (!this.enabled || !this.ctx || this._prefersReducedMotion()) {
        return gesture;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;

      if (streak === 1) {
        // Cheerful mini sparkle/confetti pop from upper-center
        this._spawnBurst(w * 0.5, h * 0.42, 26, { speed: 6.5, emojis: ['⭐', '✨', gesture.emoji], emojiCount: 3 });
      } else if (streak === 2) {
        // Twin sparkle bursts
        this._spawnBurst(w * 0.36, h * 0.44, 22, { speed: 7, emojis: ['✨', '⭐'], emojiCount: 3 });
        this._spawnBurst(w * 0.64, h * 0.44, 22, { speed: 7, emojis: ['🙌', '⭐'], emojiCount: 3 });
      } else if (streak === 3 || streak === 4) {
        // Dual side confetti cannons!
        this._spawnCannon('left', 36, ['🔥', '⭐', gesture.emoji]);
        this._spawnCannon('right', 36, ['🔥', '✨', gesture.emoji]);
      } else if (streak >= 5 && streak < 10) {
        // Superstar confetti cannons + center gold star fountain
        this._spawnCannon('left', 48, ['🏆', '⭐', '🎉']);
        this._spawnCannon('right', 48, ['🏆', '🌟', '🐝']);
        this._timers.push(setTimeout(() => {
          this._spawnBurst(w * 0.5, h * 0.35, 36, { speed: 9, emojis: ['⭐', '🏆', '🐝'], emojiCount: 6 });
        }, 180));
      } else {
        // 10+ Legendary multi-wave fireworks!
        this._launchFireworks(3, ['👑', '🏆', '🐝', '⭐', '🎉']);
      }

      this._startLoop();
      return gesture;
    },

    celebrateFinish() {
      if (!this.enabled || !this.ctx || this._prefersReducedMotion()) return;
      this._spawnCannon('left', 55, ['🏆', '🎉', '⭐']);
      this._spawnCannon('right', 55, ['👑', '🐝', '🌟']);
      this._launchFireworks(4, ['🏆', '👑', '🎉', '⭐', '🐝']);
      this._startLoop();
    },

    _launchFireworks(waves, emojis) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < waves; i++) {
        this._timers.push(setTimeout(() => {
          const x = w * (0.22 + Math.random() * 0.56);
          const y = h * (0.2 + Math.random() * 0.25);
          this._spawnBurst(x, y, 42, { speed: 9.5, emojis: emojis, emojiCount: 6 });
          this._startLoop();
        }, i * 260));
      }
    },

    _spawnCannon(side, count, emojis) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const originX = side === 'left' ? 0 : w;
      const originY = h * 0.68;

      for (let i = 0; i < count; i++) {
        const angle = side === 'left'
          ? (-Math.PI / 2.6) + (Math.random() - 0.5) * 0.75
          : (-Math.PI + Math.PI / 2.6) + (Math.random() - 0.5) * 0.75;
        const speed = 8 + Math.random() * 9;
        const isEmoji = emojis && emojis.length && i < 5;
        this.particles.push(this._makeParticle(originX, originY, Math.cos(angle) * speed, Math.sin(angle) * speed - 3, isEmoji ? emojis[i % emojis.length] : null));
      }
    },

    _spawnBurst(x, y, count, opts) {
      const o = opts || {};
      const maxSpeed = o.speed || 7.5;
      const emojis = o.emojis || [];
      const emojiCount = o.emojiCount || 0;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 2.2 + Math.random() * maxSpeed;
        const emoji = i < emojiCount && emojis.length ? emojis[i % emojis.length] : null;
        this.particles.push(this._makeParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 2.2, emoji));
      }
    },

    _makeParticle(x, y, vx, vy, emoji) {
      const shapes = ['rect', 'circle', 'star'];
      return {
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        gravity: emoji ? 0.14 : 0.22,
        drag: 0.985,
        size: emoji ? (20 + Math.random() * 8) : (6 + Math.random() * 6),
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: emoji ? 'emoji' : shapes[Math.floor(Math.random() * shapes.length)],
        emoji: emoji,
        alpha: 1,
        life: 0,
        maxLife: emoji ? (65 + Math.random() * 25) : (70 + Math.random() * 40)
      };
    },

    _drawStar(ctx, size) {
      const spikes = 5;
      const outer = size;
      const inner = size * 0.46;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    },

    _startLoop() {
      if (this.rafId) return;
      const tick = () => {
        if (!this.ctx) {
          this.rafId = null;
          return;
        }
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.ctx.clearRect(0, 0, w, h);

        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.life++;
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.vRot;

          const progress = p.life / p.maxLife;
          p.alpha = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;

          if (p.life >= p.maxLife || p.y > h + 40) {
            this.particles.splice(i, 1);
            continue;
          }

          this.ctx.save();
          this.ctx.globalAlpha = p.alpha;
          this.ctx.translate(p.x, p.y);
          this.ctx.rotate(p.rotation);

          if (p.shape === 'emoji') {
            this.ctx.font = p.size + 'px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(p.emoji, 0, 0);
          } else if (p.shape === 'star') {
            this.ctx.fillStyle = p.color;
            this._drawStar(this.ctx, p.size * 0.75);
          } else if (p.shape === 'circle') {
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            this.ctx.fill();
          } else {
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
          }

          this.ctx.restore();
        }

        if (this.particles.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.ctx.clearRect(0, 0, w, h);
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }
  };

  global.Spellify = global.Spellify || {};
  global.Spellify.Celebrations = Celebrations;
})(window);
