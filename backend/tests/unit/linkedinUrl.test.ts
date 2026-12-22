import { describe, expect, it } from 'vitest';

import { parseLinkedInProfileUrl } from '../../src/utils/linkedinUrl.js';

describe('parseLinkedInProfileUrl', () => {
  it('accepts common LinkedIn profile URL variants', () => {
    expect(
      parseLinkedInProfileUrl('https://www.linkedin.com/in/jane-doe/'),
    ).toEqual({
      slug: 'jane-doe',
      canonicalUrl: 'https://www.linkedin.com/in/jane-doe',
    });
    expect(parseLinkedInProfileUrl('linkedin.com/in/jane-doe')).toEqual({
      slug: 'jane-doe',
      canonicalUrl: 'https://www.linkedin.com/in/jane-doe',
    });
    expect(
      parseLinkedInProfileUrl('https://vn.linkedin.com/in/jane-doe'),
    ).toEqual({
      slug: 'jane-doe',
      canonicalUrl: 'https://www.linkedin.com/in/jane-doe',
    });
  });

  it('rejects non-profile LinkedIn URLs', () => {
    expect(
      parseLinkedInProfileUrl('https://www.linkedin.com/company/acme'),
    ).toBeNull();
    expect(
      parseLinkedInProfileUrl('https://example.com/in/jane-doe'),
    ).toBeNull();
    expect(parseLinkedInProfileUrl('not a url')).toBeNull();
  });
});
