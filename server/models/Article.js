import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  content: { type: String, required: true, trim: true, minlength: 10, maxlength: 6000 },
  tags: [{ type: String, trim: true, maxlength: 30 }]
}, { timestamps: true });

export default mongoose.model('Article', articleSchema);
