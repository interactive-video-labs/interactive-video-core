import { Decision, DecisionAdapter } from '../types';

/**
 * The LocalStorageDecisionAdapter class implements the DecisionAdapter interface
 * and uses local storage to store decisions.
 */
export class LocalStorageDecisionAdapter implements DecisionAdapter {
  private static readonly STORAGE_KEY = 'ivl_decision_history';

  /**
   * Saves a decision to the local storage.
   * @param decision - The decision to save.
   */
  async saveDecision(decision: Decision): Promise<void> {
    try {
      const history = await this.getDecisionHistory();
      history.push(decision);
      localStorage.setItem(LocalStorageDecisionAdapter.STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Failed to save decision to localStorage:', error);
      throw new Error('Decision storage failed', { cause: error });
    }
  }

  /**
   * Retrieves the decision history from local storage.
   * @returns A promise that resolves to an array of decisions.
   */
  async getDecisionHistory(): Promise<Decision[]> {
    try {
      const storedHistory = localStorage.getItem(LocalStorageDecisionAdapter.STORAGE_KEY);
      if (!storedHistory) return [];

      const history: unknown = JSON.parse(storedHistory);
      if (!Array.isArray(history)) {
        throw new TypeError('Stored decision history must be an array.');
      }
      return history as Decision[];
    } catch (error) {
      console.error('Failed to get decision history from localStorage:', error);
      throw new Error('Decision retrieval failed', { cause: error });
    }
  }

  /**
   * Clears the decision history in local storage.
   */
  async clearDecisionHistory(): Promise<void> {
    try {
      localStorage.removeItem(LocalStorageDecisionAdapter.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear decision history from localStorage:', error);
      throw new Error('Failed to clear decision history', { cause: error });
    }
  }
}
