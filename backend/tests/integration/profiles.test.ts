import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { profileCache } from '../../src/cache/createCache.js';
import {
  getFixtureFetchCount,
  resetFixtureFetchCount,
} from '../../src/providers/fixtureProvider.js';
import app from '../../src/app.js';

describe('GET /api/profiles', () => {
  beforeEach(async () => {
    resetFixtureFetchCount();
    await profileCache.clear();
  });

  it('returns a mapped profile for a valid URL', async () => {
    const response = await request(app)
      .get('/api/profiles')
      .query({ url: 'https://www.linkedin.com/in/jane-doe' });

    expect(response.status).toBe(200);
    expect(response.headers['x-cache']).toBe('MISS');
    expect(response.body.name).toBe('Jane Doe');
    expect(response.body.experience.length).toBeGreaterThan(0);
    expect(response.body.education.length).toBeGreaterThan(0);
    expect(response.body.skills.length).toBeGreaterThan(0);
  });

  it('returns 400 for an invalid URL', async () => {
    const response = await request(app)
      .get('/api/profiles')
      .query({ url: 'https://example.com/jane' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_URL');
  });

  it('returns 404 when the profile is not found', async () => {
    const response = await request(app)
      .get('/api/profiles')
      .query({ url: 'https://www.linkedin.com/in/missing-person' });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('PROFILE_NOT_FOUND');
  });

  it('returns 502 when the data source fails', async () => {
    const response = await request(app)
      .get('/api/profiles')
      .query({ url: 'https://www.linkedin.com/in/source-down' });

    expect(response.status).toBe(502);
    expect(response.body.error.code).toBe('DATA_SOURCE_ERROR');
  });

  it('calls the data source once when the same URL is requested twice', async () => {
    const first = await request(app)
      .get('/api/profiles')
      .query({ url: 'https://www.linkedin.com/in/jane-doe' });
    const second = await request(app)
      .get('/api/profiles')
      .query({ url: 'https://www.linkedin.com/in/jane-doe' });

    expect(first.headers['x-cache']).toBe('MISS');
    expect(second.headers['x-cache']).toBe('HIT');
    expect(getFixtureFetchCount()).toBe(1);
  });
});
