import type { CuePoint } from './cue';

export type InteractionResponse = {
  cueId: string;
  choice: string;
  metadata?: Record<string, unknown>;
};

export type ChoiceVideoSegmentChangeOption = {
  level: string;
  video: string;
};

type BaseInteraction = {
  title?: string;
  description?: string;
  question: string;
};

export type ChoiceInteraction = BaseInteraction & {
  type: 'choice';
  options: string[];
  correctAnswer?: string;
  response?: Record<string, unknown>;
};

export type TextInteraction = BaseInteraction & {
  type: 'text';
  response?: Record<string, unknown>;
};

export type RatingInteraction = BaseInteraction & {
  type: 'rating';
  response?: Record<string, unknown>;
};

export type ChoiceVideoSegmentChangeInteraction = BaseInteraction & {
  type: 'choice-video-segment-change';
  options: ChoiceVideoSegmentChangeOption[];
  response?: Record<string, unknown>;
};

export type InteractionPayload =
  ChoiceInteraction | TextInteraction | RatingInteraction | ChoiceVideoSegmentChangeInteraction;

export type InteractionSegment = {
  id: string;
  cueId: string;
  payload: InteractionPayload;
  triggerTime?: number;
};

export type InteractionHandler = (payload: InteractionPayload, cue: CuePoint) => void;

export type ResponseHandler = (response: unknown, cue: CuePoint) => void;
