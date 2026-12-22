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

    expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('Experience')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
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
});
