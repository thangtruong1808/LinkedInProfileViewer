import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import App from './App';

const profile = {
  profileUrl: 'https://www.linkedin.com/in/jane-doe',
  name: 'Jane Doe',
  headline: 'Staff Software Engineer',
  photoUrl: null,
  location: 'Sydney',
  experience: [
    {
      title: 'Staff Software Engineer',
      company: 'Northwind',
      startDate: '2022-03',
      endDate: null,
      description: null,
    },
  ],
  education: [
    {
      school: 'University of Sydney',
      degree: 'BSc',
      field: null,
      startDate: '2014',
      endDate: '2017',
    },
  ],
  skills: ['TypeScript'],
};

describe('App', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows a profile after a successful lookup', async () => {
    const user = userEvent.setup();
    let resolveFetch: ((value: unknown) => void) | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );

    render(<App />);

    await user.type(
      screen.getByLabelText('LinkedIn profile URL'),
      'https://www.linkedin.com/in/jane-doe',
    );
    await user.click(screen.getByRole('button', { name: 'View profile' }));

    expect(screen.getAllByText('Loading profile...').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: 'Loading profile...' }),
    ).toBeDisabled();

    resolveFetch?.({
      ok: true,
      json: async () => profile,
    });

    expect(
      await screen.findByText('Jane Doe', {
        selector: '[data-slot="card-title"]',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Experience', { selector: '[data-slot="card-title"]' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Education', { selector: '[data-slot="card-title"]' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Skills', { selector: '[data-slot="card-title"]' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Export JSON' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Export PDF' }),
    ).toBeInTheDocument();
  });

  it('shows an invalid URL message without calling the API', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(
      screen.getByLabelText('LinkedIn profile URL'),
      'https://example.com',
    );
    await user.click(screen.getByRole('button', { name: 'View profile' }));

    expect(screen.getByText('Invalid URL')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows a not-found message from the API', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({
          error: { code: 'PROFILE_NOT_FOUND', message: 'Profile not found.' },
        }),
      }),
    );

    render(<App />);

    await user.type(
      screen.getByLabelText('LinkedIn profile URL'),
      'https://www.linkedin.com/in/missing-person',
    );
    await user.click(screen.getByRole('button', { name: 'View profile' }));

    expect(await screen.findByText('Profile not found')).toBeInTheDocument();
    expect(
      screen.getByText(
        'No public profile was found for this LinkedIn URL. Check the link and try again.',
      ),
    ).toBeInTheDocument();
  });

  it('shows a data-source error from the API', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => ({
          error: {
            code: 'DATA_SOURCE_ERROR',
            message: 'The profile data source is unavailable.',
          },
        }),
      }),
    );

    render(<App />);

    await user.type(
      screen.getByLabelText('LinkedIn profile URL'),
      'https://www.linkedin.com/in/source-down',
    );
    await user.click(screen.getByRole('button', { name: 'View profile' }));

    expect(
      await screen.findByText('Could not load profile'),
    ).toBeInTheDocument();
  });

  it('compares two profiles side by side', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo) => {
        const url = String(input);
        const isAlex = url.includes('alex-chen');
        return {
          ok: true,
          json: async () =>
            isAlex
              ? { ...profile, name: 'Alex Chen', profileUrl: url }
              : profile,
        };
      }),
    );

    render(<App />);

    await user.click(
      screen.getByRole('button', { name: 'Compare two profiles' }),
    );
    await user.type(
      screen.getByLabelText('First LinkedIn profile URL'),
      'https://www.linkedin.com/in/jane-doe',
    );
    await user.type(
      screen.getByLabelText('Second LinkedIn profile URL'),
      'https://www.linkedin.com/in/alex-chen',
    );
    await user.click(screen.getByRole('button', { name: 'Compare profiles' }));

    expect(
      await screen.findByText('Jane Doe', {
        selector: '[data-slot="card-title"]',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Alex Chen', { selector: '[data-slot="card-title"]' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export JSON' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Export PDF' })).toBeVisible();
    expect(screen.getAllByRole('button', { name: 'Export JSON' })).toHaveLength(
      1,
    );
    expect(screen.getAllByRole('button', { name: 'Export PDF' })).toHaveLength(
      1,
    );
  });

  it('defaults the theme selector to system', () => {
    render(<App />);

    expect(screen.getByLabelText('Theme')).toHaveValue('system');
  });

  it('shows the LinkedIn logo next to the page title', () => {
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { name: 'LinkedIn Profile Viewer' }),
    ).toBeInTheDocument();
    expect(container.querySelector('h1')?.previousElementSibling?.tagName).toBe(
      'svg',
    );
  });
});
