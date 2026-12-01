import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => vi.unstubAllGlobals());
describe('API boundary', () => {
  it('shows validation messages from the API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: ['path must be absolute', 'target missing'],
          }),
          { status: 400 },
        ),
      ),
    );
    await expect(api('/projects', {})).rejects.toThrow(
      'path must be absolute. target missing',
    );
  });
  it('handles a non-JSON proxy failure without exposing HTML', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response('<html>Bad gateway</html>', { status: 502 }),
        ),
    );
    await expect(api('/projects')).rejects.toThrow('API is unavailable');
  });
  it('does not retry a mutation after a network failure', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetch);
    await expect(api('/cleanup/jobs', { dryRun: false })).rejects.toThrow(
      'refresh before retrying',
    );
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
