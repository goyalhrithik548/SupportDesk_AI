import { Router } from 'express';
import { body, param, query } from 'express-validator';
import Ticket from '../models/Ticket.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { triageTicket } from '../services/triageService.js';

const router = Router();
router.use(protect);

router.post('/', [
  body('subject').trim().isLength({ min: 4, max: 120 }).withMessage('Subject must be 4–120 characters.'),
  body('description').trim().isLength({ min: 10, max: 4000 }).withMessage('Description must be 10–4,000 characters.')
], validate, async (req, res) => {
  const { subject, description } = req.body;
  const triage = await triageTicket(subject, description);
  const ticket = await Ticket.create({ subject, description, userId: req.user.id, ...triage });
  res.status(201).json({ success: true, data: { ticket } });
});

router.get('/', [
  query('status').optional().isIn(['open', 'needs-review', 'in-progress', 'resolved']),
  query('category').optional().isIn(['technical', 'billing', 'account', 'other']),
  query('priority').optional().isIn(['low', 'medium', 'high'])
], validate, async (req, res) => {
  const filters = {};
  for (const key of ['status', 'category', 'priority']) if (req.query[key]) filters[key] = req.query[key];
  if (req.user.role !== 'admin') filters.userId = req.user.id;
  const tickets = await Ticket.find(filters).populate('userId', 'name email').sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { tickets } });
});

router.get('/:id', param('id').isMongoId().withMessage('Invalid ticket id.'), validate, async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).populate('userId', 'name email').lean();
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
  if (req.user.role !== 'admin' && ticket.userId._id.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'You cannot view this ticket.' });
  res.json({ success: true, data: { ticket } });
});

router.patch('/:id', requireAdmin, [
  param('id').isMongoId().withMessage('Invalid ticket id.'),
  body('status').optional().isIn(['open', 'needs-review', 'in-progress', 'resolved']).withMessage('Invalid status.'),
  body('category').optional().isIn(['technical', 'billing', 'account', 'other']).withMessage('Invalid category.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority.'),
  body('adminNotes').optional().isString().isLength({ max: 4000 }).withMessage('Reply must be under 4,000 characters.')
], validate, async (req, res) => {
  const updates = Object.fromEntries(['status', 'category', 'priority', 'adminNotes'].filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]));
  const ticket = await Ticket.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after', runValidators: true }).populate('userId', 'name email');
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
  res.json({ success: true, data: { ticket } });
});

router.delete('/:id', requireAdmin, param('id').isMongoId().withMessage('Invalid ticket id.'), validate, async (req, res) => {
  const ticket = await Ticket.findByIdAndDelete(req.params.id);
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
  res.json({ success: true, message: 'Ticket deleted.' });
});

export default router;
