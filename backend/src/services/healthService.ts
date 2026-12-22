import type { HealthResponse } from '../types/health.js';

export function getHealth(): HealthResponse {
  return { status: 'ok' };
}
