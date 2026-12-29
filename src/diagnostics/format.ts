import type { DebugEventType } from '../types';

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '--:--';
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

export function formatResponseValue(response: unknown): string {
  return typeof response === 'string' ? response : (JSON.stringify(response) ?? String(response));
}

export function formatDebugEventLine(
  playbackTime: number,
  type: DebugEventType,
  details: Record<string, string>,
): string {
  const detailText = Object.entries(details)
    .map(([key, value]) => `${key}=${value}`)
    .join(', ');
  return `${formatTime(playbackTime)} — ${type}: ${detailText}`;
}
