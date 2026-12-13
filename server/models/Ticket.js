import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true, trim: true, minlength: 4, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 4000 },
  category: { type: String, enum: ['technical', 'billing', 'account', 'other'], default: 'other' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  status: { type: String, enum: ['open', 'needs-review', 'in-progress', 'resolved'], default: 'open' },
  aiSuggestion: { type: String, default: '' },
  confidenceScore: { type: Number, min: 0, max: 1, default: 0 },
  adminNotes: { type: String, default: '', maxlength: 4000 },
  articleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', default: null }
}, { timestamps: true });

export default mongoose.model('Ticket', ticketSchema);
