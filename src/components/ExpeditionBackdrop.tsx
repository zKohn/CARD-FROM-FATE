import React from 'react';
import { DungeonDifficulty } from '../types';
import {
  DIFFICULTY_INTENSITY,
  EXPEDITION_PALETTES,
  ExpeditionPalette,
  ExpeditionSceneKey,
  getExpeditionShaderTint,
  resolveExpeditionSceneKey
} from '../data/expeditionScenes';

export { getExpeditionShaderTint, resolveExpeditionSceneKey };

function renderSceneArtwork(
  scene: ExpeditionSceneKey,
  pal: ExpeditionPalette,
  fxLevel: 1 | 2 | 3,
  floorNumber: number,
  dungeonId?: string | null
) {
  const far = pal.silhouetteFar;
  const mid = pal.silhouetteMid;
  const near = pal.silhouetteNear;
  const accent = pal.accent;
  const sec = pal.secondaryAccent;

  switch (scene) {
    case 'bosque_espinhos':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Copa distante de árvores retorcidas */}
          <path d="M0,600 L0,295 L48,330 L96,215 L154,320 L228,255 L290,340 L375,285 L445,380 L535,345 L615,390 L705,335 L785,375 L870,270 L945,340 L1020,245 L1095,335 L1155,250 L1200,305 L1200,600 Z" fill={far} opacity="0.78" />
          {/* Acampamento distante de Silas no último andar / fácil */}
          {(floorNumber >= 3 || fxLevel >= 2) && (
            <g opacity="0.7">
              <polygon points="905,438 938,390 972,438" fill={mid} />
              <line x1="938" y1="390" x2="938" y2="438" stroke={sec} strokeWidth="1.5" opacity="0.45" />
              <circle cx="885" cy="432" r="4" fill="#f59e0b" className="animate-scene-pulse" />
            </g>
          )}
          {/* Camada intermediária de troncos */}
          <path d="M0,600 L0,385 Q180,340 360,420 T740,400 T1200,380 L1200,600 Z" fill={mid} opacity="0.82" />
          {/* Vinhas com espinhos curvos nas bordas */}
          <g fill="none" stroke={near} strokeWidth="14" opacity="0.9">
            <path d="M0,40 Q120,165 55,295 Q15,390 120,520" />
            <path d="M1200,50 Q1070,175 1140,305 Q1185,400 1075,525" />
          </g>
          {/* Silhuetas de plantas carnívoras / bulbos venenosos */}
          <g fill={near} opacity="0.92">
            <path d="M110,600 Q118,520 155,475 Q182,455 198,482 Q168,500 150,510 Q142,545 148,600 Z" />
            <path d="M1085,600 Q1075,525 1038,482 Q1010,462 996,490 Q1025,505 1044,515 Q1054,550 1048,600 Z" />
          </g>
          <circle cx="176" cy="472" r="4" fill={sec} opacity="0.65" className="animate-scene-pulse" />
          <circle cx="1018" cy="478" r="4" fill={sec} opacity="0.65" className="animate-scene-pulse" />
          {/* Névoa e esporos venenosos flutuantes */}
          <g className="animate-scene-float">
            <circle cx="190" cy="285" r="3" fill={accent} opacity="0.55" />
            <circle cx="295" cy="220" r="2.2" fill={sec} opacity="0.45" />
            <circle cx="430" cy="315" r="2.5" fill={accent} opacity="0.4" />
            <circle cx="780" cy="275" r="2.8" fill={accent} opacity="0.45" />
            <circle cx="940" cy="210" r="2.4" fill={sec} opacity="0.5" />
            <circle cx="1035" cy="305" r="3" fill={accent} opacity="0.5" />
          </g>
        </svg>
      );

    case 'acampamento_ladroes':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Escarpas rochosas das Colinas da Fenda */}
          <path d="M0,600 L0,280 L110,245 L215,345 L335,280 L465,375 L610,330 L745,380 L875,275 L1005,340 L1120,235 L1200,275 L1200,600 Z" fill={far} opacity="0.82" />
          {/* Torre de vigia de madeira */}
          <g stroke={near} strokeWidth="6" fill="none" opacity="0.85">
            <line x1="168" y1="210" x2="148" y2="490" />
            <line x1="222" y1="210" x2="242" y2="490" />
            <line x1="158" y1="340" x2="232" y2="340" />
          </g>
          <rect x="148" y="192" width="94" height="22" fill={near} opacity="0.9" />
          {/* Colinas médias */}
          <path d="M0,600 L0,415 Q260,355 520,425 T1200,395 L1200,600 Z" fill={mid} opacity="0.88" />
          {/* Tendas pontudas com estandartes */}
          <polygon points="85,535 190,375 295,535" fill={near} opacity="0.94" />
          <polygon points="905,535 1010,370 1115,535" fill={near} opacity="0.94" />
          <line x1="190" y1="350" x2="190" y2="535" stroke={accent} strokeWidth="2" opacity="0.4" />
          <line x1="1010" y1="345" x2="1010" y2="535" stroke={accent} strokeWidth="2" opacity="0.4" />
          {/* Caixotes de cristais de mana azul vazando brilho */}
          <rect x="315" y="492" width="52" height="36" fill={near} stroke={sec} strokeWidth="1.5" strokeOpacity="0.5" />
          <polygon points="326,492 336,468 346,492" fill={sec} opacity="0.55" className="animate-scene-pulse" />
          <polygon points="344,492 356,462 366,492" fill={sec} opacity="0.45" className="animate-scene-pulse" />
          {/* Fogueira e brasas */}
          <ellipse cx="600" cy="508" rx="115" ry="20" fill={accent} opacity="0.2" className="animate-scene-pulse" />
          <g className="animate-scene-float">
            <circle cx="555" cy="405" r="2.2" fill={accent} opacity="0.65" />
            <circle cx="588" cy="350" r="2.8" fill={accent} opacity="0.72" />
            <circle cx="622" cy="388" r="2" fill={accent} opacity="0.6" />
            <circle cx="650" cy="325" r="2.4" fill={accent} opacity="0.65" />
          </g>
        </svg>
      );

    case 'raizes':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Abóbada rochosa da caverna com estalactites */}
          <path d="M0,0 L1200,0 L1200,195 L1120,140 L1065,205 L990,115 L895,180 L790,95 L705,155 L600,68 L495,155 L405,95 L305,180 L215,115 L135,205 L80,140 L0,195 Z" fill={near} opacity="0.82" />
          {/* Fundo da galeria */}
          <path d="M0,600 L0,365 Q280,295 600,375 Q920,295 1200,365 L1200,600 Z" fill={far} opacity="0.72" />
          {/* Raízes gigantes entrelaçadas descendo das paredes */}
          <g fill="none" stroke={near} opacity="0.9">
            <path d="M95,0 Q145,175 78,325 Q45,420 125,570" strokeWidth="26" />
            <path d="M185,0 Q150,130 225,250 Q260,315 210,415" strokeWidth="14" />
            <path d="M1105,0 Q1055,175 1122,325 Q1155,420 1075,570" strokeWidth="26" />
            <path d="M1015,0 Q1050,130 975,250 Q940,315 990,415" strokeWidth="14" />
          </g>
          {/* Veias corrompidas em dificuldades médias/difíceis */}
          {fxLevel >= 2 && (
            <g fill="none" stroke={sec} strokeWidth="2" opacity="0.38" className="animate-scene-pulse">
              <path d="M95,90 Q130,190 88,310" />
              <path d="M1105,90 Q1070,190 1112,310" />
            </g>
          )}
          {/* Solo musgoso e cogumelos bioluminescentes */}
          <path d="M0,600 L0,470 Q320,420 600,485 Q880,420 1200,470 L1200,600 Z" fill={mid} opacity="0.92" />
          {[
            [155, 472, 18], [218, 488, 12], [982, 482, 14], [1048, 466, 20]
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <rect x={cx - 3} y={cy} width="6" height="26" fill={near} />
              <path d={`M ${cx - r},${cy} A ${r},${r * 0.7} 0 0,1 ${cx + r},${cy} Z`} fill={accent} opacity="0.48" className="animate-scene-pulse" />
            </g>
          ))}
          <g className="animate-scene-float">
            <circle cx="290" cy="310" r="2.8" fill={accent} opacity="0.52" />
            <circle cx="465" cy="250" r="2.2" fill={accent} opacity="0.42" />
            <circle cx="745" cy="270" r="2.5" fill={accent} opacity="0.45" />
            <circle cx="910" cy="300" r="3" fill={accent} opacity="0.55" />
          </g>
        </svg>
      );

    case 'cripta':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Arcos monumentais do aqueduto */}
          <path d="M0,600 L0,165 L1200,165 L1200,600 L1085,600 L1085,340 A85,110 0 0,0 915,340 L915,600 L790,600 L790,340 A95,120 0 0,0 600,340 L600,600 L600,340 A95,120 0 0,0 410,340 L410,600 L285,600 L285,340 A85,110 0 0,0 115,340 L115,600 Z" fill={far} opacity="0.68" />
          {/* Comporta de ferro (Eclusa Antiga) no centro-fundo */}
          <g stroke={mid} strokeWidth="6" opacity="0.72">
            <line x1="510" y1="220" x2="510" y2="475" />
            <line x1="555" y1="205" x2="555" y2="475" />
            <line x1="645" y1="205" x2="645" y2="475" />
            <line x1="690" y1="220" x2="690" y2="475" />
            <line x1="465" y1="300" x2="735" y2="300" />
            <line x1="465" y1="390" x2="735" y2="390" />
          </g>
          {/* Filetes d'água escorrendo */}
          <g stroke={accent} strokeWidth="2.5" opacity="0.28" className="animate-scene-pulse">
            <line x1="168" y1="220" x2="168" y2="472" />
            <line x1="1032" y1="220" x2="1032" y2="472" />
          </g>
          {/* Espelho d'água */}
          <rect x="0" y="472" width="1200" height="128" fill={near} opacity="0.78" />
          <line x1="0" y1="472" x2="1200" y2="472" stroke={accent} strokeWidth="2" opacity="0.4" />
          <line x1="145" y1="504" x2="355" y2="504" stroke={sec} strokeWidth="1.5" opacity="0.25" />
          <line x1="845" y1="516" x2="1055" y2="516" stroke={sec} strokeWidth="1.5" opacity="0.25" />
          {/* Centelhas elétricas das enguias no modo médio */}
          {fxLevel >= 2 && (
            <polyline points="560,468 580,446 572,430 598,408" fill="none" stroke={accent} strokeWidth="2" opacity="0.55" className="animate-scene-pulse" />
          )}
        </svg>
      );

    case 'mare':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Feixes de luz subaquática */}
          <g fill={accent} opacity="0.09" className="animate-scene-pulse">
            <polygon points="180,0 295,0 135,600 20,600" />
            <polygon points="535,0 675,0 620,600 470,600" />
            <polygon points="905,0 1020,0 1165,600 1045,600" />
          </g>
          {/* Vórtice abissal central em difícil */}
          {fxLevel >= 2 && (
            <g fill="none" stroke={accent} opacity="0.26" className="animate-scene-spin">
              <ellipse cx="600" cy="260" rx="180" ry="52" strokeWidth="2" strokeDasharray="14 10" />
              <ellipse cx="600" cy="260" rx="115" ry="34" strokeWidth="1.5" />
            </g>
          )}
          {/* Cidade portuária submersa + farol inclinado */}
          <g fill={far} opacity="0.72">
            <polygon points="155,445 190,260 225,260 250,445" />
            <rect x="182" y="232" width="46" height="28" />
            <rect x="285" y="340" width="75" height="125" />
            <polygon points="278,340 322,300 368,340" />
            <rect x="855" y="355" width="82" height="115" />
            <polygon points="848,355 896,310 946,355" />
          </g>
          {/* Corais ramificados e estacas quebradas de docas */}
          <g stroke={mid} strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.88">
            <path d="M90,600 L90,455 M90,515 L55,470 M90,490 L132,452" />
            <path d="M1110,600 L1110,448 M1110,505 L1068,465 M1110,485 L1148,448" />
          </g>
          <path d="M0,600 L0,470 Q240,432 480,478 T960,468 L1200,482 L1200,600 Z" fill={near} opacity="0.86" />
          {/* Bolhas ascendentes */}
          <g fill="none" stroke={sec} strokeWidth="1.5" className="animate-scene-float">
            <circle cx="245" cy="340" r="6" opacity="0.45" />
            <circle cx="310" cy="240" r="4" opacity="0.4" />
            <circle cx="885" cy="320" r="5" opacity="0.45" />
            <circle cx="965" cy="220" r="7" opacity="0.38" />
          </g>
        </svg>
      );

    case 'ravina_ogros':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Colunas prismáticas de basalto */}
          <g fill={far} opacity="0.82">
            <rect x="40" y="180" width="75" height="420" />
            <rect x="115" y="240" width="60" height="360" />
            <rect x="175" y="310" width="68" height="290" />
            <rect x="960" y="300" width="70" height="300" />
            <rect x="1030" y="220" width="65" height="380" />
            <rect x="1095" y="160" width="85" height="440" />
          </g>
          {/* Pedregulhos suspensos no ar (Terraço das Pedras Voadoras) */}
          <g fill={mid} stroke={accent} strokeWidth="1.2" strokeOpacity="0.32" className="animate-scene-float">
            <polygon points="275,205 320,180 355,212 332,248 286,238" />
            <polygon points="845,220 895,195 925,232 898,262 852,248" />
            <polygon points="440,145 468,132 486,154 462,170" />
          </g>
          {/* Silhueta do trono de basalto / forja ao centro */}
          <path d="M0,600 L0,440 L310,475 L465,450 L540,395 L660,395 L735,450 L890,475 L1200,440 L1200,600 Z" fill={near} opacity="0.92" />
          {/* Fissuras de magma petrificado */}
          <g fill="none" stroke={accent} strokeWidth="3" opacity="0.58" className="animate-scene-pulse">
            <polyline points="460,600 505,535 555,552 600,492 645,548 700,525 745,600" />
            <polyline points="595,495 580,455 618,430" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'refugio_costa':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Navios piratas ao horizonte tempestuoso */}
          <g fill={far} opacity="0.72">
            <path d="M295,412 L385,412 L370,432 L308,432 Z" />
            <polygon points="338,410 338,342 375,382" />
            <path d="M830,418 L925,418 L908,438 L845,438 Z" />
            <polygon points="876,416 876,348 838,388" />
          </g>
          {/* Relâmpago distante sobre o mar em difícil */}
          {fxLevel >= 2 && (
            <polyline points="720,0 695,95 730,115 685,235" fill="none" stroke={sec} strokeWidth="2.5" opacity="0.38" className="animate-scene-pulse" />
          )}
          {/* Muralhas e ameias do Forte de Safira */}
          <path d="M0,600 L0,250 L48,250 L48,220 L88,220 L88,250 L128,250 L128,220 L172,220 L172,330 L260,360 L260,600 Z" fill={near} opacity="0.92" />
          <path d="M1200,600 L1200,250 L1152,250 L1152,220 L1112,220 L1112,250 L1072,250 L1072,220 L1028,220 L1028,330 L940,360 L940,600 Z" fill={near} opacity="0.92" />
          {/* Tridente de Safira monumental ao fundo */}
          <g fill="none" stroke={accent} strokeWidth="4" opacity="0.32">
            <line x1="600" y1="165" x2="600" y2="410" />
            <path d="M555,215 L555,270 Q600,300 645,270 L645,215" />
          </g>
          {/* Ondas quebrando na costa */}
          <path d="M0,600 L0,455 Q200,425 400,462 T800,452 T1200,468 L1200,600 Z" fill={mid} opacity="0.86" />
          <path d="M0,492 Q260,468 520,502 T1040,488 L1200,500" fill="none" stroke={sec} strokeWidth="2" opacity="0.35" />
        </svg>
      );

    case 'pinaculo':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Pluma de cinzas / supernova vulcânica */}
          <ellipse cx="600" cy="115" rx={fxLevel >= 3 ? 380 : 250} ry="95" fill={accent} opacity={fxLevel >= 3 ? 0.24 : 0.14} className="animate-scene-pulse" />
          {/* Montanhas Dracônicas + Vulcão */}
          <path d="M0,600 L0,310 L145,380 L285,220 L410,335 L520,160 L600,192 L680,160 L790,335 L915,220 L1055,380 L1200,310 L1200,600 Z" fill={far} opacity="0.86" />
          {/* Rios de lava descendo pelas encostas */}
          <g fill="none" stroke={sec} strokeWidth="4" opacity="0.58" className="animate-scene-pulse">
            <path d="M555,180 Q510,300 450,425 Q410,500 385,600" />
            <path d="M645,180 Q690,300 755,420 Q795,500 825,600" />
          </g>
          {/* Portões Gênesis em obsidiana */}
          <path d="M0,600 L0,430 L185,430 L185,235 L255,165 L270,430 L930,430 L945,165 L1015,235 L1015,430 L1200,430 L1200,600 Z" fill={near} opacity="0.88" />
          {/* Chuva de brasas */}
          <g className="animate-scene-float">
            <circle cx="290" cy="260" r="2.8" fill={sec} opacity="0.7" />
            <circle cx="440" cy="195" r="2.4" fill={accent} opacity="0.65" />
            <circle cx="600" cy="280" r="3.2" fill={sec} opacity="0.72" />
            <circle cx="760" cy="210" r="2.4" fill={accent} opacity="0.65" />
            <circle cx="910" cy="270" r="2.8" fill={sec} opacity="0.68" />
          </g>
        </svg>
      );

    case 'bosque_elfico':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Halo espiritual entre árvores */}
          <circle cx="600" cy="215" r="155" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="8 12" opacity="0.32" className="animate-scene-spin" />
          {/* Troncos esguios prateados com arcos élficos */}
          <g fill={far} opacity="0.8">
            <rect x="65" y="0" width="52" height="600" />
            <rect x="210" y="0" width="38" height="600" />
            <rect x="952" y="0" width="38" height="600" />
            <rect x="1083" y="0" width="52" height="600" />
          </g>
          <path d="M117,225 Q600,35 1083,225" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.28" />
          {/* Círculo de menires élficos com runas acesas */}
          <g fill={mid} stroke={accent} strokeWidth="1.5" strokeOpacity="0.45">
            <polygon points="270,540 282,365 308,350 326,540" />
            <polygon points="874,540 892,350 918,365 930,540" />
          </g>
          {/* Espelhos esmeralda flutuantes */}
          <g className="animate-scene-float" fill={accent} fillOpacity="0.16" stroke={sec} strokeWidth="1.4" strokeOpacity="0.55">
            <polygon points="365,245 385,205 405,245 385,285" />
            <polygon points="795,255 815,215 835,255 815,295" />
          </g>
          <path d="M0,600 L0,490 Q320,445 600,498 Q880,445 1200,490 L1200,600 Z" fill={near} opacity="0.88" />
        </svg>
      );

    case 'fenda_espectros':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Fenda Espiritual irregular rasgando o céu */}
          <polygon points="590,0 612,0 645,145 612,240 638,345 600,445 568,325 588,225 552,135" fill={accent} opacity="0.32" className="animate-scene-pulse" />
          <polyline points="601,0 595,120 614,225 594,325 600,430" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.55" />
          {/* Correntes quebradas (300 anos de prisão de Alban) */}
          <g stroke={sec} strokeWidth="3" strokeDasharray="8 6" fill="none" opacity="0.48">
            <path d="M552,135 Q450,220 390,320" />
            <path d="M645,145 Q750,225 810,325" />
          </g>
          {/* Paredões do Grande Cânion do Norte */}
          <path d="M0,600 L0,210 L135,275 L235,380 L0,460 Z" fill={mid} opacity="0.86" />
          <path d="M1200,600 L1200,205 L1065,275 L965,380 L1200,460 Z" fill={mid} opacity="0.86" />
          {/* Dunas do Deserto Norte */}
          <path d="M0,600 L0,430 Q260,365 520,440 T1040,405 L1200,425 L1200,600 Z" fill={far} opacity="0.88" />
          <path d="M0,600 L0,492 Q340,448 640,508 T1200,480 L1200,600 Z" fill={near} opacity="0.92" />
          {/* Penas / Almas ascendentes */}
          <g className="animate-scene-float" fill={accent} opacity="0.52">
            <ellipse cx="470" cy="300" rx="3" ry="8" transform="rotate(-22 470 300)" />
            <ellipse cx="735" cy="270" rx="3" ry="8" transform="rotate(20 735 270)" />
            <ellipse cx="530" cy="220" rx="2.5" ry="6" transform="rotate(-12 530 220)" />
          </g>
        </svg>
      );

    case 'sepulcro': {
      const isRoExpert = dungeonId === 'dungeon-sepulcro-expert' || fxLevel >= 3;
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Lua Eclipsada (Ryone: anel dourado) / Olho do Apocalipse (Ro: íris violeta) */}
          <circle cx="600" cy="185" r="98" fill={isRoExpert ? accent : sec} opacity="0.2" className="animate-scene-pulse" />
          <circle cx="600" cy="185" r="68" fill={near} stroke={isRoExpert ? accent : sec} strokeWidth="3" opacity="0.85" />
          {isRoExpert && (
            <ellipse cx="600" cy="185" rx="14" ry="42" fill={accent} opacity="0.6" className="animate-scene-pulse" />
          )}
          {/* Silhueta gótica da Capital do Reino */}
          <path d="M0,600 L0,295 L42,295 L68,145 L94,295 L165,295 L195,185 L225,295 L325,355 L420,310 L515,365 L685,365 L780,310 L875,355 L975,295 L1005,185 L1035,295 L1106,295 L1132,145 L1158,295 L1200,295 L1200,600 Z" fill={far} opacity="0.86" />
          {/* Colunas e estandartes rasgados da Sala do Rei Mago */}
          <rect x="62" y="95" width="46" height="505" fill={near} opacity="0.92" />
          <rect x="1092" y="95" width="46" height="505" fill={near} opacity="0.92" />
          <polygon points="108,135 152,135 152,320 130,285 108,335" fill={mid} opacity="0.85" />
          <polygon points="1048,135 1092,135 1092,335 1070,285 1048,320" fill={mid} opacity="0.85" />
          {/* Brasas do cerco à Capital */}
          <g className="animate-scene-float">
            <circle cx="240" cy="320" r="2.2" fill="#f97316" opacity="0.58" />
            <circle cx="400" cy="275" r="2" fill={accent} opacity="0.5" />
            <circle cx="810" cy="265" r="2.4" fill={accent} opacity="0.5" />
            <circle cx="960" cy="325" r="2.6" fill="#f97316" opacity="0.58" />
          </g>
        </svg>
      );
    }

    case 'laboratorio_kairo':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Círculo de transmutação hexagonal girando ao fundo */}
          <g fill="none" stroke={accent} opacity="0.28" className="animate-scene-spin">
            <circle cx="600" cy="275" r="192" strokeWidth="1.8" />
            <circle cx="600" cy="275" r="154" strokeWidth="1.5" strokeDasharray="10 8" />
            <polygon points="600,85 765,370 435,370" strokeWidth="1.5" />
            <polygon points="600,465 765,180 435,180" strokeWidth="1.5" />
          </g>
          {/* Cilindros de contenção de vidro rachados */}
          <g>
            <rect x="85" y="135" width="82" height="365" fill={far} stroke={sec} strokeWidth="2" strokeOpacity="0.45" />
            <rect x="93" y="250" width="66" height="242" fill={sec} opacity="0.14" className="animate-scene-pulse" />
            <polyline points="118,175 135,235 122,290 144,340" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.4" />
            <rect x="1033" y="135" width="82" height="365" fill={far} stroke={sec} strokeWidth="2" strokeOpacity="0.45" />
            <rect x="1041" y="220" width="66" height="272" fill={accent} opacity="0.14" className="animate-scene-pulse" />
            <polyline points="1078,195 1062,250 1074,310" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.4" />
          </g>
          {/* Dutos arcanos no teto e base */}
          <path d="M0,45 Q300,95 600,40 T1200,45" fill="none" stroke={mid} strokeWidth="18" opacity="0.88" />
          <path d="M0,600 L0,492 L1200,492 L1200,600 Z" fill={near} opacity="0.9" />
          <g fill={sec} opacity="0.5" className="animate-scene-float">
            <circle cx="126" cy="330" r="4" />
            <circle cx="138" cy="285" r="3" />
            <circle cx="1074" cy="315" r="4" />
            <circle cx="1062" cy="260" r="3" />
          </g>
        </svg>
      );

    case 'vortice_vazio':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Campo estelar de estrelas mortas */}
          <g fill="#e2e8f0" opacity="0.38">
            <circle cx="145" cy="95" r="1.5" />
            <circle cx="290" cy="145" r="2" />
            <circle cx="435" cy="70" r="1.5" />
            <circle cx="775" cy="82" r="2" />
            <circle cx="920" cy="155" r="1.5" />
            <circle cx="1065" cy="105" r="2" />
          </g>
          {/* Disco de acreção e anéis gravitacionais */}
          <g fill="none" className="animate-scene-spin">
            <ellipse cx="600" cy="245" rx="370" ry="96" stroke={accent} strokeWidth="2.5" opacity="0.34" />
            <ellipse cx="600" cy="245" rx="265" ry="68" stroke={sec} strokeWidth="1.8" strokeDasharray="12 10" opacity="0.36" />
          </g>
          {/* Olho da Singularidade Suprema */}
          <circle cx="600" cy="245" r="96" fill={accent} opacity="0.24" className="animate-scene-pulse" />
          <circle cx="600" cy="245" r="70" fill="#020108" stroke={accent} strokeWidth="2.5" opacity="0.92" />
          {/* Tentáculos de matéria escura nas bordas */}
          <g fill="none" stroke={near} strokeWidth="22" strokeLinecap="round" opacity="0.9">
            <path d="M0,560 Q140,420 95,285 Q65,195 155,140" />
            <path d="M1200,560 Q1060,420 1105,285 Q1135,195 1045,140" />
          </g>
          {/* Plataformas de antimatéria flutuantes */}
          <g fill={mid} stroke={accent} strokeWidth="1.4" strokeOpacity="0.4" className="animate-scene-float">
            <polygon points="180,430 265,412 292,438 205,462" />
            <polygon points="908,438 935,412 1020,430 995,462" />
          </g>
        </svg>
      );

    case 'cupula_celestial':
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          {/* Feixes de luz divina */}
          <g fill={sec} opacity="0.1" className="animate-scene-pulse">
            <polygon points="550,0 650,0 810,600 390,600" />
            <polygon points="290,0 355,0 230,600 120,600" />
            <polygon points="845,0 910,0 1080,600 970,600" />
          </g>
          {/* Anéis concêntricos / roda querubínica */}
          <g fill="none" stroke={accent} opacity="0.38" className="animate-scene-spin">
            <circle cx="600" cy="180" r="152" strokeWidth="2.2" />
            <circle cx="600" cy="180" r="118" strokeWidth="1.5" strokeDasharray="6 8" />
          </g>
          {/* Balança estilizada no alto */}
          <g stroke={sec} strokeWidth="2" fill="none" opacity="0.42">
            <line x1="525" y1="180" x2="675" y2="180" />
            <line x1="600" y1="145" x2="600" y2="215" />
          </g>
          {/* Colunata celestial de mármore dourado */}
          <g fill={far} stroke={accent} strokeWidth="1.2" strokeOpacity="0.3">
            <rect x="65" y="120" width="48" height="480" />
            <rect x="172" y="175" width="34" height="425" />
            <rect x="994" y="175" width="34" height="425" />
            <rect x="1087" y="120" width="48" height="480" />
          </g>
          {/* Escadaria ao Trono Supremo + nuvens luminosas */}
          <path d="M0,600 L0,498 Q260,468 470,505 L470,478 L730,478 L730,505 Q940,468 1200,498 L1200,600 Z" fill={near} opacity="0.88" />
        </svg>
      );

    case 'treino':
    default:
      return (
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="w-full h-full">
          <g fill="none" stroke={accent} opacity="0.22" className="animate-scene-spin">
            <circle cx="600" cy="290" r="185" strokeWidth="1.8" strokeDasharray="12 10" />
            <circle cx="600" cy="290" r="122" strokeWidth="1.4" />
          </g>
          <path d="M0,600 L0,475 L1200,475 L1200,600 Z" fill={far} opacity="0.72" />
        </svg>
      );
  }
}

interface ExpeditionBackdropProps {
  dungeonId?: string | null;
  difficulty?: DungeonDifficulty;
  floorNumber?: number;
  isTrainingMode?: boolean;
}

export const ExpeditionBackdrop: React.FC<ExpeditionBackdropProps> = ({
  dungeonId,
  difficulty = 'iniciante',
  floorNumber = 1,
  isTrainingMode = false
}) => {
  const sceneKey = resolveExpeditionSceneKey(dungeonId, isTrainingMode);
  const pal = EXPEDITION_PALETTES[sceneKey];
  const intensity = DIFFICULTY_INTENSITY[difficulty] || DIFFICULTY_INTENSITY.iniciante;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Gradiente atmosférico de horizonte */}
      <div className="absolute inset-0" style={{ background: pal.horizon }} />

      {/* Glow temático escalado pela dificuldade */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ background: pal.glow, opacity: intensity.glowOpacity }}
      />

      {/* Ilustração vetorial multicamadas exclusiva de cada expedição */}
      <div className="absolute inset-0 opacity-95">
        {renderSceneArtwork(sceneKey, pal, intensity.fxLevel, floorNumber, dungeonId)}
      </div>

      {/* Vinheta de profundidade mais intensa em dificuldades maiores */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at center, transparent 36%, rgba(2,6,23,${intensity.vignetteOpacity}) 100%)`
        }}
      />
    </div>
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
  const sceneKey = resolveExpeditionSceneKey(dungeonId, isTrainingMode);
  const pal = EXPEDITION_PALETTES[sceneKey];
  const intensity = DIFFICULTY_INTENSITY[difficulty] || DIFFICULTY_INTENSITY.iniciante;

  const displayRegion = isTrainingMode
    ? 'Arena de Treino • Espaço Arcano'
    : location || 'Dimensão Humana';
  const displayFloor = isTrainingMode
    ? 'Campo do Espantalho Rúnico'
    : floorName || '';
  const floorMeta =
    !isTrainingMode && floorNumber && totalFloors
      ? `Andar ${floorNumber}/${totalFloors} • ${intensity.label}`
      : isTrainingMode
        ? 'Modo Livre'
        : intensity.label;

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
