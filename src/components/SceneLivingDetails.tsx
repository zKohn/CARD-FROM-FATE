import React, { useEffect, useRef, useState } from 'react';
import { ExpeditionPalette, ExpeditionSceneKey } from '../data/expeditionScenes';
import { sounds, ScenicToySoundKind } from '../audio/soundSystem';

interface SceneAmbientProps {
  scene: ExpeditionSceneKey;
  pal: ExpeditionPalette;
  floorNumber: number;
}

/**
 * Camada extra de riqueza ambiental (árvores, mato balançando, seres vivos, objetos,
 * lanternas, cogumelos, cadeias, aves planando e detalhes profundos de expedição).
 * 100% SVG vetorial leve e animações CSS puras (seguro para iPhone/mobile).
 */
export const SceneAmbientDetailsLayer: React.FC<SceneAmbientProps> = ({
  scene,
  pal,
  floorNumber
}) => {
  const { silhouetteFar: far, silhouetteMid: mid, silhouetteNear: near, accent, secondaryAccent: sec, rimLight: rim } = pal;

  // Tufos de mato/vegetação reutilizáveis com balanço suave ao vento
  const renderGrassTuft = (x: number, y: number, scale = 1, color = near, delay = '0s') => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="animate-flora-sway" style={{ animationDelay: delay }}>
        <path d="M0,0 Q-6,-14 -14,-22 Q-4,-11 -2,0 Z" fill={color} />
        <path d="M0,0 Q-2,-18 1,-28 Q3,-15 3,0 Z" fill={color} />
        <path d="M2,0 Q9,-14 16,-20 Q7,-10 5,0 Z" fill={color} />
      </g>
    </g>
  );

  // Silhueta de ave/criatura planando no horizonte
  const renderGlidingBird = (x: number, y: number, scale = 1, color = far, delay = '0s') => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="animate-creature-glide" style={{ animationDelay: delay }}>
        <path
          d="M-14,2 Q-7,-6 0,0 Q7,-6 14,2 Q7,-2 0,3 Q-7,-2 -14,2 Z"
          fill={color}
          opacity="0.72"
        />
      </g>
    </g>
  );

  // Vagalume / partícula viva suave
  const renderFirefly = (x: number, y: number, color = sec, delay = '0s') => (
    <g transform={`translate(${x} ${y})`}>
      <g className="animate-creature-bob" style={{ animationDelay: delay }}>
        <circle cx="0" cy="0" r="2.2" fill={color} opacity="0.82" />
        <circle cx="0" cy="0" r="5" fill={color} opacity="0.22" />
      </g>
    </g>
  );

  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      {scene === 'bosque_espinhos' && (
        <g>
          {/* Árvores nodosas intermediárias com copas frondosas e cipós balançando */}
          <g fill={mid} opacity="0.9">
            <path d="M185,495 Q190,380 172,275 L155,215 L178,245 L195,180 L212,250 L236,218 L215,295 Q212,395 224,495 Z" />
            <ellipse cx="195" cy="198" rx="68" ry="42" fill={far} stroke={rim} strokeOpacity="0.16" strokeWidth="1.2" />
            <path d="M982,495 Q992,385 1010,270 L1035,212 L1006,248 L990,175 L970,248 L948,215 L970,295 Q968,395 952,495 Z" />
            <ellipse cx="990" cy="196" rx="74" ry="44" fill={far} stroke={rim} strokeOpacity="0.16" strokeWidth="1.2" />
          </g>
          {/* Cipós pendentes balançando */}
          <g fill="none" stroke={mid} strokeWidth="3" strokeLinecap="round" opacity="0.8">
            <path d="M150,220 Q144,282 154,340" className="animate-flora-sway" />
            <path d="M235,212 Q242,265 232,312" className="animate-flora-sway" style={{ animationDelay: '1.1s' }} />
            <path d="M950,218 Q944,278 955,335" className="animate-flora-sway" style={{ animationDelay: '0.6s' }} />
            <path d="M1032,210 Q1040,260 1028,318" className="animate-flora-sway" style={{ animationDelay: '1.7s' }} />
          </g>
          {/* Placa de madeira torta na trilha */}
          <g transform="translate(505 426) rotate(-5)" opacity="0.82">
            <rect x="-3" y="-34" width="6" height="44" fill={near} />
            <polygon points="-24,-30 22,-30 30,-23 22,-16 -24,-16" fill={mid} stroke={rim} strokeOpacity="0.3" strokeWidth="1" />
            <line x1="-16" y1="-23" x2="14" y2="-23" stroke={sec} strokeWidth="1.2" opacity="0.55" />
          </g>
          {/* Cogumelos silvestres luminosos junto às raízes */}
          <g opacity="0.86">
            <rect x="218" y="454" width="4" height="10" fill="#d1fae5" opacity="0.65" />
            <path d="M210,455 Q220,442 230,455 Z" fill={accent} />
            <rect x="233" y="460" width="3" height="7" fill="#d1fae5" opacity="0.65" />
            <path d="M227,461 Q234.5,452 242,461 Z" fill={sec} />
            <rect x="932" y="452" width="4" height="10" fill="#d1fae5" opacity="0.65" />
            <path d="M924,453 Q934,440 944,453 Z" fill={accent} />
          </g>
          {/* Mato e samambaias balançando no chão */}
          {renderGrassTuft(142, 488, 1.2, near, '0s')}
          {renderGrassTuft(336, 468, 0.95, mid, '0.7s')}
          {renderGrassTuft(468, 456, 0.85, mid, '1.3s')}
          {renderGrassTuft(695, 458, 0.9, mid, '0.4s')}
          {renderGrassTuft(856, 466, 1.05, near, '1.5s')}
          {renderGrassTuft(1062, 484, 1.25, near, '0.9s')}
          {/* Aves distantes e vaga-lumes */}
          {renderGlidingBird(430, 142, 0.85, far, '0s')}
          {renderGlidingBird(468, 158, 0.65, far, '1.2s')}
          {renderFirefly(310, 290, sec, '0s')}
          {renderFirefly(545, 255, accent, '1.4s')}
          {renderFirefly(812, 278, sec, '2.2s')}
          {renderFirefly(940, 310, rim, '0.8s')}
        </g>
      )}

      {scene === 'acampamento_ladroes' && (
        <g>
          {/* Corda com panos/bandeirolas de saqueadores balançando entre postes */}
          <g stroke={mid} strokeWidth="1.8" fill="none" opacity="0.78">
            <path d="M220,300 Q415,342 610,305" />
            <g className="animate-flora-sway">
              <polygon points="310,318 334,322 326,352 308,346" fill="#7f1d1d" opacity="0.75" />
              <polygon points="405,326 428,327 422,356 402,354" fill="#92400e" opacity="0.78" />
              <polygon points="502,320 526,317 522,348 500,348" fill="#334155" opacity="0.75" />
            </g>
          </g>
          {/* Caixotes de saque e pilha de barris na lateral */}
          <g opacity="0.88">
            <rect x="642" y="424" width="38" height="34" fill={mid} stroke={rim} strokeOpacity="0.28" strokeWidth="1.4" />
            <line x1="642" y1="424" x2="680" y2="458" stroke={near} strokeWidth="1.6" />
            <line x1="680" y1="424" x2="642" y2="458" stroke={near} strokeWidth="1.6" />
            <rect x="684" y="434" width="28" height="24" fill={near} stroke={accent} strokeOpacity="0.24" strokeWidth="1.2" />
            {/* Fumaça leve subindo de fogueira distante */}
            <path d="M565,425 Q555,392 572,362 Q582,338 566,308" fill="none" stroke={rim} strokeWidth="6" strokeLinecap="round" opacity="0.14" className="animate-creature-bob" />
          </g>
          {/* Vegetação rasteira seca e corvo no horizonte */}
          {renderGrassTuft(212, 476, 1.0, near, '0.2s')}
          {renderGrassTuft(372, 464, 0.9, mid, '1.1s')}
          {renderGrassTuft(762, 462, 0.95, mid, '0.6s')}
          {renderGrassTuft(1038, 474, 1.1, near, '1.5s')}
          {renderGlidingBird(690, 128, 0.9, far, '0.4s')}
          {renderGlidingBird(742, 146, 0.7, far, '1.7s')}
        </g>
      )}

      {scene === 'raizes' && (
        <g>
          {/* Raízes aéreas pendentes com esporos brilhantes */}
          <g fill="none" stroke={mid} strokeWidth="4" strokeLinecap="round" opacity="0.85">
            <path d="M240,0 Q230,90 250,175 Q260,220 245,265" className="animate-flora-sway" />
            <path d="M475,0 Q488,75 470,152" className="animate-flora-sway" style={{ animationDelay: '0.9s' }} />
            <path d="M760,0 Q748,88 768,176" className="animate-flora-sway" style={{ animationDelay: '1.5s' }} />
            <path d="M975,0 Q988,95 968,195 Q958,240 972,285" className="animate-flora-sway" style={{ animationDelay: '0.4s' }} />
          </g>
          {/* Agrupamentos de cogumelos gigantes da caverna */}
          <g opacity="0.86">
            <path d="M188,488 Q194,442 190,418" stroke="#a7f3d0" strokeWidth="8" strokeLinecap="round" opacity="0.45" />
            <path d="M158,424 Q190,382 222,424 Z" fill={mid} stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="180" cy="408" r="4" fill={sec} opacity="0.7" />
            <circle cx="201" cy="414" r="3" fill={sec} opacity="0.6" />
            <path d="M1012,486 Q1004,445 1010,416" stroke="#a7f3d0" strokeWidth="7" strokeLinecap="round" opacity="0.45" />
            <path d="M982,422 Q1010,386 1038,422 Z" fill={mid} stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="1002" cy="408" r="3.5" fill={accent} opacity="0.75" />
          </g>
          {renderGrassTuft(330, 472, 1.0, near, '0.3s')}
          {renderGrassTuft(585, 464, 0.9, mid, '1.2s')}
          {renderGrassTuft(845, 474, 1.05, near, '0.7s')}
          {renderFirefly(345, 240, sec, '0.2s')}
          {renderFirefly(612, 215, accent, '1.3s')}
          {renderFirefly(885, 255, sec, '2.1s')}
        </g>
      )}

      {scene === 'cripta' && (
        <g>
          {/* Correntes penduradas nos arcos subterrâneos balançando devagar */}
          <g stroke={mid} strokeWidth="2.4" strokeDasharray="6 4" opacity="0.72">
            <line x1="255" y1="68" x2="255" y2="232" className="animate-flora-sway" />
            <line x1="948" y1="68" x2="948" y2="218" className="animate-flora-sway" style={{ animationDelay: '1.2s' }} />
          </g>
          {/* Tochas espectrais nas colunas laterais */}
          <g>
            <rect x="208" y="310" width="8" height="28" fill={near} />
            <path d="M204,310 Q212,286 220,310 Z" fill={accent} opacity="0.7" className="animate-scene-pulse" />
            <rect x="984" y="310" width="8" height="28" fill={near} />
            <path d="M980,310 Q988,286 996,310 Z" fill={accent} opacity="0.7" className="animate-scene-pulse" />
          </g>
          {/* Lápides antigas e junco subterrâneo */}
          <g fill={mid} stroke={rim} strokeOpacity="0.2" strokeWidth="1.2" opacity="0.85">
            <path d="M352,468 L352,430 A16,16 0 0 1 384,430 L384,468 Z" />
            <path d="M824,466 L824,434 A14,14 0 0 1 852,434 L852,466 Z" transform="rotate(6 838 450)" />
          </g>
          {renderGrassTuft(338, 472, 0.9, near, '0.4s')}
          {renderGrassTuft(862, 470, 0.95, near, '1.1s')}
          {renderGlidingBird(510, 148, 0.85, near, '0s')}
          {renderGlidingBird(552, 162, 0.7, near, '1.1s')}
          {renderFirefly(440, 275, accent, '0.3s')}
          {renderFirefly(760, 250, sec, '1.6s')}
        </g>
      )}

      {scene === 'mare' && (
        <g>
          {/* Floresta de algas balançando suavemente sob a maré */}
          <g fill="none" stroke={mid} strokeWidth="6" strokeLinecap="round" opacity="0.82">
            <path d="M168,510 Q154,445 174,385 Q186,340 168,295" className="animate-flora-sway" />
            <path d="M196,515 Q210,458 194,405 Q184,365 198,325" className="animate-flora-sway" style={{ animationDelay: '0.8s' }} />
            <path d="M1018,512 Q1034,445 1012,380 Q998,335 1018,288" className="animate-flora-sway" style={{ animationDelay: '1.3s' }} />
            <path d="M986,516 Q974,462 990,410" className="animate-flora-sway" style={{ animationDelay: '0.5s' }} />
          </g>
          {/* Cardume distante de pequenos peixes deslizando */}
          <g className="animate-creature-glide" opacity="0.58">
            <path d="M470,210 Q482,204 492,210 Q482,216 470,210 M470,210 L463,205 L463,215 Z" fill={rim} />
            <path d="M500,224 Q510,219 518,224 Q510,229 500,224 M500,224 L494,220 L494,228 Z" fill={rim} />
            <path d="M486,196 Q495,192 503,196 Q495,200 486,196 M486,196 L480,192 L480,200 Z" fill={accent} />
          </g>
          {/* Âncora antiga meio enterrada nas ruínas */}
          <g transform="translate(362 442) rotate(-18)" stroke={mid} strokeWidth="3.5" fill="none" opacity="0.78">
            <circle cx="0" cy="-22" r="5" />
            <line x1="0" y1="-17" x2="0" y2="16" />
            <line x1="-12" y1="-8" x2="12" y2="-8" />
            <path d="M-16,6 Q0,24 16,6" />
          </g>
          {/* Corais luminosos */}
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" opacity="0.45">
            <path d="M770,470 L770,435 M770,450 L756,436 M770,446 L784,432" />
            <path d="M895,472 L895,442 M895,456 L882,444 M895,452 L908,442" />
          </g>
        </g>
      )}

      {scene === 'ravina_ogros' && (
        <g>
          {/* Totens de ossos e madeira cravados nas rochas */}
          <g opacity="0.86">
            <rect x="214" y="340" width="9" height="128" fill={near} />
            <line x1="194" y1="364" x2="244" y2="364" stroke={near} strokeWidth="6" strokeLinecap="round" />
            <circle cx="218" cy="348" r="10" fill="#d6d3d1" opacity="0.75" />
            <circle cx="215" cy="347" r="2" fill={near} />
            <circle cx="221" cy="347" r="2" fill={near} />
            <rect x="978" y="352" width="9" height="118" fill={near} />
            <line x1="958" y1="376" x2="1008" y2="376" stroke={near} strokeWidth="6" strokeLinecap="round" />
          </g>
          {/* Abutres planando sobre o desfiladeiro */}
          {renderGlidingBird(380, 124, 1.15, far, '0s')}
          {renderGlidingBird(455, 148, 0.9, far, '1.3s')}
          {renderGlidingBird(795, 118, 1.0, far, '0.7s')}
          {/* Arbustos secos de cânion */}
          {renderGrassTuft(175, 474, 1.1, near, '0.3s')}
          {renderGrassTuft(455, 466, 0.9, mid, '1.0s')}
          {renderGrassTuft(760, 464, 0.95, mid, '0.5s')}
          {renderGrassTuft(1045, 476, 1.15, near, '1.4s')}
        </g>
      )}

      {scene === 'refugio_costa' && (
        <g>
          {/* Palmeira/pinheiro costeiro inclinado balançando na brisa */}
          <g transform="translate(178 480)">
            <path d="M0,0 Q-18,-95 -6,-195" fill="none" stroke={near} strokeWidth="10" strokeLinecap="round" />
            <g transform="translate(-6 -195)" className="animate-flora-sway">
              <path d="M0,0 Q-48,-18 -72,12 Q-38,-2 0,4 Z" fill={mid} />
              <path d="M0,0 Q-26,-42 -48,-36 Q-18,-22 0,2 Z" fill={mid} />
              <path d="M0,0 Q38,-34 68,-14 Q34,-12 0,3 Z" fill={mid} />
              <path d="M0,0 Q44,6 64,34 Q32,12 0,5 Z" fill={mid} />
            </g>
          </g>
          {/* Veleiro distante balançando suavemente no horizonte */}
          <g transform="translate(612 318)" className="animate-creature-bob" opacity="0.65">
            <path d="M-24,8 L24,8 L16,16 L-18,16 Z" fill={mid} />
            <line x1="0" y1="8" x2="0" y2="-22" stroke={mid} strokeWidth="2" />
            <polygon points="0,-20 20,4 0,4" fill={rim} opacity="0.55" />
            <polygon points="-2,-16 -16,4 -2,4" fill={rim} opacity="0.38" />
          </g>
          {/* Gaivotas no céu e lanterna de cais balançando */}
          {renderGlidingBird(355, 134, 0.95, rim, '0.2s')}
          {renderGlidingBird(412, 152, 0.78, rim, '1.4s')}
          {renderGlidingBird(845, 126, 0.88, rim, '0.9s')}
          <g transform="translate(972 344)">
            <rect x="-4" y="0" width="8" height="126" fill={near} />
            <line x1="-4" y1="14" x2="-28" y2="14" stroke={near} strokeWidth="4" />
            <g transform="translate(-26 14)" className="animate-flora-sway">
              <line x1="0" y1="0" x2="0" y2="14" stroke={rim} strokeWidth="1.4" />
              <rect x="-5" y="14" width="10" height="14" fill="#fef08a" stroke={near} strokeWidth="1.5" opacity="0.82" />
            </g>
          </g>
          {renderGrassTuft(252, 476, 1.0, mid, '0.5s')}
          {renderGrassTuft(915, 474, 0.95, mid, '1.2s')}
        </g>
      )}

      {scene === 'pinaculo' && (
        <g>
          {/* Silhueta de dragão distante planando entre os picos */}
          <g transform="translate(565 135)" className="animate-creature-glide" opacity="0.55">
            <path d="M-38,4 Q-18,-18 -4,-2 L4,-2 Q18,-18 38,4 Q20,-4 4,4 L0,14 L-4,4 Q-20,-4 -38,4 Z" fill={far} stroke={accent} strokeOpacity="0.3" strokeWidth="1" />
          </g>
          {/* Correntes de forja penduradas e espada cravada na pedra */}
          <g stroke={near} strokeWidth="3" strokeDasharray="7 4" opacity="0.72">
            <line x1="210" y1="0" x2="210" y2="210" className="animate-flora-sway" />
            <line x1="1015" y1="0" x2="1015" y2="190" className="animate-flora-sway" style={{ animationDelay: '1.1s' }} />
          </g>
          {/* Espada antiga cravada no rochedo */}
          <g transform="translate(366 436) rotate(12)" opacity="0.82">
            <polygon points="-3,0 3,0 1,-46 -1,-46" fill="#94a3b8" stroke={near} strokeWidth="1" />
            <rect x="-12" y="-34" width="24" height="4" fill={accent} />
            <rect x="-2" y="-46" width="4" height="12" fill="#451a03" />
          </g>
          {/* Fendas de brasa pulsando nas rochas */}
          <path d="M510,468 L538,452 L556,462 L582,446" fill="none" stroke="#f97316" strokeWidth="2" opacity="0.55" className="animate-scene-pulse" />
          <path d="M745,456 L772,442 L795,454" fill="none" stroke="#f97316" strokeWidth="2" opacity="0.5" className="animate-scene-pulse" />
        </g>
      )}

      {scene === 'bosque_elfico' && (
        <g>
          {/* Árvores élficas prateadas com ramagens de salgueiro balançando */}
          <g opacity="0.86">
            <path d="M210,492 Q216,355 198,215 L228,215 Q224,355 240,492 Z" fill={mid} stroke={rim} strokeOpacity="0.22" strokeWidth="1.2" />
            <g fill="none" stroke={accent} strokeOpacity="0.34" strokeWidth="2.4" strokeLinecap="round">
              <path d="M168,215 Q162,285 170,350" className="animate-flora-sway" />
              <path d="M188,205 Q182,272 192,338" className="animate-flora-sway" style={{ animationDelay: '0.7s' }} />
              <path d="M242,212 Q250,280 238,342" className="animate-flora-sway" style={{ animationDelay: '1.4s' }} />
            </g>
            <path d="M975,492 Q986,355 1002,215 L972,215 Q966,355 950,492 Z" fill={mid} stroke={rim} strokeOpacity="0.22" strokeWidth="1.2" />
            <g fill="none" stroke={accent} strokeOpacity="0.34" strokeWidth="2.4" strokeLinecap="round">
              <path d="M945,214 Q938,282 948,346" className="animate-flora-sway" style={{ animationDelay: '0.5s' }} />
              <path d="M1018,210 Q1026,278 1014,344" className="animate-flora-sway" style={{ animationDelay: '1.2s' }} />
            </g>
          </g>
          {/* Silhueta mística de cervo élfico ao longe */}
          <g transform="translate(528 424)" fill={far} stroke={rim} strokeOpacity="0.28" strokeWidth="1" opacity="0.72">
            <ellipse cx="0" cy="0" rx="18" ry="8" />
            <line x1="-12" y1="6" x2="-14" y2="24" stroke={far} strokeWidth="3" />
            <line x1="-4" y1="6" x2="-3" y2="24" stroke={far} strokeWidth="3" />
            <line x1="10" y1="6" x2="12" y2="24" stroke={far} strokeWidth="3" />
            <path d="M12,-4 L18,-22 L25,-20" fill="none" stroke={far} strokeWidth="4" strokeLinecap="round" />
            <path d="M17,-22 L12,-34 M17,-22 L22,-35 M15,-29 L19,-32" fill="none" stroke={rim} strokeWidth="1.4" opacity="0.7" />
          </g>
          {/* Samambaias e borboletas/vagalumes dourados */}
          {renderGrassTuft(305, 474, 1.15, near, '0.2s')}
          {renderGrassTuft(445, 466, 0.95, mid, '1.1s')}
          {renderGrassTuft(755, 466, 1.0, mid, '0.6s')}
          {renderGrassTuft(895, 476, 1.15, near, '1.4s')}
          {renderFirefly(365, 245, sec, '0s')}
          {renderFirefly(615, 228, rim, '1.1s')}
          {renderFirefly(835, 252, accent, '2.0s')}
        </g>
      )}

      {scene === 'fenda_espectros' && (
        <g>
          {/* Ilhotas de basalto flutuantes e correntes quebradas */}
          <g className="animate-creature-bob" opacity="0.78">
            <polygon points="245,250 305,244 290,268 258,266" fill={mid} stroke={rim} strokeOpacity="0.3" strokeWidth="1.2" />
            <line x1="275" y1="266" x2="275" y2="306" stroke={accent} strokeWidth="2" strokeDasharray="5 4" opacity="0.6" />
          </g>
          <g className="animate-creature-bob" style={{ animationDelay: '1.4s' }} opacity="0.78">
            <polygon points="892,232 956,226 942,252 908,250" fill={mid} stroke={rim} strokeOpacity="0.3" strokeWidth="1.2" />
            <line x1="924" y1="250" x2="924" y2="292" stroke={sec} strokeWidth="2" strokeDasharray="5 4" opacity="0.6" />
          </g>
          {renderFirefly(395, 222, accent, '0.4s')}
          {renderFirefly(632, 205, sec, '1.5s')}
          {renderFirefly(812, 238, rim, '2.2s')}
        </g>
      )}

      {scene === 'sepulcro' && (
        <g>
          {/* Árvores secas retorcidas e grade gótica */}
          <g fill="none" stroke={near} strokeWidth="6" strokeLinecap="round" opacity="0.88">
            <path d="M175,492 Q185,405 162,320 M172,375 L138,338 M174,358 L208,326" />
            <path d="M1025,492 Q1012,402 1036,315 M1024,370 L1058,334 M1022,354 L988,324" />
          </g>
          {/* Velas flutuantes do sepulcro */}
          {[
            { x: 350, y: 264, d: '0s' },
            { x: 525, y: 232, d: '0.9s' },
            { x: 695, y: 242, d: '1.6s' },
            { x: 842, y: 258, d: '0.4s' }
          ].map((c, idx) => (
            <g key={idx} transform={`translate(${c.x} ${c.y})`}>
              <g className="animate-creature-bob" style={{ animationDelay: c.d }}>
                <rect x="-2.5" y="0" width="5" height="14" fill="#e2e8f0" opacity="0.65" />
                <path d="M0,-8 Q4,-2 0,1 Q-4,-2 0,-8 Z" fill={accent} opacity="0.85" />
              </g>
            </g>
          ))}
          {/* Morcegos circulando perto da lua */}
          {renderGlidingBird(495, 134, 0.85, near, '0.1s')}
          {renderGlidingBird(545, 118, 0.65, near, '1.3s')}
          {renderGlidingBird(715, 138, 0.78, near, '0.7s')}
          {renderGrassTuft(235, 478, 1.0, near, '0.4s')}
          {renderGrassTuft(945, 476, 1.0, near, '1.2s')}
        </g>
      )}

      {scene === 'laboratorio_kairo' && (
        <g>
          {/* Astrolábio dourado girando lentamente ao fundo */}
          <g transform="translate(600 228)" opacity="0.28">
            <g className="animate-gear-slow">
              <circle cx="0" cy="0" r="82" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="12 6" />
              <ellipse cx="0" cy="0" rx="82" ry="26" fill="none" stroke={sec} strokeWidth="1.5" />
              <ellipse cx="0" cy="0" rx="26" ry="82" fill="none" stroke={sec} strokeWidth="1.5" />
            </g>
          </g>
          {/* Pilhas de grimórios e frascos luminosos nas laterais */}
          <g opacity="0.82">
            <rect x="195" y="428" width="44" height="10" fill={mid} stroke={accent} strokeOpacity="0.4" strokeWidth="1" />
            <rect x="200" y="418" width="36" height="10" fill={near} stroke={sec} strokeOpacity="0.4" strokeWidth="1" />
            <rect x="206" y="408" width="28" height="10" fill={mid} stroke={rim} strokeOpacity="0.35" strokeWidth="1" />
            {/* Frasco borbulhando na direita */}
            <path d="M974,408 L986,408 L996,438 Q998,448 980,448 Q962,448 964,438 Z" fill={mid} stroke={accent} strokeWidth="1.4" />
            <circle cx="978" cy="434" r="3" fill={sec} className="animate-creature-bob" />
            <circle cx="984" cy="422" r="2" fill={rim} className="animate-creature-bob" style={{ animationDelay: '0.8s' }} />
          </g>
        </g>
      )}

      {scene === 'vortice_vazio' && (
        <g>
          {/* Fragmentos de monólitos flutuando fora da gravidade */}
          <g className="animate-creature-bob" opacity="0.72">
            <polygon points="225,215 248,192 262,226 236,242" fill={mid} stroke={accent} strokeOpacity="0.45" strokeWidth="1.3" />
          </g>
          <g className="animate-creature-bob" style={{ animationDelay: '1.2s' }} opacity="0.72">
            <polygon points="915,292 942,272 956,304 926,318" fill={mid} stroke={sec} strokeOpacity="0.45" strokeWidth="1.3" />
          </g>
          {/* Anel dimensional girando lentamente */}
          <g transform="translate(600 250)" opacity="0.22">
            <g className="animate-gear-slow">
              <circle cx="0" cy="0" r="118" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="18 10 4 10" />
            </g>
          </g>
          {renderFirefly(430, 290, accent, '0.3s')}
          {renderFirefly(785, 275, sec, '1.5s')}
        </g>
      )}

      {scene === 'cupula_celestial' && (
        <g>
          {/* Incensários dourados pendurados balançando suavemente */}
          {[242, 958].map((cx, i) => (
            <g key={cx} transform={`translate(${cx} 42)`} opacity="0.76">
              <g className="animate-flora-sway" style={{ animationDelay: `${i * 0.9}s` }}>
                <line x1="0" y1="0" x2="0" y2="112" stroke={accent} strokeWidth="1.8" />
                <path d="M-10,112 L10,112 L6,126 L-6,126 Z" fill={mid} stroke={accent} strokeWidth="1.4" />
                <circle cx="0" cy="108" r="3" fill={rim} className="animate-scene-pulse" />
              </g>
            </g>
          ))}
          {/* Halo solar lento no topo e pombas celestiais */}
          <g transform="translate(600 175)" opacity="0.22">
            <g className="animate-gear-slow">
              <circle cx="0" cy="0" r="95" fill="none" stroke={rim} strokeWidth="1.8" strokeDasharray="8 12" />
            </g>
          </g>
          {renderGlidingBird(385, 204, 0.85, rim, '0.3s')}
          {renderGlidingBird(795, 198, 0.8, rim, '1.4s')}
        </g>
      )}

      {scene === 'torre_infinita' && (
        <g>
          {/* Engrenagens arcanas gigantes girando ao fundo */}
          <g transform="translate(245 225)" opacity="0.24">
            <g className="animate-gear-slow">
              <circle cx="0" cy="0" r="54" fill="none" stroke={accent} strokeWidth="6" strokeDasharray="10 10" />
              <circle cx="0" cy="0" r="34" fill="none" stroke={rim} strokeWidth="2" />
            </g>
          </g>
          <g transform="translate(945 215)" opacity="0.22">
            <g className="animate-gear-slow" style={{ animationDirection: 'reverse' }}>
              <circle cx="0" cy="0" r="46" fill="none" stroke={sec} strokeWidth="5" strokeDasharray="9 9" />
              <circle cx="0" cy="0" r="28" fill="none" stroke={rim} strokeWidth="2" />
            </g>
          </g>
          {renderFirefly(445, 255, sec, '0.4s')}
          {renderFirefly(745, 235, accent, '1.6s')}
        </g>
      )}

      {scene === 'arena_torneio' && (
        <g>
          {/* Bandeirinhas triangulares festivas balançando no topo do Coliseu */}
          <g opacity="0.72" className="animate-flora-sway">
            <path d="M180,142 Q600,178 1020,142" fill="none" stroke={rim} strokeOpacity="0.35" strokeWidth="1.5" />
            {[240, 310, 380, 450, 520, 680, 750, 820, 890, 960].map((bx, i) => (
              <polygon
                key={bx}
                points={`${bx},${150 + (i % 2) * 3} ${bx + 20},${151 + (i % 2) * 3} ${bx + 10},${168 + (i % 2) * 3}`}
                fill={i % 2 === 0 ? accent : sec}
                opacity="0.62"
              />
            ))}
          </g>
        </g>
      )}

      {scene === 'treino' && (
        <g>
          {/* Estante de cajados de treino e mato balançando */}
          <g transform="translate(965 415)" opacity="0.8">
            <line x1="-22" y1="45" x2="-16" y2="-12" stroke={mid} strokeWidth="4" />
            <line x1="22" y1="45" x2="16" y2="-12" stroke={mid} strokeWidth="4" />
            <line x1="-20" y1="4" x2="20" y2="4" stroke={near} strokeWidth="4" />
            <line x1="-8" y1="45" x2="-2" y2="-28" stroke={accent} strokeWidth="3" />
            <circle cx="-2" cy="-30" r="4" fill={sec} opacity="0.7" />
            <line x1="8" y1="45" x2="12" y2="-24" stroke={rim} strokeWidth="3" />
          </g>
          {renderGrassTuft(195, 472, 1.05, near, '0.2s')}
          {renderGrassTuft(365, 466, 0.9, mid, '1.1s')}
          {renderGrassTuft(790, 468, 0.95, mid, '0.6s')}
          {renderGrassTuft(1030, 474, 1.1, near, '1.3s')}
          {renderGlidingBird(480, 132, 0.85, rim, '0.2s')}
          {renderGlidingBird(535, 148, 0.68, rim, '1.4s')}
        </g>
      )}

      {/* Toque extra de profundidade nos andares mais fundos (F >= 2) */}
      {floorNumber >= 2 && (scene === 'bosque_espinhos' || scene === 'raizes' || scene === 'bosque_elfico') && (
        <g opacity="0.45">
          {renderFirefly(602, 342, rim, '0.5s')}
          {renderFirefly(488, 326, accent, '1.8s')}
        </g>
      )}
    </svg>
  );
};

// ============================================================================
// INTERAÇÕES CÔMICAS E CURIOSAS CLICÁVEIS POR CENÁRIO (sempre em z-[5], abaixo das cartas)
// ============================================================================

type InteractivePropVisual =
  | 'frog'
  | 'eyes_bush'
  | 'barrel'
  | 'target'
  | 'mushroom'
  | 'goblin_peek'
  | 'skull'
  | 'bat'
  | 'crab'
  | 'jellyfish'
  | 'cauldron'
  | 'stone_stack'
  | 'seagull'
  | 'dock_bell'
  | 'baby_drake'
  | 'anvil'
  | 'owl'
  | 'elven_lantern'
  | 'shy_ghost'
  | 'rift_bell'
  | 'black_cat'
  | 'candelabra'
  | 'potion_flask'
  | 'floating_quill'
  | 'mini_eye'
  | 'void_cube'
  | 'angel_harp'
  | 'light_bird'
  | 'hourglass'
  | 'loose_gear'
  | 'luck_cat'
  | 'brazier'
  | 'scarecrow'
  | 'bluebird';

interface SceneInteractivePropDef {
  id: string;
  visual: InteractivePropVisual;
  x: number;
  y: number;
  sfx: ScenicToySoundKind;
  reactionTag: string;
  accent: string;
}

const SCENE_INTERACTIVE_PROPS: Partial<Record<ExpeditionSceneKey, SceneInteractivePropDef[]>> = {
  bosque_espinhos: [
    { id: 'toy-bosque-frog', visual: 'frog', x: 272, y: 344, sfx: 'ribbit', reactionTag: 'CROAC!', accent: '#4ade80' },
    { id: 'toy-bosque-eyes', visual: 'eyes_bush', x: 786, y: 336, sfx: 'chirp', reactionTag: '?!', accent: '#facc15' }
  ],
  acampamento_ladroes: [
    { id: 'toy-ladroes-barrel', visual: 'barrel', x: 282, y: 336, sfx: 'pop', reactionTag: 'POP!', accent: '#f59e0b' },
    { id: 'toy-ladroes-target', visual: 'target', x: 862, y: 332, sfx: 'twang', reactionTag: 'NA MOSCA!', accent: '#ef4444' }
  ],
  raizes: [
    { id: 'toy-raizes-shroom', visual: 'mushroom', x: 268, y: 344, sfx: 'boing', reactionTag: 'BOING!', accent: '#34d399' },
    { id: 'toy-raizes-goblin', visual: 'goblin_peek', x: 782, y: 342, sfx: 'chirp', reactionTag: 'EITA!', accent: '#a3e635' }
  ],
  cripta: [
    { id: 'toy-cripta-skull', visual: 'skull', x: 292, y: 332, sfx: 'rattle', reactionTag: 'CLAC-CLAC!', accent: '#e2e8f0' },
    { id: 'toy-cripta-bat', visual: 'bat', x: 816, y: 242, sfx: 'chirp', reactionTag: 'ZZZ?!', accent: '#c084fc' }
  ],
  mare: [
    { id: 'toy-mare-crab', visual: 'crab', x: 294, y: 336, sfx: 'snap', reactionTag: 'SNIP!', accent: '#fb7185' },
    { id: 'toy-mare-jelly', visual: 'jellyfish', x: 818, y: 256, sfx: 'fizz', reactionTag: 'BLUB!', accent: '#38bdf8' }
  ],
  ravina_ogros: [
    { id: 'toy-ogros-cauldron', visual: 'cauldron', x: 284, y: 336, sfx: 'fizz', reactionTag: 'BLOOP!', accent: '#84cc16' },
    { id: 'toy-ogros-stones', visual: 'stone_stack', x: 866, y: 332, sfx: 'rattle', reactionTag: 'OPA!', accent: '#fdba74' }
  ],
  refugio_costa: [
    { id: 'toy-costa-gull', visual: 'seagull', x: 292, y: 326, sfx: 'chirp', reactionTag: 'QUÁ!', accent: '#f8fafc' },
    { id: 'toy-costa-bell', visual: 'dock_bell', x: 818, y: 266, sfx: 'bell', reactionTag: 'DING!', accent: '#fbbf24' }
  ],
  pinaculo: [
    { id: 'toy-pinaculo-drake', visual: 'baby_drake', x: 282, y: 328, sfx: 'sneeze', reactionTag: 'ATCHIM!', accent: '#fb923c' },
    { id: 'toy-pinaculo-anvil', visual: 'anvil', x: 836, y: 336, sfx: 'bell', reactionTag: 'CLANG!', accent: '#fde047' }
  ],
  bosque_elfico: [
    { id: 'toy-elfico-owl', visual: 'owl', x: 274, y: 288, sfx: 'hoot', reactionTag: 'HUU-HUU!', accent: '#fde68a' },
    { id: 'toy-elfico-lantern', visual: 'elven_lantern', x: 786, y: 274, sfx: 'harp', reactionTag: '✦', accent: '#6ee7b7' }
  ],
  fenda_espectros: [
    { id: 'toy-fenda-ghost', visual: 'shy_ghost', x: 282, y: 324, sfx: 'cosmic', reactionTag: 'BUU~', accent: '#e0f2fe' },
    { id: 'toy-fenda-bell', visual: 'rift_bell', x: 856, y: 286, sfx: 'bell', reactionTag: 'DOONG...', accent: '#a78bfa' }
  ],
  sepulcro: [
    { id: 'toy-sepulcro-cat', visual: 'black_cat', x: 278, y: 332, sfx: 'meow', reactionTag: 'MIAU!', accent: '#c084fc' },
    { id: 'toy-sepulcro-candle', visual: 'candelabra', x: 858, y: 294, sfx: 'sneeze', reactionTag: 'FWOOSH!', accent: '#e879f9' }
  ],
  laboratorio_kairo: [
    { id: 'toy-kairo-flask', visual: 'potion_flask', x: 284, y: 332, sfx: 'fizz', reactionTag: 'FIZZ!', accent: '#38bdf8' },
    { id: 'toy-kairo-quill', visual: 'floating_quill', x: 862, y: 318, sfx: 'twang', reactionTag: 'RISC!', accent: '#fde047' }
  ],
  vortice_vazio: [
    { id: 'toy-vazio-eye', visual: 'mini_eye', x: 274, y: 318, sfx: 'cosmic', reactionTag: '@_@', accent: '#a855f7' },
    { id: 'toy-vazio-cube', visual: 'void_cube', x: 826, y: 312, sfx: 'bell', reactionTag: 'ZING!', accent: '#38bdf8' }
  ],
  cupula_celestial: [
    { id: 'toy-celestial-harp', visual: 'angel_harp', x: 304, y: 322, sfx: 'harp', reactionTag: '♪ ♫', accent: '#fde047' },
    { id: 'toy-celestial-bird', visual: 'light_bird', x: 892, y: 314, sfx: 'chirp', reactionTag: 'PIU!', accent: '#fef08a' }
  ],
  torre_infinita: [
    { id: 'toy-torre-hourglass', visual: 'hourglass', x: 274, y: 316, sfx: 'cosmic', reactionTag: 'TIC-TAC', accent: '#c4b5fd' },
    { id: 'toy-torre-gear', visual: 'loose_gear', x: 826, y: 308, sfx: 'rattle', reactionTag: 'CLANK!', accent: '#fbbf24' }
  ],
  arena_torneio: [
    { id: 'toy-arena-cat', visual: 'luck_cat', x: 256, y: 318, sfx: 'meow', reactionTag: 'MIAU!', accent: '#fb923c' },
    { id: 'toy-arena-brazier', visual: 'brazier', x: 924, y: 306, sfx: 'sneeze', reactionTag: 'WOOSH!', accent: '#f97316' }
  ],
  treino: [
    { id: 'toy-treino-dummy', visual: 'scarecrow', x: 284, y: 332, sfx: 'twang', reactionTag: 'PÁ!', accent: '#fbbf24' },
    { id: 'toy-treino-bird', visual: 'bluebird', x: 862, y: 324, sfx: 'chirp', reactionTag: 'PIU-PIU!', accent: '#38bdf8' }
  ]
};

function renderInteractivePropArt(prop: SceneInteractivePropDef, active: boolean) {
  const op = active ? 0.96 : 0.72;
  switch (prop.visual) {
    case 'frog':
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="8" rx="14" ry="4" fill="#14532d" opacity="0.6" />
          <ellipse cx="0" cy="2" rx="10" ry="7" fill="#15803d" stroke="#052e16" strokeWidth="1.2" />
          <circle cx="-4.5" cy="-5" r="3.4" fill="#22c55e" stroke="#052e16" strokeWidth="1" />
          <circle cx="4.5" cy="-5" r="3.4" fill="#22c55e" stroke="#052e16" strokeWidth="1" />
          <circle cx="-4.5" cy="-5" r="1.4" fill={active ? '#fef08a' : '#0f172a'} />
          <circle cx="4.5" cy="-5" r="1.4" fill={active ? '#fef08a' : '#0f172a'} />
          {active && <ellipse cx="0" cy="3" rx="6" ry="3.5" fill="#bbf7d0" opacity="0.85" />}
        </g>
      );
    case 'eyes_bush':
      return (
        <g opacity={op}>
          <path d="M-16,10 Q-18,-2 -8,-6 Q0,-14 10,-6 Q18,-2 16,10 Z" fill="#064e3b" stroke="#022c22" strokeWidth="1.3" />
          <circle cx="-5" cy="1" r={active ? 2.8 : 1.7} fill="#fde047" />
          <circle cx="5" cy="1" r={active ? 2.8 : 1.7} fill="#fde047" />
          <circle cx="-5" cy="1" r="0.9" fill="#0f172a" />
          <circle cx="5" cy="1" r="0.9" fill="#0f172a" />
        </g>
      );
    case 'barrel':
      return (
        <g opacity={op}>
          <path d="M-10,-11 Q-13,0 -10,11 L10,11 Q13,0 10,-11 Z" fill="#78350f" stroke="#292524" strokeWidth="1.3" />
          <line x1="-11" y1="-4" x2="11" y2="-4" stroke="#94a3b8" strokeWidth="2" />
          <line x1="-11" y1="5" x2="11" y2="5" stroke="#94a3b8" strokeWidth="2" />
          {active && (
            <g>
              <rect x="-3" y="-22" width="6" height="5" fill="#d97706" stroke="#292524" strokeWidth="1" />
              <circle cx="-5" cy="-14" r="2.2" fill="#fef3c7" />
              <circle cx="5" cy="-16" r="1.8" fill="#fef3c7" />
            </g>
          )}
        </g>
      );
    case 'target':
      return (
        <g opacity={op}>
          <line x1="-5" y1="9" x2="-9" y2="18" stroke="#451a03" strokeWidth="2.5" />
          <line x1="5" y1="9" x2="9" y2="18" stroke="#451a03" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="12" fill="#78350f" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="7.5" fill="#f8fafc" opacity="0.82" />
          <circle cx="0" cy="0" r="3.5" fill="#ef4444" />
          {active && (
            <g stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round">
              <line x1="0" y1="0" x2="13" y2="-10" />
              <line x1="11" y1="-12" x2="15" y2="-9" />
            </g>
          )}
        </g>
      );
    case 'mushroom':
      return (
        <g opacity={op}>
          <rect x="-4" y="0" width="8" height="12" rx="2" fill="#ecfdf5" opacity="0.8" />
          <path d="M-14,2 Q0,-16 14,2 Z" fill={active ? '#34d399' : '#059669'} stroke="#022c22" strokeWidth="1.2" />
          <circle cx="-5" cy="-4" r="2" fill="#fef08a" />
          <circle cx="4" cy="-6" r="2.2" fill="#fef08a" />
          <circle cx="6" cy="-1" r="1.5" fill="#fef08a" />
        </g>
      );
    case 'goblin_peek':
      return (
        <g opacity={op}>
          <path d="M-14,10 Q0,3 14,10 L14,14 L-14,14 Z" fill="#14532d" />
          <g transform={active ? 'translate(0 -5)' : 'translate(0 0)'}>
            <polygon points="-9,1 -16,-4 -8,-4" fill="#65a30d" stroke="#1a2e05" strokeWidth="1" />
            <polygon points="9,1 16,-4 8,-4" fill="#65a30d" stroke="#1a2e05" strokeWidth="1" />
            <circle cx="0" cy="0" r="8" fill="#65a30d" stroke="#1a2e05" strokeWidth="1.2" />
            <circle cx="-3" cy="-1" r={active ? 2.1 : 1.5} fill="#fef08a" />
            <circle cx="3" cy="-1" r={active ? 2.1 : 1.5} fill="#fef08a" />
            <circle cx="-3" cy="-1" r="0.8" fill="#0f172a" />
            <circle cx="3" cy="-1" r="0.8" fill="#0f172a" />
          </g>
        </g>
      );
    case 'skull':
      return (
        <g opacity={op}>
          <circle cx="0" cy="-2" r="9" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="-5" y={active ? 6 : 4} width="10" height="5" rx="1.5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
          <circle cx="-3.2" cy="-2.5" r="2.1" fill="#0f172a" />
          <circle cx="3.2" cy="-2.5" r="2.1" fill="#0f172a" />
          <polygon points="0,0.5 -1.4,3 1.4,3" fill="#0f172a" />
        </g>
      );
    case 'bat':
      return (
        <g opacity={op}>
          {active ? (
            <path d="M-18,-2 Q-9,-12 0,-2 Q9,-12 18,-2 Q10,6 0,2 Q-10,6 -18,-2 Z" fill="#312e81" stroke="#c084fc" strokeWidth="1.2" />
          ) : (
            <path d="M-6,-9 Q0,-2 6,-9 L5,6 Q0,11 -5,6 Z" fill="#1e1b4b" stroke="#94a3b8" strokeWidth="1" />
          )}
          <circle cx="-2.2" cy="1" r="1.1" fill="#fde047" />
          <circle cx="2.2" cy="1" r="1.1" fill="#fde047" />
        </g>
      );
    case 'crab':
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="4" rx="10" ry="6.5" fill="#e11d48" stroke="#4c0519" strokeWidth="1.2" />
          <path d={active ? 'M-9,1 L-15,-9 L-10,-6' : 'M-9,2 L-14,-4'} fill="none" stroke="#fb7185" strokeWidth="2.4" strokeLinecap="round" />
          <path d={active ? 'M9,1 L15,-9 L10,-6' : 'M9,2 L14,-4'} fill="none" stroke="#fb7185" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="-3.5" cy="-3" r="1.6" fill="#ffffff" />
          <circle cx="3.5" cy="-3" r="1.6" fill="#ffffff" />
          <circle cx="-3.5" cy="-3" r="0.8" fill="#0f172a" />
          <circle cx="3.5" cy="-3" r="0.8" fill="#0f172a" />
        </g>
      );
    case 'jellyfish':
      return (
        <g opacity={op}>
          <path d="M-11,2 C-11,-11 11,-11 11,2 Z" fill={active ? '#7dd3fc' : '#0284c7'} stroke="#e0f2fe" strokeWidth="1.2" />
          <path d="M-6,2 Q-8,10 -5,15 M0,2 Q2,11 -1,16 M6,2 Q8,10 5,15" fill="none" stroke="#bae6fd" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'cauldron':
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="-6" rx="11" ry="3.5" fill="#65a30d" />
          <path d="M-11,-6 C-14,6 -8,12 0,12 C8,12 14,6 11,-6 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="-3" cy={active ? -15 : -9} r={active ? 4.5 : 2.2} fill="#a3e635" opacity="0.85" />
          <circle cx="4" cy={active ? -12 : -8} r="2.1" fill="#bef264" opacity="0.8" />
        </g>
      );
    case 'stone_stack':
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="10" rx="12" ry="4.5" fill="#57534e" stroke="#1c1917" strokeWidth="1.2" />
          <ellipse cx={active ? 2 : 0} cy="3" rx="8.5" ry="3.8" fill="#78716c" stroke="#1c1917" strokeWidth="1.2" />
          <ellipse cx={active ? -3 : 0} cy="-3" rx="5.5" ry="3" fill="#a8a29e" stroke="#1c1917" strokeWidth="1.1" />
        </g>
      );
    case 'seagull':
      return (
        <g opacity={op}>
          <rect x="-3" y="6" width="6" height="12" fill="#451a03" />
          <ellipse cx="0" cy="2" rx="8" ry="5" fill="#f8fafc" stroke="#475569" strokeWidth="1.1" />
          {active && <path d="M-4,0 Q-14,-11 -17,-2 M4,0 Q14,-11 17,-2" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />}
          <circle cx="6" cy="-3" r="3.4" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
          <polygon points="9,-3.5 14,-2 9,-1" fill="#f59e0b" />
          <circle cx="7" cy="-3.5" r="0.9" fill="#0f172a" />
        </g>
      );
    case 'dock_bell':
    case 'rift_bell':
      return (
        <g opacity={op}>
          <path d="M0,-12 C-7,-12 -9,-3 -11,6 L11,6 C9,-3 7,-12 0,-12 Z" fill={prop.accent} stroke="#1e293b" strokeWidth="1.3" />
          <circle cx="0" cy="9" r="2.6" fill="#fef08a" />
        </g>
      );
    case 'baby_drake':
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="4" rx="10" ry="6.5" fill="#9a3412" stroke="#431407" strokeWidth="1.2" />
          <circle cx="7" cy="-2" r="4.5" fill="#c2410c" stroke="#431407" strokeWidth="1.1" />
          <polygon points="4,-6 6,-11 8,-6" fill="#fbbf24" />
          <circle cx="8.5" cy="-2.5" r="1.2" fill="#fef08a" />
          {active && <path d="M12,-2 Q20,-7 25,-1 Q19,3 12,0 Z" fill="#f97316" stroke="#fef08a" strokeWidth="1" />}
        </g>
      );
    case 'anvil':
      return (
        <g opacity={op}>
          <path d="M-14,-4 L10,-4 L16,-8 L10,1 L8,10 L-8,10 L-10,1 Z" fill="#475569" stroke="#0f172a" strokeWidth="1.3" />
          <line x1="-10" y1="-3" x2="8" y2="-3" stroke="#cbd5e1" strokeWidth="1.2" />
        </g>
      );
    case 'owl':
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="3" rx="8" ry="10" fill="#78716c" stroke="#1c1917" strokeWidth="1.2" />
          <polygon points="-7,-5 -10,-11 -3,-7" fill="#78716c" />
          <polygon points="7,-5 10,-11 3,-7" fill="#78716c" />
          <circle cx="-3.2" cy="-2" r={active ? 3.2 : 2.3} fill="#fde047" />
          <circle cx="3.2" cy="-2" r={active ? 3.2 : 2.3} fill="#fde047" />
          <circle cx="-3.2" cy="-2" r="1.1" fill="#0f172a" />
          <circle cx="3.2" cy="-2" r="1.1" fill="#0f172a" />
          <polygon points="0,0 -2,3 2,3" fill="#f59e0b" />
        </g>
      );
    case 'elven_lantern':
      return (
        <g opacity={op}>
          <line x1="0" y1="-15" x2="0" y2="-8" stroke="#6ee7b7" strokeWidth="1.4" />
          <polygon points="0,-8 8,0 0,10 -8,0" fill={active ? '#a7f3d0' : '#059669'} stroke="#ecfdf5" strokeWidth="1.3" />
        </g>
      );
    case 'shy_ghost':
      return (
        <g opacity={op}>
          <path d="M-9,10 L-9,-2 A9,9 0 0 1 9,-2 L9,10 L4,6 L0,10 L-4,6 Z" fill="#e0f2fe" stroke="#6366f1" strokeWidth="1.2" />
          <circle cx="-3" cy="-2" r="1.6" fill="#1e1b4b" />
          <circle cx="3" cy="-2" r="1.6" fill="#1e1b4b" />
          {active && (
            <>
              <circle cx="-5.5" cy="1" r="1.5" fill="#fb7185" opacity="0.8" />
              <circle cx="5.5" cy="1" r="1.5" fill="#fb7185" opacity="0.8" />
            </>
          )}
        </g>
      );
    case 'black_cat':
    case 'luck_cat': {
      const fur = prop.visual === 'luck_cat' ? '#ea580c' : '#1e1b4b';
      const earStroke = prop.visual === 'luck_cat' ? '#fed7aa' : '#a855f7';
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="6" rx="8" ry="6" fill={fur} stroke={earStroke} strokeWidth="1" />
          <path d="M7,7 Q16,2 14,-6" fill="none" stroke={fur} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="0" cy="-3" r="6" fill={fur} stroke={earStroke} strokeWidth="1" />
          <polygon points="-5,-7 -6,-13 -1,-8" fill={fur} stroke={earStroke} strokeWidth="0.9" />
          <polygon points="5,-7 6,-13 1,-8" fill={fur} stroke={earStroke} strokeWidth="0.9" />
          <circle cx="-2.4" cy="-3.5" r="1.5" fill="#fde047" />
          <circle cx="2.4" cy="-3.5" r="1.5" fill="#fde047" />
          {prop.visual === 'luck_cat' && (
            <g stroke="#fef08a" strokeWidth="0.9" fill="none">
              <circle cx="-2.4" cy="-3.5" r="2.5" />
              <circle cx="2.4" cy="-3.5" r="2.5" />
              <line x1="0" y1="-3.5" x2="0" y2="-3.5" />
            </g>
          )}
        </g>
      );
    }
    case 'candelabra':
      return (
        <g opacity={op}>
          <path d="M-9,0 L9,0 M0,-4 L0,12 M-6,12 L6,12" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          {[-9, 0, 9].map((cx) => (
            <g key={cx}>
              <rect x={cx - 1.5} y="-6" width="3" height="6" fill="#f8fafc" />
              <path
                d={`M${cx},${active ? -16 : -11} Q${cx + 3},-7 ${cx},-5 Q${cx - 3},-7 ${cx},${active ? -16 : -11} Z`}
                fill={active ? '#f0abfc' : '#fde047'}
              />
            </g>
          ))}
        </g>
      );
    case 'potion_flask':
      return (
        <g opacity={op}>
          <path d="M-4,-11 L4,-11 L4,-5 L11,9 Q12,12 0,12 Q-12,12 -11,9 L-4,-5 Z" fill="#0f172a" stroke="#bae6fd" strokeWidth="1.3" />
          <path d="M-8,4 L8,4 L10,9 Q10,11 0,11 Q-10,11 -10,9 Z" fill={active ? '#38bdf8' : '#0284c7'} />
          {active && (
            <>
              <circle cx="-2" cy="-16" r="2.8" fill="#7dd3fc" />
              <circle cx="3" cy="-20" r="2.1" fill="#bae6fd" />
            </>
          )}
        </g>
      );
    case 'floating_quill':
      return (
        <g opacity={op} transform={active ? 'rotate(-16)' : 'rotate(8)'}>
          <path d="M-8,10 L10,-12 Q14,-4 4,4 L-8,10 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
          <line x1="-8" y1="10" x2="8" y2="-8" stroke="#92400e" strokeWidth="1.2" />
        </g>
      );
    case 'mini_eye':
      return (
        <g opacity={op}>
          <circle cx="0" cy="0" r="9.5" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="5" fill="#e9d5ff" />
          <circle cx={active ? 2 : 0} cy={active ? -2 : 0} r="2.2" fill="#090514" />
        </g>
      );
    case 'void_cube':
      return (
        <g opacity={op}>
          <polygon points="0,-11 11,-4 11,6 0,12 -11,6 -11,-4" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="1.4" />
          <path d="M0,-11 L0,12 M-11,-4 L0,2 L11,-4" fill="none" stroke="#818cf8" strokeWidth="1.1" />
        </g>
      );
    case 'angel_harp':
      return (
        <g opacity={op}>
          <path d="M-7,11 L-7,-11 Q8,-12 9,2 Q7,10 -7,11 Z" fill="none" stroke="#fde047" strokeWidth="2.2" />
          <line x1="-3" y1="-9" x2="-3" y2="10" stroke="#fef9c3" strokeWidth="1" />
          <line x1="1" y1="-8" x2="1" y2="9" stroke="#fef9c3" strokeWidth="1" />
          <line x1="5" y1="-4" x2="5" y2="7" stroke="#fef9c3" strokeWidth="1" />
        </g>
      );
    case 'light_bird':
    case 'bluebird': {
      const body = prop.visual === 'light_bird' ? '#fef08a' : '#38bdf8';
      return (
        <g opacity={op}>
          <ellipse cx="0" cy="2" rx="7.5" ry="5.5" fill={body} stroke="#0f172a" strokeWidth="1.1" />
          {active && <path d="M-2,-1 Q-10,-11 -13,-3 M2,-1 Q10,-11 13,-3" fill="none" stroke={body} strokeWidth="2.2" strokeLinecap="round" />}
          <circle cx="5" cy="-3" r="3.4" fill={body} stroke="#0f172a" strokeWidth="1" />
          <polygon points="8,-3.5 12,-2 8,-1" fill="#f59e0b" />
          <circle cx="6" cy="-3.5" r="0.9" fill="#0f172a" />
        </g>
      );
    }
    case 'hourglass':
      return (
        <g opacity={op} transform={active ? 'rotate(180)' : 'rotate(0)'}>
          <line x1="-8" y1="-11" x2="8" y2="-11" stroke="#fde047" strokeWidth="2.2" />
          <line x1="-8" y1="11" x2="8" y2="11" stroke="#fde047" strokeWidth="2.2" />
          <polygon points="-7,-10 7,-10 0,0" fill="#a78bfa" opacity="0.7" />
          <polygon points="0,0 7,10 -7,10" fill="#c4b5fd" opacity="0.85" />
        </g>
      );
    case 'loose_gear':
      return (
        <g opacity={op}>
          <circle cx="0" cy="0" r="9.5" fill="none" stroke="#fbbf24" strokeWidth="4" strokeDasharray="4 3" />
          <circle cx="0" cy="0" r="4" fill="#1e293b" stroke="#fde68a" strokeWidth="1.2" />
        </g>
      );
    case 'brazier':
      return (
        <g opacity={op}>
          <path d="M-11,2 L11,2 L7,11 L-7,11 Z" fill="#44403c" stroke="#d97706" strokeWidth="1.3" />
          <path
            d={active ? 'M-8,2 Q0,-22 8,2 Q3,-8 0,-14 Q-3,-8 -8,2 Z' : 'M-6,2 Q0,-11 6,2 Z'}
            fill="#f97316"
            stroke="#fde047"
            strokeWidth="1"
          />
        </g>
      );
    case 'scarecrow':
    default:
      return (
        <g opacity={op}>
          <line x1="0" y1="-10" x2="0" y2="14" stroke="#78350f" strokeWidth="3" />
          <line x1="-12" y1="-1" x2="12" y2="-1" stroke="#78350f" strokeWidth="2.5" />
          <circle cx="0" cy="-9" r="5" fill="#d97706" stroke="#451a03" strokeWidth="1.1" />
          <polygon points="-7,-12 7,-12 0,-19" fill="#92400e" />
        </g>
      );
  }
}

interface SceneInteractivePropsLayerProps {
  scene: ExpeditionSceneKey;
  embedded?: boolean;
}

export const SceneInteractivePropsLayer: React.FC<SceneInteractivePropsLayerProps> = ({
  scene,
  embedded = false
}) => {
  const props = !embedded ? SCENE_INTERACTIVE_PROPS[scene] || [] : [];
  const [pulseMap, setPulseMap] = useState<Record<string, number>>({});
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
      timersRef.current = {};
    };
  }, []);

  if (props.length === 0) return null;

  const triggerProp = (prop: SceneInteractivePropDef) => {
    sounds.playScenicToySfx(prop.sfx);
    const nextKey = (pulseMap[prop.id] || 0) + 1;
    setPulseMap((prev) => ({ ...prev, [prop.id]: nextKey }));
    const old = timersRef.current[prop.id];
    if (old) window.clearTimeout(old);
    timersRef.current[prop.id] = window.setTimeout(() => {
      setPulseMap((prev) => {
        if (prev[prop.id] !== nextKey) return prev;
        const copy = { ...prev };
        delete copy[prop.id];
        return copy;
      });
      delete timersRef.current[prop.id];
    }, 900);
  };

  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMax slice"
      className="fixed inset-0 w-full h-full z-[5] pointer-events-none select-none"
    >
      {props.map((prop) => {
        const pulseKey = pulseMap[prop.id] || 0;
        const active = pulseKey > 0;
        return (
          <g key={prop.id} transform={`translate(${prop.x} ${prop.y})`}>
            <g
              key={active ? `toy-${pulseKey}` : 'idle'}
              className={`pointer-events-auto cursor-default ${active ? 'animate-egg-activate' : 'animate-creature-bob'}`}
              style={{ cursor: 'default' }}
              onClick={(e) => {
                e.stopPropagation();
                triggerProp(prop);
              }}
            >
              <circle r="20" fill="transparent" />
              {renderInteractivePropArt(prop, active)}
            </g>
            {active && (
              <g key={`pop-${pulseKey}`} className="animate-egg-burst-up pointer-events-none">
                <text
                  x="0"
                  y="-16"
                  textAnchor="middle"
                  fill={prop.accent}
                  stroke="#020617"
                  strokeWidth="2.5"
                  paintOrder="stroke"
                  fontSize="11"
                  fontWeight="800"
                  fontFamily="Chakra Petch, sans-serif"
                >
                  {prop.reactionTag}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};
