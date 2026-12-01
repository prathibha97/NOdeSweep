export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/backend${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers:
        body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
  } catch {
    throw new ApiError(
      'Could not reach NodeSweep. Check that the API is running, then refresh before retrying an action.',
    );
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data
        ? (data as { message: unknown }).message
        : null;
    throw new ApiError(
      Array.isArray(message)
        ? message.join('. ')
        : typeof message === 'string'
          ? message
          : 'The API is unavailable. Check the API terminal and try refreshing.',
      response.status,
    );
  }
  if (data === null)
    throw new ApiError('The API returned an unexpected response.');
  return data as T;
}
