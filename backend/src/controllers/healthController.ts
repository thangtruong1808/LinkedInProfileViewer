import type { Request, Response } from 'express';

import { getHealth } from '../services/healthService.js';

export function getHealthStatus(_req: Request, res: Response): void {
  res.status(200).json(getHealth());
}
