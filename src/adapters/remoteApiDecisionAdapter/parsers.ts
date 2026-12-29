import type { Decision, PlaybackProgress } from '../../types';
import { RemoteApiError } from './errors';

export async function parseDecisionHistoryResponse(response: Response): Promise<Decision[]> {
  const payload: unknown = await response.json();
  const history = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object' && 'decisions' in payload
      ? payload.decisions
      : undefined;

  if (!Array.isArray(history)) {
    throw new RemoteApiError(
      'The decision history response must contain a decisions array.',
      undefined,
      response.url,
    );
  }

  return history as Decision[];
}

export async function parsePlaybackProgressResponse(
  response: Response,
): Promise<PlaybackProgress | null> {
  const payload: unknown = await response.json();
  if (payload === null) return null;

  const progress =
    payload && typeof payload === 'object' && 'progress' in payload ? payload.progress : payload;

  if (
    !progress ||
    typeof progress !== 'object' ||
    !('position' in progress) ||
    typeof progress.position !== 'number'
  ) {
    throw new RemoteApiError(
      'The playback progress response must contain a numeric position.',
      undefined,
      response.url,
    );
  }

  return progress as PlaybackProgress;
}
