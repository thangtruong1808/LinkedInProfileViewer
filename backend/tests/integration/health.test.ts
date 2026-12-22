import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../../src/app.js';

describe('GET /api/health', () => {
  it('returns 200 and an ok status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});

describe('GET /', () => {
  it('returns API landing details instead of 404', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      name: 'LinkedIn Profile Viewer API',
      status: 'ok',
      health: '/api/health',
      profiles: '/api/profiles?url=',
    });
  });
});
