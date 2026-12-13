import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDb } from './config/db.js';
import User from './models/User.js';
import Article from './models/Article.js';

await connectDb();
const email = (process.env.ADMIN_EMAIL || 'admin@supportdesk.local').toLowerCase();
const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
const name = process.env.ADMIN_NAME || 'Support Admin';
let admin = await User.findOne({ email });
if (admin) {
  admin.role = 'admin'; admin.name = name;
  if (password) admin.passwordHash = await bcrypt.hash(password, 12);
  await admin.save();
} else {
  admin = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role: 'admin' });
}
if (await Article.countDocuments() === 0) await Article.insertMany([
  { title: 'Reset your password', content: 'On the sign in page, select Forgot password and follow the verification email. If you cannot access your email, reply to support so an agent can verify your account.', tags: ['account', 'password', 'login'] },
  { title: 'Understand a billing charge', content: 'Charges are listed in your account billing page with an invoice. If a charge looks incorrect, share the invoice date and last four digits of the payment method. Never send full card numbers.', tags: ['billing', 'invoice', 'payment'] },
  { title: 'Troubleshoot uploads', content: 'Refresh the page, check that the file is below the upload size limit, and try a current browser. If it still fails, send the file type and exact error message to support.', tags: ['technical', 'upload', 'error'] }
]);
console.log(`Admin ready: ${email}\nSeed articles are available in the knowledge base.`);
process.exit(0);
