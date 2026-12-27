export type GamePhase = 'title' | 'tutorial' | 'playing' | 'upgrade' | 'paused' | 'gameover' | 'finale';

export interface Vec2 {
  x: number;
  y: number;
}

export type EnemyKind = 'imp' | 'firecracker' | 'charger' | 'boss';

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  chargeTimer: number;
  telegraphX?: number;
  telegraphY?: number;
  hitFlash: number;
}

export type PickupKind = 'pearl' | 'hongbao' | 'dumpling';

export interface Pickup {
  id: number;
  kind: PickupKind;
  x: number;
  y: number;
  radius: number;
  bobPhase: number;
  life: number;
}

export interface DragonUpgrade {
  id: string;
  title: string;
  description: string;
  icon: string;
  apply: () => void;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

export interface GameHudSnapshot {
  phase: GamePhase;
  score: number;
  highScore: number;
  wave: number;
  waveKills: number;
  waveTargetKills: number;
  waveProgress: number;
  tutorialActive: boolean;
  hp: number;
  maxHp: number;
  dashReadyRatio: number;
  combo: number;
  dragonLength: number;
  muted: boolean;
}

export interface GameOverSummary {
  score: number;
  highScore: number;
  isNewBest: boolean;
  waveReached: number;
  enemiesBanished: number;
  loopsClosed: number;
  maxCombo: number;
}
