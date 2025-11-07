import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { apiClient } from './apiClient';

describe('apiClient', () => {
  // Save original fetch
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    // Mock fetch
    globalThis.fetch = vi.fn() as any;
  });

  afterEach(() => {
    // Restore original fetch
    globalThis.fetch = originalFetch;
    vi.clearAllMocks();
  });

  describe('saveVariation', () => {
    it('sends correct POST request with payload', async () => {
      const mockResponse = { message: 'Variation saved successfully' };

      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await apiClient.saveVariation('test-id', '.selector { color: red; }', '');

      expect(globalThis.fetch).toHaveBeenCalled();
      const callArgs = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0];
      expect(callArgs[0]).toContain('/umbraco/backoffice/EngageInspector/EngageInspectorApi/Save');
      expect(callArgs[1]).toMatchObject({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          id: 'test-id',
          css: '.selector { color: red; }',
          javascript: ''
        })
      });

      expect(result).toEqual(mockResponse);
    });

    it('throws error on HTTP 400 Bad Request', async () => {
      const errorMessage = 'Invalid payload';

      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: async () => ({ message: errorMessage }),
      } as Response);

      await expect(
        apiClient.saveVariation('test-id', '', '')
      ).rejects.toThrow(errorMessage);
    });

    it('throws error on HTTP 500 Internal Server Error', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => ({ message: 'Server error' }),
      } as Response);

      await expect(
        apiClient.saveVariation('test-id', '.test {}', '')
      ).rejects.toThrow('Server error');
    });

    it('throws network error on fetch failure', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new TypeError('Network error'));

      await expect(
        apiClient.saveVariation('test-id', '.test {}', '')
      ).rejects.toThrow('Network error: Unable to connect to the server');
    });

    it('handles response with no error message', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => { throw new Error('Invalid JSON'); },
      } as unknown as Response);

      await expect(
        apiClient.saveVariation('test-id', '.test {}', '')
      ).rejects.toThrow('HTTP 500');
    });

    it('includes JavaScript in payload when provided', async () => {
      const mockResponse = { message: 'Success' };

      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      await apiClient.saveVariation('test-id', '.selector {}', 'console.log("test");');

      const callArgs = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0][1];
      const body = JSON.parse(callArgs.body);

      expect(body.javascript).toBe('console.log("test");');
    });

    it('handles 200 response without JSON body', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        json: async () => { throw new Error('No JSON body'); },
      } as unknown as Response);

      const result = await apiClient.saveVariation('test-id', '.selector {}', '');

      expect(result).toEqual({ message: 'Changes saved successfully' });
    });
  });
});
