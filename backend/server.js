/**
 * SOLAR OPTICS ENERGY SOLUTIONS — Production Node.js + Express + MongoDB Server
 * Includes:
 * - 6-Digit OTP Auth (Crypto randomInt + Bcrypt Hash + 5-Min TTL Auto-Expiry)
 * - Account Safety (Helmet, Express Rate-Limit, 5-Attempt Brute-Force Lockout, JWT)
 * - Strict Time-Slot Capacity (Max 2 bookings/slot; 1PM-2PM & 5PM-6PM permanently blocked)
 * - Admin CRUD for Leads, Blogs, and Customer Feedback
 * - In-memory fallback when MongoDB is not configured/connected
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    frameguard: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  message: { error: 'Too many authentication attempts. Please try again after 15 minutes.' }
});

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'solar_optics_super_secret_2026';
const PERMANENTLY_BLOCKED = ['1PM-2PM', '5PM-6PM'];
const MAX_SLOT_CAPACITY = 2;

// ============================================================================
// MONGODB SCHEMAS & MODELS
// ============================================================================
mongoose.set('bufferCommands', false);

const BookingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  pincode: { type: String, required: true },
  city: { type: String, required: true },
  billRange: { type: String, required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, default: 'Confirmed' },
  createdAt: { type: Date, default: Date.now }
});
const Booking = mongoose.model('Booking', BookingSchema);

const UserSchema = new mongoose.Schema({
  name: String,
  identifier: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  provider: { type: String, default: 'phone' },
  isVerified: { type: Boolean, default: false },
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);

const OtpSchema = new mongoose.Schema({
  identifier: { type: String, required: true, index: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
});
const OtpToken = mongoose.model('OtpToken', OtpSchema);

const BlogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  image: String,
  content: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now }
});
const Blog = mongoose.model('Blog', BlogSchema);

const FeedbackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  system: { type: String, required: true },
  image: String,
  quote: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Feedback = mongoose.model('Feedback', FeedbackSchema);

// ============================================================================
// IN-MEMORY FALLBACK STORE (WHEN MONGODB IS OFFLINE)
// ============================================================================
const memoryStore = {
  bookings: [],
  users: [],
  otps: new Map(),
  blogs: [],
  feedbacks: []
};

const isDbConnected = () => mongoose.connection.readyState === 1;

// ============================================================================
// MIDDLEWARE
// ============================================================================
function verifyAdmin(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'SOLAR OPTICS ENERGY SOLUTIONS API' });
});

// ============================================================================
// OTP AUTHENTICATION ROUTES
// ============================================================================
app.post('/api/auth/send-otp', authLimiter, async (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier) return res.status(400).json({ error: 'Mobile number or email is required.' });
    const normalized = identifier.trim().toLowerCase();

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    if (isDbConnected()) {
      await OtpToken.deleteMany({ identifier: normalized });
      await OtpToken.create({ identifier: normalized, otpHash, expiresAt });
    } else {
      memoryStore.otps.set(normalized, { identifier: normalized, otpHash, attempts: 0, expiresAt });
    }

    // Integrate MSG91, Fast2SMS, or WhatsApp Cloud API here using process.env.SMS_API_KEY
    console.log(`[OTP DISPATCH] To: ${normalized} | Code: ${otp} (Expires in 5 mins)`);
    res.json({
      success: true,
      message: 'OTP sent successfully. Valid for 5 minutes.',
      ...(!process.env.SMS_API_KEY && !process.env.VERCEL && process.env.NODE_ENV !== 'production' ? { demoOtp: otp } : {})
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/verify-otp', authLimiter, async (req, res) => {
  try {
    const { identifier, otp, name } = req.body || {};
    if (typeof identifier !== 'string' || !identifier.trim() || !otp) {
      return res.status(400).json({ error: 'Identifier and OTP are required.' });
    }
    const normalized = identifier.trim().toLowerCase();

    if (isDbConnected()) {
      const record = await OtpToken.findOne({ identifier: normalized });

      if (!record || record.expiresAt < new Date()) {
        return res.status(400).json({ error: 'OTP expired or not found. Please request a new OTP.' });
      }
      if (record.attempts >= 5) {
        await OtpToken.deleteOne({ _id: record._id });
        return res.status(429).json({ error: 'Maximum OTP attempts exceeded. Request a new OTP.' });
      }

      const isValid = await bcrypt.compare(String(otp), record.otpHash);
      if (!isValid) {
        record.attempts += 1;
        await record.save();
        return res.status(401).json({ error: 'Invalid OTP code.' });
      }

      await OtpToken.deleteOne({ _id: record._id });

      let user = await User.findOne({ identifier: normalized });
      if (!user) {
        const randomHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
        user = await User.create({
          name: name || 'Solar Customer',
          identifier: normalized,
          passwordHash: randomHash,
          isVerified: true
        });
      } else if (!user.isVerified) {
        user.isVerified = true;
        await user.save();
      }

      const token = jwt.sign(
        { id: user._id, identifier: user.identifier, verified: true },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({ token, user: { name: user.name, identifier: user.identifier, isVerified: true } });
    }

    // In-memory fallback
    const record = memoryStore.otps.get(normalized);
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ error: 'OTP expired or not found. Please request a new OTP.' });
    }
    if (record.attempts >= 5) {
      memoryStore.otps.delete(normalized);
      return res.status(429).json({ error: 'Maximum OTP attempts exceeded. Request a new OTP.' });
    }
    const isValid = await bcrypt.compare(String(otp), record.otpHash);
    if (!isValid) {
      record.attempts += 1;
      return res.status(401).json({ error: 'Invalid OTP code.' });
    }
    memoryStore.otps.delete(normalized);

    let user = memoryStore.users.find((u) => u.identifier === normalized);
    if (!user) {
      const randomHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
      user = {
        _id: 'usr-' + Date.now(),
        name: name || 'Solar Customer',
        identifier: normalized,
        passwordHash: randomHash,
        provider: 'phone',
        isVerified: true,
        failedLoginAttempts: 0,
        lockUntil: null,
        createdAt: new Date()
      };
      memoryStore.users.push(user);
    } else {
      user.isVerified = true;
    }

    const token = jwt.sign(
      { id: user._id, identifier: user.identifier, verified: true },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ token, user: { name: user.name, identifier: user.identifier, isVerified: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// PASSWORD & GOOGLE AUTH ROUTES
// ============================================================================
app.post('/api/auth/signup', authLimiter, async (req, res) => {
  try {
    const { name, identifier, password } = req.body || {};
    if (typeof identifier !== 'string' || !identifier.trim()) {
      return res.status(400).json({ error: 'Mobile number or email is required.' });
    }
    if (typeof password !== 'string' || password.length < 6 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({ error: 'Password needs 6+ chars, 1 uppercase letter & 1 number.' });
    }
    const normalized = identifier.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 10);

    if (isDbConnected()) {
      const existing = await User.findOne({ identifier: normalized });
      if (existing) {
        return res.status(409).json({ error: 'Account already exists. Please log in.' });
      }
      const user = await User.create({ name: name || 'Solar Customer', identifier: normalized, passwordHash });
      const token = jwt.sign({ id: user._id, identifier: user.identifier }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({ token, user: { name: user.name, identifier: user.identifier } });
    }

    const existing = memoryStore.users.find((u) => u.identifier === normalized);
    if (existing) {
      return res.status(409).json({ error: 'Account already exists. Please log in.' });
    }
    const user = {
      _id: 'usr-' + Date.now(),
      name: name || 'Solar Customer',
      identifier: normalized,
      passwordHash,
      provider: 'phone',
      isVerified: false,
      failedLoginAttempts: 0,
      lockUntil: null,
      createdAt: new Date()
    };
    memoryStore.users.push(user);
    const token = jwt.sign({ id: user._id, identifier: user.identifier }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { name: user.name, identifier: user.identifier } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { identifier, password } = req.body || {};
    if (typeof identifier !== 'string' || !identifier.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Identifier and password are required.' });
    }
    const normalized = identifier.trim().toLowerCase();

    if (isDbConnected()) {
      const user = await User.findOne({ identifier: normalized });
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });

      if (user.lockUntil && user.lockUntil > new Date()) {
        return res.status(423).json({ error: 'Account temporarily locked due to failed attempts. Try again shortly.' });
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
        if (user.failedLoginAttempts >= 5) {
          user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await user.save();
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      user.failedLoginAttempts = 0;
      user.lockUntil = null;
      await user.save();

      const token = jwt.sign({ id: user._id, identifier: user.identifier }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({ token, user: { name: user.name, identifier: user.identifier, isVerified: user.isVerified } });
    }

    const user = memoryStore.users.find((u) => u.identifier === normalized);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    if (user.lockUntil && user.lockUntil > new Date()) {
      return res.status(423).json({ error: 'Account temporarily locked due to failed attempts. Try again shortly.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;

    const token = jwt.sign({ id: user._id, identifier: user.identifier }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { name: user.name, identifier: user.identifier, isVerified: user.isVerified } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/google', authLimiter, async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: 'Google email is required' });
    const normalized = email.trim().toLowerCase();

    if (isDbConnected()) {
      let user = await User.findOne({ identifier: normalized });
      if (!user) {
        const randomHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
        user = await User.create({
          name: name || normalized.split('@')[0],
          identifier: normalized,
          passwordHash: randomHash,
          provider: 'google',
          isVerified: true
        });
      }
      const token = jwt.sign({ id: user._id, identifier: user.identifier, provider: 'google' }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({ token, user: { name: user.name, identifier: user.identifier, provider: 'google', isVerified: true } });
    }

    let user = memoryStore.users.find((u) => u.identifier === normalized);
    if (!user) {
      const randomHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
      user = {
        _id: 'usr-' + Date.now(),
        name: name || normalized.split('@')[0],
        identifier: normalized,
        passwordHash: randomHash,
        provider: 'google',
        isVerified: true,
        createdAt: new Date()
      };
      memoryStore.users.push(user);
    }
    const token = jwt.sign({ id: user._id, identifier: user.identifier, provider: 'google' }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { name: user.name, identifier: user.identifier, provider: 'google', isVerified: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// BOOKINGS & STRICT TIME-SLOT ENFORCEMENT ROUTES
// ============================================================================
app.get('/api/bookings', async (req, res) => {
  try {
    if (isDbConnected()) {
      const bookings = await Booking.find().sort({ createdAt: -1 });
      return res.json(bookings);
    }
    res.json([...memoryStore.bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { name, phone, pincode, city, billRange, date, timeSlot } = req.body;
    if (PERMANENTLY_BLOCKED.includes(timeSlot)) {
      return res.status(400).json({ error: 'This time slot is permanently unavailable.' });
    }

    if (isDbConnected()) {
      const existingCount = await Booking.countDocuments({
        date,
        timeSlot,
        status: { $ne: 'Cancelled' }
      });
      if (existingCount >= MAX_SLOT_CAPACITY) {
        return res.status(409).json({ error: 'SLOT_FULL' });
      }

      const booking = await Booking.create({ name, phone, pincode, city, billRange, date, timeSlot });

      let generatedPassword = null;
      const existingUser = await User.findOne({ identifier: phone });
      if (!existingUser) {
        generatedPassword = 'Solar' + phone.slice(-4);
        const passwordHash = await bcrypt.hash(generatedPassword, 10);
        await User.create({ name, identifier: phone, passwordHash, provider: 'phone', isVerified: true });
      }

      return res.status(201).json({ booking, generatedPassword });
    }

    const existingCount = memoryStore.bookings.filter(
      (b) => b.date === date && b.timeSlot === timeSlot && b.status !== 'Cancelled'
    ).length;
    if (existingCount >= MAX_SLOT_CAPACITY) {
      return res.status(409).json({ error: 'SLOT_FULL' });
    }

    const booking = {
      _id: 'SOS-' + Math.floor(100000 + Math.random() * 900000),
      name,
      phone,
      pincode,
      city,
      billRange,
      date,
      timeSlot,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };
    memoryStore.bookings.unshift(booking);

    let generatedPassword = null;
    const existingUser = memoryStore.users.find((u) => u.identifier === phone);
    if (!existingUser) {
      generatedPassword = 'Solar' + phone.slice(-4);
      const passwordHash = await bcrypt.hash(generatedPassword, 10);
      memoryStore.users.push({
        _id: 'usr-' + Date.now(),
        name,
        identifier: phone,
        passwordHash,
        provider: 'phone',
        isVerified: true,
        createdAt: new Date()
      });
    }

    res.status(201).json({ booking, generatedPassword });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/bookings/:id', verifyAdmin, async (req, res) => {
  try {
    if (isDbConnected()) {
      await Booking.findByIdAndDelete(req.params.id);
    } else {
      memoryStore.bookings = memoryStore.bookings.filter((b) => b._id !== req.params.id);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// ADMIN LOGIN, BLOGS & CUSTOMER FEEDBACK CRUD
// ============================================================================
app.post('/api/admin/login', authLimiter, (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || 'contact.solaroptics@gmail.com';
  const adminPass = process.env.ADMIN_PASSWORD || 'Admin@2026';
  if (email?.trim().toLowerCase() === adminEmail.toLowerCase() && password === adminPass) {
    const token = jwt.sign({ role: 'admin', email }, JWT_SECRET, { expiresIn: '1d' });
    return res.json({ token });
  }
  res.status(401).json({ error: 'Invalid admin credentials' });
});

app.get('/api/blogs', async (req, res) => {
  if (isDbConnected()) return res.json(await Blog.find().sort({ updatedAt: -1 }));
  res.json(memoryStore.blogs);
});
app.post('/api/blogs', verifyAdmin, async (req, res) => {
  const { title, category, image, content } = req.body || {};
  const payload = { title, category, image, content, updatedAt: new Date() };
  if (isDbConnected()) return res.status(201).json(await Blog.create(payload));
  const blog = { _id: 'blog-' + Date.now(), ...payload };
  memoryStore.blogs.unshift(blog);
  res.status(201).json(blog);
});
app.put('/api/blogs/:id', verifyAdmin, async (req, res) => {
  const { title, category, image, content } = req.body || {};
  const payload = { title, category, image, content, updatedAt: new Date() };
  if (isDbConnected()) return res.json(await Blog.findByIdAndUpdate(req.params.id, payload, { new: true }));
  const idx = memoryStore.blogs.findIndex((b) => b._id === req.params.id);
  if (idx !== -1) memoryStore.blogs[idx] = { ...memoryStore.blogs[idx], ...payload };
  res.json(memoryStore.blogs[idx] || null);
});
app.delete('/api/blogs/:id', verifyAdmin, async (req, res) => {
  if (isDbConnected()) {
    await Blog.findByIdAndDelete(req.params.id);
  } else {
    memoryStore.blogs = memoryStore.blogs.filter((b) => b._id !== req.params.id);
  }
  res.json({ success: true });
});

app.get('/api/feedbacks', async (req, res) => {
  if (isDbConnected()) return res.json(await Feedback.find().sort({ createdAt: -1 }));
  res.json(memoryStore.feedbacks);
});
app.post('/api/feedbacks', verifyAdmin, async (req, res) => {
  const { name, city, system, image, quote } = req.body || {};
  const payload = { name, city, system, image, quote };
  if (isDbConnected()) return res.status(201).json(await Feedback.create(payload));
  const fb = { _id: 'fb-' + Date.now(), ...payload, createdAt: new Date() };
  memoryStore.feedbacks.unshift(fb);
  res.status(201).json(fb);
});
app.delete('/api/feedbacks/:id', verifyAdmin, async (req, res) => {
  if (isDbConnected()) {
    await Feedback.findByIdAndDelete(req.params.id);
  } else {
    memoryStore.feedbacks = memoryStore.feedbacks.filter((f) => f._id !== req.params.id);
  }
  res.json({ success: true });
});

// Mongoose / MongoDB error middleware
app.use((err, req, res, next) => {
  if (err.name === 'MongooseError' || err.name === 'MongoNetworkError' || err.message?.includes('buffering timed out')) {
    console.warn('[AI Studio] Database offline — returning mock empty response');
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
  }
  next(err);
});

// Guard unmatched /api/* endpoints from falling through to the React SPA catch-all
app.all('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// ============================================================================
// SERVE BUILT FRONTEND, ROBOTS.TXT, SITEMAP.XML & SPA FALLBACK
// ============================================================================
const frontendDistPath = path.join(__dirname, '../frontend/dist');
const frontendPublicPath = path.join(__dirname, '../frontend/public');

if (fs.existsSync(frontendDistPath) || fs.existsSync(frontendPublicPath)) {
  app.get('/robots.txt', (req, res, next) => {
    const distRobots = path.join(frontendDistPath, 'robots.txt');
    const publicRobots = path.join(frontendPublicPath, 'robots.txt');
    const target = fs.existsSync(distRobots) ? distRobots : fs.existsSync(publicRobots) ? publicRobots : null;
    if (!target) return next();
    res.type('text/plain; charset=utf-8').sendFile(target);
  });

  app.get('/sitemap.xml', (req, res, next) => {
    const distSitemap = path.join(frontendDistPath, 'sitemap.xml');
    const publicSitemap = path.join(frontendPublicPath, 'sitemap.xml');
    const target = fs.existsSync(distSitemap) ? distSitemap : fs.existsSync(publicSitemap) ? publicSitemap : null;
    if (!target) return next();
    res.type('application/xml; charset=utf-8').sendFile(target);
  });
}

if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// ============================================================================
// CONNECT MONGODB (OPTIONAL) & START SERVER ON PORT 3000
// ============================================================================
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
if (mongoUri) {
  mongoose
    .connect(mongoUri)
    .then(() => console.log('✅ MongoDB Connected for SOLAR OPTICS ENERGY SOLUTIONS'))
    .catch((err) => console.warn('⚠️ MongoDB not connected — in-memory fallback active:', err.message));
} else {
  console.warn('⚠️ MONGO_URI not set — running with in-memory fallback store');
}

if (!process.env.VERCEL && require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Solar Optics server running on http://0.0.0.0:${PORT}`);
  });
}

module.exports = app;