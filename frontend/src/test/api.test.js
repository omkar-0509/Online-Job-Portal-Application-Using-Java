import { describe, expect, it } from 'vitest';
import api, { normalizeApiErrorAsync, TOKEN_STORAGE_KEY } from '../services/api';

describe('Axios api client & error normalization', () => {
  it('attaches Bearer token and strips Content-Type for FormData', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'test-jwt-token');
    const handler = api.interceptors.request.handlers[0].fulfilled;

    const jsonConfig = handler({ headers: {}, data: { hello: 'world' } });
    expect(jsonConfig.headers.Authorization).toBe('Bearer test-jwt-token');

    const formData = new FormData();
    formData.append('title', 'My CV');
    const multipartConfig = handler({
      headers: { 'Content-Type': 'application/json' },
      data: formData,
    });
    expect(multipartConfig.headers['Content-Type']).toBeUndefined();
    expect(multipartConfig.headers.Authorization).toBe('Bearer test-jwt-token');
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  });

  it('normalizes network, status, and Blob errors cleanly', async () => {
    const netErr = await normalizeApiErrorAsync({ message: 'Network Error' });
    expect(netErr.status).toBe(0);
    expect(netErr.message).toContain('Unable to reach the backend server');

    const conflictErr = await normalizeApiErrorAsync({
      response: {
        status: 409,
        data: { message: 'An account with this email already exists' },
      },
    });
    expect(conflictErr.status).toBe(409);
    expect(conflictErr.message).toContain('already exists');

    const payloadTooLarge = await normalizeApiErrorAsync({
      response: { status: 413, data: {} },
    });
    expect(payloadTooLarge.status).toBe(413);
    expect(payloadTooLarge.message).toContain('5 MB');

    const blobErr = await normalizeApiErrorAsync({
      response: {
        status: 404,
        data: new Blob([JSON.stringify({ message: 'Resume not found' })], { type: 'application/json' }),
      },
    });
    expect(blobErr.status).toBe(404);
    expect(blobErr.message).toBe('Resume not found');
  });
});
