import { I18n } from '../i18n';
import { InMemoryDecisionAdapter } from '../adapters/InMemoryDecisionAdapter';
import { LocalStorageDecisionAdapter } from '../adapters/localStorageDecisionAdapter';
import { SubtitlesManager } from '../media/subtitlesManager';
import { FALLBACK_CSS } from '../style';
import type {
  CuePoint,
  DecisionAdapter,
  HTMLVideoElementWithControlsList,
  PlayerConfig,
} from '../types';

export interface PlayerDomElements {
  targetElement: HTMLElement;
  videoContainer: HTMLElement;
  videoElement: HTMLVideoElementWithControlsList;
  subtitlesElement?: HTMLTrackElement;
  subtitlesManager?: SubtitlesManager;
}

export function createPlayerDom(
  targetId: string,
  config: PlayerConfig,
  onSubtitlesLoaded: (cues?: CuePoint[]) => void,
): PlayerDomElements {
  const targetElement = document.getElementById(targetId);
  if (!targetElement) {
    throw new Error(`Target container with ID "${targetId}" not found.`);
  }

  const videoContainer = document.createElement('div');
  videoContainer.className = 'ivl-player-container';

  const videoElement = document.createElement('video') as HTMLVideoElementWithControlsList;
  videoElement.controls = true;

  let subtitlesElement: HTMLTrackElement | undefined;
  let subtitlesManager: SubtitlesManager | undefined;

  if (config.subtitlesUrl) {
    subtitlesElement = document.createElement('track');
    subtitlesElement.src = config.subtitlesUrl;
    subtitlesElement.kind = 'subtitles';
    subtitlesElement.default = true;
    subtitlesManager = new SubtitlesManager(subtitlesElement, config.cues);
    videoElement.appendChild(subtitlesElement);
    subtitlesManager.onLoad((cues) => {
      onSubtitlesLoaded(cues);
    });
  }

  videoContainer.appendChild(videoElement);
  targetElement.innerHTML = '';
  targetElement.appendChild(videoContainer);

  return {
    targetElement,
    videoContainer,
    videoElement,
    subtitlesElement,
    subtitlesManager,
  };
}

export function injectFallbackCss(): void {
  const style = document.createElement('style');
  style.textContent = FALLBACK_CSS;
  document.head.appendChild(style);
}

export function createI18n(config: PlayerConfig): I18n {
  const i18n = new I18n();
  if (config.translations) {
    for (const [locale, translations] of Object.entries(config.translations)) {
      i18n.load(locale, translations);
    }
  }
  if (config.locale) {
    i18n.setLocale(config.locale);
  }
  return i18n;
}

export function resolveDecisionAdapter(config: PlayerConfig): DecisionAdapter {
  if (config.decisionAdapter) {
    return config.decisionAdapter;
  }
  if (config.decisionAdapterType === 'localStorage') {
    return new LocalStorageDecisionAdapter();
  }
  return new InMemoryDecisionAdapter();
}
