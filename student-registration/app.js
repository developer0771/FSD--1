import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { validate } from './public/validation.js';

const derive = promisify(scrypt);
async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 ** 2 });
  return ['scrypt', 32768, 8, 3, salt.toString('hex'), key.toString('hex')].join('$');
}

export async function createApp(db) {
  const students = db.collection('students');
  await students.createIndex({ email: 1 }, { unique: true });

  const app = express();
  app.use(helmet({
    contentSecurityPolicy: { directives: { 'upgrade-insecure-requests': null, 'form-action': ["'self'"] } },
    strictTransportSecurity: false
  }));
  app.use(express.static(import.meta.dirname + '/public'));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  const limit = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 20,
    standardHeaders: 'draft-7', legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again in 15 minutes.' }
  });

  app.post('/api/registrations', limit, express.json({ limit: '12kb' }), async (req, res) => {
    if (!req.is('application/json')) {
      return res.status(415).json({ message: 'Please submit the registration form as JSON.' });
    }
    const { errors, student } = validate(req.body);
    if (Object.keys(errors).length) return res.status(422).json({ errors });

    const passwordHash = await hashPassword(req.body.password);
    try {
      const result = await students.insertOne({ ...student, passwordHash, createdAt: new Date() });
      res.status(201).json({ registrationId: result.insertedId.toHexString() });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ errors: { email: 'This email is already registered.' } });
      }
      console.error('Registration write failed:', error.name);
      res.status(503).json({ message: 'Could not confirm your registration. Please try again later.' });
    }
  });

  app.use((error, req, res, next) => {
    if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Form is too large.' });
    if (error.status === 400) return res.status(400).json({ message: 'Invalid form data.' });
    console.error('Request failed:', error.name);
    res.status(500).json({ message: 'Unable to process your registration. Please try again.' });
  });
  return app;
}
