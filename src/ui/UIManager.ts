import { DragonGame } from '../game/DragonGame';
import { DragonUpgrade, GameHudSnapshot, GameOverSummary, GamePhase } from '../types/game';

export class UIManager {
  private readonly root: HTMLElement;
  private readonly game: DragonGame;
  private hudEl!: HTMLDivElement;
  private overlayEl!: HTMLDivElement;
  private scoreEl!: HTMLElement;
  private waveEl!: HTMLElement;
  private comboEl!: HTMLElement;
  private heartsEl!: HTMLElement;
  private waveProgressEl!: HTMLElement;
  private waveBarEl!: HTMLElement;
  private dashBarEl!: HTMLElement;
  private muteButton!: HTMLButtonElement;

  constructor(root: HTMLElement, game: DragonGame) {
    this.root = root;
    this.game = game;
    this.buildShell();
    this.renderTitle();
  }

  private buildShell(): void {
    this.root.innerHTML = `
      <div id="hud-layer" class="hidden">
        <div class="hud-top">
          <div class="hud-box">
            <div class="hud-score" id="hud-score">0</div>
            <div class="hud-combo" id="hud-combo">COMBO ×0</div>
          </div>
          <div class="hud-box">
            <div class="hud-wave-line">
              <span id="hud-wave">WAVE 1</span>
              <span id="hud-hearts">❤️❤️❤️❤️❤️</span>
            </div>
            <div class="bar-wrap"><div class="bar-fill bar-spirit" id="hud-wave-bar" style="width:0%"></div></div>
            <div id="hud-wave-progress" class="hud-progress">ENEMIES DEFEATED 0 / 10 — clear to advance</div>
            <div class="hud-dash-label">DRAGON DASH (SPACE / CLICK)</div>
            <div class="bar-wrap"><div class="bar-fill bar-spin" id="hud-dash-bar" style="width:100%"></div></div>
          </div>
          <div class="hud-actions">
            <button class="icon-btn" id="btn-mute">🔊 Sound</button>
            <button class="icon-btn" id="btn-pause">⏸ Pause</button>
          </div>
        </div>
        <button class="dash-btn" id="btn-dash">DASH</button>
      </div>
      <div id="overlay-layer" class="center-overlay"></div>
    `;

    this.hudEl = this.root.querySelector('#hud-layer')!;
    this.overlayEl = this.root.querySelector('#overlay-layer')!;
    this.scoreEl = this.root.querySelector('#hud-score')!;
    this.waveEl = this.root.querySelector('#hud-wave')!;
    this.comboEl = this.root.querySelector('#hud-combo')!;
    this.heartsEl = this.root.querySelector('#hud-hearts')!;
    this.waveProgressEl = this.root.querySelector('#hud-wave-progress')!;
    this.waveBarEl = this.root.querySelector('#hud-wave-bar')!;
    this.dashBarEl = this.root.querySelector('#hud-dash-bar')!;
    this.muteButton = this.root.querySelector('#btn-mute')!;

    this.muteButton.addEventListener('click', () => {
      this.muteButton.textContent = this.game.toggleMute() ? '🔇 Muted' : '🔊 Sound';
    });
    this.root.querySelector('#btn-dash')!.addEventListener('pointerdown', () => this.game.triggerDash());
    this.root.querySelector('#btn-pause')!.addEventListener('click', () => this.game.togglePause());
  }

  public onPhaseChange(phase: GamePhase): void {
    if (phase === 'playing') {
      this.hudEl.classList.remove('hidden');
      this.overlayEl.classList.add('hidden');
    } else if (phase === 'tutorial') {
      this.hudEl.classList.add('hidden');
      this.renderTutorial();
    } else if (phase === 'paused') {
      this.hudEl.classList.remove('hidden');
      this.renderPause();
    } else if (phase === 'finale') {
      this.renderFinale();
    } else if (phase === 'title') {
      this.hudEl.classList.add('hidden');
      this.renderTitle();
    }
  }

  public updateHud(hud: GameHudSnapshot): void {
    this.scoreEl.textContent = hud.score.toLocaleString();
    this.waveEl.textContent = hud.tutorialActive ? 'SAFE PRACTICE' : `WAVE ${hud.wave} • ${hud.dragonLength}m`;
    this.comboEl.textContent = hud.combo >= 5 ? `🔥 COIL COMBO ×${hud.combo}` : `COMBO ×${hud.combo}`;
    this.heartsEl.textContent =
      '❤️'.repeat(Math.max(0, hud.hp)) + '🖤'.repeat(Math.max(0, hud.maxHp - hud.hp));
    this.waveProgressEl.textContent = hud.tutorialActive
      ? 'CATCH THE PURPLE SPIRIT TO BEGIN'
      : `ENEMIES DEFEATED ${hud.waveKills} / ${hud.waveTargetKills} — clear to advance`;
    this.waveBarEl.style.width = `${Math.round(hud.waveProgress * 100)}%`;
    this.dashBarEl.style.width = `${Math.round(hud.dashReadyRatio * 100)}%`;
    this.muteButton.textContent = hud.muted ? '🔇 Muted' : '🔊 Sound';
  }

  private renderTitle(): void {
    this.overlayEl.classList.remove('hidden');
    this.overlayEl.innerHTML = `
      <div class="card title-card">
        <div class="title-layout">
          <div class="title-hero">
            <div class="jp-kicker">春节舞龙 • LUNAR NEW YEAR DRAGON DANCE</div>
            <h1 class="game-title">DRAGON COIL</h1>
            <p class="subtitle">
              Lunar New Year welcomes a fresh start with family, lanterns, and celebration.
              In many communities, dragon dancers move to the beat of drums as a joyful wish for good fortune.
            </p>
            <p class="subtitle">
              Today, young <strong>Ember</strong> is leading her neighborhood’s parade. Guide her through the courtyard,
              gather festival treats, and help her round up the playful spirits.
            </p>
            <div class="btn-row" style="justify-content:flex-start">
              <button class="btn btn-primary" id="btn-start">Start the Game</button>
            </div>
          </div>
          <div class="rules-list">
            <div class="rules-title">How to Play</div>
            <div class="rule-card"><strong>🖱️ MOVE MOUSE (or WASD / Arrows):</strong> Steer Ember around the courtyard.</div>
            <div class="rule-card"><strong>⭕ CATCH A SPIRIT:</strong> Circle it, then cross Ember’s body trail while it’s inside. Empty loops do nothing.</div>
            <div class="rule-card"><strong>🏁 PARADE WAVES:</strong> Catch 10 spirits in Wave 1 (18 in Wave 2, 22 in Wave 3). Then choose a blessing.</div>
            <div class="rule-card"><strong>🔥 SPACE / CLICK — DASH:</strong> Burst through nearby spirits. The blue bar shows when Dash is ready again.</div>
            <div class="rule-card"><strong>❤️ LOOK AFTER EMBER:</strong> Bumping spirits costs a heart. Pearls grow her, Hongbao refresh Dash, and Dumplings restore a heart.</div>
          </div>
        </div>
      </div>
    `;
    this.overlayEl.querySelector('#btn-start')!.addEventListener('click', () => this.game.startGame());
  }

  private renderTutorial(): void {
    const complete = this.game.getTutorialStage() === 'complete';
    this.overlayEl.classList.remove('hidden');
    this.overlayEl.innerHTML = `
      <div class="card tutorial-card">
        <div class="jp-kicker">${complete ? 'THE CROWD IS CHEERING!' : 'A QUICK PRACTICE WITH EMBER'}</div>
        <h2 class="font-display">${complete ? 'Lovely loop, Ember!' : 'Let’s catch one spirit together'}</h2>
        <p class="subtitle">
          ${
            complete
              ? 'You’ve got the idea. The neighbors are ready, and the real parade starts now.'
              : 'The purple spirit is waiting in a safe courtyard. It cannot hurt Ember during practice.'
          }
        </p>
        ${
          complete
            ? ''
            : `<div class="tutorial-steps">
                <div class="rule-card"><strong>1. CIRCLE IT:</strong> Steer Ember around the purple spirit.</div>
                <div class="rule-card"><strong>2. CLOSE THE LOOP:</strong> Cross her body trail with the spirit inside. The dashed guide turns green when it will catch the spirit.</div>
                <div class="rule-card">Or Dash into it with <strong>Space</strong> or a click. The practice spirit won’t hurt you.</div>
              </div>`
        }
        <div class="btn-row">
          ${
            complete
              ? '<button class="btn btn-primary" id="btn-tutorial-continue">Start Wave 1</button>'
              : '<button class="btn btn-primary" id="btn-tutorial-practice">Try the Practice</button><button class="btn btn-secondary" id="btn-tutorial-skip">Skip Practice</button>'
          }
        </div>
      </div>
    `;
    this.overlayEl.querySelector<HTMLButtonElement>('#btn-tutorial-practice')?.addEventListener('click', (event) => {
      this.game.beginTutorialPractice(event.clientX, event.clientY);
    });
    this.overlayEl.querySelector('#btn-tutorial-skip')?.addEventListener('click', () => this.game.skipTutorial());
    this.overlayEl
      .querySelector('#btn-tutorial-continue')
      ?.addEventListener('click', () => this.game.continueAfterTutorial());
  }

  public renderUpgrades(choices: DragonUpgrade[]): void {
    this.hudEl.classList.remove('hidden');
    this.overlayEl.classList.remove('hidden');
    this.overlayEl.innerHTML = `
      <div class="card upgrade-card">
        <div class="jp-kicker">THE CROWD IS CHEERING!</div>
        <h2 class="font-display">Choose a blessing for Ember’s next dance</h2>
        <div class="option-grid">
          ${choices
            .map(
              (choice, index) => `
                <button class="option-card" data-upgrade="${index}">
                  <div class="upgrade-icon">${choice.icon}</div>
                  <h4>${choice.title}</h4>
                  <p>${choice.description}</p>
                </button>`
            )
            .join('')}
        </div>
      </div>
    `;
    this.overlayEl.querySelectorAll<HTMLElement>('[data-upgrade]').forEach((element) => {
      element.addEventListener('click', () => {
        const index = Number(element.dataset.upgrade);
        const choice = choices[index];
        if (choice) this.game.applyUpgradeAndContinue(choice);
      });
    });
  }

  private renderFinale(): void {
    this.overlayEl.classList.remove('hidden');
    this.overlayEl.innerHTML = `
      <div class="card pause-card">
        <h2 class="font-display">Happy Lunar New Year!</h2>
        <p class="subtitle">Ember caught the Great Spirit. The whole neighborhood is celebrating.</p>
        <div class="btn-row">
          <button class="btn btn-primary" id="btn-keep">Keep dancing</button>
        </div>
      </div>
    `;
    this.overlayEl.querySelector('#btn-keep')!.addEventListener('click', () => this.game.continueAfterFinale());
  }

  private renderPause(): void {
    this.overlayEl.classList.remove('hidden');
    this.overlayEl.innerHTML = `
      <div class="card pause-card">
        <h2 class="font-display">Taking a little breather?</h2>
        <div class="btn-row">
          <button class="btn btn-primary" id="btn-resume">Back to the parade</button>
          <button class="btn btn-secondary" id="btn-restart">Start a fresh dance</button>
          <button class="btn btn-secondary" id="btn-menu">Head home</button>
        </div>
      </div>
    `;
    this.overlayEl.querySelector('#btn-resume')!.addEventListener('click', () => this.game.togglePause());
    this.overlayEl.querySelector('#btn-restart')!.addEventListener('click', () => this.game.startGame());
    this.overlayEl.querySelector('#btn-menu')!.addEventListener('click', () => this.game.setPhase('title'));
  }

  public renderGameOver(summary: GameOverSummary): void {
    this.hudEl.classList.add('hidden');
    this.overlayEl.classList.remove('hidden');
    const recap =
      summary.enemiesBanished > 0
        ? `Together, you caught ${summary.enemiesBanished} spirits and closed ${summary.loopsClosed} ${
            summary.loopsClosed === 1 ? 'loop' : 'loops'
          }. The neighbors are cheering for Ember.`
        : 'Every parade starts somewhere. The neighbors will be here when Ember is ready to dance again.';
    this.overlayEl.innerHTML = `
      <div class="card gameover-card">
        <div class="jp-kicker">THE LANTERNS ARE STILL GLOWING</div>
        <h2 class="game-title">Ember’s taking a breather</h2>
        <p class="subtitle">${recap}</p>
        ${summary.isNewBest ? '<div class="new-best">★ NEW HIGH SCORE! ★</div>' : ''}
        <div class="results-stats">
          <div class="stat-item"><span>Final Score</span><strong>${summary.score.toLocaleString()}</strong></div>
          <div class="stat-item"><span>Best Score</span><strong>${summary.highScore.toLocaleString()}</strong></div>
          <div class="stat-item"><span>Wave Reached</span><strong>Wave ${summary.waveReached}</strong></div>
          <div class="stat-item"><span>Loops Closed</span><strong>${summary.loopsClosed}</strong></div>
          <div class="stat-item"><span>Spirits Caught</span><strong>${summary.enemiesBanished}</strong></div>
          <div class="stat-item"><span>Max Combo</span><strong>×${summary.maxCombo}</strong></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="btn-retry">Dance Again</button>
          <button class="btn btn-secondary" id="btn-home">Title Screen</button>
        </div>
      </div>
    `;
    this.overlayEl.querySelector('#btn-retry')!.addEventListener('click', () => this.game.startGame());
    this.overlayEl.querySelector('#btn-home')!.addEventListener('click', () => this.game.setPhase('title'));
  }
}
