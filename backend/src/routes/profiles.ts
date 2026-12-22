import { Router } from 'express';

import { getProfile } from '../controllers/profileController.js';

export const profilesRouter = Router();

profilesRouter.get('/profiles', getProfile);
