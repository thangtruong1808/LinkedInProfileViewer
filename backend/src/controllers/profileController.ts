import type { Request, Response } from 'express';

import { HttpError } from '../errors/HttpError.js';
import { profileService } from '../services/profileService.js';

export async function getProfile(req: Request, res: Response): Promise<void> {
  const url = typeof req.query.url === 'string' ? req.query.url : '';
  if (!url) {
    throw new HttpError(
      400,
      'INVALID_URL',
      'Enter a valid LinkedIn profile URL.',
    );
  }

  const result = await profileService.getProfile(url);
  res.setHeader('X-Cache', result.cache);
  res.status(200).json(result.profile);
}
