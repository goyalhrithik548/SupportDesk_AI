import 'dotenv/config';
import app from './app.js';
import { connectDb } from './config/db.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing. Copy server/.env.example to server/.env and set a secret.');
const port = process.env.PORT || 5000;
connectDb().then(() => app.listen(port, () => console.log(`SupportDesk API listening on http://localhost:${port}`)))
  .catch((error) => { console.error('Could not connect to MongoDB:', error.message); process.exit(1); });
