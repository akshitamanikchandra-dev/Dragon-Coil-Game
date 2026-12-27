import { ShockwaveRing } from '../types/game';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private rings: ShockwaveRing[] = [];
  private texts: FloatingText[] = [];

  public clear(): void {
    this.particles = [];
    this.rings = [];
    this.texts = [];
  }

  public spawnFirework(
    x: number,
    y: number,
    count = 32,
    colors = ['#ffb703', '#ff4d4d', '#fff3b0', '#06d6a0']
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 65 + Math.random() * 220;
      const life = 0.4 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life,
        maxLife: life,
      });
    }
  }

  public spawnRing(x: number, y: number, maxRadius: number, color = '#ffd166'): void {
    this.rings.push({ x, y, radius: 8, maxRadius, color, alpha: 0.95 });
  }

  public addText(x: number, y: number, text: string, color = '#ffd166', scale = 1): void {
    this.texts.push({ x, y, text, color, life: 1, maxLife: 1, scale });
  }

  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.life -= dt;
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      particle.vx *= Math.pow(0.95, dt * 60);
      particle.vy = particle.vy * Math.pow(0.95, dt * 60) + 95 * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.alpha = particle.life / particle.maxLife;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 9) + 65 * dt;
      ring.alpha -= dt * 1.8;
      if (ring.alpha <= 0 || ring.radius >= ring.maxRadius) this.rings.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const text = this.texts[i];
      text.life -= dt;
      if (text.life <= 0) {
        this.texts.splice(i, 1);
        continue;
      }
      text.y -= 38 * dt;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const ring of this.rings) {
      ctx.globalAlpha = Math.max(0, ring.alpha);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const particle of this.particles) {
      ctx.globalAlpha = particle.alpha;
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const text of this.texts) {
      ctx.globalAlpha = Math.min(1, (text.life / text.maxLife) * 1.4);
      ctx.font = `800 ${Math.round(18 * text.scale)}px Cinzel, Inter, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(10, 6, 12, 0.9)';
      ctx.strokeText(text.text, text.x, text.y);
      ctx.fillStyle = text.color;
      ctx.fillText(text.text, text.x, text.y);
    }
    ctx.restore();
  }
}
