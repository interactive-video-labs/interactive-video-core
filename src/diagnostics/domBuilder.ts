import type { DebuggerDomRefs } from './types';

export function buildDebuggerDom(container: HTMLElement): DebuggerDomRefs {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'ivl-debugger-toggle';
  toggle.textContent = 'Show timeline debugger';
  toggle.setAttribute('aria-expanded', 'false');

  const panel = document.createElement('section');
  panel.className = 'ivl-debugger-panel';
  panel.setAttribute('aria-label', 'Video timeline debugger');
  panel.hidden = true;

  const heading = document.createElement('h2');
  heading.textContent = 'Timeline debugger';

  const status = document.createElement('div');
  status.className = 'ivl-debugger-status';
  const currentTimeOutput = document.createElement('output');
  const stateOutput = document.createElement('output');
  status.append(currentTimeOutput, stateOutput);

  const timeline = document.createElement('div');
  timeline.className = 'ivl-debugger-track';
  timeline.setAttribute('role', 'img');
  timeline.setAttribute('aria-label', 'Video timeline with cue markers');

  const progress = document.createElement('div');
  progress.className = 'ivl-debugger-progress';

  const markerLayer = document.createElement('div');
  markerLayer.className = 'ivl-debugger-markers';
  timeline.append(progress, markerLayer);

  const upcomingHeading = document.createElement('h3');
  upcomingHeading.textContent = 'Upcoming cues';
  const upcomingList = document.createElement('ul');
  upcomingList.className = 'ivl-debugger-upcoming';

  const eventHeading = document.createElement('h3');
  eventHeading.textContent = 'Event log';
  const exportButton = document.createElement('button');
  exportButton.type = 'button';
  exportButton.textContent = 'Export logs';

  const eventList = document.createElement('ol');
  eventList.className = 'ivl-debugger-events';

  panel.append(
    heading,
    status,
    timeline,
    upcomingHeading,
    upcomingList,
    eventHeading,
    exportButton,
    eventList,
  );
  container.append(toggle, panel);

  return {
    toggle,
    panel,
    currentTimeOutput,
    stateOutput,
    timeline,
    markerLayer,
    progress,
    upcomingList,
    exportButton,
    eventList,
  };
}
