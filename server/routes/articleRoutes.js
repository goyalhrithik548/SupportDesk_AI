import { Router } from 'express';
import { body, param } from 'express-validator';
import Article from '../models/Article.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(protect);
router.get('/', async (req, res) => {
  const articles = await Article.find().sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data: { articles } });
});
const articleValidation = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters.'),
  body('content').trim().isLength({ min: 10, max: 6000 }).withMessage('Content must be 10–6,000 characters.'),
  body('tags').optional().isArray({ max: 12 }).withMessage('Use up to 12 tags.'),
  body('tags.*').optional().isString().trim().isLength({ min: 1, max: 30 }).withMessage('Each tag must be 1–30 characters.')
];
router.post('/', requireAdmin, articleValidation, validate, async (req, res) => {
  const article = await Article.create(req.body);
  res.status(201).json({ success: true, data: { article } });
});
router.patch('/:id', requireAdmin, [param('id').isMongoId().withMessage('Invalid article id.'), ...articleValidation], validate, async (req, res) => {
  const article = await Article.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after', runValidators: true });
  if (!article) return res.status(404).json({ success: false, message: 'Article not found.' });
  res.json({ success: true, data: { article } });
});
router.delete('/:id', requireAdmin, param('id').isMongoId().withMessage('Invalid article id.'), validate, async (req, res) => {
  const article = await Article.findByIdAndDelete(req.params.id);
  if (!article) return res.status(404).json({ success: false, message: 'Article not found.' });
  res.json({ success: true, message: 'Article deleted.' });
});
export default router;
