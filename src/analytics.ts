import type { AnalyticsCallback, AnalyticsEvent, AnalyticsPayload } from './types';

export type { AnalyticsCallback as AnalyticsHook } from './types';

/**
 * Handles analytics tracking for the player.
 * This class provides a simple interface for tracking events and allows
 * for the registration of custom hooks to process analytics data.
 */
export class Analytics {
  private hooks = new Map<AnalyticsEvent, AnalyticsCallback[]>();

  /**
   * Initializes the Analytics instance.
   * @param options - Optional configuration for the analytics instance.
   */
  constructor(private options: Record<string, unknown> = {}) {
    // you can optionally use options here
    if (this.options.debug) {
      console.log('[Analytics] Initialized with options:', this.options);
    }
  }

  /**
   * Registers a new analytics hook for a specific event.
   * @param event - The event to listen for.
   * @param hook - The function to be called when the event is tracked.
   */
  on(event: AnalyticsEvent, hook: AnalyticsCallback): () => void {
    const hooks = this.hooks.get(event) ?? [];
    hooks.push(hook);
    this.hooks.set(event, hooks);

    return () => {
      const currentHooks = this.hooks.get(event);
      if (!currentHooks) return;

      const hookIndex = currentHooks.indexOf(hook);
      if (hookIndex !== -1) currentHooks.splice(hookIndex, 1);
      if (currentHooks.length === 0) this.hooks.delete(event);
    };
  }

  /**
   * Tracks an event with optional payload.
   * @param event - The event to be tracked.
   * @param payload - Optional data associated with the event.
   */
  track(event: AnalyticsEvent, payload?: AnalyticsPayload) {
    this.hooks.get(event)?.forEach((hook) => hook(event, payload));
  }

  /**
   * Resets the analytics hooks.
   */
  reset() {
    this.hooks.clear();
  }
}
