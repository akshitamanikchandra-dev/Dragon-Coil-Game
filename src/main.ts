import './styles/main.css';
import { DragonGame } from './game/DragonGame';
import { UIManager } from './ui/UIManager';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const uiRoot = document.getElementById('ui-root') as HTMLElement;

let ui: UIManager;

const game = new DragonGame(canvas, {
  onHud: (hud) => ui?.updateHud(hud),
  onUpgradeOffer: (choices) => ui?.renderUpgrades(choices),
  onGameOver: (summary) => ui?.renderGameOver(summary),
  onPhaseChange: (phase) => ui?.onPhaseChange(phase),
});

ui = new UIManager(uiRoot, game);

window.addEventListener('resize', () => game.resize());
game.startLoop();
