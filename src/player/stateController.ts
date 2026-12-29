import type { TimelineDebugger } from '../diagnostics/timelineDebugger';
import type { StateMachine } from '../stateMachine';
import type { PlayerState } from '../types';

const ALLOWED_TRANSITIONS: Record<PlayerState, PlayerState[]> = {
  idle: ['playing', 'waitingForInteraction', 'ended', 'error'],
  playing: ['idle', 'waitingForInteraction', 'ended', 'error'],
  waitingForInteraction: ['idle', 'playing', 'ended', 'error'],
  ended: ['idle', 'playing', 'error'],
  error: ['idle', 'playing'],
};

export function configureStateTransitions(stateMachine: StateMachine): void {
  for (const [from, destinations] of Object.entries(ALLOWED_TRANSITIONS) as [
    PlayerState,
    PlayerState[],
  ][]) {
    for (const to of destinations) {
      stateMachine.addTransition({ from, to });
    }
  }
}

export function transitionPlayerState(
  stateMachine: StateMachine,
  nextState: PlayerState,
  timelineDebugger?: TimelineDebugger,
): void {
  const previousState = stateMachine.getState();
  if (previousState === nextState) return;
  if (stateMachine.transitionTo(nextState)) {
    timelineDebugger?.recordState(previousState, nextState);
  }
}
