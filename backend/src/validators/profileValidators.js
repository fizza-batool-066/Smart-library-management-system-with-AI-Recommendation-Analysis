import { body } from 'express-validator';

export const updateProfileRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 80 }),
  body('favoriteGenres').optional().isArray().withMessage('Favorite genres must be an array'),
  body('favoriteGenres.*').optional().trim().isLength({ max: 50 }),
  body('avatar').optional(),
];
