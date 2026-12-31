// Controlador de Cut-ins Cinematográficos em SVG Dinâmico (Tela Preta, Letterbox, Impact Frames & Tipografia Contorcida)
// Renderiza a frase dentro de <svg><text> acoplada a <feTurbulence> + <feDisplacementMap> animados via RAF.
// 4 Climas: desespero, poderio, caos, abismo. Retorna Promise<void> com skip instantâneo.

import { CUT_IN_MOOD_SPECS, SUIT_VFX_PALETTES } from '../suitPalettes';
import type { CutInPayload } from '../types';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SCRAMBLE_CHARS = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ✦⚡';

/** Divide um nome/frase de feitiço poderoso em 2 telas pretas usando o separador " - ". */
export function splitCutInPhrases(
  rawPhrase: string,
  explicitSecond?: string
): { first: string; second?: string } {
  const trimmedExplicit = explicitSecond?.trim();
  if (trimmedExplicit) {
    return {
      first: rawPhrase.trim().toUpperCase(),
      second: trimmedExplicit.toUpperCase()
    };
  }
  const sepIdx = rawPhrase.indexOf(' - ');
  if (sepIdx > 0) {
    const first = rawPhrase.slice(0, sepIdx).trim().toUpperCase();
    const second = rawPhrase.slice(sepIdx + 3).trim().toUpperCase();
    if (first && second) {
      return { first, second };
    }
  }
  return { first: rawPhrase.trim().toUpperCase() };
}

function computeSvgPhraseFontSize(text: string, isCommandPhase: boolean): number {
  const boost = isCommandPhase ? 6 : 0;
  if (text.length > 26) return 44 + boost;
  if (text.length > 18) return 54 + boost;
  return 66 + boost;
}

export class CutInOverlay {
  private host: HTMLElement | null = null;
  private activeRoot: HTMLDivElement | null = null;
  private rafId: number | null = null;
  private timers: Array<ReturnType<typeof setTimeout>> = [];
  private resolveActive: (() => void) | null = null;
  private unbindSkip: (() => void) | null = null;
  private seq = 0;

  public mount(container?: HTMLElement | null): void {
    this.host = container ?? (typeof document !== 'undefined' ? document.body : null);
  }

  public isActive(): boolean {
    return this.activeRoot !== null;
  }

  public skip(): void {
    this.conclude(true);
  }

  public dispose(): void {
    this.conclude(true);
    this.host = null;
  }

  private schedule(fn: () => void, ms: number): void {
    const id = setTimeout(fn, ms);
    this.timers.push(id);
  }

  private clearAsync(): void {
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private conclude(immediate: boolean): void {
    this.clearAsync();
    if (this.unbindSkip) {
      this.unbindSkip();
      this.unbindSkip = null;
    }
    const root = this.activeRoot;
    const resolve = this.resolveActive;
    this.resolveActive = null;

    if (root) {
      if (immediate) {
        root.remove();
        this.activeRoot = null;
      } else {
        root.classList.add('vfx-cutin-exit');
        setTimeout(() => {
          root.remove();
          if (this.activeRoot === root) this.activeRoot = null;
        }, 210);
      }
    }
    if (resolve) resolve();
  }

  public play(payload: CutInPayload): Promise<void> {
    const { first: phase1Phrase, second: phase2Phrase } = splitCutInPhrases(
      payload.phrase,
      payload.secondPhrase
    );
    const hasTwoScreens = Boolean(phase2Phrase);

    if (typeof document === 'undefined') {
      payload.onVfxCue?.('cutInStart', payload.suit);
      if (hasTwoScreens) {
        payload.onVfxCue?.('charge', payload.suit);
      }
      payload.onVfxCue?.('impactFrame', payload.suit);
      return Promise.resolve();
    }

    if (this.activeRoot) {
      this.conclude(true);
    }

    const parent = this.host ?? document.body;
    const palette = SUIT_VFX_PALETTES[payload.suit];
    const mood = payload.mood ?? palette.defaultMood;
    const spec = CUT_IN_MOOD_SPECS[mood];
    const reduced = Boolean(payload.reducedMotion);
    const defaultDur = hasTwoScreens
      ? reduced
        ? 2100
        : 2600
      : reduced
        ? 1500
        : spec.durationMs;
    const durationMs = Math.max(1200, Math.min(3000, payload.durationMs ?? defaultDur));
    const filterId = `vfx-svg-cutin-filter-${++this.seq}`;
    let activePhrase = phase1Phrase;
    let inSecondPhase = false;

    return new Promise<void>((resolve) => {
      this.resolveActive = resolve;

      const root = document.createElement('div');
      const isWaterSuit = payload.suit === 'agua';
      root.className = `vfx-cutin-root vfx-suit-${payload.suit}${reduced ? ' vfx-reduced-motion' : ''}`;
      root.setAttribute('role', 'presentation');
      root.style.setProperty('--vfx-primary', palette.primary);
      root.style.setProperty('--vfx-secondary', palette.secondary);
      root.style.setProperty('--vfx-core', palette.core);
      root.style.setProperty('--vfx-glow', palette.glow);
      root.style.setProperty('--vfx-dark-bg', palette.darkBg);

      // Letterbox + Vinheta + Aberração Cromática nas bordas
      const topBar = document.createElement('div');
      topBar.className = 'vfx-letterbox-top';
      const bottomBar = document.createElement('div');
      bottomBar.className = 'vfx-letterbox-bottom';
      const vignette = document.createElement('div');
      vignette.className = 'vfx-vignette';
      const chroma = document.createElement('div');
      chroma.className = 'vfx-chroma-border';
      root.appendChild(topBar);
      root.appendChild(bottomBar);
      root.appendChild(vignette);
      root.appendChild(chroma);

      // Camada aquática dedicada para feitiços de tela preta de Água (ondas, cáusticas, bolhas e ondulações)
      if (isWaterSuit) {
        const caustics = document.createElement('div');
        caustics.className = 'vfx-water-caustics';
        root.appendChild(caustics);

        if (!reduced) {
          const rippleOuter = document.createElement('div');
          rippleOuter.className = 'vfx-water-ripple';
          const rippleInner = document.createElement('div');
          rippleInner.className = 'vfx-water-ripple vfx-water-ripple-delayed';
          root.appendChild(rippleOuter);
          root.appendChild(rippleInner);

          const bubblesWrap = document.createElement('div');
          bubblesWrap.className = 'vfx-water-bubbles';
          for (let i = 0; i < 14; i++) {
            const b = document.createElement('span');
            b.className = 'vfx-water-bubble';
            const size = 6 + ((i * 7) % 16);
            b.style.left = `${4 + ((i * 7.1) % 92)}%`;
            b.style.width = `${size}px`;
            b.style.height = `${size}px`;
            b.style.animationDelay = `${(i % 7) * 140}ms`;
            b.style.animationDuration = `${1100 + (i % 5) * 260}ms`;
            bubblesWrap.appendChild(b);
          }
          root.appendChild(bubblesWrap);
        }

        const waveSvg = document.createElementNS(SVG_NS, 'svg');
        waveSvg.setAttribute('viewBox', '0 0 1200 180');
        waveSvg.setAttribute('preserveAspectRatio', 'none');
        waveSvg.setAttribute('class', 'vfx-water-waves');
        const waveBack = document.createElementNS(SVG_NS, 'path');
        waveBack.setAttribute(
          'd',
          'M0,115 C150,55 300,155 480,95 C660,35 840,145 1020,88 C1110,60 1160,78 1200,92 L1200,180 L0,180 Z'
        );
        waveBack.setAttribute('class', 'vfx-water-wave-back');
        const waveFront = document.createElementNS(SVG_NS, 'path');
        waveFront.setAttribute(
          'd',
          'M0,132 C180,82 340,165 540,110 C740,55 920,155 1100,104 C1150,90 1180,100 1200,112 L1200,180 L0,180 Z'
        );
        waveFront.setAttribute('class', 'vfx-water-wave-front');
        const waveFoam = document.createElementNS(SVG_NS, 'path');
        waveFoam.setAttribute(
          'd',
          'M0,132 C180,82 340,165 540,110 C740,55 920,155 1100,104 C1150,90 1180,100 1200,112'
        );
        waveFoam.setAttribute('class', 'vfx-water-wave-foam');
        waveSvg.appendChild(waveBack);
        waveSvg.appendChild(waveFront);
        waveSvg.appendChild(waveFoam);
        root.appendChild(waveSvg);
      }

      if (spec.diagonalSlash && !reduced) {
        const slash = document.createElement('div');
        slash.className = 'vfx-diagonal-slash';
        root.appendChild(slash);
      }

      if (spec.suctionPull && !reduced) {
        const suction = document.createElement('div');
        suction.className = 'vfx-abismo-ring';
        root.appendChild(suction);
      }

      // Container central do <svg> tipográfico contorcido
      const wrap = document.createElement('div');
      wrap.className = `vfx-cutin-svg-wrap ${spec.textClass}`;

      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 1000 220');
      svg.setAttribute('class', 'vfx-cutin-svg');
      svg.setAttribute('aria-label', phase2Phrase ? `${phase1Phrase} — ${phase2Phrase}` : phase1Phrase);

      const defs = document.createElementNS(SVG_NS, 'defs');
      const filter = document.createElementNS(SVG_NS, 'filter');
      filter.setAttribute('id', filterId);
      filter.setAttribute('x', '-18%');
      filter.setAttribute('y', '-30%');
      filter.setAttribute('width', '136%');
      filter.setAttribute('height', '160%');

      const turb = document.createElementNS(SVG_NS, 'feTurbulence');
      turb.setAttribute('type', 'fractalNoise');
      turb.setAttribute('baseFrequency', `${spec.baseFreqX} ${spec.baseFreqY}`);
      turb.setAttribute('numOctaves', '2');
      turb.setAttribute('seed', String((this.seq * 13) % 97));
      turb.setAttribute('result', 'turbNoise');

      const disp = document.createElementNS(SVG_NS, 'feDisplacementMap');
      disp.setAttribute('in', 'SourceGraphic');
      disp.setAttribute('in2', 'turbNoise');
      disp.setAttribute('scale', reduced ? '0' : String(spec.maxScale));
      disp.setAttribute('xChannelSelector', 'R');
      disp.setAttribute('yChannelSelector', 'G');

      filter.appendChild(turb);
      filter.appendChild(disp);
      defs.appendChild(filter);
      svg.appendChild(defs);

      // Kanji dramático acima da frase
      const kanjiText = document.createElementNS(SVG_NS, 'text');
      kanjiText.setAttribute('x', '500');
      kanjiText.setAttribute('y', '52');
      kanjiText.setAttribute('text-anchor', 'middle');
      kanjiText.setAttribute('fill', palette.core);
      kanjiText.setAttribute('font-size', '26');
      kanjiText.setAttribute('font-weight', '900');
      kanjiText.setAttribute('letter-spacing', '14');
      kanjiText.setAttribute('opacity', '0.85');
      kanjiText.textContent = payload.kanji ?? palette.kanji;
      svg.appendChild(kanjiText);

      // Cálculo de tamanho de fonte adaptativo para não cortar frases longas
      const fontSize = computeSvgPhraseFontSize(phase1Phrase, false);

      const textGroup = document.createElementNS(SVG_NS, 'g');
      if (!reduced) {
        textGroup.setAttribute('filter', `url(#${filterId})`);
      }

      const makeSvgLine = (
        dx: number,
        dy: number,
        fill: string,
        stroke: string,
        strokeW: number,
        opacity: number
      ): SVGTextElement => {
        const el = document.createElementNS(SVG_NS, 'text');
        el.setAttribute('x', String(500 + dx));
        el.setAttribute('y', String(142 + dy));
        el.setAttribute('text-anchor', 'middle');
        el.setAttribute('fill', fill);
        el.setAttribute('stroke', stroke);
        el.setAttribute('stroke-width', String(strokeW));
        el.setAttribute('font-size', String(fontSize));
        el.setAttribute('font-weight', '900');
        el.setAttribute('letter-spacing', '4');
        el.setAttribute('opacity', String(opacity));
        el.textContent = phase1Phrase;
        return el;
      };

      // Camadas duplicadas RGB para aberração cromática (Água usa azul abissal + ciano cristalino em vez de rosa)
      const splitLeftColor = isWaterSuit ? '#0284c7' : '#ff246e';
      const splitRightColor = isWaterSuit ? '#67e8f9' : '#22d3ee';
      const rgbRed =
        spec.rgbSplit || mood === 'desespero' || hasTwoScreens || isWaterSuit
          ? makeSvgLine(
              -4,
              isWaterSuit ? 2 : 0,
              splitLeftColor,
              'none',
              0,
              isWaterSuit ? 0.68 : spec.rgbSplit || mood === 'desespero' ? 0.72 : 0.45
            )
          : null;
      const rgbCyan =
        spec.rgbSplit || mood === 'desespero' || hasTwoScreens || isWaterSuit
          ? makeSvgLine(
              4,
              isWaterSuit ? -2 : 0,
              splitRightColor,
              'none',
              0,
              isWaterSuit ? 0.68 : spec.rgbSplit || mood === 'desespero' ? 0.72 : 0.45
            )
          : null;

      const mainStrokeColor = mood === 'desespero' ? '#7f1d1d' : isWaterSuit ? '#0ea5e9' : palette.primary;
      const mainText = makeSvgLine(0, 0, isWaterSuit ? '#e0f2fe' : '#ffffff', mainStrokeColor, isWaterSuit ? 2.6 : 2.2, 1);

      if (rgbRed) textGroup.appendChild(rgbRed);
      if (rgbCyan) textGroup.appendChild(rgbCyan);
      textGroup.appendChild(mainText);
      svg.appendChild(textGroup);
      wrap.appendChild(svg);

      const subEl = document.createElement('div');
      subEl.className = 'vfx-cutin-subtitle';
      if (payload.subtitle) {
        subEl.textContent = payload.subtitle;
        wrap.appendChild(subEl);
      }

      root.appendChild(wrap);

      const skipHint = document.createElement('div');
      skipHint.className = 'vfx-cutin-skip-hint';
      skipHint.textContent = 'CLIQUE OU TECLA PARA PULAR';
      root.appendChild(skipHint);

      this.activeRoot = root;
      parent.appendChild(root);
      payload.onVfxCue?.('cutInStart', payload.suit);

      if (!reduced && (mood === 'poderio' || mood === 'caos')) {
        wrap.classList.add('vfx-shake-supreme');
      }

      // Skip imediato por clique ou tecla sem travar o turno
      const onSkip = (ev: Event) => {
        if (ev.type === 'keydown') {
          const k = (ev as KeyboardEvent).key;
          if (k !== ' ' && k !== 'Enter' && k !== 'Escape') return;
        }
        ev.stopPropagation();
        this.conclude(true);
      };
      root.addEventListener('pointerdown', onSkip);
      window.addEventListener('keydown', onSkip);
      this.unbindSkip = () => {
        root.removeEventListener('pointerdown', onSkip);
        window.removeEventListener('keydown', onSkip);
      };

      const startMs = performance.now();
      let phaseStartMs = startMs;
      let scrambleLockMs = Math.min(480, durationMs * (hasTwoScreens ? 0.2 : 0.38));
      let seedTick = (this.seq * 13) % 97;

      const animate = (now: number) => {
        if (this.activeRoot !== root) return;
        const elapsed = now - startMs;
        const phaseElapsed = now - phaseStartMs;
        const p = Math.min(1, elapsed / durationMs);

        if (!reduced) {
          // Curva de easing da distorção: entrada agressiva -> leitura nítida -> pico no clímax / Tela 2
          const entryEase = phaseElapsed < 240 ? 1.38 - (phaseElapsed / 240) * 0.62 : 0.76;
          const climaxSpike =
            (inSecondPhase && phaseElapsed < 320) || (!hasTwoScreens && p > 0.5 && p < 0.7) ? 1.6 : 1.0;
          const fadeTail = p > 0.84 ? Math.max(0.25, 1 - (p - 0.84) * 3.5) : 1.0;
          const wave = Math.sin(elapsed * spec.freqSpeed);
          const scale = Math.max(
            2,
            Math.round(spec.maxScale * entryEase * climaxSpike * fadeTail * (0.65 + 0.35 * Math.abs(wave)))
          );
          const fxMult = isWaterSuit ? 0.68 : 1.0;
          const fyMult = isWaterSuit ? 1.25 : 1.0;
          const fx = (spec.baseFreqX * fxMult * (0.85 + 0.3 * Math.sin(elapsed * 0.017))).toFixed(4);
          const fy = (spec.baseFreqY * fyMult * (0.85 + 0.3 * Math.cos(elapsed * 0.021))).toFixed(4);
          turb.setAttribute('baseFrequency', `${fx} ${fy}`);
          if (Math.floor(elapsed / 90) !== seedTick) {
            seedTick = Math.floor(elapsed / 90);
            turb.setAttribute('seed', String((seedTick * 7) % 120));
          }
          disp.setAttribute('scale', String(scale));
        }

        if (spec.scramble && !reduced) {
          let rendered = activePhrase;
          if (phaseElapsed < scrambleLockMs) {
            const locked = Math.floor((phaseElapsed / scrambleLockMs) * activePhrase.length);
            rendered = '';
            for (let i = 0; i < activePhrase.length; i++) {
              const ch = activePhrase[i];
              if (ch === ' ' || i < locked) {
                rendered += ch;
              } else {
                const idx = Math.floor((elapsed * 0.1 + i * 5) % SCRAMBLE_CHARS.length);
                rendered += SCRAMBLE_CHARS[idx];
              }
            }
          }
          if (mainText.textContent !== rendered) {
            mainText.textContent = rendered;
            if (rgbRed) rgbRed.textContent = rendered;
            if (rgbCyan) rgbCyan.textContent = rendered;
          }
        }

        if (elapsed < durationMs) {
          this.rafId = requestAnimationFrame(animate);
        }
      };

      if (!reduced && typeof requestAnimationFrame === 'function') {
        this.rafId = requestAnimationFrame(animate);
      }

      const triggerKineticImpact = () => {
        if (reduced) return;

        // 1) Aperto elástico das barras cinematográficas (letterbox slam)
        topBar.classList.remove('vfx-letterbox-clamp-top');
        bottomBar.classList.remove('vfx-letterbox-clamp-bottom');
        void topBar.offsetWidth;
        topBar.classList.add('vfx-letterbox-clamp-top');
        bottomBar.classList.add('vfx-letterbox-clamp-bottom');

        // 2) Recuo cromático nas bordas e deslocamento breve das camadas RGB do texto
        chroma.classList.remove('vfx-chroma-jolt');
        void chroma.offsetWidth;
        chroma.classList.add('vfx-chroma-jolt');
        if (rgbRed) rgbRed.setAttribute('x', '487');
        if (rgbCyan) rgbCyan.setAttribute('x', '513');
        this.schedule(() => {
          if (this.activeRoot !== root) return;
          if (rgbRed) rgbRed.setAttribute('x', '496');
          if (rgbCyan) rgbCyan.setAttribute('x', '504');
        }, 150);

        // 3) Dupla onda de choque expansiva sem clarão branco
        const ring1 = document.createElement('div');
        ring1.className = 'vfx-cutin-shockring';
        const ring2 = document.createElement('div');
        ring2.className = 'vfx-cutin-shockring vfx-cutin-shockring-secondary';
        root.appendChild(ring1);
        root.appendChild(ring2);
      };

      if (hasTwoScreens && phase2Phrase) {
        // ===== SEQUÊNCIA DE 2 TELAS PRETAS COM TRANSIÇÃO ÉPICA DE CORTE DIMENSIONAL =====
        const transitionStartMs = Math.round(durationMs * 0.36);
        const phase2EnterMs = transitionStartMs + (reduced ? 120 : 230);

        // Transição entre Tela 1 e Tela 2: corte diagonal luminoso + fechamento rítmico + saída da Frase 1
        this.schedule(() => {
          if (this.activeRoot !== root) return;
          payload.onVfxCue?.('charge', payload.suit);
          if (!reduced) {
            wrap.classList.add('vfx-cutin-phase1-exit');
            const riftSlash = document.createElement('div');
            riftSlash.className = 'vfx-cutin-phase-slash';
            const shutter = document.createElement('div');
            shutter.className = 'vfx-cutin-phase-shutter';
            root.appendChild(shutter);
            root.appendChild(riftSlash);
            topBar.classList.add('vfx-letterbox-clamp-top');
            bottomBar.classList.add('vfx-letterbox-clamp-bottom');
          }
        }, transitionStartMs);

        // Entrada épica da Tela 2 (frase após " - ") com Zoom-Slam + recuo RGB + dupla onda de choque
        this.schedule(() => {
          if (this.activeRoot !== root) return;
          inSecondPhase = true;
          activePhrase = phase2Phrase;
          phaseStartMs = performance.now();
          scrambleLockMs = 340;

          const p2FontSize = computeSvgPhraseFontSize(phase2Phrase, true);
          mainText.textContent = phase2Phrase;
          mainText.setAttribute('font-size', String(p2FontSize));
          mainText.setAttribute('fill', palette.core);
          mainText.setAttribute('stroke-width', '2.8');
          if (rgbRed) {
            rgbRed.textContent = phase2Phrase;
            rgbRed.setAttribute('font-size', String(p2FontSize));
            rgbRed.setAttribute('opacity', '0.78');
          }
          if (rgbCyan) {
            rgbCyan.textContent = phase2Phrase;
            rgbCyan.setAttribute('font-size', String(p2FontSize));
            rgbCyan.setAttribute('opacity', '0.78');
          }

          if (payload.secondSubtitle) {
            subEl.textContent = payload.secondSubtitle;
            if (!subEl.parentElement) wrap.appendChild(subEl);
          }

          wrap.classList.remove('vfx-cutin-phase1-exit');
          void wrap.offsetWidth;
          if (!reduced) {
            wrap.classList.add('vfx-cutin-phase2-enter');
          }

          payload.onVfxCue?.('impactFrame', payload.suit);
          triggerKineticImpact();
        }, phase2EnterMs);
      } else {
        // Clímax de tela única: movimento cinético sincronizado com a batida (sem flash branco)
        const climaxMs = Math.round(durationMs * 0.52);
        this.schedule(() => {
          if (this.activeRoot !== root) return;
          payload.onVfxCue?.('impactFrame', payload.suit);
          if (reduced) return;

          wrap.classList.remove('vfx-cutin-impact-slam');
          void wrap.offsetWidth;
          wrap.classList.add('vfx-cutin-impact-slam');
          triggerKineticImpact();
        }, climaxMs);
      }

      this.schedule(() => {
        this.conclude(false);
      }, Math.max(420, durationMs - 170));
    });
  }
}
