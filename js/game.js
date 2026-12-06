// HTML5 Canvas 2D Super Mario-style Platformer Engine (Mobile-First, DPR-scaled)

import { WORLD_HEIGHT, GROUND_Y } from './levels.js';
import { audio } from './audio.js';

const GRAVITY = 1420;
const MOVE_SPEED = 252;
const JUMP_VELOCITY = -650;
const MAX_FALL_SPEED = 780;
const PIPE_WIDTH = 64;
const BLOCK_SIZE = 40;
const PLAYER_W = 34;
const PLAYER_H = 44;

export class MarioMathGame {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks; // { onHudUpdate, onMathTrigger, onLevelComplete, onPipePrompt, onBanner }

    this.level = null;
    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;

    this.input = {
      left: false,
      right: false,
      jump: false,
      down: false
    };
    this.jumpBuffer = 0;
    this.coyoteTime = 0;
    this.downPressedEdge = false;

    this.viewWidth = 720;
    this.viewHeight = WORLD_HEIGHT;
    this.scale = 1;
    this.cameraX = 0;

    this.state = null;
    this.activePipePrompt = null;

    this._handleResize = this.resize.bind(this);
    window.addEventListener('resize', this._handleResize);
    this.resize();
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._handleResize);
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const cssW = Math.max(300, rect.width);
    const cssH = Math.max(220, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);

    // Keep virtual height fixed at WORLD_HEIGHT (480) so vertical jump physics are consistent across all screens
    this.scale = (cssH * dpr) / WORLD_HEIGHT;
    this.viewHeight = WORLD_HEIGHT;
    this.viewWidth = (cssW * dpr) / this.scale;
  }

  setInput(control, isDown) {
    if (control === 'jump') {
      if (isDown && !this.input.jump) {
        this.jumpBuffer = 0.14;
      }
      this.input.jump = isDown;
      return;
    }
    if (control === 'down') {
      if (isDown && !this.input.down) {
        this.downPressedEdge = true;
      }
      this.input.down = isDown;
      return;
    }
    if (control in this.input) {
      this.input[control] = isDown;
    }
  }

  clearInputs() {
    this.input.left = false;
    this.input.right = false;
    this.input.jump = false;
    this.input.down = false;
    this.jumpBuffer = 0;
    this.downPressedEdge = false;
  }

  loadLevel(levelData) {
    this.level = levelData;
    this.elapsed = 0;
    this.clearInputs();

    const pipes = levelData.pipes.map((p) => ({
      ...p,
      w: PIPE_WIDTH,
      y: GROUND_Y - p.h,
      solved: false,
      bounce: 0
    }));

    const blocks = levelData.blocks.map((b) => ({
      ...b,
      w: BLOCK_SIZE,
      h: BLOCK_SIZE,
      solved: false,
      bumpOffset: 0
    }));

    const coins = levelData.coins.map((c, idx) => ({
      id: idx,
      x: c.x,
      y: c.y,
      r: 12,
      collected: false
    }));

    const enemies = levelData.enemies.map((e, idx) => ({
      id: idx,
      x: e.x,
      y: GROUND_Y - 32,
      w: 34,
      h: 32,
      vx: e.speed,
      minX: e.minX,
      maxX: e.maxX,
      type: e.type || 'goomba',
      alive: true,
      squishTimer: 0
    }));

    const movingPlatforms = (levelData.movingPlatforms || []).map((mp) => ({
      ...mp,
      h: 22,
      baseX: mp.x,
      baseY: mp.y,
      prevX: mp.x,
      prevY: mp.y,
      phase: Math.random() * Math.PI * 2
    }));

    const totalMathSpots =
      pipes.filter((p) => p.kind === 'math').length +
      blocks.filter((b) => b.kind === 'math').length;

    this.state = {
      player: {
        x: 68,
        y: GROUND_Y - PLAYER_H,
        vx: 0,
        vy: 0,
        w: PLAYER_W,
        h: PLAYER_H,
        facing: 1,
        onGround: false,
        walkPhase: 0,
        invulnTimer: 0,
        safeX: 68,
        safeY: GROUND_Y - PLAYER_H
      },
      hearts: 3,
      maxHearts: 3,
      score: 0,
      coinsCollected: 0,
      totalCoins: coins.length,
      puzzlesSolved: 0,
      puzzlesFirstTry: 0,
      totalMathSpots,
      streak: 0,
      pipes,
      blocks,
      coins,
      enemies,
      movingPlatforms,
      particles: [],
      popups: [],
      warpAnim: null, // { mode: 'enter-math' | 'enter-warp' | 'exit', pipe, timer, duration, targetX, targetY }
      goalAnim: null, // { timer, flagY, done }
      finished: false,
      finalPuzzleRequested: false
    };

    this.cameraX = 0;
    this.activePipePrompt = null;
    this.emitHud();
    this.callbacks.onPipePrompt?.(null);
    this.callbacks.onBanner?.(
      `${levelData.channelTag}: ${levelData.name} — ${levelData.mathBadge}!`
    );
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.04, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.paused && this.state) {
        this.update(dt);
      }
      if (this.state) {
        this.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setPaused(paused) {
    this.paused = paused;
    if (paused) {
      this.clearInputs();
    } else {
      this.lastTime = performance.now();
    }
  }

  emitHud() {
    if (!this.state || !this.level) return;
    this.callbacks.onHudUpdate?.({
      levelNumber: this.level.number,
      levelName: this.level.name,
      channelTag: this.level.channelTag,
      mathBadge: this.level.mathBadge,
      hearts: this.state.hearts,
      maxHearts: this.state.maxHearts,
      score: this.state.score,
      coins: this.state.coinsCollected,
      puzzlesSolved: this.state.puzzlesSolved,
      totalMathSpots: this.state.totalMathSpots,
      streak: this.state.streak
    });
  }

  // Called by app.js when player finishes a triggered math puzzle
  resolveMathPuzzle(sourceRef, { firstTry }) {
    if (!this.state) return;
    const st = this.state;
    st.puzzlesSolved += 1;
    if (firstTry) {
      st.puzzlesFirstTry += 1;
      st.streak += 1;
    } else {
      st.streak = 0;
    }

    const bonus = firstTry ? 150 + Math.min(st.streak, 5) * 20 : 100;
    st.score += bonus;

    // Reward math mastery: restore 1 heart if damaged
    let healed = false;
    if (st.hearts < st.maxHearts) {
      st.hearts += 1;
      healed = true;
    }

    if (sourceRef?.type === 'pipe' && sourceRef.pipe) {
      const pipe = sourceRef.pipe;
      pipe.solved = true;
      pipe.bounce = 1;
      // Pop Mario joyfully out of the pipe!
      st.player.x = pipe.x + (pipe.w - st.player.w) / 2;
      st.player.y = pipe.y - st.player.h - 2;
      st.player.vy = -440;
      st.player.vx = 0;
      st.warpAnim = null;
      this.spawnBurst(pipe.x + pipe.w / 2, pipe.y, '#fde047', 18);
      this.addPopup(pipe.x + pipe.w / 2, pipe.y - 24, healed ? `+${bonus} ❤️+1` : `+${bonus} ⭐`, '#fde047');
    } else if (sourceRef?.type === 'block' && sourceRef.block) {
      const block = sourceRef.block;
      block.solved = true;
      block.bumpOffset = -12;
      this.spawnBurst(block.x + block.w / 2, block.y, '#fde047', 16);
      this.addPopup(block.x + block.w / 2, block.y - 18, healed ? `+${bonus} ❤️+1` : `+${bonus} ⭐`, '#fde047');
    } else if (sourceRef?.type === 'goal') {
      this.startGoalCelebration();
    }

    this.emitHud();
    this.setPaused(false);
  }

  spawnBurst(x, y, color, count = 12) {
    if (!this.state) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 190;
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        size: 4 + Math.random() * 5,
        color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9
      });
    }
  }

  addPopup(x, y, text, color = '#ffffff') {
    if (!this.state) return;
    this.state.popups.push({
      x,
      y,
      text,
      color,
      life: 1.15
    });
  }

  getSolidRects() {
    const solids = [];
    for (const g of this.level.grounds) {
      solids.push({ x: g.x, y: GROUND_Y, w: g.w, h: WORLD_HEIGHT - GROUND_Y + 60, kind: 'ground' });
    }
    for (const pl of this.level.platforms) {
      solids.push({ x: pl.x, y: pl.y, w: pl.w, h: 24, kind: 'platform' });
    }
    for (const mp of this.state.movingPlatforms) {
      solids.push({ x: mp.x, y: mp.y, w: mp.w, h: mp.h, kind: 'moving', ref: mp });
    }
    for (const pipe of this.state.pipes) {
      solids.push({ x: pipe.x, y: pipe.y, w: pipe.w, h: pipe.h, kind: 'pipe', ref: pipe });
    }
    for (const block of this.state.blocks) {
      solids.push({ x: block.x, y: block.y, w: block.w, h: block.h, kind: 'block', ref: block });
    }
    return solids;
  }

  update(dt) {
    this.elapsed += dt;
    const st = this.state;
    const p = st.player;

    // Update moving platforms
    for (const mp of st.movingPlatforms) {
      mp.prevX = mp.x;
      mp.prevY = mp.y;
      const offset = Math.sin(this.elapsed * mp.speed + mp.phase) * mp.range;
      if (mp.axis === 'x') {
        mp.x = mp.baseX + offset;
      } else {
        mp.y = mp.baseY + offset;
      }
    }

    // Update particles & floating popups
    for (let i = st.particles.length - 1; i >= 0; i--) {
      const pt = st.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 460 * dt;
      pt.life -= dt;
      if (pt.life <= 0) st.particles.splice(i, 1);
    }
    for (let i = st.popups.length - 1; i >= 0; i--) {
      const pop = st.popups[i];
      pop.y -= 42 * dt;
      pop.life -= dt;
      if (pop.life <= 0) st.popups.splice(i, 1);
    }

    // Smoothly return bumped blocks & pipes
    for (const b of st.blocks) {
      if (b.bumpOffset < 0) b.bumpOffset = Math.min(0, b.bumpOffset + 90 * dt);
    }
    for (const pipe of st.pipes) {
      if (pipe.bounce > 0) pipe.bounce = Math.max(0, pipe.bounce - 4 * dt);
    }

    // Goal flagpole animation
    if (st.goalAnim) {
      st.goalAnim.timer += dt;
      st.goalAnim.flagY = Math.min(GROUND_Y - 46, st.goalAnim.flagY + 190 * dt);
      p.y = Math.min(GROUND_Y - p.h, p.y + 180 * dt);
      if (Math.random() < 0.16) {
        const colors = ['#fde047', '#f43f5e', '#38bdf8', '#4ade80'];
        this.spawnBurst(
          this.level.goalX + 40 + (Math.random() - 0.5) * 160,
          120 + Math.random() * 140,
          colors[Math.floor(Math.random() * colors.length)],
          14
        );
      }
      if (st.goalAnim.timer >= 1.55 && !st.goalAnim.done) {
        st.goalAnim.done = true;
        st.finished = true;
        this.setPaused(true);
        this.callbacks.onLevelComplete?.({
          level: this.level,
          score: st.score,
          coins: st.coinsCollected,
          totalCoins: st.totalCoins,
          puzzlesSolved: st.puzzlesSolved,
          puzzlesFirstTry: st.puzzlesFirstTry,
          totalMathSpots: st.totalMathSpots,
          hearts: st.hearts
        });
      }
      this.updateCamera(dt);
      return;
    }

    // Warp pipe animation (sliding down into a pipe!)
    if (st.warpAnim) {
      const wa = st.warpAnim;
      wa.timer += dt;
      const progress = Math.min(1, wa.timer / wa.duration);
      if (wa.mode === 'enter-math' || wa.mode === 'enter-warp') {
        p.x = wa.pipe.x + (wa.pipe.w - p.w) / 2;
        p.y = wa.pipe.y - p.h + progress * (p.h + 10);
        if (progress >= 1) {
          if (wa.mode === 'enter-math') {
            this.setPaused(true);
            this.callbacks.onMathTrigger?.({
              type: 'pipe',
              pipe: wa.pipe,
              step: st.puzzlesSolved,
              label: `Zagadka w rurze (${wa.pipe.label || 'Kanał'})`
            });
          } else {
            // Warp exit!
            p.x = wa.pipe.targetX;
            p.y = wa.pipe.targetY;
            p.vy = -220;
            p.vx = 0;
            st.warpAnim = null;
            this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#38bdf8', 16);
            this.addPopup(p.x + p.w / 2, p.y - 16, 'TUNEL! ✨', '#7dd3fc');
          }
        }
      }
      this.updateCamera(dt);
      return;
    }

    // Invulnerability timer
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    // Horizontal movement
    let moveDir = 0;
    if (this.input.left) moveDir -= 1;
    if (this.input.right) moveDir += 1;

    if (moveDir !== 0) {
      p.vx = moveDir * MOVE_SPEED;
      p.facing = moveDir;
      if (p.onGround) p.walkPhase += dt * 13;
    } else {
      p.vx *= Math.pow(0.0008, dt);
      if (Math.abs(p.vx) < 8) p.vx = 0;
      if (p.onGround) p.walkPhase = 0;
    }

    // Coyote time & jump buffering
    if (p.onGround) {
      this.coyoteTime = 0.13;
    } else {
      this.coyoteTime = Math.max(0, this.coyoteTime - dt);
    }
    if (this.jumpBuffer > 0) {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }

    if (this.jumpBuffer > 0 && this.coyoteTime > 0) {
      p.vy = JUMP_VELOCITY;
      p.onGround = false;
      this.coyoteTime = 0;
      this.jumpBuffer = 0;
      audio.jump();
    }

    // Kid-friendly variable jump height: even a quick tap on mobile clears every pipe (~110px)
    if (!this.input.jump && p.vy < -390) {
      p.vy = Math.max(-390, p.vy * 0.9);
    }

    // Gravity
    p.vy = Math.min(MAX_FALL_SPEED, p.vy + GRAVITY * dt);

    const solids = this.getSolidRects();
    const isOneWay = (s) => s.kind === 'platform' || s.kind === 'moving';

    // Move horizontally & resolve X collisions (only full solids block horizontally; floating platforms are one-way)
    p.x += p.vx * dt;
    if (p.x < 8) {
      p.x = 8;
      p.vx = 0;
    }
    if (p.x + p.w > this.level.worldWidth - 20) {
      p.x = this.level.worldWidth - 20 - p.w;
      p.vx = 0;
    }

    for (const s of solids) {
      if (isOneWay(s)) continue;
      if (this.rectsOverlap(p, s)) {
        if (p.vx > 0) {
          p.x = s.x - p.w;
          p.vx = 0;
        } else if (p.vx < 0) {
          p.x = s.x + s.w;
          p.vx = 0;
        } else {
          // Unstuck safeguard: push cleanly out along nearest horizontal edge
          const pushLeft = (p.x + p.w) - s.x;
          const pushRight = (s.x + s.w) - p.x;
          if (pushLeft < pushRight) {
            p.x = s.x - p.w;
          } else {
            p.x = s.x + s.w;
          }
        }
      }
    }

    // Move vertically & resolve Y collisions
    const prevY = p.y;
    p.y += p.vy * dt;
    p.onGround = false;
    let standingOnPipe = null;
    let standingOnMoving = null;

    for (const s of solids) {
      if (this.rectsOverlap(p, s)) {
        if (p.vy >= 0 && prevY + p.h <= s.y + 20) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.onGround = true;
          if (s.kind === 'ground') {
            // Remember safe respawn location slightly away from cliff edge
            if (p.x > s.x + 24 && p.x + p.w < s.x + s.w - 24) {
              p.safeX = p.x;
              p.safeY = GROUND_Y - p.h;
            }
          } else if (s.kind === 'pipe') {
            standingOnPipe = s.ref;
          } else if (s.kind === 'moving') {
            standingOnMoving = s.ref;
          }
        } else if (!isOneWay(s) && p.vy < 0 && prevY >= s.y + s.h - 20) {
          p.y = s.y + s.h;
          p.vy = 0;
          if (s.kind === 'block') {
            this.onHitBlock(s.ref);
          }
        }
      }
    }

    // Carry Mario smoothly on moving platform
    if (standingOnMoving) {
      p.x += standingOnMoving.x - standingOnMoving.prevX;
      p.y += standingOnMoving.y - standingOnMoving.prevY;
    }

    // Interactive Pipe prompt & entry
    let promptPipe = null;
    if (
      standingOnPipe &&
      ((standingOnPipe.kind === 'math' && !standingOnPipe.solved) ||
        standingOnPipe.kind === 'warp')
    ) {
      promptPipe = standingOnPipe;
    }

    if (promptPipe !== this.activePipePrompt) {
      this.activePipePrompt = promptPipe;
      this.callbacks.onPipePrompt?.(
        promptPipe
          ? promptPipe.kind === 'math'
            ? 'Zagadka w rurze!'
            : 'Wejdź do tunelu!'
          : null
      );
    }

    if (promptPipe && (this.downPressedEdge || this.input.down)) {
      this.downPressedEdge = false;
      this.enterPipe(promptPipe);
      return;
    }
    this.downPressedEdge = false;

    // Collect coins
    for (const c of st.coins) {
      if (c.collected) continue;
      const dx = p.x + p.w / 2 - c.x;
      const dy = p.y + p.h / 2 - c.y;
      if (dx * dx + dy * dy < (c.r + 20) * (c.r + 20)) {
        c.collected = true;
        st.coinsCollected += 1;
        st.score += 20;
        audio.coin();
        this.spawnBurst(c.x, c.y, '#fde047', 8);
        this.addPopup(c.x, c.y - 12, '+20', '#fde047');
        this.emitHud();
      }
    }

    // Update enemies
    for (const e of st.enemies) {
      if (!e.alive) {
        if (e.squishTimer > 0) e.squishTimer -= dt;
        continue;
      }
      e.x += e.vx * dt;
      if (e.x <= e.minX) {
        e.x = e.minX;
        e.vx = Math.abs(e.vx);
      } else if (e.x + e.w >= e.maxX) {
        e.x = e.maxX - e.w;
        e.vx = -Math.abs(e.vx);
      }

      if (this.rectsOverlap(p, e)) {
        const isStomp = p.vy > 0 && prevY + p.h <= e.y + 18;
        if (isStomp) {
          e.alive = false;
          e.squishTimer = 0.45;
          p.vy = -370;
          st.score += 50;
          audio.stomp();
          this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, '#fb923c', 10);
          this.addPopup(e.x + e.w / 2, e.y - 10, '+50 💥', '#fdba74');
          this.emitHud();
        } else if (p.invulnTimer <= 0) {
          this.damagePlayer('Bum! Wskakuj na nie z góry!');
          p.vy = -320;
          p.vx = p.x < e.x ? -180 : 180;
        }
      }
    }

    // Pit / Water / Lava fall recovery (kid-friendly!)
    if (p.y > WORLD_HEIGHT + 36) {
      this.damagePlayer('Plusk! Wracasz na brzeg!');
      p.x = p.safeX;
      p.y = p.safeY - 12;
      p.vx = 0;
      p.vy = -220;
    }

    // Check Goal Flagpole!
    if (p.x + p.w >= this.level.goalX - 10 && !st.goalAnim) {
      const minPuzzlesForFreePass = Math.min(3, st.totalMathSpots);
      if (st.puzzlesSolved < minPuzzlesForFreePass && !st.finalPuzzleRequested) {
        st.finalPuzzleRequested = true;
        this.setPaused(true);
        audio.bump();
        this.callbacks.onMathTrigger?.({
          type: 'goal',
          step: st.puzzlesSolved,
          label: '🏰 Finałowa Zagadka Zamku!'
        });
      } else {
        this.startGoalCelebration();
      }
    }

    this.updateCamera(dt);
  }

  enterPipe(pipe) {
    audio.pipe();
    this.clearInputs();
    this.activePipePrompt = null;
    this.callbacks.onPipePrompt?.(null);
    this.state.warpAnim = {
      mode: pipe.kind === 'math' ? 'enter-math' : 'enter-warp',
      pipe,
      timer: 0,
      duration: 0.42
    };
  }

  onHitBlock(block) {
    block.bumpOffset = -12;
    audio.bump();
    if (block.kind === 'math' && !block.solved) {
      this.setPaused(true);
      this.callbacks.onMathTrigger?.({
        type: 'block',
        block,
        step: this.state.puzzlesSolved,
        label: '❓ Zagadka z Bloku!'
      });
    } else if (block.kind === 'brick') {
      this.spawnBurst(block.x + block.w / 2, block.y, '#d97706', 6);
    }
  }

  damagePlayer(msg) {
    const st = this.state;
    st.player.invulnTimer = 1.6;
    st.hearts -= 1;
    audio.hurt();
    this.spawnBurst(st.player.x + st.player.w / 2, st.player.y + st.player.h / 2, '#f43f5e', 10);

    if (st.hearts <= 0) {
      // Friendly automatic revival for an 8-year-old (keep progress, restore hearts!)
      st.hearts = st.maxHearts;
      st.score = Math.max(0, st.score - 50);
      this.callbacks.onBanner?.('❤️ Nowe serduszka! Biegnij dalej — dasz radę!');
    } else {
      this.callbacks.onBanner?.(msg);
    }
    this.emitHud();
  }

  startGoalCelebration() {
    if (this.state.goalAnim) return;
    audio.levelClear();
    this.clearInputs();
    this.state.score += 300;
    this.state.goalAnim = {
      timer: 0,
      flagY: GROUND_Y - 210,
      done: false
    };
    this.addPopup(this.level.goalX, GROUND_Y - 210, 'POZIOM UKOŃCZONY! +300 🏆', '#fde047');
    this.emitHud();
  }

  updateCamera(dt) {
    const p = this.state.player;
    const lookAhead = p.facing * Math.min(70, this.viewWidth * 0.14);
    const targetX = p.x + p.w / 2 + lookAhead - this.viewWidth * 0.42;
    const maxCam = Math.max(0, this.level.worldWidth - this.viewWidth);
    const clamped = Math.max(0, Math.min(maxCam, targetX));
    this.cameraX += (clamped - this.cameraX) * Math.min(1, dt * 8.5);
  }

  rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  render() {
    const ctx = this.ctx;
    const lvl = this.level;
    const st = this.state;
    const th = lvl.theme;

    ctx.save();
    ctx.scale(this.scale, this.scale);

    // 1. Sky / Underground backdrop gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    bgGrad.addColorStop(0, th.skyTop);
    bgGrad.addColorStop(1, th.skyBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.viewWidth, WORLD_HEIGHT);

    // 2. Parallax background (hills/clouds or underground brick arches & crystals)
    this.drawBackground(ctx, lvl);

    // 3. World space
    ctx.save();
    ctx.translate(-Math.round(this.cameraX), 0);

    // Hazard strip in pits (water / lava)
    this.drawHazards(ctx, lvl);

    // Grounds
    for (const g of lvl.grounds) {
      if (g.x + g.w < this.cameraX - 40 || g.x > this.cameraX + this.viewWidth + 40) continue;
      this.drawGround(ctx, g, th, lvl.isUnderground);
    }

    // Static platforms
    for (const pl of lvl.platforms) {
      if (pl.x + pl.w < this.cameraX - 40 || pl.x > this.cameraX + this.viewWidth + 40) continue;
      this.drawPlatform(ctx, pl.x, pl.y, pl.w, 24, th, false);
    }

    // Moving platforms
    for (const mp of st.movingPlatforms) {
      this.drawPlatform(ctx, mp.x, mp.y, mp.w, mp.h, th, true);
    }

    // Goal Flagpole & Pipe Castle
    this.drawGoal(ctx, lvl, st);

    // Draw player BEHIND pipe if currently sliding down into a pipe
    const playerInPipe = Boolean(st.warpAnim);
    if (playerInPipe) {
      this.drawPlayer(ctx, st.player);
    }

    // Pipes
    for (const pipe of st.pipes) {
      if (pipe.x + pipe.w < this.cameraX - 60 || pipe.x > this.cameraX + this.viewWidth + 60) continue;
      this.drawPipe(ctx, pipe, th);
    }

    // Blocks
    for (const block of st.blocks) {
      if (block.x + block.w < this.cameraX - 50 || block.x > this.cameraX + this.viewWidth + 50) continue;
      this.drawBlock(ctx, block);
    }

    // Coins
    for (const c of st.coins) {
      if (c.collected) continue;
      if (c.x < this.cameraX - 30 || c.x > this.cameraX + this.viewWidth + 30) continue;
      this.drawCoin(ctx, c);
    }

    // Enemies
    for (const e of st.enemies) {
      if (!e.alive && e.squishTimer <= 0) continue;
      if (e.x + e.w < this.cameraX - 40 || e.x > this.cameraX + this.viewWidth + 40) continue;
      this.drawEnemy(ctx, e);
    }

    // Normal player draw (in front of pipes/scenery)
    if (!playerInPipe) {
      this.drawPlayer(ctx, st.player);
    }

    // Prompt bubble above player when standing on an interactive pipe
    if (this.activePipePrompt) {
      const pp = this.activePipePrompt;
      const bob = Math.sin(this.elapsed * 7) * 4;
      const bx = pp.x + pp.w / 2;
      const by = st.player.y - 22 + bob;
      const label = pp.kind === 'math' ? '⬇ RURA ZAGADKI' : '⬇ WEJDŹ DO RURY';
      ctx.font = 'bold 12px system-ui, sans-serif';
      const tw = ctx.measureText(label).width + 18;
      ctx.fillStyle = '#0f172a';
      this.roundRect(ctx, bx - tw / 2, by - 14, tw, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx, by - 2);
    }

    // Particles
    for (const pt of st.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Floating score popups
    for (const pop of st.popups) {
      ctx.globalAlpha = Math.min(1, pop.life * 1.4);
      ctx.font = '900 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(pop.text, pop.x + 1.5, pop.y + 1.5);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
    ctx.restore();
  }

  drawBackground(ctx, lvl) {
    const th = lvl.theme;
    const parallaxFar = -(this.cameraX * 0.22);
    const parallaxNear = -(this.cameraX * 0.45);

    if (lvl.isUnderground) {
      // Underground sewer ceiling bricks & stone arch pillars
      ctx.fillStyle = th.groundBrick;
      ctx.fillRect(0, 0, this.viewWidth, 26);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 2;
      for (let x = (parallaxNear % 48) - 48; x < this.viewWidth + 48; x += 48) {
        ctx.strokeRect(x, 0, 48, 26);
      }

      // Distant glowing pipe silhouettes & arches
      ctx.fillStyle = th.hillFar;
      for (let i = -1; i < Math.ceil(this.viewWidth / 220) + 2; i++) {
        const ax = (parallaxFar % 220) + i * 220;
        ctx.beginPath();
        ctx.arc(ax + 110, GROUND_Y, 88, Math.PI, 0);
        ctx.fill();
      }

      // Background hanging sewer pipes
      ctx.fillStyle = th.hillNear;
      for (let i = -1; i < Math.ceil(this.viewWidth / 280) + 2; i++) {
        const px = (parallaxNear % 280) + i * 280 + 60;
        ctx.fillRect(px, 26, 26, 68);
        ctx.fillRect(px - 6, 84, 38, 14);
        // Animated dripping drop
        const dropY = 98 + ((this.elapsed * 95 + i * 73) % 280);
        ctx.fillStyle = th.hazardGlow;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(px + 13, dropY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = th.hillNear;
      }
    } else {
      // Fluffy clouds
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      for (let i = -1; i < Math.ceil(this.viewWidth / 240) + 2; i++) {
        const cx = ((parallaxFar * 0.7) % 240) + i * 240 + 40;
        const cy = 66 + (Math.abs(i) % 3) * 26;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy - 8, 26, 0, Math.PI * 2);
        ctx.arc(cx + 46, cy, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Far hills
      ctx.fillStyle = th.hillFar;
      for (let i = -1; i < Math.ceil(this.viewWidth / 280) + 2; i++) {
        const hx = (parallaxFar % 280) + i * 280;
        ctx.beginPath();
        ctx.arc(hx + 140, GROUND_Y + 30, 145, Math.PI, 0);
        ctx.fill();
      }

      // Near bushes / hills
      ctx.fillStyle = th.hillNear;
      for (let i = -1; i < Math.ceil(this.viewWidth / 210) + 2; i++) {
        const bx = (parallaxNear % 210) + i * 210;
        ctx.beginPath();
        ctx.arc(bx + 60, GROUND_Y + 12, 46, Math.PI, 0);
        ctx.arc(bx + 115, GROUND_Y + 18, 34, Math.PI, 0);
        ctx.fill();
      }
    }
  }

  drawHazards(ctx, lvl) {
    if (lvl.hazard === 'sky') return;
    const th = lvl.theme;
    const waveY = GROUND_Y + 26;
    ctx.fillStyle = th.hazardColor;
    ctx.fillRect(this.cameraX - 20, waveY, this.viewWidth + 40, WORLD_HEIGHT - waveY + 10);

    // Animated wave / lava crest
    ctx.strokeStyle = th.hazardGlow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = this.cameraX - 20; x < this.cameraX + this.viewWidth + 40; x += 20) {
      const y = waveY + Math.sin(x * 0.04 + this.elapsed * 4.5) * 4;
      if (x === this.cameraX - 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  drawGround(ctx, g, th, isUnderground) {
    ctx.fillStyle = th.groundBody;
    ctx.fillRect(g.x, GROUND_Y, g.w, WORLD_HEIGHT - GROUND_Y);

    // Brick grid pattern
    ctx.strokeStyle = th.groundBrick;
    ctx.lineWidth = 2;
    const tile = 32;
    for (let y = GROUND_Y + 14; y < WORLD_HEIGHT; y += tile) {
      const rowOffset = Math.floor((y - GROUND_Y) / tile) % 2 === 0 ? 0 : tile / 2;
      for (let x = g.x - rowOffset; x < g.x + g.w; x += tile) {
        const rx = Math.max(g.x, x);
        const rw = Math.min(g.x + g.w, x + tile) - rx;
        if (rw > 2) ctx.strokeRect(rx, y, rw, tile);
      }
    }

    // Grass / Top trim
    ctx.fillStyle = th.groundTop;
    ctx.fillRect(g.x, GROUND_Y, g.w, isUnderground ? 10 : 14);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(g.x, GROUND_Y, g.w, 4);
  }

  drawPlatform(ctx, x, y, w, h, th, isMoving) {
    ctx.fillStyle = isMoving ? '#f59e0b' : th.groundBody;
    this.roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = isMoving ? '#78350f' : th.groundBrick;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Top highlight
    ctx.fillStyle = isMoving ? '#fde047' : th.groundTop;
    this.roundRect(ctx, x + 2, y + 2, w - 4, 7, 4);
    ctx.fill();

    // Moving arrows detail
    if (isMoving) {
      ctx.fillStyle = '#78350f';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('◄ • ►', x + w / 2, y + h - 5);
    }
  }

  drawPipe(ctx, pipe, th) {
    const isMathUnsolved = pipe.kind === 'math' && !pipe.solved;
    const isWarp = pipe.kind === 'warp';
    const bounceY = pipe.bounce * -6;
    const y = pipe.y + bounceY;
    const h = pipe.h - bounceY;

    // Color scheme: glowing gold for unsolved math pipes, bright cyan/blue for warp pipes, theme pipe otherwise
    let light = th.pipeLight;
    let main = th.pipeMain;
    let dark = th.pipeDark;
    let outline = th.pipeOutline;

    if (isMathUnsolved) {
      light = '#fef08a';
      main = '#eab308';
      dark = '#a16207';
      outline = '#422006';
    } else if (isWarp) {
      light = '#7dd3fc';
      main = '#0284c7';
      dark = '#0369a1';
      outline = '#0c4a6e';
    }

    // Glowing halo for interactive math pipes
    if (isMathUnsolved) {
      const pulse = 0.25 + 0.2 * Math.sin(this.elapsed * 5);
      ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
      this.roundRect(ctx, pipe.x - 10, y - 8, pipe.w + 20, h + 10, 12);
      ctx.fill();
    }

    // Pipe shaft
    const shaftX = pipe.x + 5;
    const shaftW = pipe.w - 10;
    const grad = ctx.createLinearGradient(shaftX, 0, shaftX + shaftW, 0);
    grad.addColorStop(0, dark);
    grad.addColorStop(0.24, light);
    grad.addColorStop(0.55, main);
    grad.addColorStop(1, dark);

    ctx.fillStyle = grad;
    ctx.fillRect(shaftX, y + 22, shaftW, h - 22);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.strokeRect(shaftX, y + 22, shaftW, h - 22);

    // Pipe lip / rim
    const rimGrad = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.w, 0);
    rimGrad.addColorStop(0, dark);
    rimGrad.addColorStop(0.24, light);
    rimGrad.addColorStop(0.55, main);
    rimGrad.addColorStop(1, dark);

    ctx.fillStyle = rimGrad;
    this.roundRect(ctx, pipe.x, y, pipe.w, 24, 5);
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Pipe badge / icon on shaft
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isMathUnsolved) {
      const bob = Math.sin(this.elapsed * 6) * 3;
      ctx.fillStyle = '#422006';
      ctx.font = '900 18px system-ui, sans-serif';
      ctx.fillText('?', pipe.x + pipe.w / 2, y + 46);
      // Floating arrow above pipe
      ctx.fillStyle = '#fde047';
      ctx.font = '900 16px system-ui, sans-serif';
      ctx.fillText('⬇', pipe.x + pipe.w / 2, y - 14 + bob);
    } else if (pipe.kind === 'math' && pipe.solved) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 18px system-ui, sans-serif';
      ctx.fillText('✓', pipe.x + pipe.w / 2, y + 46);
    } else if (isWarp) {
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '900 14px system-ui, sans-serif';
      ctx.fillText('⬇', pipe.x + pipe.w / 2, y + 44);
    }
  }

  drawBlock(ctx, b) {
    const y = b.y + b.bumpOffset;
    if (b.kind === 'math') {
      if (b.solved) {
        ctx.fillStyle = '#64748b';
        this.roundRect(ctx, b.x, y, b.w, b.h, 6);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#86efac';
        ctx.font = '900 20px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', b.x + b.w / 2, y + b.h / 2 + 1);
      } else {
        const shimmer = 0.5 + 0.5 * Math.sin(this.elapsed * 6 + b.x * 0.02);
        ctx.fillStyle = shimmer > 0.5 ? '#facc15' : '#eab308';
        this.roundRect(ctx, b.x, y, b.w, b.h, 6);
        ctx.fill();
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Corner rivets
        ctx.fillStyle = '#854d0e';
        for (const [rx, ry] of [
          [b.x + 6, y + 6],
          [b.x + b.w - 6, y + 6],
          [b.x + 6, y + b.h - 6],
          [b.x + b.w - 6, y + b.h - 6]
        ]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Big '?'
        ctx.fillStyle = '#713f12';
        ctx.font = '900 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', b.x + b.w / 2, y + b.h / 2 + 1);
      }
    } else {
      // Classic brick block
      ctx.fillStyle = '#c2410c';
      this.roundRect(ctx, b.x, y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(b.x, y + b.h / 2);
      ctx.lineTo(b.x + b.w, y + b.h / 2);
      ctx.moveTo(b.x + b.w / 2, y);
      ctx.lineTo(b.x + b.w / 2, y + b.h / 2);
      ctx.moveTo(b.x + b.w / 4, y + b.h / 2);
      ctx.lineTo(b.x + b.w / 4, y + b.h);
      ctx.moveTo(b.x + (3 * b.w) / 4, y + b.h / 2);
      ctx.lineTo(b.x + (3 * b.w) / 4, y + b.h);
      ctx.stroke();
    }
  }

  drawCoin(ctx, c) {
    const spin = Math.abs(Math.cos(this.elapsed * 5 + c.x * 0.03));
    const rx = Math.max(3, c.r * spin);
    ctx.save();
    ctx.translate(c.x, c.y + Math.sin(this.elapsed * 4 + c.x * 0.04) * 3);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, c.r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (rx > 6) {
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(-1.5, -5, 3, 10);
    }
    ctx.restore();
  }

  drawEnemy(ctx, e) {
    ctx.save();
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h;

    if (!e.alive) {
      // Squished cute animation
      ctx.fillStyle = e.type === 'beetle' ? '#6366f1' : '#92400e';
      this.roundRect(ctx, e.x, cy - 10, e.w, 10, 4);
      ctx.fill();
      ctx.restore();
      return;
    }

    const step = Math.sin(this.elapsed * 11 + e.id) * 3;
    if (e.type === 'beetle') {
      // Sewer beetle
      ctx.fillStyle = '#4f46e5';
      ctx.beginPath();
      ctx.arc(cx, e.y + 18, 16, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Shell shine
      ctx.fillStyle = '#a5b4fc';
      ctx.beginPath();
      ctx.arc(cx - 5, e.y + 11, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Classic mushroom goomba critter
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(cx, e.y + 16, 16, Math.PI, 0);
      ctx.lineTo(cx + 17, e.y + 21);
      ctx.lineTo(cx - 17, e.y + 21);
      ctx.closePath();
      ctx.fill();

      // Face body
      ctx.fillStyle = '#fde68a';
      this.roundRect(ctx, cx - 10, e.y + 18, 20, 10, 4);
      ctx.fill();
    }

    // Cute expressive eyes
    const look = e.vx >= 0 ? 2 : -2;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 7 + look, e.y + 12, 5, 6);
    ctx.fillRect(cx + 2 + look, e.y + 12, 5, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 5 + look, e.y + 14, 2.5, 4);
    ctx.fillRect(cx + 4 + look, e.y + 14, 2.5, 4);

    // Feet
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 4 + Math.max(0, step), 5, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy - 4 + Math.max(0, -step), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawPlayer(ctx, p) {
    // Invulnerability blink
    if (p.invulnTimer > 0 && Math.floor(this.elapsed * 18) % 2 === 0) return;

    ctx.save();
    const cx = p.x + p.w / 2;
    ctx.translate(cx, p.y);
    ctx.scale(p.facing, 1);

    const runSwing = p.onGround ? Math.sin(p.walkPhase) * 6 : 5;
    const isAir = !p.onGround;

    // Legs / Shoes
    ctx.fillStyle = '#78350f';
    this.roundRect(ctx, -12 + runSwing * 0.6, 36, 11, 8, 3);
    ctx.fill();
    this.roundRect(ctx, 2 - runSwing * 0.6, 36, 11, 8, 3);
    ctx.fill();

    // Blue overalls body
    ctx.fillStyle = '#2563eb';
    this.roundRect(ctx, -11, 20, 22, 18, 5);
    ctx.fill();

    // Red shirt sleeves / shoulders
    ctx.fillStyle = '#ef4444';
    this.roundRect(ctx, -13, 19, 26, 8, 4);
    ctx.fill();

    // Overall straps & golden buttons
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-7, 19, 4, 8);
    ctx.fillRect(3, 19, 4, 8);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-5, 27, 2.2, 0, Math.PI * 2);
    ctx.arc(5, 27, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Animated arm (fist raised when jumping!)
    ctx.fillStyle = '#ef4444';
    if (isAir) {
      this.roundRect(ctx, 7, 6, 7, 15, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff'; // White glove
      ctx.beginPath();
      ctx.arc(10.5, 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      this.roundRect(ctx, 6 - runSwing * 0.4, 21, 7, 11, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(9.5 - runSwing * 0.4, 32, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head
    ctx.fillStyle = '#fed7aa';
    this.roundRect(ctx, -10, 5, 20, 16, 7);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#fdba74';
    ctx.beginPath();
    ctx.arc(10, 14, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye & cheerful mustache
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, 9, 3, 4.5);
    ctx.fillStyle = '#78350f';
    this.roundRect(ctx, 1, 15.5, 10, 3.5, 2);
    ctx.fill();

    // Iconic Red Mario Cap with 'M' badge
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 7, 12, Math.PI, 0);
    ctx.fill();
    this.roundRect(ctx, -10, 4, 24, 4.5, 2); // Cap visor
    ctx.fill();

    // White circle + M
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(3, 1.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 6.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('M', 3, 2);

    ctx.restore();
  }

  drawGoal(ctx, lvl, st) {
    const gx = lvl.goalX;

    // Flagpole base
    ctx.fillStyle = '#475569';
    ctx.fillRect(gx - 12, GROUND_Y - 16, 24, 16);

    // Pole
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(gx - 3, GROUND_Y - 235, 6, 220);

    // Golden finial ball
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(gx, GROUND_Y - 240, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Flag
    const flagY = st.goalAnim ? st.goalAnim.flagY : GROUND_Y - 222;
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(gx + 3, flagY);
    ctx.lineTo(gx + 54, flagY + 16);
    ctx.lineTo(gx + 3, flagY + 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', gx + 22, flagY + 20);

    // Mini Pipe Castle behind flagpole
    const cx = gx + 75;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx, GROUND_Y - 110, 120, 110);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx, GROUND_Y - 110, 120, 110);

    // Castle battlements
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx + i * 32 - 2, GROUND_Y - 128, 22, 18);
      ctx.strokeRect(cx + i * 32 - 2, GROUND_Y - 128, 22, 18);
    }

    // Castle arched doorway
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx + 60, GROUND_Y - 38, 22, Math.PI, 0);
    ctx.lineTo(cx + 82, GROUND_Y);
    ctx.lineTo(cx + 38, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Math emblem above door
    ctx.fillStyle = '#fde047';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lvl.mathOps, cx + 60, GROUND_Y - 82);
  }

  roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
}
