import type { CuePoint, DebugEventType, PlayerState } from '../types';
import { buildDebuggerDom } from './domBuilder';
import { formatDebugEventLine, formatResponseValue } from './format';
import { downloadDebugLogs, serializeDebugLogs } from './logExporter';
import { renderCueMarkers, renderTimelineProgress, renderUpcomingCues } from './timelineRenderer';
import type { DebugEventRecord, DebuggerDomRefs } from './types';

/**
 * Renders an opt-in timeline and event log for inspecting player behavior.
 */
export class TimelineDebugger {
  private video: HTMLVideoElement;
  private cues: CuePoint[];
  private getState: () => PlayerState;
  private refs: DebuggerDomRefs;
  private events: DebugEventRecord[] = [];
  private triggeredCueIds = new Set<string>();

  constructor(
    video: HTMLVideoElement,
    container: HTMLElement,
    cues: CuePoint[],
    getState: () => PlayerState,
  ) {
    this.video = video;
    this.cues = cues;
    this.getState = getState;
    this.refs = buildDebuggerDom(container);

    this.refs.toggle.addEventListener('click', this.togglePanel);
    this.refs.exportButton.addEventListener('click', this.handleExportClick);
    this.video.addEventListener('timeupdate', this.updateTimeline);
    this.video.addEventListener('durationchange', this.renderMarkers);
    this.video.addEventListener('loadedmetadata', this.renderMarkers);

    this.updateTimeline();
    this.renderMarkers();
  }

  public setCues(cues: CuePoint[]): void {
    this.cues = cues;
    this.triggeredCueIds.clear();
    this.renderMarkers();
    renderUpcomingCues(this.video, this.refs, this.cues, this.triggeredCueIds);
  }

  public recordCue(cue: CuePoint): void {
    this.triggeredCueIds.add(cue.id);
    this.record('cue', { cueId: cue.id, label: cue.label || cue.id });
    if (cue.payload?.interaction) {
      this.record('interaction', {
        cueId: cue.id,
        interactionType: cue.payload.interaction.type,
      });
    }
    renderUpcomingCues(this.video, this.refs, this.cues, this.triggeredCueIds);
  }

  public recordState(from: PlayerState, to: PlayerState): void {
    this.refs.stateOutput.textContent = `State: ${to}`;
    this.record('state', { from, to });
  }

  public recordInteractionResponse(cueId: string, response: unknown): void {
    this.record('interaction', {
      cueId,
      phase: 'response',
      response: formatResponseValue(response),
    });
  }

  public recordSegment(from: string, to: string): void {
    this.record('segment', { from, to });
  }

  public recordPlaybackEvent(event: string): void {
    this.record('playback', { event });
  }

  public exportLogs(): string {
    return serializeDebugLogs(this.events);
  }

  public destroy(): void {
    this.video.removeEventListener('timeupdate', this.updateTimeline);
    this.video.removeEventListener('durationchange', this.renderMarkers);
    this.video.removeEventListener('loadedmetadata', this.renderMarkers);
    this.refs.toggle.removeEventListener('click', this.togglePanel);
    this.refs.exportButton.removeEventListener('click', this.handleExportClick);
    this.refs.toggle.remove();
    this.refs.panel.remove();
  }

  private togglePanel = (): void => {
    this.refs.panel.hidden = !this.refs.panel.hidden;
    this.refs.toggle.setAttribute('aria-expanded', String(!this.refs.panel.hidden));
    this.refs.toggle.textContent = this.refs.panel.hidden
      ? 'Show timeline debugger'
      : 'Hide timeline debugger';
  };

  private updateTimeline = (): void => {
    renderTimelineProgress(this.video, this.refs, this.getState);
    renderUpcomingCues(this.video, this.refs, this.cues, this.triggeredCueIds);
  };

  private renderMarkers = (): void => {
    renderCueMarkers(this.video, this.refs, this.cues);
  };

  private handleExportClick = (): void => {
    downloadDebugLogs(this.events);
  };

  private record(type: DebugEventType, details: Record<string, string>): void {
    const event: DebugEventRecord = {
      type,
      playbackTime: this.video.currentTime,
      timestamp: Date.now(),
      details,
    };
    this.events.push(event);

    const item = document.createElement('li');
    item.textContent = formatDebugEventLine(event.playbackTime, type, details);
    this.refs.eventList.appendChild(item);
  }
}
