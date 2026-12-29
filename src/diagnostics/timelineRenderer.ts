import type { CuePoint, PlayerState } from '../types';
import type { DebuggerDomRefs } from './types';
import { formatTime } from './format';

export function renderTimelineProgress(
  video: HTMLVideoElement,
  refs: DebuggerDomRefs,
  getState: () => PlayerState,
): void {
  const currentTime = video.currentTime;
  const duration = video.duration;
  refs.currentTimeOutput.textContent = `Time: ${formatTime(currentTime)} / ${formatTime(duration)}`;
  refs.progress.style.width =
    Number.isFinite(duration) && duration > 0
      ? `${Math.min(100, (currentTime / duration) * 100)}%`
      : '0%';
  refs.stateOutput.textContent = `State: ${getState()}`;
}

export function renderCueMarkers(
  video: HTMLVideoElement,
  refs: DebuggerDomRefs,
  cues: CuePoint[],
): void {
  refs.markerLayer.replaceChildren();
  const duration = video.duration;
  if (!Number.isFinite(duration) || duration <= 0) return;

  for (const cue of cues) {
    const marker = document.createElement('span');
    const isInteraction = Boolean(cue.payload?.interaction);
    marker.className = isInteraction
      ? 'ivl-debugger-marker ivl-debugger-marker-interaction'
      : 'ivl-debugger-marker ivl-debugger-marker-cue';
    marker.style.left = `${Math.min(100, Math.max(0, (cue.time / duration) * 100))}%`;
    marker.title = [
      cue.label || cue.id,
      `ID: ${cue.id}`,
      `Time: ${formatTime(cue.time)}`,
      cue.subtitleText ? `Subtitle: ${cue.subtitleText}` : '',
      isInteraction ? `Interaction: ${cue.payload?.interaction.type}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    marker.setAttribute('aria-label', marker.title);
    refs.markerLayer.appendChild(marker);
  }
}

export function renderUpcomingCues(
  video: HTMLVideoElement,
  refs: DebuggerDomRefs,
  cues: CuePoint[],
  triggeredCueIds: ReadonlySet<string>,
): void {
  const currentTime = video.currentTime;
  const upcoming = cues
    .filter((cue) => cue.time >= currentTime && !triggeredCueIds.has(cue.id))
    .sort((a, b) => a.time - b.time);

  refs.upcomingList.replaceChildren();

  if (upcoming.length === 0) {
    const empty = document.createElement('li');
    empty.textContent = 'No upcoming cues';
    refs.upcomingList.appendChild(empty);
    return;
  }

  for (const cue of upcoming) {
    const item = document.createElement('li');
    const interaction = cue.payload?.interaction;
    item.textContent = `${formatTime(cue.time)} — ${cue.label || cue.id}${
      interaction ? ` (interaction: ${interaction.type})` : ''
    }`;
    refs.upcomingList.appendChild(item);
  }
}
