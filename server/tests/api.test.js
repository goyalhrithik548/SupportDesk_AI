import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';

process.env.JWT_SECRET ||= 'test-only-secret-not-for-production';
const testMongoUri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/supportdesk_test';
let token;
const email = `customer-${Date.now()}@example.test`;

before(async () => {
  const parsed = new URL(testMongoUri);
  if (parsed.pathname.replace(/^\//, '') !== 'supportdesk_test') {
    throw new Error('Tests only run against a database named supportdesk_test.');
  }
  await mongoose.connect(testMongoUri);
  await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
});

after(async () => { await mongoose.disconnect(); });

test('registers a customer without returning a password hash', async () => {
  const response = await request(app).post('/api/auth/register').send({ name: 'Test Customer', email, password: 'CustomerPass123!' }).expect(201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.user.role, 'user');
  assert.equal('passwordHash' in response.body.data.user, false);
  token = response.body.data.token;
});

test('logs in with valid credentials and rejects an invalid password', async () => {
  const ok = await request(app).post('/api/auth/login').send({ email, password: 'CustomerPass123!' }).expect(200);
  assert.equal(ok.body.success, true);
  await request(app).post('/api/auth/login').send({ email, password: 'wrong-password' }).expect(401);
});

test('rejects invalid ticket fields with field-level validation errors', async () => {
  const response = await request(app).post('/api/tickets').set('Authorization', `Bearer ${token}`).send({ subject: 'No', description: 'Short' }).expect(400);
  assert.equal(response.body.success, false);
  assert.ok(response.body.errors.some((error) => error.field === 'subject'));
  assert.ok(response.body.errors.some((error) => error.field === 'description'));
});

test('blocks a customer from admin-only article creation', async () => {
  const response = await request(app).post('/api/articles').set('Authorization', `Bearer ${token}`).send({ title: 'Unauthorized article', content: 'This should not be stored.', tags: [] }).expect(403);
  assert.equal(response.body.success, false);
});
