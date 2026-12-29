import type { DebugEvent, DebugEventType } from '../types';

export interface DebuggerDomRefs {
  toggle: HTMLButtonElement;
  panel: HTMLElement;
  currentTimeOutput: HTMLOutputElement;
  stateOutput: HTMLOutputElement;
  timeline: HTMLElement;
  markerLayer: HTMLElement;
  progress: HTMLElement;
  upcomingList: HTMLUListElement;
  exportButton: HTMLButtonElement;
  eventList: HTMLOListElement;
}

export interface DebugEventRecord extends DebugEvent {
  type: DebugEventType;
  playbackTime: number;
  timestamp: number;
  details: Record<string, string>;
}
