import { Router } from 'express';
import Settings, { SETTINGS_FIELDS } from '../models/Settings.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res) => {
  res.json(await Settings.getMain());
});

router.put('/', requireAdmin, async (req, res) => {
  const data = Object.fromEntries(
    SETTINGS_FIELDS.filter((k) => req.body?.[k] !== undefined).map((k) => [k, req.body[k]])
  );
  await Settings.getMain();
  const settings = await Settings.findOneAndUpdate({ key: 'main' }, data, {
    new: true,
    runValidators: true,
  });
  res.json(settings);
});

export default router;
