import { afterEach, describe, expect, it, vi } from 'vitest';

import { downloadProfilesJson, exportProfilePdf } from './exportProfile';

const profile = {
  profileUrl: 'https://www.linkedin.com/in/jane-doe',
  name: 'Jane Doe',
  headline: 'Staff Software Engineer',
  photoUrl: null,
  location: 'Sydney',
  experience: [],
  education: [],
  skills: ['TypeScript'],
};

describe('exportProfile', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('downloads the profile as JSON', () => {
    const createObjectURL = vi.fn(() => 'blob:profile');
    const revokeObjectURL = vi.fn();
    const click = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    vi.spyOn(document, 'createElement').mockReturnValue({
      click,
      href: '',
      download: '',
    } as unknown as HTMLAnchorElement);

    downloadProfilesJson([profile]);

    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:profile');
  });

  it('opens the print dialog for PDF export', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});

    exportProfilePdf();

    expect(print).toHaveBeenCalled();
  });
});
