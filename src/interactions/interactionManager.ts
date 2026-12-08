import {
  ChoiceInteraction,
  ChoiceVideoSegmentChangeInteraction,
  ChoiceVideoSegmentChangeOption,
  CuePoint as Cue,
  Decision,
  DecisionAdapter,
  TextInteraction,
  InteractionPayload,
  RatingInteraction,
  InteractionHandler,
  ResponseHandler,
} from '../types';
import { I18n } from '../i18n';

export class InteractionManager {
  private onPromptCallback?: InteractionHandler;
  private onResponseCallback?: ResponseHandler;
  private onDecisionSubmittedCallback?: (decision: Decision) => void;
  private container: HTMLElement;
  private interactionDiv: HTMLElement | null = null;
  private interactionStore: Map<number, Cue>;
  private i18n: I18n;
  private decisionAdapter: DecisionAdapter;

  constructor(container: HTMLElement, i18n: I18n, decisionAdapter: DecisionAdapter) {
    this.container = container;
    this.i18n = i18n;
    this.decisionAdapter = decisionAdapter;
    this.interactionStore = new Map();
  }

  public loadInteractions(interactions: Cue[]) {
    interactions.forEach((cue) => {
      if (cue.time != null && cue.payload?.interaction) {
        this.interactionStore.set(cue.time, cue);
      }
    });
  }

  public onPrompt(handler: InteractionHandler) {
    this.onPromptCallback = handler;
  }

  public onResponse(handler: ResponseHandler) {
    this.onResponseCallback = handler;
  }

  public onDecisionSubmitted(handler: (decision: Decision) => void) {
    this.onDecisionSubmittedCallback = handler;
  }

  public handleInteractionCue(cue: Cue) {
    const payload = cue.payload?.interaction;
    if (payload) {
      this.onPromptCallback?.(payload, cue);
      this.renderInteraction(payload, cue);
    }
  }

  private renderInteraction(payload: InteractionPayload, cue: Cue) {
    this.clearInteractions();
    this.interactionDiv = document.createElement('div');
    this.interactionDiv.className = 'ivl-interaction-overlay';

    if (payload.title) {
      const title = document.createElement('h3');
      title.textContent = this.i18n.translate(payload.title);
      this.interactionDiv.appendChild(title);
    }

    if (payload.description) {
      const desc = document.createElement('p');
      desc.textContent = this.i18n.translate(payload.description);
      this.interactionDiv.appendChild(desc);
    }

    switch (payload.type) {
      case 'choice':
        this.renderChoiceInteraction(payload, cue);
        break;
      case 'text':
        this.renderTextInteraction(payload, cue);
        break;
      case 'rating':
        this.renderRatingInteraction(payload, cue);
        break;
      case 'choice-video-segment-change':
        this.renderChoiceVideoSegmentChangeInteraction(payload, cue);
        break;
      default:
        this.renderDefaultInteraction(payload, cue);
    }

    this.container.appendChild(this.interactionDiv);
  }

  private renderRatingInteraction(payload: RatingInteraction, cue: Cue): void {
    if (!this.interactionDiv) return;

    const question = document.createElement('p');
    question.textContent = this.i18n.translate(payload.question);
    this.interactionDiv.appendChild(question);

    const ratingContainer = document.createElement('div');
    ratingContainer.className = 'ivl-rating-container';

    for (let i = 1; i <= 5; i++) {
      const button = document.createElement('button');
      button.className = 'ivl-rating-button';
      button.dataset.response = String(i);
      button.textContent = `${i} ★`;
      this.addButtonResponseHandler(button, cue, () => button.dataset.response);
      ratingContainer.appendChild(button);
    }

    this.interactionDiv.appendChild(ratingContainer);
  }

  private renderChoiceInteraction(payload: ChoiceInteraction, cue: Cue) {
    if (!this.interactionDiv) return;

    const question = document.createElement('p');
    question.textContent = this.i18n.translate(payload.question);
    this.interactionDiv.appendChild(question);

    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'ivl-choice-buttons';

    payload.options.forEach((option) => {
      const button = document.createElement('button');
      button.className = 'ivl-choice-button';
      button.dataset.response = option;
      button.textContent = this.i18n.translate(option);
      this.addButtonResponseHandler(button, cue, () => button.dataset.response);
      buttonContainer.appendChild(button);
    });

    this.interactionDiv.appendChild(buttonContainer);
  }

  private renderChoiceVideoSegmentChangeInteraction(
    payload: ChoiceVideoSegmentChangeInteraction,
    cue: Cue,
  ) {
    if (!this.interactionDiv) return;

    const question = document.createElement('p');
    question.textContent = this.i18n.translate(payload.question);
    this.interactionDiv.appendChild(question);

    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'ivl-choice-buttons';

    payload.options.forEach((option: ChoiceVideoSegmentChangeOption) => {
      const button = document.createElement('button');
      button.className = 'ivl-choice-button';
      button.dataset.response = option.video;
      button.textContent = this.i18n.translate(option.level);
      this.addButtonResponseHandler(button, cue, () => button.dataset.response);
      buttonContainer.appendChild(button);
    });

    this.interactionDiv.appendChild(buttonContainer);
  }

  private renderTextInteraction(payload: TextInteraction, cue: Cue) {
    if (!this.interactionDiv) return;

    const question = document.createElement('p');
    question.textContent = this.i18n.translate(payload.question);
    this.interactionDiv.appendChild(question);

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = this.i18n.translate('Enter your response');
    this.interactionDiv.appendChild(input);

    const button = document.createElement('button');
    button.textContent = this.i18n.translate('Submit');
    this.interactionDiv.appendChild(button);
    this.addButtonResponseHandler(button, cue, () => input.value);
  }

  private renderDefaultInteraction(payload: InteractionPayload, cue: Cue) {
    if (!this.interactionDiv) return;

    const question = document.createElement('p');
    question.textContent = this.i18n.translate(payload.question);
    this.interactionDiv.appendChild(question);

    const button = document.createElement('button');
    button.textContent = this.i18n.translate('Respond');
    this.interactionDiv.appendChild(button);
    this.addButtonResponseHandler(button, cue, () => 'User responded!');
  }

  private addButtonResponseHandler(
    button: HTMLButtonElement,
    cue: Cue,
    getResponse: () => string | undefined,
  ): void {
    button.addEventListener('click', () => {
      const response = getResponse();
      if (response === undefined) return;

      this.handleUserResponse(response, cue);
      this.clearInteractions();
    });
  }

  private clearInteractions() {
    this.interactionDiv?.remove();
    this.interactionDiv = null;
  }

  public handleUserResponse(response: string, cue: Cue) {
    const payload = cue.payload?.interaction;

    if (!this.onResponseCallback) return;

    const decision: Decision = {
      cueId: cue.id,
      choice: response,
      timestamp: Date.now(),
      metadata: { interactionType: payload?.type },
    };
    this.onDecisionSubmittedCallback?.(decision);

    void (async () => {
      try {
        await this.decisionAdapter.saveDecision(decision);
      } catch (error) {
        console.error('Failed to save interaction decision:', error);
      }
    })();

    if (payload?.type === 'choice-video-segment-change') {
      this.onResponseCallback({ nextSegment: response }, cue);
    } else {
      const mappedResponse = payload?.response?.[response];
      this.onResponseCallback(mappedResponse || response, cue);
    }
  }

  public destroy() {
    this.onPromptCallback = undefined;
    this.onResponseCallback = undefined;
    this.onDecisionSubmittedCallback = undefined;
    this.clearInteractions();
    this.interactionStore.clear();
  }
}
