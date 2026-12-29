export class RemoteApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly url?: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'RemoteApiError';
  }
}
