export function mediaSourcesMatch(currentSource: string, targetSource: string): boolean {
  if (currentSource === targetSource) return true;
  try {
    return (
      new URL(currentSource, document.baseURI).href === new URL(targetSource, document.baseURI).href
    );
  } catch {
    return false;
  }
}
