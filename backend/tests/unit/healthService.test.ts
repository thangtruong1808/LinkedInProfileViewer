import { describe, expect, it } from 'vitest';

import { getHealth } from '../../src/services/healthService.js';

describe('getHealth', () => {
  it('returns an ok status', () => {
    expect(getHealth()).toEqual({ status: 'ok' });
  });
});
