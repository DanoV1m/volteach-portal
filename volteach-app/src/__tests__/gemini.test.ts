import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { explainFormula } from '../utils/gemini';

describe('explainFormula (server proxy)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('calls the server-side /api/gemini proxy without client API keys in URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ text: 'הסבר לדוגמה' }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await explainFormula("Ohm's Law", 'V = I * R');
    expect(result).toBe('הסבר לדוגמה');
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/gemini');
    expect(init.method).toBe('POST');
  });

  it('throws NO_KEY when the server reports GEMINI_API_KEY is missing', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'GEMINI_API_KEY is not configured on the server.' }),
    }) as unknown as typeof fetch;

    await expect(explainFormula('RC', '\\tau = RC')).rejects.toThrow('NO_KEY');
  });

  it('throws on unexpected server errors', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Failed to generate explanation.' }),
    }) as unknown as typeof fetch;

    await expect(explainFormula('RC', '\\tau = RC')).rejects.toThrow('Gemini error: 500');
  });
});
