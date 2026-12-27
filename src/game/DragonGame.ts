import { DragonAudio } from '../audio/DragonAudio';
import { ParticleSystem } from '../engine/ParticleSystem';
import {
  DragonUpgrade,
  Enemy,
  EnemyKind,
  GameHudSnapshot,
  GameOverSummary,
  GamePhase,
  Pickup,
  Vec2,
} from '../types/game';

const HIGH_SCORE_KEY = 'dragon_coil_lny_highscore_v1';
const TUTORIAL_KEY = 'dragon_coil_tutorial_complete_v1';

export class DragonGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly audio = new DragonAudio();
  private readonly particles = new ParticleSystem();

  private phase: GamePhase = 'title';
  private width = 1280;
  private height = 720;
  private timeSec = 0;
  private lastFrameMs = 0;

  private segments: Vec2[] = [];
  private targetSegmentCount = 22;
  private readonly segmentSpacing = 14;
  private headAngle = 0;
  private baseSpeed = 280;
  private dashTimer = 0;
  private dashCooldown = 0;
  private dashMaxCooldown = 1.6;
  private invulnTimer = 0;
  private loopCooldown = 0;
  private magnetRadius = 95;
  private dashHitIds = new Set<number>();
  private finaleShown = false;
  private finalePending = false;

  private hp = 5;
  private maxHp = 5;
  private score = 0;
  private highScore = 0;
  private wave = 1;
  private waveKills = 0;
  private waveTargetKills = 10;
  private combo = 0;
  private maxCombo = 0;
  private enemiesBanished = 0;
  private loopsClosed = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;

  private enemies: Enemy[] = [];
  private pickups: Pickup[] = [];
  private nextId = 1;
  private spawnTimer = 0.4;
  private pickupTimer = 1.2;

  private pointerX = 640;
  private pointerY = 360;
  private usePointer = false;
  private tutorialPointerBaseline: Vec2 | null = null;
  private keys = new Set<string>();
  private tutorialSeen = false;
  private tutorialActive = false;
  private tutorialStage: 'intro' | 'complete' | null = null;

  private readonly onHud: (hud: GameHudSnapshot) => void;
  private readonly onUpgradeOffer: (choices: DragonUpgrade[]) => void;
  private readonly onGameOver: (summary: GameOverSummary) => void;
  private readonly onPhaseChange: (phase: GamePhase) => void;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onHud: (hud: GameHudSnapshot) => void;
      onUpgradeOffer: (choices: DragonUpgrade[]) => void;
      onGameOver: (summary: GameOverSummary) => void;
      onPhaseChange: (phase: GamePhase) => void;
    }
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D context');
    this.ctx = context;
    this.onHud = callbacks.onHud;
    this.onUpgradeOffer = callbacks.onUpgradeOffer;
    this.onGameOver = callbacks.onGameOver;
    this.onPhaseChange = callbacks.onPhaseChange;
    this.highScore = this.loadHighScore();
    this.tutorialSeen = this.loadTutorialSeen();
    this.bindInputs();
    this.resize();
    this.resetDragon();
  }

  public startLoop(): void {
    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.update(dt);
      this.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public startGame(): void {
    this.audio.unlock();
    this.particles.clear();
    this.enemies = [];
    this.pickups = [];
    this.targetSegmentCount = 22;
    this.baseSpeed = 280;
    this.dashMaxCooldown = 1.6;
    this.magnetRadius = 95;
    this.maxHp = 5;
    this.hp = 5;
    this.score = 0;
    this.wave = 1;
    this.waveKills = 0;
    this.waveTargetKills = 10;
    this.combo = 0;
    this.maxCombo = 0;
    this.enemiesBanished = 0;
    this.loopsClosed = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invulnTimer = 0;
    this.loopCooldown = 0;
    this.spawnTimer = 0.4;
    this.pickupTimer = 1.2;
    this.usePointer = false;
    this.pointerX = this.width / 2;
    this.pointerY = this.height / 2;
    this.keys.clear();
    this.dashHitIds.clear();
    this.finaleShown = false;
    this.finalePending = false;
    this.tutorialActive = false;
    this.resetDragon();

    if (!this.tutorialSeen) {
      this.tutorialStage = 'intro';
      this.spawnTutorialSpirit();
      this.setPhase('tutorial');
      return;
    }

    this.tutorialStage = null;
    this.spawnWaveBurst(4);
    this.setPhase('playing');
  }

  public getTutorialStage(): 'intro' | 'complete' {
    return this.tutorialStage === 'complete' ? 'complete' : 'intro';
  }

  public beginTutorialPractice(pointerX: number, pointerY: number): void {
    if (this.phase !== 'tutorial' || this.tutorialStage !== 'intro') return;
    this.tutorialActive = true;
    this.tutorialPointerBaseline = { x: pointerX, y: pointerY };
    this.lastFrameMs = performance.now();
    this.setPhase('playing');
  }

  public skipTutorial(): void {
    if (this.phase !== 'tutorial' || this.tutorialStage !== 'intro') return;
    this.saveTutorialSeen();
    this.startGame();
  }

  public continueAfterTutorial(): void {
    if (this.phase !== 'tutorial' || this.tutorialStage !== 'complete') return;
    this.saveTutorialSeen();
    this.startGame();
  }

  private spawnTutorialSpirit(): void {
    const x = Math.max(70, Math.min(this.width - 70, this.width / 2 + 55));
    const y = this.height / 2;
    this.enemies = [
      {
        id: this.nextId++,
        kind: 'imp',
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 16,
        hp: 1,
        maxHp: 1,
        chargeTimer: 0,
        hitFlash: 0,
      },
    ];
  }

  private completeTutorialPractice(x: number, y: number, action: 'loop' | 'dash'): void {
    this.tutorialActive = false;
    this.tutorialStage = 'complete';
    this.enemies = [];
    this.particles.spawnRing(x, y, 150, action === 'loop' ? '#06d6a0' : '#4cc9f0');
    this.particles.addText(
      x,
      y - 20,
      action === 'loop' ? 'A BEAUTIFUL LOOP!' : 'GREAT DASH!',
      '#fff3b0'
    );
    this.setPhase('tutorial');
  }

  private loadTutorialSeen(): boolean {
    try {
      return localStorage.getItem(TUTORIAL_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private saveTutorialSeen(): void {
    this.tutorialSeen = true;
    try {
      localStorage.setItem(TUTORIAL_KEY, 'true');
    } catch {
      // Practice remains available even when browser storage is disabled.
    }
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
    this.onPhaseChange(phase);
    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'playing') this.setPhase('paused');
    else if (this.phase === 'paused') {
      this.lastFrameMs = performance.now();
      this.setPhase('playing');
    }
  }

  public toggleMute(): boolean {
    const muted = !this.audio.isMuted();
    this.audio.setMuted(muted);
    this.emitHud();
    return muted;
  }

  public triggerDash(): void {
    if (this.phase !== 'playing' || this.dashCooldown > 0 || this.dashTimer > 0) return;
    this.dashTimer = 0.24;
    this.dashCooldown = this.dashMaxCooldown;
    this.invulnTimer = Math.max(this.invulnTimer, 0.32);
    this.dashHitIds.clear();
    this.audio.playDash();
    const head = this.segments[0];
    this.particles.spawnFirework(head.x, head.y, 16, ['#ffb703', '#ff4d4d', '#fff3b0']);
  }

  private update(dt: number): void {
    this.timeSec += dt;
    if (this.phase === 'title') {
      const x = this.width / 2 + Math.cos(this.timeSec * 0.7) * 180;
      const y = this.height / 2 + Math.sin(this.timeSec * 1.1) * 100;
      this.steerToward(x, y, 180, dt);
      this.followSegments();
      this.particles.update(dt);
      return;
    }

    if (this.phase !== 'playing') {
      if (this.phase === 'finale' && Math.random() < 0.08) {
        this.particles.spawnFirework(Math.random() * this.width, Math.random() * this.height * 0.6, 40);
      }
      this.particles.update(dt);
      return;
    }

    this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.dashTimer === 0) this.dashHitIds.clear();
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.loopCooldown = Math.max(0, this.loopCooldown - dt);
    this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    let kx = 0;
    let ky = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky += 1;

    if (this.tutorialActive && kx === 0 && ky === 0 && !this.usePointer && this.dashTimer <= 0) {
      this.particles.update(dt);
      this.emitHud();
      return;
    }

    this.audio.updateDrums(dt, this.enemies.some((enemy) => enemy.kind === 'boss'));

    const speed = this.dashTimer > 0 ? this.baseSpeed * 2.15 : this.baseSpeed;
    if (kx !== 0 || ky !== 0) {
      this.usePointer = false;
      this.turnTowardAngle(Math.atan2(ky, kx), 7.5, dt);
      this.advanceHead(speed, dt);
    } else if (this.usePointer) {
      this.steerToward(this.pointerX, this.pointerY, speed, dt);
    } else {
      this.advanceHead(speed, dt);
    }

    this.clampHeadToArena();
    this.followSegments();
    if (this.dashTimer > 0 && Math.random() < 0.7) {
      const head = this.segments[0];
      this.particles.spawnFirework(head.x, head.y, 3, ['#ffd166', '#ff4d4d']);
    }

    if (this.loopCooldown <= 0) this.checkLoopCapture();
    if (this.phase !== 'playing') return;

    if (!this.tutorialActive) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < 10 + this.wave * 3) {
        this.spawnEnemy();
        this.spawnTimer = Math.max(0.55, 1.5 - this.wave * 0.1);
      }

      this.pickupTimer -= dt;
      if (this.pickupTimer <= 0 && this.pickups.length < 7) {
        const roll = Math.random();
        const hurt = this.hp < this.maxHp;
        this.spawnPickup(hurt && roll < 0.08 ? 'dumpling' : roll < 0.3 ? 'hongbao' : 'pearl');
        this.pickupTimer = 2.1;
      }
    }

    const head = this.segments[0];
    for (let i = this.pickups.length - 1; !this.tutorialActive && i >= 0; i--) {
      const pickup = this.pickups[i];
      pickup.life -= dt;
      if (pickup.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }
      const distance = Math.hypot(head.x - pickup.x, head.y - pickup.y);
      if (distance < this.magnetRadius) {
        const pull = 280 * dt;
        pickup.x += ((head.x - pickup.x) / Math.max(1, distance)) * pull;
        pickup.y += ((head.y - pickup.y) / Math.max(1, distance)) * pull;
      }
      if (distance < pickup.radius + 22) {
        this.collectPickup(pickup);
        this.pickups.splice(i, 1);
      }
    }

    this.updateEnemies(dt);
    if (this.phase !== 'playing') return;
    this.particles.update(dt);

    if (this.finalePending) {
      this.finalePending = false;
      this.setPhase('finale');
      return;
    }

    if (!this.tutorialActive && this.waveKills >= this.waveTargetKills) {
      this.completeWave();
      return;
    }
    this.emitHud();
  }

  private steerToward(x: number, y: number, speed: number, dt: number): void {
    const head = this.segments[0];
    const dx = x - head.x;
    const dy = y - head.y;
    if (Math.hypot(dx, dy) > 6) this.turnTowardAngle(Math.atan2(dy, dx), 8.2, dt);
    this.advanceHead(speed, dt);
  }

  private turnTowardAngle(target: number, turnRate: number, dt: number): void {
    let difference = target - this.headAngle;
    while (difference > Math.PI) difference -= Math.PI * 2;
    while (difference < -Math.PI) difference += Math.PI * 2;
    this.headAngle += difference * Math.min(1, turnRate * dt);
  }

  private advanceHead(speed: number, dt: number): void {
    const head = this.segments[0];
    head.x += Math.cos(this.headAngle) * speed * dt;
    head.y += Math.sin(this.headAngle) * speed * dt;
  }

  private clampHeadToArena(): void {
    const head = this.segments[0];
    const margin = 36;
    if (head.x < margin) {
      head.x = margin;
      this.headAngle = Math.atan2(Math.sin(this.headAngle), Math.abs(Math.cos(this.headAngle)));
    } else if (head.x > this.width - margin) {
      head.x = this.width - margin;
      this.headAngle = Math.atan2(Math.sin(this.headAngle), -Math.abs(Math.cos(this.headAngle)));
    }
    if (head.y < margin + 40) {
      head.y = margin + 40;
      this.headAngle = Math.atan2(Math.abs(Math.sin(this.headAngle)), Math.cos(this.headAngle));
    } else if (head.y > this.height - margin) {
      head.y = this.height - margin;
      this.headAngle = Math.atan2(-Math.abs(Math.sin(this.headAngle)), Math.cos(this.headAngle));
    }
  }

  private resetDragon(): void {
    const startX = this.width / 2;
    const startY = this.height / 2;
    this.segments = Array.from({ length: this.targetSegmentCount }, (_, index) => ({
      x: startX - index * this.segmentSpacing,
      y: startY,
    }));
    this.headAngle = 0;
  }

  private followSegments(): void {
    while (this.segments.length < this.targetSegmentCount) {
      const tail = this.segments[this.segments.length - 1];
      this.segments.push({ x: tail.x, y: tail.y });
    }
    if (this.segments.length > this.targetSegmentCount) this.segments.length = this.targetSegmentCount;

    for (let i = 1; i < this.segments.length; i++) {
      const previous = this.segments[i - 1];
      const current = this.segments[i];
      const dx = previous.x - current.x;
      const dy = previous.y - current.y;
      const distance = Math.hypot(dx, dy);
      if (distance > this.segmentSpacing) {
        const angle = Math.atan2(dy, dx);
        current.x = previous.x - Math.cos(angle) * this.segmentSpacing;
        current.y = previous.y - Math.sin(angle) * this.segmentSpacing;
      }
    }
  }

  private findLoopCandidate(maxDistance: number): { index: number; distance: number } | null {
    const head = this.segments[0];
    let closest: { index: number; distance: number } | null = null;
    for (let i = 8; i < this.segments.length; i++) {
      const distance = Math.hypot(head.x - this.segments[i].x, head.y - this.segments[i].y);
      if (distance <= maxDistance && (!closest || distance < closest.distance)) closest = { index: i, distance };
    }
    return closest;
  }

  private checkLoopCapture(): void {
    const candidate = this.findLoopCandidate(28);
    if (!candidate) return;
    this.triggerLoopExplosion(this.segments.slice(0, candidate.index + 1));
    this.loopCooldown = 0.42;
  }

  private getCaughtEnemies(polygon: Vec2[]): Enemy[] {
    let centerX = 0;
    let centerY = 0;
    for (const point of polygon) {
      centerX += point.x;
      centerY += point.y;
    }
    centerX /= polygon.length;
    centerY /= polygon.length;
    return this.enemies.filter(
      (enemy) =>
        this.pointInPolygon(enemy.x, enemy.y, polygon) || Math.hypot(enemy.x - centerX, enemy.y - centerY) < 55
    );
  }

  private triggerLoopExplosion(polygon: Vec2[]): void {
    let centerX = 0;
    let centerY = 0;
    for (const point of polygon) {
      centerX += point.x;
      centerY += point.y;
    }
    centerX /= polygon.length;
    centerY /= polygon.length;
    const caught = this.getCaughtEnemies(polygon);

    if (caught.length === 0) {
      this.particles.spawnRing(centerX, centerY, 100, '#ffb703');
      this.particles.addText(
        centerX,
        centerY - 20,
        this.tutorialActive ? 'KEEP THE SPIRIT INSIDE!' : 'NO SPIRIT CAUGHT — TRY A WIDER LOOP',
        '#ffd166',
        0.8
      );
      return;
    }

    if (this.tutorialActive) {
      this.completeTutorialPractice(centerX, centerY, 'loop');
      return;
    }

    this.particles.spawnRing(centerX, centerY, 130, '#06d6a0');
    this.loopsClosed++;
    this.combo += caught.length;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.audio.playLoopBanish(caught.length);
    this.addShake(0.25, Math.min(10, 4 + caught.length * 1.5));

    const firecrackers = caught.filter((enemy) => enemy.kind === 'firecracker');
    for (const enemy of caught) this.damageEnemy(enemy, 3, 'LOOP!');

    for (const firecracker of firecrackers) {
      this.audio.playFirecrackerExplosion();
      this.particles.spawnRing(firecracker.x, firecracker.y, 175, '#ff4d4d');
      this.particles.spawnFirework(firecracker.x, firecracker.y, 40, ['#ff4d4d', '#ffd166', '#ffffff']);
      for (const other of [...this.enemies]) {
        if (other.id !== firecracker.id && Math.hypot(other.x - firecracker.x, other.y - firecracker.y) < 175) {
          this.damageEnemy(other, 3, 'BOOM!');
        }
      }
    }

    const bonus = caught.length * 150 * Math.max(1, Math.floor(this.combo / 2));
    this.score += bonus;
    this.particles.addText(centerX, centerY - 20, `COIL ×${caught.length}! +${bonus}`, '#ffd166', 1.1);
  }

  private pointInPolygon(x: number, y: number, polygon: Vec2[]): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i];
      const b = polygon[j];
      const crosses = a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y + 1e-6) + a.x;
      if (crosses) inside = !inside;
    }
    return inside;
  }

  private damageEnemy(enemy: Enemy, damage: number, label?: string): void {
    enemy.hp -= damage;
    enemy.hitFlash = 0.2;
    if (enemy.hp > 0) {
      this.particles.spawnFirework(enemy.x, enemy.y, 10, ['#ffd166', '#ffffff']);
      return;
    }

    const index = this.enemies.findIndex((entry) => entry.id === enemy.id);
    if (index !== -1) this.enemies.splice(index, 1);
    this.enemiesBanished++;
    if (enemy.kind === 'boss' && !this.finaleShown) {
      this.finaleShown = true;
      this.finalePending = true;
    }
    this.waveKills++;
    const points = enemy.kind === 'boss' ? 800 : enemy.kind === 'charger' ? 220 : 120;
    this.score += points;
    this.particles.spawnFirework(enemy.x, enemy.y, enemy.kind === 'boss' ? 55 : 28);
    if (label) this.particles.addText(enemy.x, enemy.y, `${label} +${points}`, '#fff3b0', 0.9);
    if (Math.random() < 0.35 || enemy.kind === 'boss') {
      this.spawnPickup(enemy.kind === 'boss' ? 'dumpling' : 'hongbao', enemy.x, enemy.y);
    }
  }

  private collectPickup(pickup: Pickup): void {
    this.audio.playPearlPickup();
    if (pickup.kind === 'pearl') {
      this.score += 100;
      this.targetSegmentCount = Math.min(52, this.targetSegmentCount + 1);
      this.particles.addText(pickup.x, pickup.y, '+100 PEARL', '#4cc9f0', 0.9);
    } else if (pickup.kind === 'hongbao') {
      this.score += 250;
      this.dashCooldown = Math.max(0, this.dashCooldown - 0.6);
      this.particles.addText(pickup.x, pickup.y, '+250 HONGBAO', '#ff4d4d', 0.9);
    } else {
      this.hp = Math.min(this.maxHp, this.hp + 1);
      this.score += 300;
      this.particles.addText(pickup.x, pickup.y, '+1 HEART!', '#06d6a0', 0.95);
    }
    this.particles.spawnFirework(pickup.x, pickup.y, 14, ['#ffd166', '#4cc9f0']);
  }

  private spawnWaveBurst(count: number): void {
    for (let i = 0; i < count; i++) this.spawnEnemy();
    this.spawnPickup('pearl');
    this.spawnPickup('pearl');
  }

  private spawnEnemy(): void {
    const edge = Math.floor(Math.random() * 4);
    let x = Math.random() * this.width;
    let y = -30;
    if (edge === 1) {
      x = this.width + 30;
      y = Math.random() * this.height;
    } else if (edge === 2) {
      x = Math.random() * this.width;
      y = this.height + 30;
    } else if (edge === 3) {
      x = -30;
      y = Math.random() * this.height;
    }

    let kind: EnemyKind = 'imp';
    const roll = Math.random();
    if (this.wave % 3 === 0 && !this.enemies.some((enemy) => enemy.kind === 'boss') && this.waveKills === 0) {
      kind = 'boss';
      this.particles.addText(this.width / 2, this.height * 0.3, 'THE GREAT SPIRIT ARRIVES!', '#ff4d4d', 1.6);
    } else if (roll < 0.25) {
      kind = 'firecracker';
    } else if (this.wave >= 2 && roll < 0.48) {
      kind = 'charger';
    }
    const hp = kind === 'boss' ? 9 : kind === 'charger' ? 2 : 1;
    const radius = kind === 'boss' ? 34 : kind === 'charger' ? 19 : 16;
    this.enemies.push({
      id: this.nextId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      radius,
      hp,
      maxHp: hp,
      chargeTimer: 1.5 + Math.random() * 1.5,
      hitFlash: 0,
    });
  }

  private spawnPickup(kind: Pickup['kind'], x?: number, y?: number): void {
    this.pickups.push({
      id: this.nextId++,
      kind,
      x: x ?? 80 + Math.random() * Math.max(1, this.width - 160),
      y: y ?? 100 + Math.random() * Math.max(1, this.height - 180),
      radius: 12,
      bobPhase: Math.random() * Math.PI * 2,
      life: 16,
    });
  }

  private updateEnemies(dt: number): void {
    const head = this.segments[0];
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      const dx = head.x - enemy.x;
      const dy = head.y - enemy.y;
      const distance = Math.max(1, Math.hypot(dx, dy));

      if (this.tutorialActive) {
        if (distance < enemy.radius + 17 && this.dashTimer > 0) {
          this.completeTutorialPractice(enemy.x, enemy.y, 'dash');
          return;
        }
        continue;
      }

      if (enemy.kind === 'charger' || enemy.kind === 'boss') {
        enemy.chargeTimer -= dt;
        if (enemy.chargeTimer <= 0.5 && enemy.chargeTimer > 0 && enemy.telegraphX === undefined) {
          enemy.telegraphX = dx / distance;
          enemy.telegraphY = dy / distance;
        }
        if (enemy.chargeTimer <= 0) {
          enemy.x += (enemy.telegraphX ?? dx / distance) * 390 * dt;
          enemy.y += (enemy.telegraphY ?? dy / distance) * 390 * dt;
          if (enemy.chargeTimer <= -0.55) {
            enemy.chargeTimer = 2.2;
            enemy.telegraphX = undefined;
            enemy.telegraphY = undefined;
            if (enemy.kind === 'boss' && this.enemies.length < 12) this.summonImps(enemy.x, enemy.y);
          }
        } else {
          enemy.x += (dx / distance) * 75 * dt;
          enemy.y += (dy / distance) * 75 * dt;
        }
      } else {
        const speed = enemy.kind === 'firecracker' ? 95 : 112 + this.wave * 6;
        enemy.x += (dx / distance) * speed * dt;
        enemy.y += (dy / distance) * speed * dt;
      }

      if (distance >= enemy.radius + 17) continue;
      if (this.dashTimer > 0 && !this.dashHitIds.has(enemy.id)) {
        this.dashHitIds.add(enemy.id);
        this.damageEnemy(enemy, enemy.kind === 'boss' ? 2 : 3, 'DASH!');
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
      } else if (this.dashTimer <= 0 && this.invulnTimer <= 0) {
        this.hp--;
        this.combo = 0;
        this.invulnTimer = 1.1;
        this.audio.playDamage();
        this.addShake(0.3, 10);
        this.particles.spawnFirework(head.x, head.y, 18, ['#ff4d4d', '#ffffff']);
        this.particles.addText(head.x, head.y - 28, '-1 HEART', '#ff4d4d', 1);
        if (enemy.kind !== 'boss') this.enemies.splice(i, 1);
        if (this.hp <= 0) {
          this.finishGame();
          return;
        }
      }
    }
  }

  private summonImps(x: number, y: number): void {
    for (const offset of [-50, 50]) {
      this.enemies.push({
        id: this.nextId++, kind: 'imp', x: x + offset, y, vx: 0, vy: 0,
        radius: 16, hp: 1, maxHp: 1, chargeTimer: 0, hitFlash: 0,
      });
    }
  }

  public continueAfterFinale(): void {
    if (this.phase !== 'finale') return;
    this.keys.clear();
    this.setPhase('playing');
  }

  private completeWave(): void {
    this.wave++;
    this.waveKills = 0;
    this.waveTargetKills = 10 + this.wave * 4;
    this.audio.playLoopBanish(4);
    this.particles.spawnFirework(this.width * 0.3, this.height * 0.3, 38);
    this.particles.spawnFirework(this.width * 0.7, this.height * 0.3, 38);
    const pool: DragonUpgrade[] = [
      {
        id: 'tail',
        title: 'Imperial Dragon Tail',
        description: '+6 Dragon Segments to make wider loops',
        icon: '🐉',
        apply: () => {
          this.targetSegmentCount = Math.min(52, this.targetSegmentCount + 6);
        },
      },
      {
        id: 'speed',
        title: 'Wind-Rider Scales',
        description: '+15% movement speed',
        icon: '💨',
        apply: () => {
          this.baseSpeed += 42;
        },
      },
      {
        id: 'dash',
        title: 'Phoenix Surge',
        description: 'Dash cooldown reduced by 28%',
        icon: '🔥',
        apply: () => {
          this.dashMaxCooldown = Math.max(0.65, this.dashMaxCooldown * 0.72);
        },
      },
      {
        id: 'vitality',
        title: 'Jade Longevity',
        description: '+1 max heart and restore 2 hearts',
        icon: '💚',
        apply: () => {
          this.maxHp++;
          this.hp = Math.min(this.maxHp, this.hp + 2);
        },
      },
      {
        id: 'magnet',
        title: 'Pearl Magnetism',
        description: '+65% pickup pull radius',
        icon: '🔮',
        apply: () => {
          this.magnetRadius += 65;
        },
      },
    ];
    const choices = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    this.setPhase('upgrade');
    this.onUpgradeOffer(choices);
  }

  public applyUpgradeAndContinue(upgrade: DragonUpgrade): void {
    upgrade.apply();
    this.lastFrameMs = performance.now();
    this.spawnWaveBurst(3 + Math.min(5, this.wave));
    this.setPhase('playing');
  }

  private finishGame(): void {
    const isNewBest = this.score > this.highScore;
    if (isNewBest) {
      this.highScore = this.score;
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
      } catch {
        // Scores still appear in the end-of-run recap when storage is unavailable.
      }
    }
    this.setPhase('gameover');
    this.onGameOver({
      score: this.score,
      highScore: this.highScore,
      isNewBest,
      waveReached: this.wave,
      enemiesBanished: this.enemiesBanished,
      loopsClosed: this.loopsClosed,
      maxCombo: this.maxCombo,
    });
  }

  private loadHighScore(): number {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || '0') || 0;
    } catch {
      return 0;
    }
  }

  private emitHud(): void {
    this.onHud({
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      wave: this.wave,
      waveKills: this.waveKills,
      waveTargetKills: this.waveTargetKills,
      waveProgress: Math.min(1, this.waveKills / this.waveTargetKills),
      tutorialActive: this.tutorialActive,
      hp: this.hp,
      maxHp: this.maxHp,
      dashReadyRatio: 1 - this.dashCooldown / this.dashMaxCooldown,
      combo: this.combo,
      dragonLength: this.segments.length,
      muted: this.audio.isMuted(),
    });
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTimer > 0) {
      ctx.translate(
        (Math.random() - 0.5) * this.shakeIntensity,
        (Math.random() - 0.5) * this.shakeIntensity
      );
    }

    const background = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      80,
      this.width / 2,
      this.height / 2,
      Math.max(this.width, this.height) * 0.75
    );
    background.addColorStop(0, '#1d1020');
    background.addColorStop(1, '#090712');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = 'rgba(255, 183, 3, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    this.renderLanternBorder(ctx);
    this.renderPickups(ctx);
    this.renderEnemies(ctx);
    this.renderDragon(ctx);
    this.renderLoopPreview(ctx);
    this.particles.render(ctx);
    ctx.restore();
  }

  private renderLanternBorder(ctx: CanvasRenderingContext2D): void {
    for (let x = 55; x < this.width - 30; x += 110) {
      for (const y of [22, this.height - 20]) {
        ctx.fillStyle = 'rgba(230, 57, 70, 0.16)';
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.ellipse(x, y, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(x - 4, y - 11, 8, 3);
      }
    }
  }

  private renderPickups(ctx: CanvasRenderingContext2D): void {
    for (const pickup of this.pickups) {
      const bob = Math.sin(this.timeSec * 5 + pickup.bobPhase) * 4;
      ctx.save();
      ctx.translate(pickup.x, pickup.y + bob);
      if (pickup.kind === 'pearl') {
        ctx.shadowColor = '#4cc9f0';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#caf0f8';
        ctx.beginPath();
        ctx.arc(0, 0, pickup.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (pickup.kind === 'hongbao') {
        ctx.shadowColor = '#ff4d4d';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#e63946';
        ctx.fillRect(-10, -13, 20, 26);
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.strokeRect(-10, -13, 20, 26);
      } else {
        ctx.shadowColor = '#06d6a0';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#06d6a0';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', 0, 1);
      }
      ctx.restore();
    }
  }

  private renderEnemies(ctx: CanvasRenderingContext2D): void {
    for (const enemy of this.enemies) {
      ctx.save();
      if ((enemy.kind === 'charger' || enemy.kind === 'boss') && enemy.telegraphX !== undefined && enemy.telegraphY !== undefined) {
        ctx.strokeStyle = 'rgba(255, 77, 77, 0.55)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(enemy.x, enemy.y);
        ctx.lineTo(enemy.x + enemy.telegraphX * 220, enemy.y + enemy.telegraphY * 220);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.translate(enemy.x, enemy.y);
      if (enemy.hitFlash > 0) ctx.globalAlpha = 0.6;

      if (enemy.kind === 'firecracker') {
        ctx.fillStyle = '#d90429';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.arc(0, -enemy.radius - 4, 4 + Math.sin(this.timeSec * 20) * 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (enemy.kind === 'boss') {
        ctx.shadowColor = '#9b5de5';
        ctx.shadowBlur = 22;
        ctx.fillStyle = '#3c096c';
        ctx.strokeStyle = '#ff4d4d';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(-10, -5, 4.5, 0, Math.PI * 2);
        ctx.arc(10, -5, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-26, enemy.radius + 8, 52, 6);
        ctx.fillStyle = '#ff4d4d';
        ctx.fillRect(-26, enemy.radius + 8, 52 * (enemy.hp / enemy.maxHp), 6);
      } else {
        ctx.fillStyle = enemy.kind === 'charger' ? '#7209b7' : '#2b193d';
        ctx.strokeStyle = enemy.kind === 'charger' ? '#f72585' : '#9d4edd';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff4d4d';
        ctx.beginPath();
        ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
        ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderDragon(ctx: CanvasRenderingContext2D): void {
    if (!this.segments.length) return;
    for (let i = this.segments.length - 1; i >= 1; i--) {
      const segment = this.segments[i];
      const radius = 6 + (1 - i / this.segments.length) * 11;
      ctx.save();
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0) ctx.globalAlpha = 0.55;
      if (i % 5 === 0) {
        ctx.fillStyle = '#ffb703';
        ctx.beginPath();
        ctx.arc(segment.x, segment.y + 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = i % 2 === 0 ? '#e63946' : '#ffb703';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(segment.x, segment.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    const head = this.segments[0];
    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(this.headAngle);
    if (this.dashTimer > 0) {
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 24;
    }
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.quadraticCurveTo(24, -18, 30, -14);
    ctx.moveTo(12, 8);
    ctx.quadraticCurveTo(24, 18, 30, 14);
    ctx.stroke();

    ctx.fillStyle = '#e63946';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(2, 0, 19, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-18, -22);
    ctx.lineTo(-2, -16);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(-18, 22);
    ctx.lineTo(-2, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(8, -6, 3.5, 0, Math.PI * 2);
    ctx.arc(8, 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a1d2b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.quadraticCurveTo(16, 4, 21, 0);
    ctx.stroke();
    ctx.restore();
  }

  private renderLoopPreview(ctx: CanvasRenderingContext2D): void {
    if (this.phase !== 'playing') return;
    const candidate = this.findLoopCandidate(120);
    if (!candidate) return;
    const head = this.segments[0];
    const tailSegment = this.segments[candidate.index];
    const polygon = this.segments.slice(0, candidate.index + 1);
    const caught = this.getCaughtEnemies(polygon);
    const color = caught.length > 0 ? '#06d6a0' : '#ffd166';
    const label = caught.length > 0 ? 'SPIRIT INSIDE — CLOSE!' : 'KEEP A SPIRIT INSIDE';
    const labelX = (head.x + tailSegment.x) / 2;
    const labelY = (head.y + tailSegment.y) / 2 - 16;

    ctx.save();
    ctx.globalAlpha = Math.max(0.35, 1 - candidate.distance / 180);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(head.x, head.y);
    ctx.lineTo(tailSegment.x, tailSegment.y);
    ctx.stroke();
    for (const enemy of caught) {
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(10, 6, 12, 0.9)';
    ctx.strokeText(label, labelX, labelY);
    ctx.fillStyle = color;
    ctx.fillText(label, labelX, labelY);
    ctx.restore();
  }

  private addShake(duration: number, intensity: number): void {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private bindInputs(): void {
    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code) && this.phase === 'playing') {
        event.preventDefault();
      }
      this.keys.add(event.code);
      if (event.code === 'Space') this.triggerDash();
      else if (event.code === 'Escape' || event.code === 'KeyP') {
        if (this.phase === 'playing' || this.phase === 'paused') this.togglePause();
      }
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));

    this.canvas.addEventListener('pointermove', (event) => {
      if (this.tutorialActive && this.tutorialPointerBaseline) {
        if (Math.hypot(event.clientX - this.tutorialPointerBaseline.x, event.clientY - this.tutorialPointerBaseline.y) < 8) {
          return;
        }
        this.tutorialPointerBaseline = null;
      }
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      this.usePointer = true;
    });

    this.canvas.addEventListener('pointerdown', (event) => {
      if (this.phase !== 'playing') return;
      this.audio.unlock();
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      this.usePointer = true;
      if (event.pointerType !== 'touch') this.triggerDash();
    });
  }
}
