export class ProviderError extends Error {
  status: number;
  retryable: boolean;
  started: boolean;

  constructor(message: string, status = 500, retryable = true, started = false) {
    super(message);
    this.status = status;
    this.retryable = retryable;
    this.started = started;
  }
}

export function classifyStatus(status: number) {
  if (status === 401 || status === 403 || status === 400 || status === 404) {
    return { retryable: false };
  }
  if ([408, 409, 429, 500, 502, 503, 504].includes(status)) {
    return { retryable: true };
  }
  return { retryable: status >= 500 };
}
