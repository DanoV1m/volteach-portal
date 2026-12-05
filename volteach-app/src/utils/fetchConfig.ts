/**
 * Client-side remote secret fetching is intentionally disabled.
 * AI requests are routed through the server-side /api/gemini proxy so
 * API keys are never exposed to browser clients.
 */
export async function loadRemoteConfig(): Promise<void> {
  return Promise.resolve();
}
