import type { DebugEventRecord } from './types';

export function serializeDebugLogs(events: readonly DebugEventRecord[]): string {
  return JSON.stringify(events, null, 2);
}

export function downloadDebugLogs(
  events: readonly DebugEventRecord[],
  filename = 'ivl-timeline-debugger.json',
): void {
  const blob = new Blob([serializeDebugLogs(events)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
