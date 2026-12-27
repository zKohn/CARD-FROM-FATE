import React, { useEffect, useId, useRef, useState } from 'react';
import { DungeonDifficulty } from '../types';
import {
  DIFFICULTY_INTENSITY,
  EXPEDITION_PALETTES,
  ExpeditionPalette,
  ExpeditionSceneKey,
  getExpeditionShaderTint,
  getFloorWeatherProfile,
  resolveExpeditionSceneKey
} from '../data/expeditionScenes';
import { getEasterEggsForScene, SceneEasterEgg } from '../data/cosmeticsAndEasterEggs';
import { SceneAtmosphereCanvas } from './SceneAtmosphereCanvas';
import { SceneAmbientDetailsLayer, SceneInteractivePropsLayer } from './SceneLivingDetails';
import { sounds } from '../audio/soundSystem';
import { useLocale } from '../i18n/LocaleContext';
import { t, translateDifficulty, translateDimension } from '../i18n/translations';

export { getExpeditionShaderTint, resolveExpeditionSceneKey };

function renderSharedDefs(uid: string, pal: ExpeditionPalette) {
  return (
    <defs>
      <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={pal.skyTop} stopOpacity="0.96" />
        <stop offset="56%" stopColor={pal.skyMid} stopOpacity="0.62" />
        <stop offset="100%" stopColor={pal.silhouetteNear} stopOpacity="0.96" />
      </linearGradient>
      <linearGradient id={`${uid}-haze`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={pal.fogColor} stopOpacity="0" />
        <stop offset="52%" stopColor={pal.fogColor} stopOpacity="0.95" />
        <stop offset="100%" stopColor={pal.silhouetteNear} stopOpacity="0.88" />
      </linearGradient>
      <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={pal.silhouetteMid} />
        <stop offset="45%" stopColor={pal.silhouetteNear} />
        <stop offset="100%" stopColor="#02040a" />
      </linearGradient>
      <radialGradient id={`${uid}-glow`} cx="50%" cy="46%" r="50%">
        <stop offset="0%" stopColor={pal.accent} stopOpacity="0.48" />
        <stop offset="55%" stopColor={pal.secondaryAccent} stopOpacity="0.14" />
        <stop offset="100%" stopColor={pal.accent} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}-fire`} cx="50%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#fde047" stopOpacity="0.68" />
        <stop offset="40%" stopColor="#f97316" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={pal.accent} stopOpacity="0.38" />
        <stop offset="30%" stopColor={pal.silhouetteFar} stopOpacity="0.85" />
        <stop offset="100%" stopColor="#020612" stopOpacity="0.96" />
      </linearGradient>
    </defs>
  );
}

function renderSceneArtwork(
  scene: ExpeditionSceneKey,
  pal: ExpeditionPalette,
  fxLevel: 1 | 2 | 3,
  floorNumber: number,
  uid: string,
  dungeonId?: string | null,
  crowdHype: 'normal' | 'tense' | 'gasp' | 'cheer' | 'wild' = 'normal'
) {
  const far = pal.silhouetteFar;
  const mid = pal.silhouetteMid;
  const near = pal.silhouetteNear;
  const accent = pal.accent;
  const sec = pal.secondaryAccent;
  const rim = pal.rimLight;
  const defs = renderSharedDefs(uid, pal);

  switch (scene) {
    case 'bosque_espinhos':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Lua / clareira filtrando feixes de luz pela copa */}
          <g fill={rim} opacity="0.08">
            <polygon points="340,0 470,0 320,600 180,600" />
            <polygon points="640,0 790,0 690,600 540,600" />
          </g>
          {/* Copa distante de Eldoria */}
          <path d="M0,600 L0,285 L55,320 L102,205 L160,315 L230,248 L295,335 L380,275 L455,375 L540,330 L620,382 L710,328 L790,368 L875,260 L950,330 L1025,235 L1100,325 L1160,242 L1200,295 L1200,600 Z" fill={far} stroke={rim} strokeOpacity="0.14" strokeWidth="1.5" />
          <rect y="280" width="1200" height="320" fill={`url(#${uid}-haze)`} />
          {/* F1: Poças venenosas; F2: Trilha rasgada e troncos marcados; F3: Acampamento do Desertor Silas */}
          {floorNumber >= 3 && (
            <g>
              {/* Tendas e estandartes rasgados de Aethelgard */}
              <polygon points="845,468 915,365 985,468" fill={mid} stroke={rim} strokeOpacity="0.3" strokeWidth="1.5" />
              <polygon points="892,468 915,412 938,468" fill={near} />
              <polygon points="995,472 1048,395 1102,472" fill={mid} stroke={rim} strokeOpacity="0.22" strokeWidth="1.5" />
              {/* Estandarte */}
              <line x1="808" y1="320" x2="808" y2="472" stroke={near} strokeWidth="5" />
              <polygon points="808,325 848,342 832,374 848,396 808,384" fill="#7f1d1d" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1" />
              {/* Alvo de flecha de Silas */}
              <circle cx="290" cy="432" r="22" fill="#451a03" stroke="#d97706" strokeWidth="2.5" />
              <circle cx="290" cy="432" r="13" fill="none" stroke="#f8fafc" strokeWidth="2" opacity="0.65" />
              <circle cx="290" cy="432" r="5" fill="#ef4444" />
              <line x1="286" y1="448" x2="276" y2="478" stroke={near} strokeWidth="4" />
              <line x1="296" y1="448" x2="306" y2="478" stroke={near} strokeWidth="4" />
              {/* Fogueira acesa */}
              <ellipse cx="758" cy="465" rx="68" ry="28" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
              <path d="M746,466 Q758,426 770,466 Q762,456 758,442 Q753,456 746,466 Z" fill="#f97316" className="animate-scene-pulse" />
            </g>
          )}
          {floorNumber === 2 && (
            <g opacity="0.88">
              {/* Troncos abatidos e marcas de presas do javali */}
              <path d="M210,488 L430,455 L438,478 L216,512 Z" fill={mid} stroke={rim} strokeOpacity="0.18" strokeWidth="1.5" />
              <path d="M780,470 L980,445 L985,468 L788,494 Z" fill={mid} stroke={rim} strokeOpacity="0.18" strokeWidth="1.5" />
              <g stroke={sec} strokeWidth="2" opacity="0.42">
                <line x1="305" y1="468" x2="335" y2="486" />
                <line x1="322" y1="464" x2="352" y2="482" />
                <line x1="339" y1="460" x2="369" y2="478" />
              </g>
            </g>
          )}
          {/* Camada intermediária de morros */}
          <path d="M0,600 L0,432 Q195,382 390,448 T780,428 T1200,410 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          {/* Poça venenosa na clareira F1 */}
          {floorNumber <= 1 && (
            <g>
              <ellipse cx="600" cy="528" rx="220" ry="30" fill={accent} opacity="0.18" className="animate-scene-pulse" />
              <ellipse cx="600" cy="528" rx="145" ry="18" fill={sec} opacity="0.22" />
            </g>
          )}
          {/* Moldura de galhos e espinhos afiados em primeiro plano */}
          <g fill="none" stroke={near} strokeWidth="16" strokeLinecap="round">
            <path d="M0,25 Q138,165 56,295 Q10,398 135,540" />
            <path d="M1200,32 Q1058,172 1142,302 Q1190,408 1068,542" />
          </g>
          <g fill={near}>
            <polygon points="72,118 112,108 86,144" />
            <polygon points="62,258 104,242 74,282" />
            <polygon points="1128,125 1088,112 1114,152" />
            <polygon points="1138,268 1094,254 1124,294" />
          </g>
          {/* Silhuetas de plantas carnívoras espinhosas */}
          <g fill={near} stroke={accent} strokeOpacity="0.26" strokeWidth="1.4">
            <path d="M108,600 Q116,515 158,468 Q186,448 205,478 Q172,498 152,510 Q144,548 152,600 Z" />
            <path d="M1092,600 Q1082,518 1042,474 Q1014,454 996,484 Q1028,504 1048,516 Q1058,552 1050,600 Z" />
          </g>
          <circle cx="179" cy="466" r="4.5" fill={sec} opacity="0.72" className="animate-scene-pulse" />
          <circle cx="1020" cy="472" r="4.5" fill={sec} opacity="0.72" className="animate-scene-pulse" />
        </svg>
      );

    case 'acampamento_ladroes':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Escarpas das Colinas da Fenda */}
          <path d="M0,600 L0,275 L112,238 L220,342 L342,272 L475,370 L615,322 L750,375 L882,268 L1012,332 L1125,228 L1200,268 L1200,600 Z" fill={far} stroke={rim} strokeOpacity="0.16" strokeWidth="1.5" />
          <rect y="260" width="1200" height="340" fill={`url(#${uid}-haze)`} />
          {/* F1: Paliçada e Torre de Vigia */}
          <g opacity={floorNumber >= 2 ? 0.72 : 0.94}>
            <g stroke={near} strokeWidth="7" fill="none">
              <line x1="168" y1="204" x2="146" y2="495" />
              <line x1="226" y1="204" x2="248" y2="495" />
              <line x1="158" y1="335" x2="238" y2="335" />
              <line x1="162" y1="265" x2="232" y2="265" />
            </g>
            <rect x="142" y="186" width="110" height="24" fill={near} stroke={rim} strokeOpacity="0.25" strokeWidth="1.2" />
            <polygon points="134,186 197,140 260,186" fill={mid} stroke={accent} strokeOpacity="0.28" strokeWidth="1.2" />
            {/* Lanterna na torre */}
            <circle cx="197" cy="222" r="18" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
            <circle cx="197" cy="222" r="4" fill="#fde047" />
          </g>
          {/* Colinas médias + paliçada de toras */}
          <path d="M0,600 L0,415 Q260,355 520,425 T1200,395 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          {/* F2: Tenda de transmutação & alambiques; F3: Pavilhão Central de Bóris */}
          {floorNumber >= 3 ? (
            <g>
              <polygon points="440,515 600,318 760,515" fill={mid} stroke={accent} strokeOpacity="0.45" strokeWidth="2" />
              <polygon points="555,515 600,408 645,515" fill="#050304" />
              <ellipse cx="600" cy="482" rx="145" ry="42" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
            </g>
          ) : (
            <g>
              <polygon points="82,535 190,370 298,535" fill={near} stroke={rim} strokeOpacity="0.2" strokeWidth="1.2" />
              <polygon points="902,535 1010,364 1118,535" fill={near} stroke={sec} strokeOpacity={floorNumber === 2 ? 0.55 : 0.22} strokeWidth="1.6" />
              <ellipse cx="600" cy="512" rx="140" ry="38" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
            </g>
          )}
          {/* Caixotes de cristais de mana azul saqueados */}
          <g>
            <rect x="312" y="486" width="58" height="40" fill={near} stroke={sec} strokeWidth="1.5" strokeOpacity="0.58" />
            <polygon points="322,486 334,452 346,486" fill={sec} opacity="0.65" className="animate-scene-pulse" />
            <polygon points="342,486 355,446 368,486" fill={sec} opacity="0.52" className="animate-scene-pulse" />
            <rect x="838" y="488" width="52" height="38" fill={near} stroke={sec} strokeWidth="1.5" strokeOpacity="0.5" />
            <polygon points="850,488 862,458 874,488" fill={sec} opacity="0.58" className="animate-scene-pulse" />
          </g>
        </svg>
      );

    case 'raizes':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* F1: Luz externa da entrada da caverna */}
          {floorNumber === 1 && (
            <ellipse cx="600" cy="240" rx="190" ry="155" fill={rim} opacity="0.14" />
          )}
          {/* Abóbada rochosa com estalactites */}
          <path d="M0,0 L1200,0 L1200,198 L1120,136 L1065,205 L990,112 L895,180 L790,92 L705,155 L600,66 L495,155 L405,92 L305,180 L215,112 L135,205 L80,136 L0,198 Z" fill={near} />
          {/* Galeria profunda */}
          <path d="M0,600 L0,355 Q280,285 600,368 Q920,285 1200,355 L1200,600 Z" fill={far} stroke={rim} strokeOpacity="0.12" strokeWidth="1.5" />
          {/* F4-F5: Árvore-coração corrompida colossal ao centro */}
          {floorNumber >= 4 && (
            <g>
              <circle cx="600" cy="340" r="145" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
              <path d="M552,520 Q568,385 520,260 L548,255 Q588,330 600,220 Q612,330 652,255 L680,260 Q632,385 648,520 Z" fill={mid} stroke={accent} strokeOpacity="0.45" strokeWidth="2" />
              <circle cx="600" cy="340" r="24" fill={sec} opacity="0.6" className="animate-scene-pulse" />
            </g>
          )}
          {/* Raízes gigantes entrelaçadas descendo */}
          <g fill="none" stroke={near} strokeLinecap="round">
            <path d="M90,0 Q148,180 76,330 Q42,425 130,575" strokeWidth="28" />
            <path d="M188,0 Q148,132 228,255 Q264,322 208,425" strokeWidth="16" />
            <path d="M1110,0 Q1052,180 1124,330 Q1158,425 1070,575" strokeWidth="28" />
            <path d="M1012,0 Q1052,132 972,255 Q936,322 992,425" strokeWidth="16" />
          </g>
          {/* Veias brilhantes corrompidas */}
          {(fxLevel >= 2 || floorNumber >= 2) && (
            <g fill="none" stroke={accent} strokeWidth="2.2" opacity="0.48" className="animate-scene-pulse">
              <path d="M92,85 Q134,195 84,320 Q62,390 118,505" />
              <path d="M1108,85 Q1066,195 1116,320 Q1138,390 1082,505" />
            </g>
          )}
          {/* F3: Totens e tochas do ninho goblin */}
          {floorNumber === 3 && (
            <g>
              <rect x="330" y="388" width="12" height="104" fill={near} />
              <circle cx="336" cy="382" r="36" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
              <rect x="858" y="388" width="12" height="104" fill={near} />
              <circle cx="864" cy="382" r="36" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
            </g>
          )}
          {/* Solo musgoso e cogumelos bioluminescentes */}
          <path d="M0,600 L0,468 Q320,418 600,486 Q880,418 1200,468 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          {[
            [155, 472, 22], [220, 488, 14], [980, 482, 16], [1048, 464, 24]
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <rect x={cx - 4} y={cy} width="8" height="30" fill={near} />
              <path d={`M ${cx - r},${cy} A ${r},${r * 0.72} 0 0,1 ${cx + r},${cy} Z`} fill={accent} opacity="0.56" className="animate-scene-pulse" />
            </g>
          ))}
        </svg>
      );

    case 'cripta':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Abóbada e arcos monumentais do aqueduto */}
          <path d="M0,600 L0,152 L1200,152 L1200,600 L1085,600 L1085,335 A85,110 0 0,0 915,335 L915,600 L790,600 L790,335 A95,120 0 0,0 600,335 L600,600 L600,335 A95,120 0 0,0 410,335 L410,600 L285,600 L285,335 A85,110 0 0,0 115,335 L115,600 Z" fill={far} stroke={rim} strokeOpacity="0.18" strokeWidth="1.5" />
          {/* F2: Eclusa Antiga (comporta de ferro + faíscas das enguias) */}
          <g stroke={mid} strokeWidth="7" opacity={floorNumber >= 2 ? 0.92 : 0.68}>
            <line x1="505" y1="210" x2="505" y2="476" />
            <line x1="552" y1="196" x2="552" y2="476" />
            <line x1="648" y1="196" x2="648" y2="476" />
            <line x1="695" y1="210" x2="695" y2="476" />
            <line x1="462" y1="295" x2="738" y2="295" />
            <line x1="462" y1="388" x2="738" y2="388" />
          </g>
          {/* F3: Câmara do Espelho D'Água com halo turquesa */}
          {floorNumber >= 3 && (
            <ellipse cx="600" cy="472" rx="340" ry="60" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          )}
          {/* Espelho d'água reflexivo */}
          <rect x="0" y="472" width="1200" height="128" fill={`url(#${uid}-water)`} />
          <line x1="0" y1="472" x2="1200" y2="472" stroke={accent} strokeWidth="2.2" opacity="0.52" />
          <g stroke={sec} strokeWidth="1.6" opacity="0.32">
            <line x1="120" y1="500" x2="360" y2="500" />
            <line x1="480" y1="518" x2="720" y2="518" />
            <line x1="840" y1="506" x2="1080" y2="506" />
          </g>
        </svg>
      );

    case 'mare':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Cáusticas e feixes de luz subaquática */}
          <g fill={accent} opacity="0.11" className="animate-scene-pulse">
            <polygon points="165,0 305,0 135,600 10,600" />
            <polygon points="525,0 685,0 625,600 465,600" />
            <polygon points="895,0 1030,0 1175,600 1045,600" />
          </g>
          {/* Vórtice abissal nos andares finais */}
          {(fxLevel >= 2 || floorNumber >= 4) && (
            <g fill="none" stroke={accent} opacity="0.32" className="animate-scene-spin">
              <ellipse cx="600" cy="245" rx="205" ry="58" strokeWidth="2.2" strokeDasharray="16 10" />
              <ellipse cx="600" cy="245" rx="130" ry="38" strokeWidth="1.6" />
            </g>
          )}
          {/* Farol inclinado e cidade portuária submersa */}
          <g fill={far} stroke={rim} strokeOpacity="0.16" strokeWidth="1.2">
            <polygon points="148,450 186,248 228,248 258,450" />
            <rect x="178" y="218" width="52" height="30" />
            <circle cx="204" cy="233" r="14" fill={accent} opacity="0.45" className="animate-scene-pulse" />
            <rect x="285" y="338" width="76" height="128" />
            <polygon points="276,338 323,296 372,338" />
            <rect x="850" y="348" width="84" height="120" />
            <polygon points="842,348 892,302 942,348" />
          </g>
          {/* F3+: Colunas do Templo da Água Salgada */}
          {floorNumber >= 3 && (
            <g fill={mid} stroke={accent} strokeOpacity="0.26" strokeWidth="1.4">
              <rect x="405" y="210" width="32" height="270" />
              <rect x="763" y="210" width="32" height="270" />
              <polygon points="392,210 808,210 788,184 412,184" />
            </g>
          )}
          {/* Corais ramificados em primeiro plano */}
          <g stroke={near} strokeWidth="13" fill="none" strokeLinecap="round">
            <path d="M88,600 L88,448 M88,512 L48,465 M88,486 L136,446" />
            <path d="M1112,600 L1112,442 M1112,502 L1066,462 M1112,482 L1154,442" />
          </g>
          <path d="M0,600 L0,472 Q240,432 480,478 T960,468 L1200,482 L1200,600 Z" fill={`url(#${uid}-ground)`} />
        </svg>
      );

    case 'ravina_ogros':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Colunas prismáticas de basalto */}
          <g fill={far} stroke={rim} strokeOpacity="0.14" strokeWidth="1.4">
            <rect x="28" y="160" width="82" height="440" />
            <rect x="110" y="230" width="66" height="370" />
            <rect x="176" y="305" width="72" height="295" />
            <rect x="952" y="295" width="72" height="305" />
            <rect x="1024" y="210" width="68" height="390" />
            <rect x="1092" y="148" width="88" height="452" />
          </g>
          {/* Pedregulhos levitando (Terraço das Pedras Voadoras) */}
          <g fill={mid} stroke={accent} strokeWidth="1.4" strokeOpacity="0.4" className="animate-scene-float">
            <polygon points="268,200 322,170 362,208 336,248 282,238" />
            <polygon points="840,215 898,188 932,228 902,262 850,248" />
            <polygon points="435,140 472,124 494,152 464,172" />
          </g>
          {/* F3: Bigorna / Forja dos Martelos; F4: Trono de Magma Petrificado */}
          {floorNumber >= 3 && (
            <ellipse cx="600" cy="495" rx="220" ry="70" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
          )}
          <path d="M0,600 L0,438 L310,476 L465,448 L535,388 L665,388 L735,448 L890,476 L1200,438 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          {/* Fissuras de magma */}
          <g fill="none" stroke={accent} strokeWidth="3.2" opacity={floorNumber >= 3 ? 0.85 : 0.54} className="animate-scene-pulse">
            <polyline points="455,600 502,530 555,550 600,486 648,546 702,522 748,600" />
            <polyline points="596,492 578,448 618,422" strokeWidth="2.2" />
          </g>
        </svg>
      );

    case 'refugio_costa':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Nuvens de tempestade carregadas */}
          <ellipse cx="340" cy="95" rx="260" ry="72" fill={near} opacity="0.58" />
          <ellipse cx="860" cy="82" rx="290" ry="82" fill={near} opacity="0.62" />
          {/* Navios piratas ao horizonte tempestuoso */}
          <g fill={far} stroke={rim} strokeOpacity="0.18" strokeWidth="1.2">
            <path d="M290,412 L392,412 L374,436 L306,436 Z" />
            <polygon points="338,410 338,334 382,380" />
            <path d="M822,418 L928,418 L908,440 L842,440 Z" />
            <polygon points="874,416 874,340 830,384" />
          </g>
          {/* Muralhas e ameias do Forte de Safira */}
          <path d="M0,600 L0,242 L48,242 L48,210 L90,210 L90,242 L132,242 L132,210 L178,210 L178,325 L268,358 L268,600 Z" fill={near} stroke={accent} strokeOpacity="0.22" strokeWidth="1.4" />
          <path d="M1200,600 L1200,242 L1152,242 L1152,210 L1110,210 L1110,242 L1068,242 L1068,210 L1022,210 L1022,325 L932,358 L932,600 Z" fill={near} stroke={accent} strokeOpacity="0.22" strokeWidth="1.4" />
          {/* Tridente de Safira monumental ao fundo */}
          <g fill="none" stroke={accent} strokeWidth="5" opacity={floorNumber >= 4 ? 0.62 : 0.34}>
            <line x1="600" y1="158" x2="600" y2="415" />
            <path d="M550,210 L550,272 Q600,305 650,272 L650,210" />
          </g>
          {/* Ondas quebrando */}
          <path d="M0,600 L0,455 Q200,420 400,462 T800,450 T1200,468 L1200,600 Z" fill={`url(#${uid}-water)`} />
          <path d="M0,492 Q260,462 520,502 T1040,486 L1200,500" fill="none" stroke={sec} strokeWidth="2.4" opacity="0.46" />
        </svg>
      );

    case 'pinaculo':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Erupção / supernova vulcânica */}
          <ellipse cx="600" cy="128" rx={fxLevel >= 3 ? 420 : 280} ry="118" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
          {/* Montanhas dracônicas e cratera central */}
          <path d="M0,600 L0,305 L145,375 L285,212 L410,330 L520,152 L600,186 L680,152 L790,330 L915,212 L1055,375 L1200,305 L1200,600 Z" fill={far} stroke={accent} strokeOpacity="0.24" strokeWidth="1.6" />
          {/* Rios de lava incandescentes */}
          <g fill="none" stroke={sec} strokeWidth="5.5" opacity="0.72" className="animate-scene-pulse">
            <path d="M555,176 Q508,298 446,425 Q405,500 378,600" />
            <path d="M645,176 Q692,298 758,420 Q798,500 828,600" />
          </g>
          {/* F2: Costelas dracônicas gigantes */}
          {floorNumber === 2 && (
            <g fill="none" stroke="#e7e5e4" strokeWidth="4" opacity="0.28">
              <path d="M360,470 Q340,390 390,355" />
              <path d="M402,468 Q384,392 432,362" />
              <path d="M840,470 Q860,390 810,355" />
              <path d="M798,468 Q816,392 768,362" />
            </g>
          )}
          {/* Portões Gênesis em obsidiana */}
          <path d="M0,600 L0,430 L185,430 L185,228 L258,158 L275,430 L925,430 L942,158 L1015,228 L1015,430 L1200,430 L1200,600 Z" fill={near} stroke={sec} strokeOpacity="0.26" strokeWidth="1.8" />
          {/* Halo de fogo na base */}
          <ellipse cx="600" cy="545" rx="460" ry="62" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
        </svg>
      );

    case 'bosque_elfico':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Halo espiritual entre as árvores sagradas */}
          <circle cx="600" cy="215" r="168" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          <circle cx="600" cy="215" r="158" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="10 12" opacity="0.42" className="animate-scene-spin" />
          {/* Troncos prateados monumentais e arcos élficos */}
          <g fill={far} stroke={rim} strokeOpacity="0.22" strokeWidth="1.5">
            <rect x="60" y="0" width="56" height="600" />
            <rect x="208" y="0" width="40" height="600" />
            <rect x="952" y="0" width="40" height="600" />
            <rect x="1084" y="0" width="56" height="600" />
          </g>
          <path d="M116,225 Q600,28 1084,225" fill="none" stroke={sec} strokeWidth="2.8" opacity="0.38" />
          {/* Círculo de menires élficos com runas acesas */}
          <g fill={mid} stroke={accent} strokeWidth="1.8" strokeOpacity="0.55">
            <polygon points="268,540 282,360 310,342 330,540" />
            <polygon points="870,540 890,342 918,360 932,540" />
          </g>
          {/* Espelhos esmeralda flutuantes */}
          <g className="animate-scene-float" fill={accent} fillOpacity="0.2" stroke={sec} strokeWidth="1.6" strokeOpacity="0.65">
            <polygon points="362,245 385,200 408,245 385,290" />
            <polygon points="792,255 815,210 838,255 815,300" />
            {floorNumber >= 2 && <polygon points="582,195 600,160 618,195 600,230" />}
          </g>
          <path d="M0,600 L0,490 Q320,442 600,498 Q880,442 1200,490 L1200,600 Z" fill={`url(#${uid}-ground)`} />
        </svg>
      );

    case 'fenda_espectros':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Fenda Espiritual rasgando o céu sobre o Deserto Norte */}
          <ellipse cx="600" cy="210" rx="185" ry="220" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          <polygon points="586,0 616,0 652,145 616,242 642,348 600,450 564,328 584,225 546,135" fill={accent} opacity="0.38" className="animate-scene-pulse" />
          <polyline points="601,0 594,120 616,228 592,328 600,435" fill="none" stroke="#ffffff" strokeWidth="2.8" opacity="0.7" />
          {/* Correntes quebradas dos 300 anos de prisão de Alban */}
          <g stroke={sec} strokeWidth="3.2" strokeDasharray="9 6" fill="none" opacity="0.56">
            <path d="M548,136 Q442,220 380,326" />
            <path d="M648,146 Q758,226 820,330" />
          </g>
          {/* Paredões do Grande Cânion do Norte */}
          <path d="M0,600 L0,198 L142,272 L242,380 L0,468 Z" fill={mid} stroke={rim} strokeOpacity="0.16" strokeWidth="1.4" />
          <path d="M1200,600 L1200,194 L1058,272 L958,380 L1200,468 Z" fill={mid} stroke={rim} strokeOpacity="0.16" strokeWidth="1.4" />
          {/* Dunas e Planície de Sal */}
          <path d="M0,600 L0,432 Q260,362 520,440 T1040,404 L1200,424 L1200,600 Z" fill={floorNumber === 3 ? '#334155' : far} opacity="0.88" />
          <path d="M0,600 L0,492 Q340,448 640,508 T1200,480 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          {floorNumber === 3 && (
            <rect x="0" y="518" width="1200" height="82" fill="#e2e8f0" opacity="0.1" />
          )}
        </svg>
      );

    case 'sepulcro': {
      const isRoExpert = dungeonId === 'dungeon-sepulcro-expert' || fxLevel >= 3;
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Incêndio apocalíptico do cerco atrás da Capital */}
          <ellipse cx="600" cy="490" rx="520" ry="135" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
          {/* Eclipse Dourado (Ryone) / Olho do Apocalipse violeta (Ro) */}
          <circle cx="600" cy="180" r="118" fill={isRoExpert ? accent : sec} opacity="0.24" className="animate-scene-pulse" />
          <circle cx="600" cy="180" r="72" fill={near} stroke={isRoExpert ? accent : sec} strokeWidth="3.5" opacity="0.92" />
          {isRoExpert && (
            <ellipse cx="600" cy="180" rx="15" ry="46" fill="#f43f5e" opacity="0.72" className="animate-scene-pulse" />
          )}
          {/* Silhueta gótica da Capital do Reino */}
          <path d="M0,600 L0,295 L42,295 L68,142 L94,295 L165,295 L195,180 L225,295 L325,355 L420,308 L515,365 L685,365 L780,308 L875,355 L975,295 L1005,180 L1035,295 L1106,295 L1132,142 L1158,295 L1200,295 L1200,600 Z" fill={far} stroke={rim} strokeOpacity="0.18" strokeWidth="1.4" />
          {/* Colunas e estandartes rasgados da Sala do Rei Mago */}
          <rect x="60" y="92" width="48" height="508" fill={near} />
          <rect x="1092" y="92" width="48" height="508" fill={near} />
          <polygon points="108,132 156,132 156,332 132,292 108,342" fill={mid} stroke={sec} strokeOpacity="0.34" strokeWidth="1.2" />
          <polygon points="1044,132 1092,132 1092,342 1068,292 1044,332" fill={mid} stroke={sec} strokeOpacity="0.34" strokeWidth="1.2" />
        </svg>
      );
    }

    case 'laboratorio_kairo':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Círculo de transmutação hexagonal girando ao fundo */}
          <g fill="none" stroke={accent} opacity="0.36" className="animate-scene-spin">
            <circle cx="600" cy="272" r="196" strokeWidth="2" />
            <circle cx="600" cy="272" r="158" strokeWidth="1.6" strokeDasharray="12 8" />
            <polygon points="600,82 768,368 432,368" strokeWidth="1.6" />
            <polygon points="600,462 768,176 432,176" strokeWidth="1.6" />
          </g>
          {/* Cilindros de contenção de vidro rachados */}
          <g>
            <rect x="82" y="130" width="88" height="370" fill={far} stroke={sec} strokeWidth="2.2" strokeOpacity="0.52" />
            <rect x="92" y="242" width="68" height="250" fill={sec} opacity="0.18" className="animate-scene-pulse" />
            <polyline points="116,172 136,232 122,290 146,342" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.45" />
            <rect x="1030" y="130" width="88" height="370" fill={far} stroke={sec} strokeWidth="2.2" strokeOpacity="0.52" />
            <rect x="1040" y="218" width="68" height="274" fill={accent} opacity="0.18" className="animate-scene-pulse" />
            <polyline points="1078,192 1062,250 1076,312" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.45" />
          </g>
          {/* Dutos arcanos superiores e piso metálico */}
          <path d="M0,44 Q300,98 600,38 T1200,44" fill="none" stroke={mid} strokeWidth="20" />
          <path d="M0,600 L0,492 L1200,492 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          <line x1="0" y1="492" x2="1200" y2="492" stroke={sec} strokeWidth="1.8" opacity="0.4" />
        </svg>
      );

    case 'vortice_vazio':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Estrelas mortas */}
          <g fill="#e2e8f0" opacity="0.48">
            <circle cx="145" cy="95" r="1.6" />
            <circle cx="290" cy="145" r="2.2" />
            <circle cx="435" cy="70" r="1.6" />
            <circle cx="775" cy="82" r="2.2" />
            <circle cx="920" cy="155" r="1.6" />
            <circle cx="1065" cy="105" r="2.2" />
          </g>
          {/* Disco de acreção e anéis gravitacionais */}
          <g fill="none" className="animate-scene-spin">
            <ellipse cx="600" cy="242" rx="390" ry="102" stroke={accent} strokeWidth="2.8" opacity="0.4" />
            <ellipse cx="600" cy="242" rx="278" ry="72" stroke={sec} strokeWidth="2" strokeDasharray="14 10" opacity="0.44" />
          </g>
          {/* Olho da Singularidade Suprema */}
          <circle cx="600" cy="242" r="118" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          <circle cx="600" cy="242" r="72" fill="#020108" stroke={accent} strokeWidth="2.8" />
          {/* Tentáculos de matéria escura */}
          <g fill="none" stroke={near} strokeWidth="24" strokeLinecap="round">
            <path d="M0,565 Q148,418 96,282 Q64,192 158,136" />
            <path d="M1200,565 Q1052,418 1104,282 Q1136,192 1042,136" />
          </g>
          {/* Obeliscos/plataformas de antimatéria */}
          <g fill={mid} stroke={accent} strokeWidth="1.6" strokeOpacity="0.48" className="animate-scene-float">
            <polygon points="175,430 268,410 296,438 202,464" />
            <polygon points="904,438 932,410 1025,430 998,464" />
          </g>
        </svg>
      );

    case 'cupula_celestial':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Feixes de luz divina */}
          <g fill={sec} opacity="0.14" className="animate-scene-pulse">
            <polygon points="540,0 660,0 840,600 360,600" />
            <polygon points="280,0 355,0 230,600 110,600" />
            <polygon points="845,0 920,0 1090,600 970,600" />
          </g>
          {/* Roda querubínica dourada */}
          <g fill="none" stroke={accent} opacity="0.44" className="animate-scene-spin">
            <circle cx="600" cy="182" r="158" strokeWidth="2.4" />
            <circle cx="600" cy="182" r="122" strokeWidth="1.6" strokeDasharray="8 8" />
          </g>
          {/* Balança do Éter */}
          <g stroke={sec} strokeWidth="2.4" fill="none" opacity="0.54">
            <line x1="518" y1="182" x2="682" y2="182" />
            <line x1="600" y1="142" x2="600" y2="224" />
            <circle cx="518" cy="198" r="14" />
            <circle cx="682" cy="198" r="14" />
          </g>
          {/* Colunata celestial de mármore dourado */}
          <g fill={far} stroke={accent} strokeWidth="1.4" strokeOpacity="0.38">
            <rect x="62" y="112" width="52" height="488" />
            <rect x="170" y="170" width="38" height="430" />
            <rect x="992" y="170" width="38" height="430" />
            <rect x="1086" y="112" width="52" height="488" />
          </g>
          {/* Escadaria ao Trono Supremo */}
          <path d="M0,600 L0,498 Q260,468 470,505 L470,476 L730,476 L730,505 Q940,468 1200,498 L1200,600 Z" fill={`url(#${uid}-ground)`} />
        </svg>
      );

    case 'sanctum_home':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Anel celestial suave atrás da Cidadela */}
          <circle cx="600" cy="210" r="220" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          <g fill="none" stroke={accent} opacity="0.22" className="animate-scene-spin">
            <circle cx="600" cy="210" r="196" strokeWidth="1.5" strokeDasharray="10 14" />
            <circle cx="600" cy="210" r="158" strokeWidth="1.2" />
          </g>
          {/* Montanhas distantes */}
          <path d="M0,600 L0,360 L190,295 L370,380 L600,320 L830,380 L1010,295 L1200,360 L1200,600 Z" fill={far} opacity="0.72" />
          {/* Cidadela Arcana de Eldoria */}
          <path d="M0,600 L0,430 L120,430 L145,280 L170,430 L270,430 L295,320 L320,430 L470,430 L500,260 L540,260 L540,188 L600,122 L660,188 L660,260 L700,260 L730,430 L880,430 L905,320 L930,430 L1030,430 L1055,280 L1080,430 L1200,430 L1200,600 Z" fill={mid} stroke={rim} strokeOpacity="0.2" strokeWidth="1.4" />
          {/* Janelas iluminadas */}
          <g fill={accent} opacity="0.58">
            <rect x="594" y="210" width="12" height="32" rx="6" />
            <rect x="556" y="295" width="9" height="22" rx="4" />
            <rect x="635" y="295" width="9" height="22" rx="4" />
            <rect x="142" y="340" width="7" height="18" />
            <rect x="1052" y="340" width="7" height="18" />
          </g>
          <path d="M0,600 L0,492 Q320,455 600,488 Q880,455 1200,492 L1200,600 Z" fill={`url(#${uid}-ground)`} />
        </svg>
      );

    case 'sanctum_perfil':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Arcos góticos da Grande Biblioteca dos Grimórios */}
          <path d="M0,600 L0,115 L1200,115 L1200,600 L1065,600 L1065,305 A110,145 0 0,0 845,305 L845,600 L725,600 L725,290 A125,165 0 0,0 475,290 L475,600 L355,600 L355,305 A110,145 0 0,0 135,305 L135,600 Z" fill={far} stroke={rim} strokeOpacity="0.16" strokeWidth="1.4" />
          {/* Estantes altas nas laterais */}
          <g fill={mid} stroke={accent} strokeOpacity="0.18" strokeWidth="1">
            <rect x="20" y="160" width="95" height="390" />
            <rect x="1085" y="160" width="95" height="390" />
          </g>
          {/* Lanternas pendentes douradas */}
          <g>
            <line x1="245" y1="0" x2="245" y2="195" stroke={near} strokeWidth="2.5" />
            <circle cx="245" cy="204" r="32" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
            <circle cx="245" cy="204" r="5" fill="#fde047" />
            <line x1="955" y1="0" x2="955" y2="195" stroke={near} strokeWidth="2.5" />
            <circle cx="955" cy="204" r="32" fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
            <circle cx="955" cy="204" r="5" fill="#fde047" />
          </g>
          {/* Halo rúnico do pedestal */}
          <circle cx="600" cy="300" r="160" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          <path d="M0,600 L0,502 L1200,502 L1200,600 Z" fill={`url(#${uid}-ground)`} />
        </svg>
      );

    case 'treino':
    case 'torre_infinita':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Anéis abissais elípticos inclinados (efeito 3D) */}
          <g fill="none" stroke={accent} opacity="0.3">
            <ellipse cx="600" cy="240" rx="280" ry="72" transform="rotate(-8 600 240)" strokeWidth="2.4" strokeDasharray="20 12" />
            <ellipse cx="600" cy="240" rx="215" ry="52" transform="rotate(9 600 240)" strokeWidth="1.8" strokeDasharray="12 10" stroke={sec} />
          </g>
          {/* Ilhas/rochas flutuantes com profundidade em camadas */}
          <g className="animate-scene-float-3d">
            <polygon points="110,295 215,245 270,310 180,350" fill={far} stroke={rim} strokeOpacity="0.28" strokeWidth="1.6" />
            <polygon points="180,350 270,310 218,378 154,368" fill={near} opacity="0.88" />
          </g>
          <g className="animate-scene-float-3d" style={{ animationDelay: '1.1s' }}>
            <polygon points="940,260 1045,212 1105,280 998,322" fill={far} stroke={rim} strokeOpacity="0.28" strokeWidth="1.6" />
            <polygon points="998,322 1105,280 1056,350 976,342" fill={near} opacity="0.88" />
          </g>
          {/* Silhueta monumental da Torre Infinita com sombras laterais 3D e escadaria espiral */}
          <g stroke={accent} strokeOpacity="0.38" strokeWidth="1.6">
            <path d="M518,600 L536,122 L572,62 L600,20 L628,62 L664,122 L682,600 Z" fill={mid} />
            <path d="M600,20 L628,62 L664,122 L682,600 L600,600 Z" fill={near} opacity="0.45" />
            <rect x="478" y="390" width="244" height="22" rx="2" fill={near} />
            <rect x="498" y="290" width="204" height="18" rx="2" fill={near} />
            <rect x="518" y="195" width="164" height="16" rx="2" fill={near} />
            <path d="M516,492 Q600,455 676,412 M522,388 Q600,348 668,308 M528,288 Q600,252 660,214" fill="none" stroke={sec} strokeOpacity="0.5" strokeWidth="2.5" strokeDasharray="8 6" />
          </g>
          {/* Janelas rúnicas iluminadas */}
          <g fill={sec} opacity="0.78" className="animate-scene-pulse">
            <rect x="593" y="130" width="14" height="32" rx="7" />
            <rect x="592" y="226" width="16" height="36" rx="8" fill={accent} />
            <rect x="590" y="324" width="20" height="40" rx="10" />
            <rect x="588" y="426" width="24" height="48" rx="12" fill={accent} />
          </g>
          {/* Piso em perspectiva 3D */}
          <path d="M0,600 L0,492 Q300,458 600,478 T1200,486 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          <g stroke={accent} strokeOpacity="0.16" strokeWidth="1.2">
            <line x1="600" y1="478" x2="80" y2="600" />
            <line x1="600" y1="478" x2="340" y2="600" />
            <line x1="600" y1="478" x2="860" y2="600" />
            <line x1="600" y1="478" x2="1120" y2="600" />
          </g>
          <line x1="0" y1="490" x2="1200" y2="490" stroke={accent} strokeOpacity="0.28" strokeWidth="1.5" />
        </svg>
      );

    case 'arena_torneio': {
      const crowdBack = Array.from({ length: 28 }, (_, i) => 65 + i * 40);
      const crowdFront = Array.from({ length: 22 }, (_, i) => 85 + i * 49);
      const crowdColors = ['#b91c1c', '#0284c7', '#059669', '#d97706', '#7c3aed', '#e11d48', '#0d9488'];
      const isWild = crowdHype === 'wild';
      const isCheer = crowdHype === 'cheer';
      const isTense = crowdHype === 'tense' || crowdHype === 'gasp';
      const isGasp = crowdHype === 'gasp';
      const spotlightFill = isWild ? '#fde047' : isGasp ? '#fb7185' : isTense ? '#f97316' : isCheer ? '#a7f3d0' : rim;
      const spotlightOpacity = isWild ? '0.32' : isGasp ? '0.24' : isCheer ? '0.22' : isTense ? '0.16' : '0.11';
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Feixes solares volumétricos responsivos do Coliseu */}
          <g
            fill={spotlightFill}
            opacity={spotlightOpacity}
            className={isWild || isGasp ? 'animate-pulse' : ''}
          >
            <polygon points="350,0 520,0 440,600 220,600" />
            <polygon points="680,0 850,0 980,600 760,600" />
            {(isWild || isCheer) && <polygon points="510,0 690,0 760,600 440,600" opacity="0.45" />}
          </g>
          {/* Onda energética na arquibancada em momentos épicos */}
          {isWild && (
            <path
              d="M0,255 Q600,175 1200,255 L1200,450 Q600,385 0,450 Z"
              fill="#fde047"
              opacity="0.12"
              className="animate-pulse"
            />
          )}
          {/* Arquibancada monumental superior com profundidade */}
          <path d="M0,600 L0,235 Q600,162 1200,235 L1200,600 Z" fill={far} stroke={isGasp ? '#fb7185' : rim} strokeOpacity={isWild || isGasp ? '0.45' : '0.28'} strokeWidth="2.2" />
          <path d="M0,295 Q600,226 1200,295 L1200,322 Q600,256 0,322 Z" fill={mid} opacity="0.9" />
          {/* Público animado — Fileira superior */}
          <g>
            {crowdBack.map((x, idx) => {
              const curveY = 278 - Math.sin(((x - 40) / 1120) * Math.PI) * 58;
              const robe = crowdColors[idx % crowdColors.length];
              const raiseArms = isWild || (isCheer && idx % 2 === 0);
              return (
                <g
                  key={`cb-${x}`}
                  className={isWild || isGasp ? 'animate-crowd-wild' : 'animate-crowd-cheer'}
                  style={{
                    animationDelay: `${(idx % 6) * (isWild ? 0.05 : isGasp ? 0.04 : 0.16)}s`,
                    animationDuration: `${isWild ? 0.28 + (idx % 3) * 0.05 : isGasp ? 0.36 + (idx % 2) * 0.08 : isCheer ? 0.56 + (idx % 3) * 0.1 : isTense ? 0.85 + (idx % 3) * 0.15 : 1.2 + (idx % 3) * 0.25}s`
                  }}
                >
                  <circle cx={x} cy={curveY - 9} r="4.8" fill={isGasp ? '#fecdd3' : '#cbd5e1'} opacity="0.78" />
                  <path d={`M${x - 8},${curveY + 12} Q${x},${curveY - 3} ${x + 8},${curveY + 12} Z`} fill={robe} opacity="0.82" />
                  {raiseArms && (
                    <>
                      <line x1={x - 5} y1={curveY + 1} x2={x - 8} y2={curveY - 12} stroke="#fde6d2" strokeWidth="1.8" strokeLinecap="round" />
                      <line x1={x + 5} y1={curveY + 1} x2={x + 8} y2={curveY - 12} stroke="#fde6d2" strokeWidth="1.8" strokeLinecap="round" />
                    </>
                  )}
                  {(isWild ? idx % 2 === 0 : idx % 4 === 0) && (
                    <circle cx={x + 6} cy={curveY - 15} r={isWild ? '2.8' : '2.2'} fill={isGasp ? '#fb7185' : '#fde047'} opacity="0.92" />
                  )}
                </g>
              );
            })}
          </g>
          {/* Arcos clássicos em perspectiva */}
          <g fill={near} opacity="0.86">
            {[110, 230, 350, 470, 590, 710, 830, 950, 1070].map((x) => (
              <path key={x} d={`M${x - 32},434 L${x - 32},342 Q${x},302 ${x + 32},342 L${x + 32},434 Z`} />
            ))}
          </g>
          {/* Público animado — Fileira frontal (mais próximo da arena) */}
          <g>
            {crowdFront.map((x, idx) => {
              const curveY = 440 - Math.sin(((x - 40) / 1120) * Math.PI) * 26;
              const robe = crowdColors[(idx + 2) % crowdColors.length];
              const raiseBoth = isWild || isCheer;
              return (
                <g
                  key={`cf-${x}`}
                  className={isWild || isGasp ? 'animate-crowd-wild' : 'animate-crowd-cheer'}
                  style={{
                    animationDelay: `${((idx + 2) % 5) * (isWild ? 0.04 : isGasp ? 0.04 : 0.16)}s`,
                    animationDuration: `${isWild ? 0.26 + (idx % 4) * 0.04 : isGasp ? 0.34 + (idx % 3) * 0.07 : isCheer ? 0.54 + (idx % 4) * 0.09 : isTense ? 0.8 + (idx % 3) * 0.14 : 1.15 + (idx % 4) * 0.18}s`
                  }}
                >
                  <circle cx={x} cy={curveY - 12} r="6.2" fill={isGasp ? '#fecdd3' : '#fde6d2'} opacity="0.88" />
                  <path d={`M${x - 11},${curveY + 18} Q${x},${curveY - 4} ${x + 11},${curveY + 18} Z`} fill={robe} opacity="0.92" />
                  {(raiseBoth || idx % 3 === 0) && (
                    <line x1={x - 7} y1={curveY + 4} x2={x - 12} y2={isWild ? curveY - 21 : curveY - 16} stroke="#fde6d2" strokeWidth="2.4" strokeLinecap="round" />
                  )}
                  {raiseBoth && (
                    <line x1={x + 7} y1={curveY + 4} x2={x + 12} y2={isWild ? curveY - 21 : curveY - 16} stroke="#fde6d2" strokeWidth="2.4" strokeLinecap="round" />
                  )}
                  {(isWild ? idx % 2 === 0 : isCheer ? idx % 3 === 0 : idx % 5 === 0) && (
                    <circle cx={x - 12} cy={isWild ? curveY - 23 : curveY - 18} r={isWild ? '3.8' : '3'} fill={isGasp ? '#fb7185' : '#fef08a'} opacity="0.96" />
                  )}
                </g>
              );
            })}
          </g>
          {/* Faíscas flutuantes de torcida quando a arena pega fogo */}
          {(isWild || isCheer) && (
            <g className="animate-pulse">
              {[190, 340, 490, 640, 790, 940, 1060].map((fx, i) => (
                <circle
                  key={`spark-${fx}`}
                  cx={fx}
                  cy={isWild ? 220 + (i % 3) * 48 : 290 + (i % 2) * 42}
                  r={isWild ? 3.5 : 2.4}
                  fill={isWild ? '#fef08a' : '#6ee7b7'}
                  opacity="0.75"
                />
              ))}
            </g>
          )}
          {/* Mureta frontal da arena */}
          <path d="M0,455 Q600,418 1200,455 L1200,478 Q600,440 0,478 Z" fill={mid} stroke={accent} strokeOpacity="0.45" strokeWidth="1.8" />
          {/* Estandartes dourados e esmeralda tremulando */}
          <g stroke={near} strokeWidth="4">
            <line x1="170" y1="220" x2="170" y2="444" />
            <line x1="1030" y1="220" x2="1030" y2="444" />
          </g>
          <polygon points="170,224 218,236 202,298 218,340 170,326" fill="#065f46" stroke={accent} strokeWidth="2" className="animate-banner-wave" />
          <polygon points="1030,224 982,236 998,298 982,340 1030,326" fill="#78350f" stroke={accent} strokeWidth="2" className="animate-banner-wave" />
          {/* Braseiros / Tochas de duelo (chamas maiores em clímax) */}
          <g fill={mid} stroke={accent} strokeOpacity="0.55" strokeWidth="1.6">
            <rect x="278" y="395" width="24" height="90" />
            <rect x="898" y="395" width="24" height="90" />
          </g>
          <ellipse cx="290" cy={isWild ? 366 : 382} rx={isWild ? 64 : isCheer ? 54 : 48} ry={isWild ? 48 : isTense ? 38 : 30} fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
          <ellipse cx="910" cy={isWild ? 366 : 382} rx={isWild ? 64 : isCheer ? 54 : 48} ry={isWild ? 48 : isTense ? 38 : 30} fill={`url(#${uid}-fire)`} className="animate-scene-pulse" />
          {/* Piso radial 3D da arena */}
          <path d="M0,600 L0,472 Q600,432 1200,472 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          <g stroke={accent} strokeOpacity="0.22" strokeWidth="1.4">
            <line x1="600" y1="452" x2="120" y2="600" />
            <line x1="600" y1="452" x2="360" y2="600" />
            <line x1="600" y1="452" x2="840" y2="600" />
            <line x1="600" y1="452" x2="1080" y2="600" />
          </g>
          <ellipse cx="600" cy="520" rx="415" ry="38" fill="none" stroke={accent} strokeOpacity="0.4" strokeWidth="2.8" strokeDasharray="16 10" />
          <ellipse cx="600" cy="520" rx="220" ry="20" fill="none" stroke={sec} strokeOpacity="0.32" strokeWidth="1.8" />
          {/* Reflexo dourado das tochas no piso */}
          <ellipse cx="290" cy="524" rx="70" ry="14" fill="#fbbf24" opacity="0.14" className="animate-scene-pulse" />
          <ellipse cx="910" cy="524" rx="70" ry="14" fill="#fbbf24" opacity="0.14" className="animate-scene-pulse" />
        </svg>
      );
    }

    default:
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {defs}
          <rect width="1200" height="600" fill={`url(#${uid}-sky)`} />
          {/* Círculo rúnico de treino */}
          <g fill="none" stroke={accent} opacity="0.28" className="animate-scene-spin">
            <circle cx="600" cy="288" r="192" strokeWidth="2" strokeDasharray="14 10" />
            <circle cx="600" cy="288" r="128" strokeWidth="1.5" />
            <polygon points="600,118 756,374 444,374" strokeWidth="1.2" />
          </g>
          {/* Pilares de lanterna da Academia */}
          <g fill={mid} stroke={accent} strokeOpacity="0.25" strokeWidth="1.4">
            <rect x="148" y="250" width="28" height="240" />
            <rect x="1024" y="250" width="28" height="240" />
          </g>
          <circle cx="162" cy="242" r="24" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          <circle cx="1038" cy="242" r="24" fill={`url(#${uid}-glow)`} className="animate-scene-pulse" />
          <path d="M0,600 L0,478 L1200,478 L1200,600 Z" fill={`url(#${uid}-ground)`} />
          <line x1="0" y1="478" x2="1200" y2="478" stroke={accent} strokeWidth="1.5" opacity="0.32" />
        </svg>
      );
  }
}

function renderEasterEggGlyph(egg: SceneEasterEgg, found: boolean, isDecoy = false) {
  // Decoys e o elemento real não descoberto mantêm exatamente a mesma opacidade discreta
  // para que o jogador descubra pela observação do movimento/reação no cenário.
  const op = !isDecoy && found ? 0.88 : 0.56;
  const stroke = !isDecoy && found ? '#f8fafc' : '#1e293b';

  switch (egg.kind) {
    case 'horn':
      // Pequena trombeta/buzina presa ao arco do Coliseu
      return (
        <g opacity={op}>
          <path
            d="M-11,2 L3,-3 L10,-8 L11,7 L3,3 L-11,5 Z"
            fill={egg.accent}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <ellipse cx="10.5" cy="-0.5" rx="2.1" ry="7.2" fill="#451a03" stroke={egg.accent} strokeWidth="1.2" />
          <path d="M-4,3 C-3,8 3,8 4,3" fill="none" stroke={egg.accent} strokeWidth="1.4" />
          {!isDecoy && found && (
            <g fill="none" stroke="#fde68a" strokeWidth="1.3" strokeLinecap="round" opacity="0.9">
              <path d="M15,-5 C18,-2 18,2 15,5" />
              <path d="M19,-8 C23,-3 23,3 19,8" opacity="0.65" />
            </g>
          )}
        </g>
      );

    case 'flower':
      // Pequena flor silvestre: fechada antes da descoberta, desabrocha ao ser despertada
      return (
        <g opacity={op}>
          <path d="M0,13 Q-1,6 0,1" fill="none" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M0,9 Q-6,7 -7,4 Q-3,5 0,8" fill="#15803d" />
          <path d="M0,8 Q6,6 7,3 Q3,4 0,7" fill="#15803d" />
          {!isDecoy && found ? (
            <g>
              <circle cx="0" cy="-6" r="4.2" fill={egg.accent} />
              <circle cx="5.5" cy="-2" r="4.2" fill={egg.accent} />
              <circle cx="3.5" cy="4" r="4.2" fill={egg.accent} />
              <circle cx="-3.5" cy="4" r="4.2" fill={egg.accent} />
              <circle cx="-5.5" cy="-2" r="4.2" fill={egg.accent} />
              <circle cx="0" cy="-0.5" r="2.8" fill="#fde047" />
            </g>
          ) : (
            <g>
              <path
                d="M0,-8 C4,-5 5,0 0,3 C-5,0 -4,-5 0,-8 Z"
                fill={egg.accent}
                stroke="#064e3b"
                strokeWidth="1"
              />
              <path d="M-3,1 Q0,-3 3,1" fill="none" stroke="#a7f3d0" strokeWidth="0.9" opacity="0.6" />
            </g>
          )}
        </g>
      );

    case 'metal':
      // Pequeno fragmento metálico encravado na rocha; aquece e acende veios ao ser descoberto
      return (
        <g opacity={op}>
          <polygon
            points="-9,7 -6,-7 3,-10 10,-2 6,8 -2,10"
            fill="#475569"
            stroke={!isDecoy && found ? '#bae6fd' : '#1e293b'}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <polygon points="-4,-4 2,-7 6,-1 1,5 -4,3" fill={egg.accent} opacity={!isDecoy && found ? 0.9 : 0.45} />
          <path
            d="M-3,-5 L1,0 L-1,6"
            fill="none"
            stroke={!isDecoy && found ? '#f0f9ff' : '#cbd5e1'}
            strokeWidth={!isDecoy && found ? '1.6' : '0.9'}
            strokeLinecap="round"
          />
        </g>
      );

    case 'bird':
      // Pequeno corvo sombrio pousado; abre as asas ao ser descoberto
      return (
        <g opacity={op}>
          {!isDecoy && found ? (
            <g>
              <path d="M-1,-1 Q-9,-10 -15,-3 Q-8,1 -2,2 Z" fill="#1e1b4b" stroke={egg.accent} strokeWidth="1.1" />
              <path d="M1,-1 Q9,-10 15,-3 Q8,1 2,2 Z" fill="#1e1b4b" stroke={egg.accent} strokeWidth="1.1" />
            </g>
          ) : (
            <path d="M-5,2 Q-9,-3 -3,-4 L4,-2 Q8,3 4,6 Z" fill="#1e1b4b" stroke={egg.accent} strokeWidth="1" />
          )}
          <ellipse cx="0" cy="2" rx="4.5" ry="5.2" fill="#0f172a" stroke={egg.accent} strokeWidth="1" />
          <circle cx="2" cy="-5" r="3" fill="#0f172a" stroke={egg.accent} strokeWidth="1" />
          <polygon points="4.5,-5.5 8,-4.5 4.5,-3.5" fill="#cbd5e1" />
          <circle cx="2.7" cy="-5.4" r="0.9" fill={!isDecoy && found ? '#e9d5ff' : egg.accent} />
        </g>
      );

    case 'leaf':
      // Pequena folha caída; acende nervuras arcanas ao ser tocada 3 vezes
      return (
        <g opacity={op}>
          <path
            d="M-9,7 C-8,-4 0,-10 10,-9 C9,1 3,9 -9,7 Z"
            fill={!isDecoy && found ? egg.accent : '#581c87'}
            stroke={!isDecoy && found ? '#f5d0fe' : '#3b0764'}
            strokeWidth="1.2"
          />
          <path
            d="M-10,8 Q-1,1 8,-7"
            fill="none"
            stroke={!isDecoy && found ? '#fae8ff' : '#a855f7'}
            strokeWidth={found && !isDecoy ? '1.4' : '0.9'}
            strokeLinecap="round"
          />
          {!isDecoy && found && (
            <g stroke="#f5d0fe" strokeWidth="0.9" opacity="0.85">
              <line x1="-3" y1="2" x2="-4" y2="-3" />
              <line x1="1" y1="-1" x2="5" y2="-1" />
              <line x1="-1" y1="0" x2="2" y2="4" />
            </g>
          )}
        </g>
      );

    case 'dove':
      // Pequena ave dourada pousada nos arcos celestiais; ergue as asas ao despertar
      return (
        <g opacity={op}>
          {!isDecoy && found ? (
            <g>
              <path d="M-1,0 Q-10,-11 -14,-2 Q-7,2 -1,2 Z" fill="#fef3c7" stroke={egg.accent} strokeWidth="1.1" />
              <path d="M1,0 Q10,-11 14,-2 Q7,2 1,2 Z" fill="#fef3c7" stroke={egg.accent} strokeWidth="1.1" />
            </g>
          ) : (
            <path d="M-6,1 Q-1,-5 6,0 Q2,5 -5,4 Z" fill="#e2e8f0" stroke={egg.accent} strokeWidth="1" />
          )}
          <ellipse cx="0" cy="2.5" rx="4.4" ry="3.4" fill="#fef9c3" stroke={egg.accent} strokeWidth="1" />
          <circle cx="3.8" cy="-2" r="2.4" fill="#fef9c3" stroke={egg.accent} strokeWidth="1" />
          <polygon points="5.8,-2.3 8.4,-1.6 5.8,-1" fill="#d97706" />
        </g>
      );

    case 'shell':
      // Pequena concha nas ruínas inundadas; entreabre revelando uma pequena pérola ao despertar
      return (
        <g opacity={op}>
          <path
            d="M-9,5 C-10,-4 -4,-9 0,-9 C4,-9 10,-4 9,5 Z"
            fill={egg.accent}
            stroke={!isDecoy && found ? '#cffafe' : '#164e63'}
            strokeWidth="1.2"
          />
          <line x1="0" y1="-8" x2="0" y2="4" stroke="#083344" strokeWidth="0.9" opacity="0.6" />
          <line x1="-4" y1="-6" x2="-3" y2="4" stroke="#083344" strokeWidth="0.9" opacity="0.6" />
          <line x1="4" y1="-6" x2="3" y2="4" stroke="#083344" strokeWidth="0.9" opacity="0.6" />
          {!isDecoy && found && (
            <g>
              <ellipse cx="0" cy="5.5" rx="7.5" ry="2.6" fill="#083344" stroke="#67e8f9" strokeWidth="1" />
              <circle cx="0" cy="4.2" r="2.6" fill="#f0fdfa" />
              <circle cx="-0.8" cy="3.4" r="0.8" fill="#ffffff" />
            </g>
          )}
        </g>
      );

    case 'crest':
    default:
      // Pequeno brasão metálico solto na parede/pedra; endireita e reluz ao ser descoberto
      return (
        <g opacity={op} transform={!isDecoy && found ? 'rotate(0)' : 'rotate(-6)'}>
          <path
            d="M-7,-9 L7,-9 L7,1 C7,6 3,9 0,11 C-3,9 -7,6 -7,1 Z"
            fill="#1e293b"
            stroke={!isDecoy && found ? '#fde68a' : egg.accent}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M0,-5 L0,6 M-4,-1 L4,-1"
            stroke={!isDecoy && found ? '#fef08a' : egg.accent}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      );
  }
}

function renderEasterEggBurst(egg: SceneEasterEgg, pulseKey: number) {
  switch (egg.kind) {
    case 'horn':
      return (
        <g key={pulseKey} className="animate-egg-wave pointer-events-none" fill="none" stroke="#fde68a" strokeLinecap="round">
          <path d="M14,-6 C19,-2 19,2 14,6" strokeWidth="1.8" />
          <path d="M19,-10 C25,-4 25,4 19,10" strokeWidth="1.4" opacity="0.85" />
          <path d="M24,-13 C31,-5 31,5 24,13" strokeWidth="1.1" opacity="0.6" />
        </g>
      );
    case 'flower':
      return (
        <g key={pulseKey} className="animate-egg-burst-up pointer-events-none">
          <circle cx="-8" cy="-8" r="2.2" fill="#86efac" />
          <circle cx="9" cy="-10" r="2.0" fill="#fde047" />
          <circle cx="0" cy="-14" r="2.4" fill={egg.accent} />
        </g>
      );
    case 'metal':
      return (
        <g key={pulseKey} className="animate-egg-burst-up pointer-events-none" stroke="#bae6fd" strokeWidth="1.4" strokeLinecap="round">
          <line x1="-6" y1="-10" x2="-11" y2="-16" />
          <line x1="2" y1="-12" x2="3" y2="-19" />
          <line x1="9" y1="-8" x2="14" y2="-14" />
        </g>
      );
    case 'bird':
    case 'dove':
      return (
        <g key={pulseKey} className="animate-egg-burst-up pointer-events-none">
          <path
            d="M-9,-10 Q-5,-15 0,-11"
            fill="none"
            stroke={egg.kind === 'dove' ? '#fef08a' : '#d8b4fe'}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M9,-9 Q5,-14 1,-10"
            fill="none"
            stroke={egg.kind === 'dove' ? '#fef08a' : '#d8b4fe'}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      );
    case 'leaf':
      return (
        <g key={pulseKey} className="animate-egg-burst-up pointer-events-none">
          <circle cx="-6" cy="-9" r="1.8" fill="#f5d0fe" />
          <circle cx="5" cy="-12" r="2.1" fill="#d8b4fe" />
          <circle cx="10" cy="-5" r="1.5" fill="#fae8ff" />
        </g>
      );
    case 'shell':
      return (
        <g key={pulseKey} className="animate-egg-burst-up pointer-events-none" fill="none" stroke="#a5f3fc" strokeWidth="1.2">
          <circle cx="-5" cy="-10" r="2.2" />
          <circle cx="3" cy="-14" r="1.7" />
          <circle cx="7" cy="-8" r="1.3" />
        </g>
      );
    case 'crest':
    default:
      return (
        <g key={pulseKey} className="animate-egg-burst-up pointer-events-none" stroke="#fef08a" strokeWidth="1.4" strokeLinecap="round">
          <line x1="0" y1="-14" x2="0" y2="-20" />
          <line x1="-10" y1="-9" x2="-15" y2="-13" />
          <line x1="10" y1="-9" x2="15" y2="-13" />
        </g>
      );
  }
}

interface ExpeditionBackdropProps {
  dungeonId?: string | null;
  difficulty?: DungeonDifficulty;
  floorNumber?: number;
  floorName?: string;
  isTrainingMode?: boolean;
  sceneOverride?: ExpeditionSceneKey;
  embedded?: boolean;
  discoveredEasterEggs?: string[];
  onDiscoverEasterEgg?: (eggId: string) => void;
  crowdHype?: 'normal' | 'tense' | 'gasp' | 'cheer' | 'wild';
}

export const ExpeditionBackdrop: React.FC<ExpeditionBackdropProps> = ({
  dungeonId,
  difficulty = 'iniciante',
  floorNumber = 1,
  isTrainingMode = false,
  sceneOverride,
  embedded = false,
  discoveredEasterEggs = [],
  onDiscoverEasterEgg,
  crowdHype = 'normal'
}) => {
  const reactId = useId();
  const uid = reactId.replace(/[^a-zA-Z0-9_-]/g, '');
  const sceneKey = sceneOverride || resolveExpeditionSceneKey(dungeonId, isTrainingMode);
  const pal = EXPEDITION_PALETTES[sceneKey];
  const intensity = DIFFICULTY_INTENSITY[difficulty] || DIFFICULTY_INTENSITY.iniciante;
  const weatherProfile = getFloorWeatherProfile(sceneKey, floorNumber, intensity.fxLevel, dungeonId);
  const sceneEasterEggs = !embedded && onDiscoverEasterEgg ? getEasterEggsForScene(sceneKey) : [];
  const [eggClicks, setEggClicks] = useState<Record<string, number>>({});
  const [shakingEggId, setShakingEggId] = useState<string | null>(null);
  const [activatingEggs, setActivatingEggs] = useState<Record<string, number>>({});
  const eggTimersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    return () => {
      Object.values(eggTimersRef.current).forEach((timerId) => window.clearTimeout(timerId));
      eggTimersRef.current = {};
    };
  }, []);

  const triggerEggActivation = (egg: SceneEasterEgg) => {
    sounds.playEasterEggSfx(egg.kind);
    const nextCount = (activatingEggs[egg.id] || 0) + 1;
    setActivatingEggs((prev) => ({ ...prev, [egg.id]: nextCount }));
    const existing = eggTimersRef.current[egg.id];
    if (existing) window.clearTimeout(existing);
    eggTimersRef.current[egg.id] = window.setTimeout(() => {
      setActivatingEggs((prev) => {
        if (prev[egg.id] !== nextCount) return prev;
        const copy = { ...prev };
        delete copy[egg.id];
        return copy;
      });
      delete eggTimersRef.current[egg.id];
    }, 820);
  };

  return (
    <>
      <div
        aria-hidden="true"
        className={`${embedded ? 'absolute' : 'fixed'} inset-0 z-0 pointer-events-none overflow-hidden select-none`}
      >
        {/* Gradiente atmosférico de horizonte */}
        <div className="absolute inset-0" style={{ background: pal.horizon }} />

        {/* Glow temático escalado pela dificuldade */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ background: pal.glow, opacity: intensity.glowOpacity }}
        />

        {/* Ilustração vetorial multicamadas exclusiva de cada expedição/andar */}
        <div className="absolute inset-0 opacity-95">
          {renderSceneArtwork(sceneKey, pal, intensity.fxLevel, floorNumber, uid, dungeonId, crowdHype)}
          <SceneAmbientDetailsLayer scene={sceneKey} pal={pal} floorNumber={floorNumber} />
        </div>

        {/* Camada de clima e efeitos dinâmicos em Canvas2D */}
        <SceneAtmosphereCanvas profile={weatherProfile} embedded={embedded} />

        {/* Vinheta de profundidade mais intensa em dificuldades maiores */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at center, transparent 36%, rgba(2,6,23,${intensity.vignetteOpacity}) 100%)`
          }}
        />
      </div>

      {/* Seres e objetos cômicos/curiosos interativos no cenário (z-[5], abaixo das cartas/HUD) */}
      <SceneInteractivePropsLayer scene={sceneKey} embedded={embedded} />

      {/* Camada sutil de Easter Eggs clicáveis (abaixo das cartas/HUD em z-10, acima do cenário z-0) */}
      {sceneEasterEggs.length > 0 && onDiscoverEasterEgg && (
        <svg
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMax slice"
          className="fixed inset-0 w-full h-full z-[5] pointer-events-none select-none"
        >
          {sceneEasterEggs.map((egg) => {
            const found = discoveredEasterEggs.includes(egg.id);
            const clicksNeeded = egg.stealthMode === 'multi_click' ? egg.clicksRequired || 3 : 1;
            const currentClicks = eggClicks[egg.id] || 0;
            const activePulseKey = activatingEggs[egg.id] || 0;
            const idleStealthClass =
              egg.stealthMode === 'mimic_sway'
                ? 'animate-egg-sway'
                : egg.stealthMode === 'rare_blink'
                  ? 'animate-egg-blink'
                  : egg.stealthMode === 'subtle_drift'
                    ? 'animate-egg-drift'
                    : '';
            const motionClass =
              activePulseKey > 0
                ? 'animate-egg-activate'
                : shakingEggId === egg.id
                  ? 'animate-egg-seal-shake'
                  : idleStealthClass;

            return (
              <React.Fragment key={egg.id}>
                {/* Elementos irmãos do cenário — permanecem sempre presentes (nunca desaparecem) */}
                {egg.decoys.map((decoy, dIdx) => (
                  <g
                    key={`${egg.id}-decoy-${dIdx}`}
                    transform={`translate(${decoy.x} ${decoy.y})`}
                    aria-hidden="true"
                    className="pointer-events-none"
                  >
                    {renderEasterEggGlyph(egg, false, true)}
                  </g>
                ))}

                {/* Elemento vivo do cenário — sempre ativável com som e reação visual; conquista só na 1ª vez; não altera o cursor */}
                <g transform={`translate(${egg.svgX} ${egg.svgY})`}>
                  <g
                    key={activePulseKey > 0 ? `active-${activePulseKey}` : 'idle'}
                    aria-label={found ? `${egg.name} (descoberto)` : 'Elemento do cenário'}
                    className={`pointer-events-auto cursor-default ${motionClass}`}
                    style={{ cursor: 'default' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!found && clicksNeeded > 1 && currentClicks + 1 < clicksNeeded) {
                        sounds.playEasterEggSfx('rustle');
                        setEggClicks((prev) => ({ ...prev, [egg.id]: currentClicks + 1 }));
                        setShakingEggId(egg.id);
                        window.setTimeout(() => {
                          setShakingEggId((cur) => (cur === egg.id ? null : cur));
                        }, 280);
                        return;
                      }
                      triggerEggActivation(egg);
                      if (!found) {
                        onDiscoverEasterEgg(egg.id);
                      }
                    }}
                  >
                    <circle r="20" fill="transparent" />
                    {renderEasterEggGlyph(egg, found || activePulseKey > 0, false)}
                  </g>
                  {activePulseKey > 0 && renderEasterEggBurst(egg, activePulseKey)}
                </g>
              </React.Fragment>
            );
          })}
        </svg>
      )}
    </>
  );
};

interface ExpeditionLocationPlaqueProps {
  dungeonId?: string | null;
  difficulty?: DungeonDifficulty;
  location?: string;
  floorName?: string;
  floorNumber?: number;
  totalFloors?: number;
  isTrainingMode?: boolean;
  compact?: boolean;
}

/**
 * Placa central integrada ao fluxo da arena (nunca `fixed`), evitando cortes
 * ou colisões com FairiesBar, OpponentCorner, barra lateral ou cartas.
 */
export const ExpeditionLocationPlaque: React.FC<ExpeditionLocationPlaqueProps> = ({
  dungeonId,
  difficulty = 'iniciante',
  location,
  floorName,
  floorNumber,
  totalFloors,
  isTrainingMode = false,
  compact = false
}) => {
  const { language } = useLocale();
  const sceneKey = resolveExpeditionSceneKey(dungeonId, isTrainingMode);
  const pal = EXPEDITION_PALETTES[sceneKey];
  const intensity = DIFFICULTY_INTENSITY[difficulty] || DIFFICULTY_INTENSITY.iniciante;
  const localizedDiff = translateDifficulty(language, difficulty);

  const displayRegion = isTrainingMode
    ? t(language, 'battle.trainingArena')
    : location || translateDimension(language, 'humana');
  const displayFloor = isTrainingMode
    ? t(language, 'battle.scarecrowField')
    : floorName || '';
  const floorMeta =
    !isTrainingMode && floorNumber && totalFloors
      ? `${t(language, 'common.floor')} ${floorNumber}/${totalFloors} • ${localizedDiff}`
      : isTrainingMode
        ? t(language, 'battle.freeMode')
        : localizedDiff || intensity.label;

  return (
    <div
      aria-label={`Local da batalha: ${displayFloor ? `${displayFloor}, ` : ''}${displayRegion}`}
      className={`pointer-events-none select-none w-full max-w-xl mx-auto px-3 flex flex-col items-center justify-center text-center transition-opacity duration-300 ${
        compact ? 'py-0.5' : 'py-1'
      }`}
    >
      <div
        className={`w-full sm:w-auto max-w-full bg-slate-950/38 border-y border-x-0 px-3 sm:px-5 backdrop-blur-[1px] ${
          compact ? 'py-1' : 'py-2'
        }`}
        style={{ borderColor: pal.borderColor }}
      >
        <div className={`ui-label uppercase tracking-wider leading-snug break-words ${pal.textAccent}`}>
          {displayRegion}
        </div>
        {displayFloor && (
          <div className={`${compact ? 'ui-body' : 'ui-subtitle'} text-slate-100/90 leading-snug break-words mt-0.5`}>
            {displayFloor}
          </div>
        )}
        {!compact && (
          <div className="ui-label text-slate-400/90 mt-0.5 tracking-widest">
            {floorMeta}
          </div>
        )}
      </div>
    </div>
  );
};
