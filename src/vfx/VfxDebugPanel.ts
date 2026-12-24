// Painel Flutuante de Dev para calibrar Naipes, Intensidades, Gestos de Mão e Cut-ins em 1 clique
// Reutiliza as classes tipográficas oficiais (.ui-subtitle, .ui-label, .ui-body) e .scrollbar-thin vertical.
// TypeScript estrito (sem `any`) e seguro para import em Node/tsx.

import { audioEngine } from '../audio/AudioEngine';
import { spellVfxEngine, type SpellVfxEngine } from './SpellVfxEngine';
import { CUT_IN_MOOD_SPECS, SUIT_VFX_PALETTES } from './suitPalettes';
import { HAND_GESTURE_VECTORS } from './svg/handGestures';
import type {
  CutInMood,
  ElementSuit,
  HandGestureType,
  VfxCueName,
  VfxIntensity
} from './types';

const ALL_SUITS: ElementSuit[] = [
  'agua',
  'terra',
  'fogo',
  'ar',
  'luz',
  'sombra',
  'vazio',
  'caos'
];

const ALL_INTENSITIES: Array<{ id: VfxIntensity; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'high', label: 'High' },
  { id: 'supreme', label: 'Supreme' }
];

const ALL_GESTURES: HandGestureType[] = [
  'crushingHand',
  'beamPalm',
  'snapFingers',
  'shadowClaw'
];

const ALL_MOODS: CutInMood[] = ['desespero', 'poderio', 'caos', 'abismo'];

/** Cria o callback de sincronia entre o motor de VFX e o AudioEngine no frame do clímax. */
export function createVfxAudioCueHandler(
  intensity: VfxIntensity
): (cue: VfxCueName, suit: ElementSuit) => void {
  const audioTier =
    intensity === 'supreme' ? 'ultimate' : intensity === 'high' ? 'heavy' : 'light';
  return (cue: VfxCueName, suit: ElementSuit) => {
    if (cue === 'cutInStart') {
      audioEngine.duckMusic(0.2, 2.2);
      audioEngine.playSpellSfx(suit, 'ultimate');
    } else if (cue === 'impactFrame') {
      audioEngine.duckMusic(0.14, 1.0);
    } else if (cue === 'charge') {
      audioEngine.playSpellSfx(suit, audioTier);
    } else if (cue === 'hit' && intensity === 'supreme') {
      audioEngine.duckMusic(0.32, 0.9);
    }
  };
}

export class VfxDebugPanel {
  private readonly engine: SpellVfxEngine;
  private root: HTMLElement | null = null;
  private selectedSuit: ElementSuit = 'vazio';
  private selectedIntensity: VfxIntensity = 'supreme';
  private selectedMood: CutInMood = 'abismo';
  private selectedGesture: HandGestureType = 'crushingHand';

  public constructor(engine: SpellVfxEngine = spellVfxEngine) {
    this.engine = engine;
  }

  public isOpen(): boolean {
    return this.root !== null;
  }

  public open(): void {
    if (typeof document === 'undefined' || this.root) return;
    this.buildDom();
  }

  public close(): void {
    if (!this.root) return;
    this.root.remove();
    this.root = null;
  }

  public toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  public dispose(): void {
    this.close();
  }

  private buildDom(): void {
    const panel = document.createElement('aside');
    panel.className = 'vfx-debug-floating scrollbar-thin overflow-y-auto overflow-x-hidden';
    panel.setAttribute('aria-label', 'Painel de Teste VFX');

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;';

    const title = document.createElement('div');
    title.className = 'ui-subtitle';
    title.style.color = '#facc15';
    title.textContent = 'VFX PROCEDURAL LAB';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ui-label';
    closeBtn.style.cssText =
      'padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;cursor:pointer;';
    closeBtn.textContent = 'FECHAR';
    closeBtn.addEventListener('click', () => this.close());

    header.appendChild(title);
    header.appendChild(closeBtn);
    panel.appendChild(header);

    const makeSectionTitle = (text: string) => {
      const el = document.createElement('div');
      el.className = 'ui-label';
      el.style.cssText = 'color:rgba(255,255,255,0.65);margin:8px 0 4px;';
      el.textContent = text;
      return el;
    };

    const makeChipGrid = (cols: number) => {
      const grid = document.createElement('div');
      grid.style.cssText = `display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:6px;`;
      return grid;
    };

    const styleChip = (btn: HTMLButtonElement, active: boolean, accent?: string) => {
      btn.style.cssText =
        `padding:6px 8px;border-radius:8px;cursor:pointer;text-align:center;transition:all 120ms ease;` +
        `border:1px solid ${active ? (accent ?? '#facc15') : 'rgba(255,255,255,0.14)'};` +
        `background:${active ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.05)'};` +
        `color:${active ? '#ffffff' : 'rgba(255,255,255,0.78)'};`;
    };

    // 1) Naipes Elementais (8)
    panel.appendChild(makeSectionTitle('NAIPE ELEMENTAL'));
    const suitGrid = makeChipGrid(4);
    const suitButtons: Array<{ suit: ElementSuit; btn: HTMLButtonElement }> = [];
    for (const suit of ALL_SUITS) {
      const pal = SUIT_VFX_PALETTES[suit];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-label';
      btn.textContent = pal.label;
      styleChip(btn, suit === this.selectedSuit, pal.primary);
      btn.addEventListener('click', () => {
        this.selectedSuit = suit;
        this.selectedMood = pal.defaultMood;
        this.selectedGesture = pal.defaultGesture;
        this.refreshHighlights(suitButtons, intensityButtons, moodButtons, gestureButtons);
      });
      suitGrid.appendChild(btn);
      suitButtons.push({ suit, btn });
    }
    panel.appendChild(suitGrid);

    // 2) Intensidade (low / high / supreme)
    panel.appendChild(makeSectionTitle('INTENSIDADE'));
    const intensityGrid = makeChipGrid(3);
    const intensityButtons: Array<{ id: VfxIntensity; btn: HTMLButtonElement }> = [];
    for (const item of ALL_INTENSITIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-label';
      btn.textContent = item.label;
      styleChip(btn, item.id === this.selectedIntensity, '#38bdf8');
      btn.addEventListener('click', () => {
        this.selectedIntensity = item.id;
        this.refreshHighlights(suitButtons, intensityButtons, moodButtons, gestureButtons);
      });
      intensityGrid.appendChild(btn);
      intensityButtons.push({ id: item.id, btn });
    }
    panel.appendChild(intensityGrid);

    // 3) Gestos de Mão SVG (1 clique dispara prévia do gesto)
    panel.appendChild(makeSectionTitle('GESTO DE MÃO (1 CLIQUE)'));
    const gestureGrid = makeChipGrid(2);
    const gestureButtons: Array<{ id: HandGestureType; btn: HTMLButtonElement }> = [];
    for (const g of ALL_GESTURES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-label';
      btn.textContent = HAND_GESTURE_VECTORS[g].label;
      styleChip(btn, g === this.selectedGesture, '#c084fc');
      btn.addEventListener('click', () => {
        this.selectedGesture = g;
        this.refreshHighlights(suitButtons, intensityButtons, moodButtons, gestureButtons);
        void this.engine.playHandGesturePreview(
          g,
          this.selectedSuit,
          createVfxAudioCueHandler('high')
        );
      });
      gestureGrid.appendChild(btn);
      gestureButtons.push({ id: g, btn });
    }
    panel.appendChild(gestureGrid);

    // 4) Clima do Cut-in (1 clique dispara o Cut-in)
    panel.appendChild(makeSectionTitle('CLIMA DO CUT-IN (1 CLIQUE)'));
    const moodGrid = makeChipGrid(2);
    const moodButtons: Array<{ id: CutInMood; btn: HTMLButtonElement }> = [];
    for (const m of ALL_MOODS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-label';
      btn.textContent = CUT_IN_MOOD_SPECS[m].label;
      styleChip(btn, m === this.selectedMood, '#fb7185');
      btn.addEventListener('click', () => {
        this.selectedMood = m;
        this.refreshHighlights(suitButtons, intensityButtons, moodButtons, gestureButtons);
        const pal = SUIT_VFX_PALETTES[this.selectedSuit];
        void this.engine.playCutIn({
          suit: this.selectedSuit,
          phrase: pal.defaultPhrases[0],
          secondPhrase: pal.defaultPhrases[1],
          subtitle: `${pal.label.toUpperCase()} • INVOCAÇÃO`,
          secondSubtitle: 'LIBERAÇÃO DO FEITIÇO!',
          mood: m,
          onVfxCue: createVfxAudioCueHandler('supreme')
        });
      });
      moodGrid.appendChild(btn);
      moodButtons.push({ id: m, btn });
    }
    panel.appendChild(moodGrid);

    // 5) Ação Principal + Acessibilidade (reducedMotion)
    const actionsRow = document.createElement('div');
    actionsRow.style.cssText = 'display:flex;gap:8px;margin-top:12px;';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'ui-label';
    playBtn.style.cssText =
      'flex:1;padding:9px 12px;border-radius:8px;border:none;background:#facc15;color:#09090b;font-weight:800;cursor:pointer;';
    playBtn.textContent = 'DISPARAR FEITIÇO';
    playBtn.addEventListener('click', () => {
      const pal = SUIT_VFX_PALETTES[this.selectedSuit];
      void this.engine.playSpellVfx({
        suit: this.selectedSuit,
        intensity: this.selectedIntensity,
        handGesture: this.selectedGesture,
        cutInMood: this.selectedMood,
        cutInPhrase: pal.defaultPhrases[0],
        cutInSecondPhrase: pal.defaultPhrases[1],
        spellName: `${pal.label} (${this.selectedIntensity.toUpperCase()})`,
        onVfxCue: createVfxAudioCueHandler(this.selectedIntensity)
      });
    });

    const motionBtn = document.createElement('button');
    motionBtn.type = 'button';
    motionBtn.className = 'ui-label';
    const syncMotionLabel = () => {
      const on = this.engine.isReducedMotion();
      motionBtn.textContent = on ? 'MOTION: SUAVE' : 'MOTION: TOTAL';
      styleChip(motionBtn, on, '#34d399');
    };
    syncMotionLabel();
    motionBtn.addEventListener('click', () => {
      this.engine.setReducedMotion(!this.engine.isReducedMotion());
      syncMotionLabel();
    });

    actionsRow.appendChild(playBtn);
    actionsRow.appendChild(motionBtn);
    panel.appendChild(actionsRow);

    document.body.appendChild(panel);
    this.root = panel;
  }

  private refreshHighlights(
    suitButtons: Array<{ suit: ElementSuit; btn: HTMLButtonElement }>,
    intensityButtons: Array<{ id: VfxIntensity; btn: HTMLButtonElement }>,
    moodButtons: Array<{ id: CutInMood; btn: HTMLButtonElement }>,
    gestureButtons: Array<{ id: HandGestureType; btn: HTMLButtonElement }>
  ): void {
    const apply = (btn: HTMLButtonElement, active: boolean, accent: string) => {
      btn.style.borderColor = active ? accent : 'rgba(255,255,255,0.14)';
      btn.style.background = active ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.05)';
      btn.style.color = active ? '#ffffff' : 'rgba(255,255,255,0.78)';
    };
    for (const s of suitButtons) {
      apply(s.btn, s.suit === this.selectedSuit, SUIT_VFX_PALETTES[s.suit].primary);
    }
    for (const i of intensityButtons) {
      apply(i.btn, i.id === this.selectedIntensity, '#38bdf8');
    }
    for (const m of moodButtons) {
      apply(m.btn, m.id === this.selectedMood, '#fb7185');
    }
    for (const g of gestureButtons) {
      apply(g.btn, g.id === this.selectedGesture, '#c084fc');
    }
  }
}

export const vfxDebugPanel = new VfxDebugPanel(spellVfxEngine);

// Expõe atalho global de console em navegador para calibração instantânea durante desenvolvimento
declare global {
  interface Window {
    __toggleVfxDebug?: () => void;
    __testSpellVfx?: (suit: ElementSuit, intensity?: VfxIntensity) => Promise<void>;
  }
}

if (typeof window !== 'undefined') {
  window.__toggleVfxDebug = () => vfxDebugPanel.toggle();
  window.__testSpellVfx = (suit: ElementSuit, intensity: VfxIntensity = 'supreme') =>
    spellVfxEngine.playSpellVfx({
      suit,
      intensity,
      onVfxCue: createVfxAudioCueHandler(intensity)
    });
}
