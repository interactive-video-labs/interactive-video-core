import { describe, expect, it } from 'vitest';
import { mediaSourcesMatch } from '../src/media/mediaSource';

describe('mediaSourcesMatch', () => {
  it('matches equivalent relative and absolute URLs', () => {
    const relativeSource = 'media/video.mp4';
    const absoluteSource = new URL(relativeSource, document.baseURI).href;

    expect(mediaSourcesMatch(relativeSource, absoluteSource)).toBe(true);
  });

  it('matches identical source strings and rejects different invalid URLs', () => {
    expect(mediaSourcesMatch('not a valid URL[', 'not a valid URL[')).toBe(true);
    expect(mediaSourcesMatch('http://[', 'https://[')).toBe(false);
  });
});
