import type {
  AppLanguage,
  GameplayLocaleData,
  LocalePack,
  NarrativeLocaleData,
  UiLocaleData,
  WorldLocaleData
} from './types';

type ExternalLanguage = Exclude<AppLanguage, 'pt-BR'>;

const localeCache = new Map<AppLanguage, LocalePack>();
const inFlightLoads = new Map<AppLanguage, Promise<LocalePack | null>>();
const injectedFonts = new Set<string>();

const CJK_FONT_URLS: Partial<Record<AppLanguage, string>> = {
  'ja-JP': 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;900&display=swap',
  'zh-TW': 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@500;700;900&display=swap'
};

/**
 * Aplica atributo `lang` no <html> e carrega fontes CJK sob demanda
 * (zero peso no carregamento inicial para usuários de PT/EN/ES).
 */
export function applyDocumentLanguage(lang: AppLanguage): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;

  const fontUrl = CJK_FONT_URLS[lang];
  if (fontUrl && !injectedFonts.has(fontUrl)) {
    injectedFonts.add(fontUrl);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fontUrl;
    link.dataset.cffLocaleFont = lang;
    document.head.appendChild(link);
  }
}

async function importExternalLocale(lang: ExternalLanguage): Promise<LocalePack> {
  let uiMod: { default: UiLocaleData };
  let gameplayMod: { default: GameplayLocaleData };
  let worldMod: { default: WorldLocaleData };
  let narrativeMod: { default: NarrativeLocaleData };

  switch (lang) {
    case 'en-US':
      [uiMod, gameplayMod, worldMod, narrativeMod] = await Promise.all([
        import('./locales/en-US/ui.json'),
        import('./locales/en-US/gameplay.json'),
        import('./locales/en-US/world.json'),
        import('./locales/en-US/narrative.json')
      ]);
      break;
    case 'es-ES':
      [uiMod, gameplayMod, worldMod, narrativeMod] = await Promise.all([
        import('./locales/es-ES/ui.json'),
        import('./locales/es-ES/gameplay.json'),
        import('./locales/es-ES/world.json'),
        import('./locales/es-ES/narrative.json')
      ]);
      break;
    case 'zh-TW':
      [uiMod, gameplayMod, worldMod, narrativeMod] = await Promise.all([
        import('./locales/zh-TW/ui.json'),
        import('./locales/zh-TW/gameplay.json'),
        import('./locales/zh-TW/world.json'),
        import('./locales/zh-TW/narrative.json')
      ]);
      break;
    case 'ja-JP':
      [uiMod, gameplayMod, worldMod, narrativeMod] = await Promise.all([
        import('./locales/ja-JP/ui.json'),
        import('./locales/ja-JP/gameplay.json'),
        import('./locales/ja-JP/world.json'),
        import('./locales/ja-JP/narrative.json')
      ]);
      break;
  }

  return {
    ui: uiMod.default,
    gameplay: gameplayMod.default,
    world: worldMod.default,
    narrative: narrativeMod.default
  };
}

/**
 * Carrega o pacote do idioma sob demanda via Vite code-splitting e guarda em cache.
 * `pt-BR` é nativo inline nos dados do jogo (0 KB extra).
 */
export async function loadLocale(lang: AppLanguage): Promise<LocalePack | null> {
  applyDocumentLanguage(lang);
  if (lang === 'pt-BR') return null;

  const cached = localeCache.get(lang);
  if (cached) return cached;

  const pending = inFlightLoads.get(lang);
  if (pending) return pending;

  const promise = importExternalLocale(lang)
    .then((pack) => {
      localeCache.set(lang, pack);
      inFlightLoads.delete(lang);
      return pack;
    })
    .catch((err) => {
      inFlightLoads.delete(lang);
      console.warn(`[i18n] Falha ao carregar pacote de idioma ${lang}:`, err);
      return null;
    });

  inFlightLoads.set(lang, promise);
  return promise;
}

export function getLoadedLocalePack(lang: AppLanguage): LocalePack | null {
  if (lang === 'pt-BR') return null;
  return localeCache.get(lang) ?? null;
}

export function registerLocalePack(lang: ExternalLanguage, pack: LocalePack): void {
  localeCache.set(lang, pack);
}
