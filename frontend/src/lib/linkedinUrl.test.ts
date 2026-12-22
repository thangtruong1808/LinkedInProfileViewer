import { describe, expect, it } from 'vitest';

import { isLinkedInProfileUrl } from './linkedinUrl';

describe('isLinkedInProfileUrl', () => {
  it('accepts LinkedIn profile URLs', () => {
    expect(isLinkedInProfileUrl('https://www.linkedin.com/in/jane-doe')).toBe(
      true,
    );
    expect(isLinkedInProfileUrl('https://vn.linkedin.com/in/jane-doe')).toBe(
      true,
    );
  });

  it('rejects invalid URLs', () => {
    expect(isLinkedInProfileUrl('https://www.linkedin.com/company/acme')).toBe(
      false,
    );
  });
});
