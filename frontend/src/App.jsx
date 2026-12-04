import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  MapPin,
  Menu,
  X,
  Phone,
  Mail,
  Lock,
  CheckCircle2,
  Calendar,
  ArrowRight,
  ChevronLeft,
  Star,
  Download,
  Trash2,
  Edit3,
  Server,
  Copy,
  Check,
  ShieldCheck,
  Sun,
  Upload,
  Database,
  KeyRound,
  ChevronDown,
  Zap,
  Award,
  Wrench,
  RefreshCw,
  ShieldAlert
} from 'lucide-react';

// ============================================================================
// 1. CONFIGURATION & CONSTANTS
// ============================================================================
// For local VS Code testing with your Node.js backend, change this to:
//   const API_BASE_URL = 'http://localhost:5000/api';
// When deployed live on Render, change this to your Render URL + '/api':
//   const API_BASE_URL = 'https://your-render-service.onrender.com/api';
const API_BASE_URL = '/api';

const COMPANY_CONTACT = {
  phoneDisplay: '+91 8390538601',
  phoneRaw: '918390538601',
  email: 'contact.solaroptics@gmail.com',
  instagram: 'https://www.instagram.com/solaroptics.in?jplx=MThmdXhzNWducXVvaw%3D%3D&utm_source=qr',
  linkedin: 'https://www.linkedin.com/company/solar-optics-energy-solutions',
  facebook: 'https://www.facebook.com/profile.php?id=61595426446451'
};

const MAHARASHTRA_DISTRICTS = [
  'Maharashtra',
  'Nashik',
  'Pune',
  'Kolhapur',
  'Mumbai City',
  'Mumbai Suburban',
  'Nagpur',
  'Chhatrapati Sambhajinagar',
  'Thane',
  'Palghar',
  'Raigad',
  'Ratnagiri',
  'Sindhudurg',
  'Ahmednagar (Ahilyanagar)',
  'Dhule',
  'Jalgaon',
  'Nandurbar',
  'Sangli',
  'Satara',
  'Solapur',
  'Jalna',
  'Parbhani',
  'Hingoli',
  'Beed',
  'Nanded',
  'Osmanabad (Dharashiv)',
  'Latur',
  'Akola',
  'Amravati',
  'Buldhana',
  'Yavatmal',
  'Washim',
  'Wardha',
  'Bhandara',
  'Gondia',
  'Chandrapur',
  'Gadchiroli'
];

const BILL_RANGES = [
  'Less than ₹1500',
  '₹1500 - ₹2500',
  '₹2500 - ₹4000',
  '₹4000 - ₹8000',
  'More than ₹8000'
];

const TIME_SLOTS = [
  '8AM-9AM', '9AM-10AM', '10AM-11AM', '11AM-12PM',
  '12PM-1PM', '1PM-2PM', '2PM-3PM', '3PM-4PM',
  '4PM-5PM', '5PM-6PM', '6PM-7PM', '7PM-8PM',
  '8PM-9PM', '9PM-10PM'
];

const PERMANENTLY_BLOCKED_SLOTS = ['1PM-2PM', '5PM-6PM'];
const MAX_CAPACITY_PER_SLOT = 2;

const DEFAULT_BLOGS = [
  {
    id: 'blog-1',
    title: 'How to Claim ₹78,000 PM Surya Ghar Subsidy in Maharashtra (2026 Guide)',
    category: 'Subsidy Guide',
    image: 'https://drive.google.com/file/d/18V5xPWVA7NeA9yJNGXPqm1U548cS9s3r/view?usp=sharing',
    content:
      'Under the PM Surya Ghar: Muft Bijli Yojana, residential homeowners across Maharashtra can receive ₹30,000 per kW for the first 2 kW and ₹18,000 for the 3rd kW—up to ₹78,000 directly into their bank account via DBT.\n\nStep 1: Register on the National Portal with your MSEDCL Consumer Number.\nStep 2: Choose an MNRE-empaneled EPC partner like SOLAR OPTICS ENERGY SOLUTIONS.\nStep 3: After net-meter commissioning, submit your bank details for direct subsidy disbursement within 30 days.'
  },
  {
    id: 'blog-2',
    title: 'MSEDCL Net Metering Explained: Turn Your Roof Into a Zero-Bill Power Plant',
    category: 'Net Metering',
    image: 'https://drive.google.com/file/d/1RKtvs7LZyBywFSbnA9wij-4S3IQ-Iv0X/view?usp=sharing',
    content:
      'With MSEDCL bi-directional net metering, excess solar electricity exported to the grid during sunny afternoons is credited against your evening and night consumption.\n\nAt the end of the billing cycle, you only pay for net imported units—slashing monthly electricity bills by up to 90% across Nashik, Pune, Kolhapur, Nagpur, and Mumbai.'
  },
  {
    id: 'blog-3',
    title: 'TOPCon Bifacial vs Mono PERC Solar Panels: Which Gives Better ROI?',
    category: 'Technology',
    image: 'https://drive.google.com/file/d/1L-BvjFqXFHr3cyXwOk2Wb3UKtHZzXbYH/view?usp=sharing',
    content:
      'N-Type TOPCon Bifacial solar modules capture sunlight from both the front and rear surfaces, generating up to 12% more units in high-temperature Maharashtra summers compared to older Mono PERC panels, backed by a 25-year linear power output warranty.'
  }
];

const DEFAULT_FEEDBACKS = [
  {
    id: 'fb-1',
    name: 'Rajeshwar Deshmukh',
    city: 'Nashik',
    system: '5 kW TOPCon On-Grid',
    image: 'https://drive.google.com/file/d/1dvrgrVvCgaQaceXLfVOIOVv9hN90FNS-/view?usp=sharing',
    quote:
      'Our monthly MSEDCL bill dropped from ₹5,800 to ₹140! Solar Optics Energy Solutions handled the entire ₹78,000 subsidy and net-meter paperwork smoothly.'
  },
  {
    id: 'fb-2',
    name: 'Snehal & Amit Kulkarni',
    city: 'Pune',
    system: '3 kW Rooftop Solar',
    image: 'https://drive.google.com/file/d/1aYoqIfKEcj1ZU8HJsZiFTAuIvC4Bu3SN/view?usp=sharing',
    quote:
      'Very neat galvanized structure and zero-hassle installation in just 2 days. Truly Maharashtra’s trusted solar company.'
  },
  {
    id: 'fb-3',
    name: 'Dr. Pravin Patil',
    city: 'Kolhapur',
    system: '6 kW Bifacial System',
    image: 'https://drive.google.com/file/d/1sf8P9w6bplsDc7t05P6GH_GH9ma5Gn67/view?usp=sharing',
    quote:
      'Professional 3D shadow analysis before installation and transparent pricing. Highly recommended for homeowners across Maharashtra.'
  }
];

const SOLAR_FAQS = [
  {
    q: 'How do I get the ₹78,000 PM Surya Ghar subsidy in Maharashtra?',
    a: 'Our team registers your MSEDCL Consumer Number on the National Portal, installs MNRE-approved Tier-1 panels, completes bi-directional net metering, and uploads commissioning proofs. The subsidy (₹30,000 for 1kW, ₹60,000 for 2kW, ₹78,000 for 3kW+) is credited straight to your bank account within 30 days.'
  },
  {
    q: 'Is ₹0 Down Payment / Solar Loan really available?',
    a: 'Yes! Through SBI, Union Bank, and leading NBFCs under PM Surya Ghar, residential homeowners can avail collateral-free solar loans at ~7% interest with up to 10-year tenure—meaning your monthly EMI is often lower than your current electricity bill.'
  },
  {
    q: 'Will rooftop solar work during monsoon or cloudy days?',
    a: 'Yes. Modern N-Type TOPCon Bifacial solar panels generate power even in diffused daylight. Plus, MSEDCL Net Metering credits excess summer units to offset monsoon months so your annual bill stays near zero.'
  },
  {
    q: 'Will drilling for solar panels cause roof leakage?',
    a: 'Never. SOLAR OPTICS ENERGY SOLUTIONS uses chemical anchoring with marine-grade waterproof sealing and elevated hot-dip galvanized structures, ensuring 100% zero leakage and wind resistance up to 170 km/h.'
  }
];

// ============================================================================
// 2. TRANSPARENT CIRCULAR LOGO SVG & FAVICON HELPER
// ============================================================================
const DEFAULT_LOGO_SVG_STRING = `<svg viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" style="background:transparent">
  <defs>
    <clipPath id="so-inner-clip">
      <circle cx="64" cy="64" r="53"/>
    </clipPath>
  </defs>
  <circle cx="64" cy="64" r="59" fill="#A9BFA6" stroke="#163A28" stroke-width="2.5"/>
  <circle cx="64" cy="64" r="53" fill="#CEDBC9" stroke="#163A28" stroke-width="3.2"/>
  <g clip-path="url(#so-inner-clip)">
    <g fill="#1B4332">
      <polygon points="64,14 60,40 68,40"/>
      <polygon points="48,17 53,42 60,39"/>
      <polygon points="34,24 46,46 52,41"/>
      <polygon points="23,35 41,52 46,46"/>
      <polygon points="16,49 38,59 41,52"/>
      <polygon points="14,65 38,67 38,60"/>
      <polygon points="18,80 41,74 38,68"/>
      <polygon points="80,17 68,39 75,42"/>
      <polygon points="94,24 76,41 82,46"/>
      <polygon points="105,35 82,46 87,52"/>
      <polygon points="112,49 87,52 90,59"/>
    </g>
    <circle cx="64" cy="59" r="21" fill="#A9BFA6"/>
    <path d="M16,92 L46,66 L64,79 L94,52 L118,74 L118,98 L16,98 Z" fill="#163A28"/>
    <path d="M46,69 L53,75 L41,76 Z" fill="#CEDBC9"/>
    <path d="M94,55 L103,66 L90,65 L86,71 L79,70 Z" fill="#CEDBC9"/>
    <path d="M58,83 L74,73 L84,80 L65,86 Z" fill="#A9BFA6"/>
    <polygon points="24,116 58,88 118,81 102,118" fill="#CEDBC9"/>
    <path d="M56,88 L116,81" stroke="#163A28" stroke-width="2.6" stroke-linecap="round"/>
    <g stroke="#163A28" stroke-width="2.2" stroke-linecap="round">
      <line x1="47" y1="96" x2="112" y2="89"/>
      <line x1="38" y1="104" x2="108" y2="97"/>
      <line x1="29" y1="112" x2="104" y2="106"/>
      <line x1="65" y1="87" x2="40" y2="115"/>
      <line x1="80" y1="85" x2="58" y2="116"/>
      <line x1="95" y1="83" x2="77" y2="116"/>
      <line x1="109" y1="82" x2="94" y2="116"/>
    </g>
  </g>
  <path
    d="M17,102 L58,61 L71,74 L100,45 L91,36 L119,30 L113,58 L104,49 L71,82 L58,69 L22,107 Z"
    fill="#163A28"
    stroke="#F7F9F4"
    stroke-width="4"
    stroke-linejoin="round"
  />
</svg>`;

function syncBrowserFavicon(customLogoDataUrl) {
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  if (customLogoDataUrl) {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 128, 128);
      ctx.beginPath();
      ctx.arc(64, 64, 62, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, 0, 0, 128, 128);
      link.type = 'image/png';
      link.href = canvas.toDataURL('image/png');
    };
    img.src = customLogoDataUrl;
  } else {
    link.type = 'image/svg+xml';
    link.href = 'data:image/svg+xml;utf8,' + encodeURIComponent(DEFAULT_LOGO_SVG_STRING);
  }
}

// ============================================================================
// 3. NODE.JS + EXPRESS + MONGODB BACKEND BLUEPRINT (DOWNLOADABLE IN /admin)
// ============================================================================
const NODE_BACKEND_SERVER_JS = `require('dotenv').config();
const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many authentication attempts. Please try again after 15 minutes.' }
});

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'solar_optics_super_secret_2026';
const PERMANENTLY_BLOCKED = ['1PM-2PM', '5PM-6PM'];
const MAX_SLOT_CAPACITY = 2;

const Booking = mongoose.model('Booking', new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  pincode: { type: String, required: true },
  city: { type: String, required: true },
  billRange: { type: String, required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, default: 'Confirmed' },
  createdAt: { type: Date, default: Date.now }
}));

const User = mongoose.model('User', new mongoose.Schema({
  name: String,
  identifier: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
}));

const OtpToken = mongoose.model('OtpToken', new mongoose.Schema({
  identifier: { type: String, required: true, index: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}));

const Blog = mongoose.model('Blog', new mongoose.Schema({
  title: String,
  category: String,
  image: String,
  content: String,
  updatedAt: { type: Date, default: Date.now }
}));

const Feedback = mongoose.model('Feedback', new mongoose.Schema({
  name: String,
  city: String,
  system: String,
  image: String,
  quote: String,
  createdAt: { type: Date, default: Date.now }
}));

function verifyAdmin(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

app.post('/api/auth/send-otp', authLimiter, async (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier) return res.status(400).json({ error: 'Mobile number or email is required.' });
    const normalized = identifier.trim().toLowerCase();
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await OtpToken.deleteMany({ identifier: normalized });
    await OtpToken.create({ identifier: normalized, otpHash, expiresAt });
    console.log(\`[OTP DISPATCH] To: \${normalized} | Code: \${otp}\`);
    res.json({ success: true, message: 'OTP sent successfully. Valid for 5 minutes.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/verify-otp', authLimiter, async (req, res) => {
  try {
    const { identifier, otp, name } = req.body;
    const normalized = identifier.trim().toLowerCase();
    const record = await OtpToken.findOne({ identifier: normalized });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ error: 'OTP expired or not found.' });
    }
    if (record.attempts >= 5) {
      await OtpToken.deleteOne({ _id: record._id });
      return res.status(429).json({ error: 'Maximum OTP attempts exceeded.' });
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
      user = await User.create({ name: name || 'Solar Customer', identifier: normalized, passwordHash: randomHash, isVerified: true });
    }
    const token = jwt.sign({ id: user._id, identifier: user.identifier, verified: true }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { name: user.name, identifier: user.identifier, isVerified: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bookings', async (req, res) => res.json(await Booking.find().sort({ createdAt: -1 })));
app.post('/api/bookings', async (req, res) => {
  try {
    const { name, phone, pincode, city, billRange, date, timeSlot } = req.body;
    if (PERMANENTLY_BLOCKED.includes(timeSlot)) return res.status(400).json({ error: 'Slot unavailable.' });
    const count = await Booking.countDocuments({ date, timeSlot, status: { $ne: 'Cancelled' } });
    if (count >= MAX_SLOT_CAPACITY) return res.status(409).json({ error: 'SLOT_FULL' });
    const booking = await Booking.create({ name, phone, pincode, city, billRange, date, timeSlot });
    let generatedPassword = null;
    if (!(await User.findOne({ identifier: phone }))) {
      generatedPassword = 'Solar' + phone.slice(-4);
      await User.create({ name, identifier: phone, passwordHash: await bcrypt.hash(generatedPassword, 10) });
    }
    res.status(201).json({ booking, generatedPassword });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/bookings/:id', verifyAdmin, async (req, res) => {
  await Booking.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.post('/api/auth/google', authLimiter, async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: 'Google email is required' });
    const normalized = email.toLowerCase();
    let user = await User.findOne({ identifier: normalized });
    if (!user) {
      user = await User.create({
        name: name || normalized.split('@')[0],
        identifier: normalized,
        passwordHash: await bcrypt.hash('GoogleOAuth2026!' + Date.now(), 10),
        isVerified: true
      });
    }
    const token = jwt.sign({ id: user._id, identifier: user.identifier, provider: 'google' }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { name: user.name, identifier: user.identifier, provider: 'google', isVerified: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/login', authLimiter, (req, res) => {
  const { email, password } = req.body;
  if (email.toLowerCase() === (process.env.ADMIN_EMAIL || 'contact.solaroptics@gmail.com').toLowerCase() &&
      password === (process.env.ADMIN_PASSWORD || 'Admin@2026')) {
    return res.json({ token: jwt.sign({ role: 'admin', email }, JWT_SECRET, { expiresIn: '1d' }) });
  }
  res.status(401).json({ error: 'Invalid admin credentials' });
});

app.get('/api/blogs', async (req, res) => res.json(await Blog.find().sort({ updatedAt: -1 })));
app.post('/api/blogs', verifyAdmin, async (req, res) => res.status(201).json(await Blog.create(req.body)));
app.put('/api/blogs/:id', verifyAdmin, async (req, res) => res.json(await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true })));
app.delete('/api/blogs/:id', verifyAdmin, async (req, res) => { await Blog.findByIdAndDelete(req.params.id); res.json({ success: true }); });

app.get('/api/feedbacks', async (req, res) => res.json(await Feedback.find().sort({ createdAt: -1 })));
app.post('/api/feedbacks', verifyAdmin, async (req, res) => res.status(201).json(await Feedback.create(req.body)));
app.delete('/api/feedbacks/:id', verifyAdmin, async (req, res) => { await Feedback.findByIdAndDelete(req.params.id); res.json({ success: true }); });

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(\`🚀 Solar Optics API running on port \${PORT}\`)))
  .catch((err) => console.error('MongoDB Connection Error:', err));
`;

const NODE_PACKAGE_JSON = `{
  "name": "solar-optics-backend",
  "version": "1.1.0",
  "description": "Node.js + Express + MongoDB + OTP Auth Backend for SOLAR OPTICS ENERGY SOLUTIONS",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "express-rate-limit": "^7.4.0",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.4.0"
  }
}`;

const NODE_ENV_TEMPLATE = `PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/solaroptics?retryWrites=true&w=majority
JWT_SECRET=solar_optics_secure_jwt_2026
ADMIN_EMAIL=contact.solaroptics@gmail.com
ADMIN_PASSWORD=Admin@2026
SMS_API_KEY=your_msg91_or_fast2sms_key_here`;

// ============================================================================
// 4. LOCAL STORAGE & DATE HELPERS
// ============================================================================
function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveLocal(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function getNext15Days() {
  const days = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const today = new Date();
  for (let i = 0; i < 15; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: `${yyyy}-${mm}-${dd}`,
      dayLabel: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayNames[d.getDay()],
      dateLabel: `${d.getDate()} ${monthNames[d.getMonth()]}`
    });
  }
  return days;
}

// ============================================================================
// 5. SOCIAL & BRAND SVG ICONS
// ============================================================================
const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg className={`${className} fill-current`} viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const LinkedInIcon = ({ className = 'w-4 h-4' }) => (
  <svg className={`${className} fill-current`} viewBox="0 0 24 24">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const FacebookIcon = ({ className = 'w-4 h-4' }) => (
  <svg className={`${className} fill-current`} viewBox="0 0 24 24">
    <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
  </svg>
);

const WhatsAppIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={`${className} fill-current`} viewBox="0 0 24 24">
    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
  </svg>
);

const GoogleIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

// ============================================================================
// 6. MAIN REACT APPLICATION
// ============================================================================
export default function App() {
  // ---------------- CORE APP & NAVIGATION STATE ----------------
  const [activeView, setActiveView] = useState('public');
  const [publicRoute, setPublicRoute] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentCity, setCurrentCity] = useState('Nashik');
  const [customLogo, setCustomLogo] = useState(() => loadLocal('so_custom_logo', ''));

  // ---------------- DATABASE STATE (SYNCED WITH NODE API / LOCALSTORAGE) ----------------
  const [bookings, setBookings] = useState(() => loadLocal('so_bookings', []));
  const [users, setUsers] = useState(() => loadLocal('so_users', []));
  const [blogs, setBlogs] = useState(() => loadLocal('so_blogs', DEFAULT_BLOGS));
  const [feedbacks, setFeedbacks] = useState(() => loadLocal('so_feedbacks', DEFAULT_FEEDBACKS));

  // ---------------- TOAST NOTIFICATIONS ----------------
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  // ---------------- CONSULTATION MODAL & TRIGGERS ----------------
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const closeCountRef = useRef(0);
  const scrollTriggerFiredRef = useRef(false);

  // Step 1 Form State
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadPincode, setLeadPincode] = useState('');
  const [pinCityHint, setPinCityHint] = useState('');
  const [detectedPinCity, setDetectedPinCity] = useState('');
  const [selectedBill, setSelectedBill] = useState('₹2500 - ₹4000');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [step1Error, setStep1Error] = useState('');

  // Step 2 Slot Booking State
  const availableDates = useMemo(() => getNext15Days(), []);
  const [selectedDate, setSelectedDate] = useState(() => getNext15Days()[0].iso);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [step2Error, setStep2Error] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Step 3 Confirmation State
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [generatedPass, setGeneratedPass] = useState('');

  // ---------------- USER PORTAL MODAL STATE ----------------
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [authStrategy, setAuthStrategy] = useState('otp');
  const [userAuthMode, setUserAuthMode] = useState('login');
  const [authMethod, setAuthMethod] = useState('phone');
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googleNameInput, setGoogleNameInput] = useState('');
  const [loggedUser, setLoggedUser] = useState(null);
  const [authName, setAuthName] = useState('');
  const [authIdentifier, setAuthIdentifier] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // ---------------- OTP & ACCOUNT SAFETY STATE ----------------
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpCode, setDemoOtpCode] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpResendTimer, setOtpResendTimer] = useState(0);
  const [failedAuthAttempts, setFailedAuthAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const otpInputRefs = useRef([]);

  // ---------------- FAQ, BLOG READER & CALCULATOR STATE ----------------
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [activeBlog, setActiveBlog] = useState(null);
  const [calcBill, setCalcBill] = useState(3500);

  // ---------------- ADMIN DASHBOARD STATE ----------------
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminTab, setAdminTab] = useState('leads');
  const [adminDateFilter, setAdminDateFilter] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Admin Blog & Feedback Form State
  const [editBlogId, setEditBlogId] = useState('');
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCat, setBlogCat] = useState('');
  const [blogImg, setBlogImg] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [fbName, setFbName] = useState('');
  const [fbCity, setFbCity] = useState('');
  const [fbSystem, setFbSystem] = useState('');
  const [fbImg, setFbImg] = useState('');
  const [fbQuote, setFbQuote] = useState('');

  // ---------------- LIFECYCLE: FAVICON, FONTS, TITLE & HASH ROUTING ----------------
  useEffect(() => {
    syncBrowserFavicon(customLogo);
  }, [customLogo]);

  useEffect(() => {
    if (!document.getElementById('so-editorial-fonts')) {
      const link = document.createElement('link');
      link.id = 'so-editorial-fonts';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const hash = window.location.hash;

      if (hash === '#admin' || path === '/admin') {
        setActiveView('admin');
        return;
      }

      setActiveView('public');

      if (path === '/subsidy-calculator' || hash === '#subsidy-calculator') {
        setPublicRoute('calculator');
        setActiveBlog(null);
        setTimeout(() => document.getElementById('subsidy-calculator')?.scrollIntoView({ behavior: 'smooth' }), 60);
      } else if (path === '/reviews' || hash === '#feedback-section') {
        setPublicRoute('reviews');
        setActiveBlog(null);
        setTimeout(() => document.getElementById('feedback-section')?.scrollIntoView({ behavior: 'smooth' }), 60);
      } else if (path === '/blogs' || hash === '#blogs-section') {
        setPublicRoute('blogs');
        setActiveBlog(null);
        setTimeout(() => document.getElementById('blogs-section')?.scrollIntoView({ behavior: 'smooth' }), 60);
      } else if (path.startsWith('/blogs/')) {
        const slugId = decodeURIComponent(path.replace('/blogs/', ''));
        setPublicRoute('blog-detail');
        const matched = blogs.find((b) => (b.id || b._id) === slugId);
        if (matched) {
          setActiveBlog(matched);
        }
      } else {
        setPublicRoute('home');
        setActiveBlog(null);
      }
    };

    syncRouteFromLocation();
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, [blogs]);

  const navigatePublicRoute = (route, path, sectionId) => {
    setActiveView('public');
    setActiveBlog(null);
    setPublicRoute(route);
    if (window.location.pathname !== path || window.location.hash) {
      window.history.pushState(null, '', path);
    }
    if (sectionId) {
      setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openBlog = (blog) => {
    const blogId = blog.id || blog._id;
    setActiveView('public');
    setActiveBlog(blog);
    setPublicRoute('blog-detail');
    if (blogId) {
      window.history.pushState(null, '', `/blogs/${encodeURIComponent(blogId)}`);
    }
  };

  const closeBlog = () => {
    setActiveBlog(null);
    setPublicRoute('blogs');
    window.history.pushState(null, '', '/blogs');
  };

  // ---------------- LIFECYCLE: IP GEOLOCATION + NODE API FETCH ----------------
  useEffect(() => {
    const detectCity = async () => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);
        const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data?.city) {
            setCurrentCity(data.city);
          }
        }
      } catch {
        // Fallback stays Nashik / Maharashtra
      }
    };
    detectCity();

    if (API_BASE_URL) {
      Promise.all([
        fetch(`${API_BASE_URL}/bookings`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${API_BASE_URL}/blogs`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${API_BASE_URL}/feedbacks`).then((r) => (r.ok ? r.json() : null))
      ])
        .then(([bks, blgs, fbs]) => {
          if (Array.isArray(bks)) setBookings(bks);
          if (Array.isArray(blgs) && blgs.length) setBlogs(blgs);
          if (Array.isArray(fbs) && fbs.length) setFeedbacks(fbs);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => saveLocal('so_bookings', bookings), [bookings]);
  useEffect(() => saveLocal('so_users', users), [users]);
  useEffect(() => saveLocal('so_blogs', blogs), [blogs]);
  useEffect(() => saveLocal('so_feedbacks', feedbacks), [feedbacks]);
  useEffect(() => saveLocal('so_custom_logo', customLogo), [customLogo]);

  useEffect(() => {
    if (otpResendTimer <= 0) return;
    const t = setInterval(() => setOtpResendTimer((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [otpResendTimer]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const t = setInterval(() => {
      setLockoutSeconds((s) => {
        if (s <= 1) setFailedAuthAttempts(0);
        return Math.max(0, s - 1);
      });
    }, 1000);
    return () => clearInterval(t);
  }, [lockoutSeconds]);

  // ---------------- LIFECYCLE: 2-SECOND & 40% SCROLL POPUP TRIGGERS ----------------
  useEffect(() => {
    const timer = setTimeout(() => {
      if (closeCountRef.current === 0 && activeView === 'public') {
        setConsultationOpen(true);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [activeView]);

  useEffect(() => {
    const onScroll = () => {
      if (
        closeCountRef.current === 1 &&
        !scrollTriggerFiredRef.current &&
        !consultationOpen &&
        activeView === 'public'
      ) {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (docHeight > 0 && scrollTop / docHeight >= 0.4) {
          scrollTriggerFiredRef.current = true;
          setConsultationOpen(true);
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [consultationOpen, activeView]);

  // ---------------- HANDLERS: CONSULTATION MODAL & PIN DETECTION ----------------
  const openConsultation = () => {
    setModalStep(1);
    setStep1Error('');
    setStep2Error('');
    setConsultationOpen(true);
  };

  const closeConsultation = () => {
    setConsultationOpen(false);
    closeCountRef.current += 1;
  };

  const handlePincodeChange = async (value) => {
    const pin = value.replace(/\D/g, '').slice(0, 6);
    setLeadPincode(pin);
    if (pin.length < 6) {
      setDetectedPinCity('');
      setPinCityHint('');
      return;
    }
    setPinCityHint('Detecting city...');
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
          const po = data[0].PostOffice[0];
          const city = po.District || po.Block || po.Name;
          const state = po.State || '';
          if (city) {
            setDetectedPinCity(city);
            setCurrentCity(city);
            setPinCityHint(`📍 Detected: ${city}${state ? ', ' + state : ''}`);
            return;
          }
        }
      }
      setPinCityHint('PIN code verified.');
    } catch {
      setPinCityHint('');
    }
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    const nameClean = leadName.trim();
    const phoneClean = leadPhone.replace(/\D/g, '');
    const pinClean = leadPincode.replace(/\D/g, '');

    if (nameClean.length < 2) {
      setStep1Error('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phoneClean)) {
      setStep1Error('Please enter a valid 10-digit Indian WhatsApp mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(pinClean)) {
      setStep1Error('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (!acceptedTerms) {
      setStep1Error('Please agree to the Terms & Privacy Policy.');
      return;
    }

    setStep1Error('');
    setStep2Error('');
    setSelectedSlot('');
    setModalStep(2);
  };

  const getSlotCount = (dateIso, slotLabel) =>
    bookings.filter((b) => b.date === dateIso && b.timeSlot === slotLabel && b.status !== 'Cancelled').length;

  const handleFinalBooking = async () => {
    if (!selectedDate || !selectedSlot) {
      setStep2Error('Please select an available 1-hour time slot.');
      return;
    }
    if (PERMANENTLY_BLOCKED_SLOTS.includes(selectedSlot)) {
      setStep2Error('This time slot is permanently unavailable.');
      return;
    }
    if (getSlotCount(selectedDate, selectedSlot) >= MAX_CAPACITY_PER_SLOT) {
      setStep2Error('Sorry! This time slot was just booked. Please select another slot.');
      return;
    }

    setIsSubmittingBooking(true);
    setStep2Error('');

    const payload = {
      name: leadName.trim(),
      phone: leadPhone.replace(/\D/g, ''),
      pincode: leadPincode.replace(/\D/g, ''),
      city: detectedPinCity || currentCity,
      billRange: selectedBill,
      date: selectedDate,
      timeSlot: selectedSlot,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    try {
      let savedBooking = { id: 'SOS-' + Math.floor(100000 + Math.random() * 900000), ...payload };
      let autoPassword = '';

      if (API_BASE_URL) {
        const res = await fetch(`${API_BASE_URL}/bookings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error === 'SLOT_FULL' ? 'SLOT_FULL' : data.error || 'Booking failed');
        }
        savedBooking = { id: data.booking._id || savedBooking.id, ...data.booking };
        autoPassword = data.generatedPassword || '';
      } else {
        const existingUser = users.find((u) => u.identifier === payload.phone);
        if (!existingUser) {
          autoPassword = 'Solar' + payload.phone.slice(-4);
          setUsers((prev) => [
            ...prev,
            {
              id: 'usr-' + Date.now(),
              name: payload.name,
              identifier: payload.phone,
              password: autoPassword,
              provider: 'phone',
              isVerified: true,
              createdAt: new Date().toISOString()
            }
          ]);
        }
      }

      setBookings((prev) => [savedBooking, ...prev]);
      setConfirmedBooking(savedBooking);
      setGeneratedPass(autoPassword);
      setModalStep(3);
      showToast('Consultation slot confirmed successfully!');
    } catch (err) {
      setStep2Error(
        err.message === 'SLOT_FULL'
          ? 'This slot just reached full capacity. Please choose another available slot.'
          : err.message || 'Unable to confirm slot right now.'
      );
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // ---------------- HANDLERS: USER AUTH (OTP, MOBILE, EMAIL & GOOGLE) ----------------
  const recordFailedAuth = (msg) => {
    const next = failedAuthAttempts + 1;
    setFailedAuthAttempts(next);
    if (next >= 5) {
      setLockoutSeconds(120);
      setAuthError('Account safety lock triggered: Too many failed attempts. Please wait 2 minutes.');
    } else {
      setAuthError(`${msg} (${5 - next} attempts remaining before safety lock)`);
    }
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (lockoutSeconds > 0) {
      setAuthError(`Account temporarily locked for safety. Try again in ${lockoutSeconds}s.`);
      return;
    }

    const rawId = authIdentifier.trim();
    const idClean = authMethod === 'phone' ? rawId.replace(/\D/g, '') : rawId.toLowerCase();
    setAuthError('');

    if (authMethod === 'phone' && !/^[6-9]\d{9}$/.test(idClean)) {
      setAuthError('Please enter a valid 10-digit Indian mobile number for OTP.');
      return;
    }
    if (authMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(idClean)) {
      setAuthError('Please enter a valid email address for OTP.');
      return;
    }

    try {
      if (API_BASE_URL) {
        const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: idClean })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not send OTP.');
        setDemoOtpCode(data.demoOtp || '');
      } else {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        setDemoOtpCode(code);
      }

      setOtpSent(true);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpResendTimer(30);
      showToast(`6-digit OTP sent to ${authMethod === 'phone' ? '+91 ' + idClean : idClean}`);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
    } catch (err) {
      setAuthError(err.message || 'Unable to send OTP right now.');
    }
  };

  const handleOtpDigitChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);
    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (lockoutSeconds > 0) {
      setAuthError(`Account temporarily locked for safety. Try again in ${lockoutSeconds}s.`);
      return;
    }

    const enteredOtp = otpDigits.join('');
    if (enteredOtp.length !== 6) {
      setAuthError('Please enter all 6 digits of your OTP.');
      return;
    }

    const rawId = authIdentifier.trim();
    const idClean = authMethod === 'phone' ? rawId.replace(/\D/g, '') : rawId.toLowerCase();
    setAuthError('');

    try {
      if (API_BASE_URL) {
        const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: idClean, otp: enteredOtp, name: authName.trim() })
        });
        const data = await res.json();
        if (!res.ok) {
          recordFailedAuth(data.error || 'Invalid OTP code.');
          return;
        }
        setLoggedUser({ ...data.user, verifiedVia: 'OTP Verified' });
      } else {
        if (enteredOtp !== demoOtpCode) {
          recordFailedAuth('Incorrect OTP code.');
          return;
        }
        let matched = users.find((u) => u.identifier === idClean);
        if (!matched) {
          matched = {
            id: 'usr-otp-' + Date.now(),
            name: authName.trim() || 'Solar Customer',
            identifier: idClean,
            provider: authMethod,
            isVerified: true,
            verifiedVia: 'OTP Verified',
            createdAt: new Date().toISOString()
          };
          setUsers((prev) => [...prev, matched]);
        } else {
          matched = { ...matched, isVerified: true, verifiedVia: 'OTP Verified' };
        }
        setLoggedUser(matched);
      }

      setFailedAuthAttempts(0);
      setOtpSent(false);
      setDemoOtpCode('');
      setOtpDigits(['', '', '', '', '', '']);
      showToast('OTP verified! Signed in securely.');
    } catch (err) {
      setAuthError(err.message || 'Verification failed.');
    }
  };

  const handleUserAuthSubmit = (e) => {
    e.preventDefault();
    if (lockoutSeconds > 0) {
      setAuthError(`Account temporarily locked for safety. Try again in ${lockoutSeconds}s.`);
      return;
    }
    const rawId = authIdentifier.trim();
    const idClean = authMethod === 'phone' ? rawId.replace(/\D/g, '') : rawId.toLowerCase();
    const passClean = authPassword.trim();
    setAuthError('');

    if (authMethod === 'phone' && !/^[6-9]\d{9}$/.test(idClean)) {
      setAuthError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (authMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(idClean)) {
      setAuthError('Please enter a valid email address.');
      return;
    }

    if (userAuthMode === 'signup') {
      if (passClean.length < 6 || !/[A-Z]/.test(passClean) || !/[0-9]/.test(passClean)) {
        setAuthError(
          'Password must be at least 6 characters and include at least 1 uppercase letter (A-Z) and 1 number (0-9).'
        );
        return;
      }
      if (users.some((u) => u.identifier === idClean)) {
        setAuthError(
          `An account already exists with this ${authMethod === 'phone' ? 'mobile number' : 'email'}. Please log in.`
        );
        return;
      }
      const newUser = {
        id: 'usr-' + Date.now(),
        name: authName.trim() || 'Solar Customer',
        identifier: idClean,
        provider: authMethod,
        password: passClean,
        isVerified: true,
        verifiedVia: 'Password Protected',
        createdAt: new Date().toISOString()
      };
      setUsers((prev) => [...prev, newUser]);
      setLoggedUser(newUser);
      setFailedAuthAttempts(0);
      showToast('Account created! Welcome to Solar Optics Solution.');
    } else {
      const matched = users.find((u) => u.identifier === idClean && u.password === passClean);
      if (matched) {
        setLoggedUser({ ...matched, verifiedVia: 'Password Protected' });
        setFailedAuthAttempts(0);
        showToast(`Welcome back, ${matched.name}!`);
      } else {
        recordFailedAuth('Invalid credentials.');
        return;
      }
    }
    setAuthPassword('');
  };

  const handleGoogleSignIn = async (e) => {
    e.preventDefault();
    const emailClean = googleEmailInput.trim().toLowerCase();
    setAuthError('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      setAuthError('Please enter a valid Google email address (e.g., name@gmail.com).');
      return;
    }

    const displayName =
      googleNameInput.trim() ||
      emailClean
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    try {
      if (API_BASE_URL) {
        const res = await fetch(`${API_BASE_URL}/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailClean, name: displayName })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Google sign-in failed');
        setLoggedUser(data.user);
      } else {
        let existing = users.find((u) => u.identifier === emailClean);
        if (!existing) {
          existing = {
            id: 'usr-google-' + Date.now(),
            name: displayName,
            identifier: emailClean,
            provider: 'google',
            createdAt: new Date().toISOString()
          };
          setUsers((prev) => [...prev, existing]);
        }
        setLoggedUser(existing);
      }
      setGooglePromptOpen(false);
      setGoogleEmailInput('');
      setGoogleNameInput('');
      showToast(`Signed in with Google as ${displayName}!`);
    } catch (err) {
      setAuthError(err.message || 'Could not complete Google Sign-In.');
    }
  };

  // ---------------- HANDLERS: ADMIN DASHBOARD ----------------
  const handleAdminLogin = (e) => {
    e.preventDefault();
    const validEmails = ['contact.solaroptics@gmail.com', 'admin@solaroptics.in'];
    if (
      validEmails.includes(adminEmail.trim().toLowerCase()) &&
      (adminPass === 'Admin@2026' || adminPass === 'admin123')
    ) {
      setAdminAuthenticated(true);
      setAdminError('');
      showToast('Admin authenticated successfully.');
    } else {
      setAdminError('Invalid credentials. Default: contact.solaroptics@gmail.com / Admin@2026');
    }
  };

  const handleExportCSV = () => {
    if (!bookings.length) {
      showToast('No consumer leads available to export yet.', 'error');
      return;
    }
    const headers = ['Date', 'Time Slot', 'Customer Name', 'WhatsApp Number', 'PIN Code', 'District/City', 'Monthly Bill', 'Status'];
    const rows = bookings.map((b) => [
      b.date,
      b.timeSlot,
      `"${(b.name || '').replace(/"/g, '""')}"`,
      `+91 ${b.phone}`,
      b.pincode,
      `"${(b.city || '').replace(/"/g, '""')}"`,
      `"${(b.billRange || '').replace(/"/g, '""')}"`,
      b.status || 'Confirmed'
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SolarOptics_Consumer_Leads_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Consumer leads exported to CSV!');
  };

  const handleSaveBlog = (e) => {
    e.preventDefault();
    const payload = {
      id: editBlogId || 'blog-' + Date.now(),
      title: blogTitle.trim(),
      category: blogCat.trim(),
      image:
        blogImg.trim() ||
        'https://drive.google.com/file/d/19PRNsrsP-RR-KFGGew8Q_dZNGhW4emuz/view?usp=sharing',
      content: blogContent.trim()
    };
    if (editBlogId) {
      setBlogs((prev) => prev.map((b) => (b.id === editBlogId ? payload : b)));
    } else {
      setBlogs((prev) => [payload, ...prev]);
    }
    setEditBlogId('');
    setBlogTitle('');
    setBlogCat('');
    setBlogImg('');
    setBlogContent('');
    showToast('Blog post published live!');
  };

  const handleSaveFeedback = (e) => {
    e.preventDefault();
    const payload = {
      id: 'fb-' + Date.now(),
      name: fbName.trim(),
      city: fbCity.trim(),
      system: fbSystem.trim(),
      image:
        fbImg.trim() ||
        'https://drive.google.com/file/d/1xzwMEih6KF6qmu5XwX-J0-4fowMJ6KWr/view?usp=sharing',
      quote: fbQuote.trim()
    };
    setFeedbacks((prev) => [payload, ...prev]);
    setFbName('');
    setFbCity('');
    setFbSystem('');
    setFbImg('');
    setFbQuote('');
    showToast('Customer feedback published live!');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCustomLogo(ev.target.result);
      showToast('Logo & transparent circular browser tab icon updated!');
    };
    reader.readAsDataURL(file);
  };

  const copyToClipboard = (text, key) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    setCopiedKey(key);
    showToast('Code copied to clipboard!');
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const downloadTextFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  };

  // ---------------- CALCULATOR & DERIVED VALUES ----------------
  const calcKw = Math.max(1, Math.min(10, Math.round(calcBill / 1150)));
  const calcSubsidy = calcKw === 1 ? 30000 : calcKw === 2 ? 60000 : 78000;
  const calcAnnualSavings = Math.round(calcBill * 12 * 0.92);

  const districtOptions = useMemo(() => {
    const exists = MAHARASHTRA_DISTRICTS.some(
      (d) => d.toLowerCase() === currentCity.toLowerCase() || d.toLowerCase().includes(currentCity.toLowerCase())
    );
    return exists ? MAHARASHTRA_DISTRICTS : [currentCity, ...MAHARASHTRA_DISTRICTS];
  }, [currentCity]);

  const filteredAdminBookings = useMemo(
    () => (adminDateFilter ? bookings.filter((b) => b.date === adminDateFilter) : bookings),
    [bookings, adminDateFilter]
  );

  const loggedUserBookings = useMemo(() => {
    if (!loggedUser) return [];
    const digits = (loggedUser.identifier || '').replace(/\D/g, '');
    return bookings.filter(
      (b) =>
        (digits && b.phone === digits) ||
        (b.name && b.name.toLowerCase() === (loggedUser.name || '').toLowerCase())
    );
  }, [bookings, loggedUser]);

  const seoMeta = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://YOUR_DOMAIN.com';

    if (activeView === 'admin') {
      return {
        title: 'EPC Admin Portal | SolarOptics',
        description: 'Internal operations dashboard for SOLAR OPTICS ENERGY SOLUTIONS.',
        canonical: `${origin}/admin`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        jsonLd: null
      };
    }

    if (activeBlog) {
      const blogId = activeBlog.id || activeBlog._id || 'guide';
      const shortTitle =
        activeBlog.title.length > 46 ? `${activeBlog.title.slice(0, 43).trim()}...` : activeBlog.title;
      const cleanDesc = (activeBlog.content || '').replace(/\s+/g, ' ').trim();
      const description =
        cleanDesc.length > 155 ? `${cleanDesc.slice(0, 152).trim()}...` : cleanDesc || 'Solar EPC guide by SolarOptics.';
      return {
        title: `${shortTitle} | SolarOptics`,
        description,
        canonical: `${origin}/blogs/${encodeURIComponent(blogId)}`,
        robots: 'index, follow',
        ogType: 'article',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: activeBlog.title,
          description,
          articleSection: activeBlog.category,
          author: {
            '@type': 'Organization',
            name: 'SOLAR OPTICS ENERGY SOLUTIONS'
          },
          publisher: {
            '@type': 'Organization',
            name: 'SOLAR OPTICS ENERGY SOLUTIONS'
          }
        }
      };
    }

    if (publicRoute === 'calculator') {
      return {
        title: 'PM Surya Ghar Subsidy Calculator | SolarOptics',
        description:
          'Calculate your exact PM Surya Ghar rooftop solar subsidy up to ₹78,000, recommended kW size, and annual MSEDCL bill savings in seconds.',
        canonical: `${origin}/subsidy-calculator`,
        robots: 'index, follow',
        ogType: 'website',
        jsonLd: null
      };
    }

    if (publicRoute === 'reviews') {
      return {
        title: 'Verified Solar Customer Reviews | SolarOptics',
        description:
          'Read verified homeowner testimonials from Nashik, Pune, and Kolhapur saving up to 90% on MSEDCL bills with SolarOptics EPC installations.',
        canonical: `${origin}/reviews`,
        robots: 'index, follow',
        ogType: 'website',
        jsonLd: null
      };
    }

    if (publicRoute === 'blogs') {
      return {
        title: 'Solar EPC Guides & Net Metering Blog | SolarOptics',
        description:
          'Explore expert guides on PM Surya Ghar subsidy claims, MSEDCL bi-directional net metering, and TOPCon bifacial solar panels in Maharashtra.',
        canonical: `${origin}/blogs`,
        robots: 'index, follow',
        ogType: 'website',
        jsonLd: null
      };
    }

    return {
      title: `SolarOptics – Rooftop Solar & Zero Bill in ${currentCity}`,
      description: `Switch to rooftop solar in ${currentCity} with ₹0 down payment & up to ₹78,000 PM Surya Ghar subsidy. Book a free site survey with SolarOptics.`,
      canonical: `${origin}/`,
      robots: 'index, follow',
      ogType: 'website',
      jsonLd: null
    };
  }, [activeView, activeBlog, publicRoute, currentCity]);

  // ============================================================================
  // 7. RENDER UI
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#F5F7F2] text-[#16261E] font-sans selection:bg-[#1B4332] selection:text-white">
      <Helmet>
        <title>{seoMeta.title}</title>
        <meta name="description" content={seoMeta.description} />
        <meta name="robots" content={seoMeta.robots} />
        <link rel="canonical" href={seoMeta.canonical} />
        <meta property="og:title" content={seoMeta.title} />
        <meta property="og:description" content={seoMeta.description} />
        <meta property="og:url" content={seoMeta.canonical} />
        <meta property="og:type" content={seoMeta.ogType} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoMeta.title} />
        <meta name="twitter:description" content={seoMeta.description} />
        {seoMeta.jsonLd && <script type="application/ld+json">{JSON.stringify(seoMeta.jsonLd)}</script>}
      </Helmet>
      {/* TOAST NOTIFICATIONS */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`${
              t.type === 'error' ? 'bg-red-700' : 'bg-[#1B4332]'
            } text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-xl border border-white/15 flex items-center gap-2 pointer-events-auto`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#E9A825]" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* FLOATING WHATSAPP CONNECT BUTTON */}
      <a
        href={`https://wa.me/${COMPANY_CONTACT.phoneRaw}?text=${encodeURIComponent(
          'Hello SOLAR OPTICS ENERGY SOLUTIONS! I would like a free rooftop solar consultation.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 left-5 z-40 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-full shadow-xl flex items-center gap-2 transition-transform hover:scale-105"
      >
        <WhatsAppIcon className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp: 8390538601</span>
      </a>

      {/* ========================================================= */}
      {/* TOP UTILITY BAR + STICKY HEADER                           */}
      {/* ========================================================= */}
      <div className="bg-[#1B4332] text-[#E6EFE8] border-b border-[#122E22]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-medium">
          <div className="flex items-center gap-2">
            <Sun className="w-3.5 h-3.5 text-[#E9A825] shrink-0" />
            <span>
              PM Surya Ghar subsidy up to <strong className="text-white font-bold">₹78,000</strong> · Net-metering &amp;
              paperwork handled end-to-end
            </span>
          </div>
          <div className="flex items-center gap-4 sm:gap-5">
            <a
              href={`tel:+${COMPANY_CONTACT.phoneRaw}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#95B89C]" />
              <span>+91 83905 38601</span>
            </a>
            <a
              href={`https://wa.me/${COMPANY_CONTACT.phoneRaw}?text=${encodeURIComponent(
                'Hello SOLAR OPTICS ENERGY SOLUTIONS! I would like a free rooftop solar consultation.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-[#F7F9F4]/95 backdrop-blur-md border-b border-[#DCE4D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <button
              onClick={() => navigatePublicRoute('home', '/', null)}
              className="flex items-center gap-3 group text-left cursor-pointer"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full shrink-0 transition-transform group-hover:scale-105 flex items-center justify-center">
                {customLogo ? (
                  <img
                    src={customLogo}
                    alt="Solar Optics Energy Solutions"
                    className="w-full h-full object-cover rounded-full shadow-xs border border-[#1B4332]/20"
                  />
                ) : (
                  <div
                    dangerouslySetInnerHTML={{ __html: DEFAULT_LOGO_SVG_STRING }}
                    className="w-full h-full drop-shadow-xs"
                  />
                )}
              </div>
              <div className="leading-none">
                <span
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  className="block font-extrabold text-lg sm:text-[22px] tracking-tight text-[#163A28]"
                >
                  SOLAR OPTICS
                </span>
                <span className="block text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.26em] text-[#465E50] mt-1">
                  ENERGY SOLUTIONS
                </span>
              </div>
            </button>

            <div className="hidden lg:flex items-center gap-7">
              <div className="flex items-center bg-white border border-[#D4DDD0] rounded-full px-4 py-2 text-sm font-medium text-[#16261E] shadow-xs hover:border-[#1B4332]/50 transition-colors">
                <MapPin className="w-4 h-4 text-[#163A28] mr-2 shrink-0" />
                <select
                  aria-label="Select District in Maharashtra"
                  value={currentCity}
                  onChange={(e) => setCurrentCity(e.target.value)}
                  className="bg-transparent font-medium text-[#16261E] focus:outline-none cursor-pointer pr-2 min-w-[130px]"
                >
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d === 'Maharashtra' ? 'All Maharashtra' : d}
                    </option>
                  ))}
                </select>
              </div>

              <nav className="flex items-center gap-6">
                <a
                  href="/blogs"
                  onClick={(e) => {
                    e.preventDefault();
                    navigatePublicRoute('blogs', '/blogs', 'blogs-section');
                  }}
                  className="text-[15px] font-medium text-[#2A3B32] hover:text-[#1B4332] transition-colors"
                >
                  Blogs
                </a>
                <a
                  href="/reviews"
                  onClick={(e) => {
                    e.preventDefault();
                    navigatePublicRoute('reviews', '/reviews', 'feedback-section');
                  }}
                  className="text-[15px] font-medium text-[#2A3B32] hover:text-[#1B4332] transition-colors"
                >
                  Customer Feedback
                </a>
                <button
                  onClick={() => setUserModalOpen(true)}
                  className="text-[15px] font-medium text-[#2A3B32] hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  {loggedUser ? `${loggedUser.name.split(' ')[0]}'s Slots` : 'Make User Account / Login'}
                </button>
                <button
                  onClick={openConsultation}
                  className="bg-[#1B4332] hover:bg-[#122E22] text-white text-[15px] font-semibold px-6 py-2.5 rounded-full shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  Fill Form
                </button>
              </nav>
            </div>

            <div className="flex items-center gap-2.5 lg:hidden">
              <button
                onClick={openConsultation}
                className="bg-[#1B4332] hover:bg-[#122E22] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full shadow cursor-pointer"
              >
                Fill Form
              </button>
              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle Mobile Menu"
                className="w-10 h-10 rounded-full bg-white border border-[#D4DDD0] text-[#1B4332] hover:bg-[#EBF2EC] flex items-center justify-center shadow-xs cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width District Pill Bar on Mobile & Tablet */}
        <div className="lg:hidden border-t border-[#E4EBE0] bg-[#F7F9F4] px-4 py-2.5">
          <div className="flex items-center justify-between bg-white border border-[#D4DDD0] rounded-full px-4 py-2 shadow-2xs">
            <div className="flex items-center gap-2 w-full">
              <MapPin className="w-4 h-4 text-[#163A28] shrink-0" />
              <select
                aria-label="Select District in Maharashtra"
                value={currentCity}
                onChange={(e) => setCurrentCity(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-[#16261E] focus:outline-none cursor-pointer"
              >
                {districtOptions.map((d) => (
                  <option key={d} value={d}>
                    {d === 'Maharashtra' ? 'All Maharashtra' : d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Collapsible Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#F7F9F4] border-t border-[#95B89C]/40 px-4 pt-3 pb-6 space-y-3 shadow-xl">
            <a
              href="/blogs"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                navigatePublicRoute('blogs', '/blogs', 'blogs-section');
              }}
              className="block px-4 py-3 rounded-xl text-base font-semibold text-[#1B4332] hover:bg-[#EBF2EC]"
            >
              Blogs
            </a>
            <a
              href="/reviews"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                navigatePublicRoute('reviews', '/reviews', 'feedback-section');
              }}
              className="block px-4 py-3 rounded-xl text-base font-semibold text-[#1B4332] hover:bg-[#EBF2EC]"
            >
              Customer Feedback
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setUserModalOpen(true);
              }}
              className="w-full text-left px-4 py-3 rounded-xl text-base font-semibold text-[#1B4332] hover:bg-[#EBF2EC]"
            >
              {loggedUser ? `${loggedUser.name.split(' ')[0]}'s Slots` : 'Make User Account / Login'}
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openConsultation();
              }}
              className="w-full bg-[#1B4332] text-white font-bold py-3.5 rounded-full shadow-md"
            >
              Fill Form — Book Free Consultation
            </button>
            <div className="flex items-center justify-center gap-3 pt-2">
              <a
                href={COMPANY_CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-[#95B89C]/60 flex items-center justify-center text-[#1B4332]"
              >
                <InstagramIcon className="w-5 h-5" />
              </a>
              <a
                href={COMPANY_CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-[#95B89C]/60 flex items-center justify-center text-[#1B4332]"
              >
                <LinkedInIcon className="w-5 h-5" />
              </a>
              <a
                href={COMPANY_CONTACT.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-[#95B89C]/60 flex items-center justify-center text-[#1B4332]"
              >
                <FacebookIcon className="w-5 h-5" />
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ========================================================= */}
      {/* PUBLIC LANDING VIEW                                       */}
      {/* ========================================================= */}
      {activeView === 'public' && (
        <main>
          {/* EDITORIAL HERO SECTION */}
          <section className="relative overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-24 bg-[#F5F7F2]">
            <svg
              aria-hidden="true"
              viewBox="0 0 600 600"
              className="pointer-events-none absolute -right-24 sm:-right-12 top-1/2 -translate-y-1/2 w-[520px] sm:w-[680px] h-[520px] sm:h-[680px] text-[#95B89C]/20"
            >
              <g transform="translate(300,300)" fill="currentColor">
                {Array.from({ length: 16 }).map((_, idx) => (
                  <polygon
                    key={idx}
                    points="-12,-290 12,-290 5,-60 -5,-60"
                    transform={`rotate(${idx * 22.5})`}
                  />
                ))}
              </g>
            </svg>
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#DCE6D9]/60 blur-3xl" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#3E5C4B]">
                      <span className="w-6 h-[1.5px] bg-[#6E8F7B]" />
                      <span>ROOFTOP SOLAR EPC · {currentCity.toUpperCase()}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 bg-[#EBF2EC] border border-[#95B89C]/70 text-[#1B4332] rounded-full px-3 py-1 text-[11px] font-bold">
                      <Star className="w-3 h-3 text-[#E9A825] fill-[#E9A825]" />
                      Maharashtra's Trusted Solar Company
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h1
                      style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                      className="font-bold text-4xl sm:text-5xl lg:text-[58px] text-[#163A28] leading-[1.08] tracking-tight"
                    >
                      Get Zero Light Bill in{' '}
                      <span className="relative inline-block">
                        <span>{currentCity}</span>
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 220 14"
                          preserveAspectRatio="none"
                          className="absolute -bottom-1.5 left-0 w-full h-3 text-[#8EB497]"
                        >
                          <path
                            d="M3 10 C 65 2, 155 2, 217 9"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </h1>
                    <p
                      style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                      className="text-xl sm:text-2xl lg:text-[28px] font-semibold text-[#2E5D44] pt-1"
                    >
                      — Book a Consultation Slot Now
                    </p>
                  </div>

                  <p className="text-base sm:text-lg text-[#455A4F] max-w-xl leading-relaxed">
                    Switch to solar at <strong className="text-[#163A28]">₹0 investment</strong>. Book a free
                    consultation &amp; save up to <strong className="text-[#163A28]">₹78,000</strong> with the PM Surya
                    Ghar subsidy — we handle design, MSEDCL net-metering and every form.
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <button
                      onClick={openConsultation}
                      className="bg-[#1B4332] hover:bg-[#122E22] hover:-translate-y-0.5 text-white font-semibold text-sm sm:text-base px-7 py-4 rounded-full shadow-lg hover:shadow-xl transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Book Free Consultation Slot</span>
                    </button>
                    <a
                      href={`https://wa.me/${COMPANY_CONTACT.phoneRaw}?text=${encodeURIComponent(
                        `Hello SOLAR OPTICS ENERGY SOLUTIONS! I want to get zero light bill in ${currentCity} with PM Surya Ghar subsidy.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white hover:bg-[#EBF2EC] hover:-translate-y-0.5 text-[#163A28] border border-[#CFDAD0] font-semibold text-sm sm:text-base px-7 py-4 rounded-full transition-all inline-flex items-center justify-center gap-2.5 shadow-xs"
                    >
                      <WhatsAppIcon className="w-5 h-5 text-[#25D366]" />
                      <span>WhatsApp Us</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#95B89C]/45 max-w-xl">
                    <div>
                      <p
                        style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                        className="font-bold text-2xl sm:text-3xl text-[#163A28]"
                      >
                        ₹78,000
                      </p>
                      <p className="text-xs sm:text-sm text-[#4A6155] font-medium">Max Govt. Subsidy</p>
                    </div>
                    <div>
                      <p
                        style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                        className="font-bold text-2xl sm:text-3xl text-[#163A28]"
                      >
                        90%+
                      </p>
                      <p className="text-xs sm:text-sm text-[#4A6155] font-medium">Monthly Bill Reduction</p>
                    </div>
                    <div>
                      <p
                        style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                        className="font-bold text-2xl sm:text-3xl text-[#163A28]"
                      >
                        25 Yrs
                      </p>
                      <p className="text-xs sm:text-sm text-[#4A6155] font-medium">Linear Output Warranty</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#1B4332]">
                    <img
                      src="https://drive.google.com/file/d/1xzwMEih6KF6qmu5XwX-J0-4fowMJ6KWr/view?usp=sharing"
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://placehold.co/800x900/1B4332/F5F7F2?text=Solar+Optics+Rooftop+Solar';
                      }}
                      alt="Solar Optics Rooftop Solar Installation"
                      className="w-full h-[400px] sm:h-[460px] object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B4332] via-[#1B4332]/25 to-transparent" />
                    <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                      <span className="bg-white/95 text-[#1B4332] text-xs font-bold px-3.5 py-1.5 rounded-full shadow">
                        MNRE &amp; MSEDCL Approved
                      </span>
                      <span className="bg-[#E9A825] text-[#122E22] text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow">
                        0% EMI Available
                      </span>
                    </div>
                    <div className="absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-lg border border-[#95B89C]/40">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#2D6A4F]">
                          Live Slot Availability
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          <span className="w-2 h-2 rounded-full bg-emerald-600" /> Open Today
                        </span>
                      </div>
                      <p className="font-bold text-[#1B4332] text-base sm:text-lg">
                        Free 3D Shadow Analysis &amp; Subsidy Eligibility Check
                      </p>
                      <button
                        onClick={openConsultation}
                        className="mt-3 w-full bg-[#1B4332] hover:bg-[#122E22] text-white text-sm font-bold py-2.5 rounded-full transition-colors cursor-pointer"
                      >
                        Reserve Your 1-Hour Slot →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* INTERACTIVE PM SURYA GHAR SUBSIDY CALCULATOR */}
          <section id="subsidy-calculator" className="py-16 bg-white border-y border-[#95B89C]/40">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#2D6A4F] bg-[#EBF2EC] px-3 py-1 rounded-full">
                  Instant Solar Estimator
                </span>
                <h2 className="font-extrabold text-2xl sm:text-4xl text-[#1B4332] mt-3">
                  Check Your PM Surya Ghar Subsidy &amp; Savings
                </h2>
                <p className="text-sm sm:text-base text-[#4A6155] mt-2">
                  Slide to match your average monthly electricity bill in{' '}
                  <span className="font-bold text-[#1B4332]">{currentCity}</span>.
                </p>
              </div>

              <div className="bg-[#F5F7F2] rounded-3xl p-6 sm:p-10 border border-[#95B89C]/60 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <label htmlFor="calc-slider" className="text-sm font-bold text-[#1B4332]">
                        Monthly Electricity Bill
                      </label>
                      <span className="font-extrabold text-2xl sm:text-3xl text-[#1B4332]">
                        ₹{calcBill.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <input
                      id="calc-slider"
                      type="range"
                      min={1000}
                      max={15000}
                      step={500}
                      value={calcBill}
                      onChange={(e) => setCalcBill(Number(e.target.value))}
                      className="w-full h-3 bg-[#D8E6DB] rounded-lg appearance-none cursor-pointer accent-[#1B4332]"
                    />
                    <div className="flex justify-between text-xs text-[#526B5E] mt-1 font-medium">
                      <span>₹1,000</span>
                      <span>₹5,000</span>
                      <span>₹10,000</span>
                      <span>₹15,000+</span>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-[#95B89C]/50 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EBF2EC] flex items-center justify-center text-[#1B4332] shrink-0 font-bold">
                      ₹
                    </div>
                    <p className="text-xs sm:text-sm text-[#384D42]">
                      <strong className="text-[#1B4332] block">Direct Benefit Transfer (DBT):</strong>
                      ₹30,000/kW for first 2 kW + ₹18,000 for 3rd kW (capped at ₹78,000 for 3 kW &amp; above), credited
                      directly to your bank account within 30 days of commissioning.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-[#95B89C]/50 shadow-sm">
                    <span className="text-xs font-semibold text-[#526B5E]">Recommended System</span>
                    <p className="font-extrabold text-2xl sm:text-3xl text-[#1B4332] mt-1">{calcKw} kW</p>
                    <span className="text-[11px] text-[#2D6A4F] font-medium">
                      Needs ~{calcKw * 80} sq.ft shadow-free roof
                    </span>
                  </div>
                  <div className="bg-[#1B4332] text-white p-5 rounded-2xl shadow-md">
                    <span className="text-xs font-semibold text-[#D8E6DB]">Govt. Subsidy</span>
                    <p className="font-extrabold text-2xl sm:text-3xl text-[#E9A825] mt-1">
                      ₹{calcSubsidy.toLocaleString('en-IN')}
                    </p>
                    <span className="text-[11px] text-[#D8E6DB]">PM Surya Ghar DBT</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-[#95B89C]/50 shadow-sm">
                    <span className="text-xs font-semibold text-[#526B5E]">Annual Savings</span>
                    <p className="font-extrabold text-2xl sm:text-3xl text-[#1B4332] mt-1">
                      ₹{calcAnnualSavings.toLocaleString('en-IN')}
                    </p>
                    <span className="text-[11px] text-[#2D6A4F] font-medium">
                      ~{calcKw * 120} units generated/month
                    </span>
                  </div>
                  <div className="bg-[#EBF2EC] p-5 rounded-2xl border border-[#95B89C] flex flex-col justify-between">
                    <span className="text-xs font-bold text-[#1B4332]">Ready to lock your subsidy?</span>
                    <button
                      onClick={openConsultation}
                      className="mt-2 w-full bg-[#1B4332] hover:bg-[#122E22] text-white text-xs sm:text-sm font-bold py-2.5 px-3 rounded-xl transition-colors cursor-pointer"
                    >
                      Book Free Survey →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3-STEP EPC PROCESS + 4 TRUST PILLARS */}
          <section className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-widest text-[#2D6A4F] bg-[#EBF2EC] px-3 py-1 rounded-full">
                  Hassle-Free Turnkey EPC
                </span>
                <h2 className="font-extrabold text-2xl sm:text-4xl text-[#1B4332] mt-3">Go Solar in 3 Simple Steps</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    num: '01',
                    title: '1-on-1 Consultation & 3D Design',
                    desc: 'Book your preferred 1-hour slot. Our solar engineer visits your roof, performs 3D shading analysis, and prepares an exact ROI & subsidy blueprint.'
                  },
                  {
                    num: '02',
                    title: 'MSEDCL Paperwork & Installation',
                    desc: 'We handle 100% of MSEDCL net-metering approvals, National Portal registration, wind-resistant galvanized mounting, and Tier-1 panel installation.'
                  },
                  {
                    num: '03',
                    title: 'Subsidy Credit & Zero Light Bill',
                    desc: 'Bi-directional net meter goes live, your electricity bill drops by up to 90%, and ₹78,000 subsidy is credited straight into your bank account.'
                  }
                ].map((step) => (
                  <div
                    key={step.num}
                    className="bg-white rounded-3xl p-7 border border-[#95B89C]/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-white font-extrabold text-xl flex items-center justify-center mb-5 shadow">
                      {step.num}
                    </div>
                    <h3 className="font-bold text-xl text-[#1B4332] mb-2">{step.title}</h3>
                    <p className="text-sm text-[#4A6155] leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Zero-Leakage Mounting',
                    desc: 'Chemical anchoring & marine-grade waterproofing engineered for 170 km/h Maharashtra monsoon winds.'
                  },
                  {
                    icon: Award,
                    title: 'ALMM Tier-1 TOPCon',
                    desc: 'High-efficiency N-Type Bifacial panels delivering up to 12% extra generation in peak summer heat.'
                  },
                  {
                    icon: Zap,
                    title: '30-Day Subsidy Assist',
                    desc: 'Dedicated documentation manager for National Portal, MSEDCL net meter, and DBT bank credit.'
                  },
                  {
                    icon: Wrench,
                    title: '5-Yr Free Maintenance',
                    desc: 'Proactive remote generation monitoring, quarterly health checks, and rapid local engineer support.'
                  }
                ].map((pillar) => {
                  const IconComp = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="group bg-[#EBF2EC]/70 hover:bg-white rounded-2xl p-5 border border-[#95B89C]/50 hover:border-[#1B4332]/40 transition-all hover:shadow-md"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#1B4332] text-[#E9A825] flex items-center justify-center mb-3.5 group-hover:scale-110 transition-transform">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-base text-[#1B4332] mb-1">{pillar.title}</h4>
                      <p className="text-xs text-[#4A6155] leading-relaxed">{pillar.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CUSTOMER FEEDBACK SECTION */}
          <section id="feedback-section" className="py-16 bg-white border-y border-[#95B89C]/40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#2D6A4F] bg-[#EBF2EC] px-3 py-1 rounded-full">
                    Verified Installations
                  </span>
                  <h2 className="font-extrabold text-2xl sm:text-4xl text-[#1B4332] mt-3">
                    Customer Feedback &amp; Rooftop Stories
                  </h2>
                  <p className="text-sm sm:text-base text-[#4A6155] mt-1">
                    Real homeowners across Maharashtra saving thousands every month with SOLAR OPTICS SOLUTION.
                  </p>
                </div>
                <button
                  onClick={openConsultation}
                  className="self-start sm:self-auto bg-[#1B4332] hover:bg-[#122E22] text-white text-sm font-bold px-5 py-3 rounded-xl shadow cursor-pointer"
                >
                  Get Same Results →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {feedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="bg-[#F5F7F2] rounded-3xl overflow-hidden border border-[#95B89C]/50 shadow-sm flex flex-col"
                  >
                    <div className="relative h-52 bg-[#1B4332]">
                      <img
                        src={fb.image}
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://placehold.co/600x400/1B4332/F5F7F2?text=Rooftop+Solar+Installation';
                        }}
                        alt={fb.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-3 left-3 bg-[#1B4332]/90 text-white text-[11px] font-bold px-3 py-1 rounded-full">
                        {fb.system} • {fb.city}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <p className="text-sm text-[#2D3E35] italic leading-relaxed">"{fb.quote}"</p>
                      <div className="flex items-center justify-between pt-3 border-t border-[#95B89C]/40">
                        <div>
                          <p className="font-bold text-sm text-[#1B4332]">{fb.name}</p>
                          <p className="text-[11px] text-[#2D6A4F] font-semibold">Verified Homeowner, {fb.city}</p>
                        </div>
                        <span className="text-[#E9A825] text-sm font-bold">★★★★★</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* BLOGS SECTION */}
          <section id="blogs-section" className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#2D6A4F] bg-[#EBF2EC] px-3 py-1 rounded-full">
                  Knowledge Hub
                </span>
                <h2 className="font-extrabold text-2xl sm:text-4xl text-[#1B4332] mt-3">
                  Solar Subsidy &amp; Savings Guides
                </h2>
                <p className="text-sm sm:text-base text-[#4A6155] mt-1">
                  Latest updates on PM Surya Ghar Muft Bijli Yojana, MSEDCL net metering, and TOPCon solar technology.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {blogs.map((blog) => (
                  <article
                    key={blog.id}
                    className="bg-white rounded-3xl overflow-hidden border border-[#95B89C]/50 shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <img
                      src={blog.image}
                      onError={(e) => {
                        e.currentTarget.src = 'https://placehold.co/600x400/1B4332/F5F7F2?text=Solar+Optics+Blog';
                      }}
                      alt={blog.title}
                      className="w-full h-48 object-cover bg-[#1B4332]"
                    />
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2D6A4F] bg-[#EBF2EC] px-2.5 py-1 rounded-full">
                          {blog.category}
                        </span>
                        <h3 className="font-bold text-lg text-[#1B4332] mt-2.5 line-clamp-2">{blog.title}</h3>
                        <p className="text-xs sm:text-sm text-[#4A6155] mt-2 line-clamp-3">{blog.content}</p>
                      </div>
                      <button
                        onClick={() => openBlog(blog)}
                        className="self-start text-xs font-extrabold text-[#1B4332] hover:text-[#2D6A4F] flex items-center gap-1 cursor-pointer"
                      >
                        <span>Read Full Guide</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* INTERACTIVE FAQ ACCORDION SECTION */}
          <section className="py-16 bg-white border-t border-[#95B89C]/40">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#2D6A4F] bg-[#EBF2EC] px-3 py-1 rounded-full">
                  Clear Answers
                </span>
                <h2 className="font-extrabold text-2xl sm:text-4xl text-[#1B4332] mt-3">
                  Frequently Asked Questions in {currentCity}
                </h2>
              </div>

              <div className="space-y-3">
                {SOLAR_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={faq.q}
                      className={`rounded-2xl border transition-all ${
                        isOpen
                          ? 'bg-[#F5F7F2] border-[#1B4332]/40 shadow-sm'
                          : 'bg-white border-[#D4DDD0] hover:border-[#95B89C]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <span className="font-bold text-sm sm:text-base text-[#1B4332]">{faq.q}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#1B4332] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 text-xs sm:text-sm text-[#384D42] leading-relaxed border-t border-[#95B89C]/30 pt-3">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CONVERSION BANNER */}
          <section className="py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto bg-[#1B4332] rounded-3xl p-8 sm:p-12 text-white shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <span className="inline-block bg-[#95B89C]/20 text-[#D8E6DB] text-xs font-bold px-3 py-1 rounded-full">
                  Limited Daily Consultation Slots
                </span>
                <h2 className="font-extrabold text-2xl sm:text-4xl leading-tight">
                  Ready for Zero Light Bill in {currentCity}?
                </h2>
                <p className="text-[#D8E6DB] text-sm sm:text-base">
                  Schedule a dedicated 1-on-1 engineering consultation &amp; free rooftop survey. Lock your preferred
                  time slot before today's schedule fills up.
                </p>
              </div>
              <button
                onClick={openConsultation}
                className="w-full sm:w-auto bg-[#E9A825] hover:bg-amber-400 text-[#122E22] font-extrabold text-base sm:text-lg px-8 py-4 rounded-2xl shadow-lg transition-all cursor-pointer shrink-0"
              >
                Book Consultation Slot Now
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ========================================================= */}
      {/* ADMIN DASHBOARD VIEW (#admin)                             */}
      {/* ========================================================= */}
      {activeView === 'admin' && (
        <section className="min-h-[82vh] py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          {!adminAuthenticated ? (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-[#95B89C]/60 shadow-xl mt-8">
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center mx-auto mb-3 shadow">
                  <Lock className="w-7 h-7" />
                </div>
                <h2 className="font-extrabold text-2xl text-[#1B4332]">Admin Control Center</h2>
                <p className="text-xs text-[#526B5E] mt-1">SOLAR OPTICS SOLUTION — Protected Management Portal</p>
              </div>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#1B4332] mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="contact.solaroptics@gmail.com"
                    className="w-full px-4 py-3 rounded-xl border border-[#95B89C]/70 focus:outline-none focus:border-[#1B4332] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1B4332] mb-1">Admin Password</label>
                  <input
                    type="password"
                    required
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl border border-[#95B89C]/70 focus:outline-none focus:border-[#1B4332] text-sm"
                  />
                </div>
                {adminError && <p className="text-xs font-semibold text-red-600">{adminError}</p>}
                <button
                  type="submit"
                  className="w-full bg-[#1B4332] hover:bg-[#122E22] text-white font-bold py-3.5 rounded-xl shadow cursor-pointer"
                >
                  Unlock Admin Dashboard
                </button>
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => navigatePublicRoute('home', '/', null)}
                    className="text-xs font-semibold text-[#2D6A4F] hover:underline cursor-pointer"
                  >
                    ← Return to Public Website
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-[#95B89C]/50 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#2D6A4F]">
                    SOLAR OPTICS ENERGY SOLUTIONS
                  </span>
                  <h1 className="font-extrabold text-2xl sm:text-3xl text-[#1B4332]">
                    EPC Operations, CMS &amp; Node.js Backend
                  </h1>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => navigatePublicRoute('home', '/', null)}
                    className="px-4 py-2.5 rounded-xl border border-[#95B89C] text-[#1B4332] text-xs font-bold hover:bg-[#EBF2EC] cursor-pointer"
                  >
                    View Live Site
                  </button>
                  <button
                    onClick={() => setAdminAuthenticated(false)}
                    className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    Logout Admin
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-[#95B89C]/50">
                {[
                  { id: 'leads', label: 'Leads & Booked Slots' },
                  { id: 'blogs', label: 'Manage Blogs' },
                  { id: 'feedback', label: 'Customer Feedback' },
                  { id: 'branding', label: 'Logo & Favicon' },
                  { id: 'backend', label: 'Node.js + MongoDB Server' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setAdminTab(tab.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      adminTab === tab.id ? 'bg-[#1B4332] text-white' : 'text-[#1B4332] hover:bg-[#EBF2EC]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {adminTab === 'leads' && (
                <div className="bg-white rounded-3xl p-6 border border-[#95B89C]/50 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-bold text-xl text-[#1B4332]">Consultation Bookings &amp; Leads</h2>
                      <p className="text-xs text-[#526B5E]">
                        Internal Rule: Auto-locks each active slot at 2 bookings; 1PM-2PM &amp; 5PM-6PM permanently
                        unavailable.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="date"
                        value={adminDateFilter}
                        onChange={(e) => setAdminDateFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-[#95B89C] text-xs font-semibold text-[#1B4332]"
                      />
                      <button
                        onClick={() => setAdminDateFilter('')}
                        className="px-3 py-2 rounded-xl bg-[#EBF2EC] text-[#1B4332] text-xs font-bold cursor-pointer"
                      >
                        All Dates
                      </button>
                      <button
                        onClick={handleExportCSV}
                        className="px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#122E22] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#95B89C]/50 text-[11px] uppercase tracking-wider text-[#526B5E]">
                          <th className="py-3 px-3">Date &amp; Slot</th>
                          <th className="py-3 px-3">Customer</th>
                          <th className="py-3 px-3">WhatsApp &amp; PIN</th>
                          <th className="py-3 px-3">District &amp; Bill</th>
                          <th className="py-3 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#95B89C]/30 text-sm">
                        {filteredAdminBookings.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-xs text-[#526B5E]">
                              No consultation bookings found yet.
                            </td>
                          </tr>
                        ) : (
                          filteredAdminBookings.map((b) => (
                            <tr key={b.id} className="hover:bg-[#F5F7F2]/60">
                              <td className="py-3 px-3">
                                <span className="font-bold text-[#1B4332] block">{b.date}</span>
                                <span className="text-xs font-semibold text-emerald-700">{b.timeSlot}</span>
                              </td>
                              <td className="py-3 px-3 font-semibold text-[#1B4332]">{b.name}</td>
                              <td className="py-3 px-3 text-xs">
                                <a
                                  href={`https://wa.me/91${b.phone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-emerald-700 font-bold hover:underline block"
                                >
                                  +91 {b.phone}
                                </a>
                                <span className="text-[#526B5E]">PIN: {b.pincode}</span>
                              </td>
                              <td className="py-3 px-3 text-xs">
                                <span className="font-bold text-[#1B4332] block">{b.city}</span>
                                <span className="text-[#526B5E]">{b.billRange}</span>
                              </td>
                              <td className="py-3 px-3 text-right">
                                <button
                                  onClick={() => {
                                    setBookings((prev) => prev.filter((item) => item.id !== b.id));
                                    showToast('Booking removed & slot released.');
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Release
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {adminTab === 'blogs' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#95B89C]/50 shadow-sm h-fit">
                    <h3 className="font-bold text-lg text-[#1B4332] mb-4">
                      {editBlogId ? 'Edit Blog Post' : 'Publish New Blog Post'}
                    </h3>
                    <form onSubmit={handleSaveBlog} className="space-y-3.5">
                      <input
                        type="text"
                        required
                        value={blogTitle}
                        onChange={(e) => setBlogTitle(e.target.value)}
                        placeholder="Blog Title"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={blogCat}
                        onChange={(e) => setBlogCat(e.target.value)}
                        placeholder="Category (e.g., Subsidy Guide)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                      />
                      <input
                        type="url"
                        value={blogImg}
                        onChange={(e) => setBlogImg(e.target.value)}
                        placeholder="Cover Image URL (optional)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                      />
                      <textarea
                        rows={5}
                        required
                        value={blogContent}
                        onChange={(e) => setBlogContent(e.target.value)}
                        placeholder="Write article content..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="flex-1 bg-[#1B4332] hover:bg-[#122E22] text-white font-bold py-3 rounded-xl text-sm cursor-pointer"
                        >
                          Save Blog Post
                        </button>
                        {editBlogId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditBlogId('');
                              setBlogTitle('');
                              setBlogCat('');
                              setBlogImg('');
                              setBlogContent('');
                            }}
                            className="px-4 py-3 rounded-xl bg-[#EBF2EC] text-[#1B4332] font-bold text-sm cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                  <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#95B89C]/50 shadow-sm space-y-3">
                    <h3 className="font-bold text-lg text-[#1B4332]">Published Blogs ({blogs.length})</h3>
                    {blogs.map((b) => (
                      <div
                        key={b.id}
                        className="p-4 rounded-2xl bg-[#F5F7F2] border border-[#95B89C]/50 flex items-center justify-between gap-3"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase text-[#2D6A4F]">{b.category}</span>
                          <h4 className="font-bold text-sm text-[#1B4332]">{b.title}</h4>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => {
                              setEditBlogId(b.id);
                              setBlogTitle(b.title);
                              setBlogCat(b.category);
                              setBlogImg(b.image);
                              setBlogContent(b.content);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white border border-[#95B89C] text-xs font-bold text-[#1B4332] flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
                          </button>
                          <button
                            onClick={() => {
                              setBlogs((prev) => prev.filter((item) => item.id !== b.id));
                              showToast('Blog deleted.');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-red-50 text-xs font-bold text-red-600 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'feedback' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#95B89C]/50 shadow-sm h-fit">
                    <h3 className="font-bold text-lg text-[#1B4332] mb-4">Add Customer Installation Review</h3>
                    <form onSubmit={handleSaveFeedback} className="space-y-3.5">
                      <input
                        type="text"
                        required
                        value={fbName}
                        onChange={(e) => setFbName(e.target.value)}
                        placeholder="Customer Full Name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={fbCity}
                          onChange={(e) => setFbCity(e.target.value)}
                          placeholder="City / District"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                        />
                        <input
                          type="text"
                          required
                          value={fbSystem}
                          onChange={(e) => setFbSystem(e.target.value)}
                          placeholder="e.g., 5 kW On-Grid"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                        />
                      </div>
                      <input
                        type="url"
                        value={fbImg}
                        onChange={(e) => setFbImg(e.target.value)}
                        placeholder="Installation Photo URL (optional)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                      />
                      <textarea
                        rows={4}
                        required
                        value={fbQuote}
                        onChange={(e) => setFbQuote(e.target.value)}
                        placeholder="Customer review quote..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm"
                      />
                      <button
                        type="submit"
                        className="w-full bg-[#1B4332] hover:bg-[#122E22] text-white font-bold py-3 rounded-xl text-sm cursor-pointer"
                      >
                        Publish Verified Feedback
                      </button>
                    </form>
                  </div>
                  <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#95B89C]/50 shadow-sm space-y-3">
                    <h3 className="font-bold text-lg text-[#1B4332]">Live Customer Reviews ({feedbacks.length})</h3>
                    {feedbacks.map((f) => (
                      <div
                        key={f.id}
                        className="p-4 rounded-2xl bg-[#F5F7F2] border border-[#95B89C]/50 flex items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="font-bold text-sm text-[#1B4332]">
                            {f.name} — {f.city} ({f.system})
                          </h4>
                          <p className="text-xs text-[#526B5E] line-clamp-1">{f.quote}</p>
                        </div>
                        <button
                          onClick={() => {
                            setFeedbacks((prev) => prev.filter((item) => item.id !== f.id));
                            showToast('Review removed.');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-50 text-xs font-bold text-red-600 shrink-0 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'branding' && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#95B89C]/50 shadow-sm max-w-2xl space-y-4">
                  <h3 className="font-bold text-xl text-[#1B4332]">Logo &amp; Transparent Browser Tab Icon</h3>
                  <p className="text-xs sm:text-sm text-[#526B5E]">
                    Upload your circular Solar Optics emblem. It automatically clips into a clean transparent circle for
                    the browser tab favicon and header.
                  </p>
                  <label className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#122E22] text-white text-xs font-bold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Upload Custom Logo</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomLogo('');
                        showToast('Restored default circular Solar Optics emblem.');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#EBF2EC] text-[#1B4332] text-xs font-bold cursor-pointer"
                    >
                      Restore Default Circular SVG Emblem
                    </button>
                  </div>
                </div>
              )}

              {adminTab === 'backend' && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#95B89C]/50 shadow-sm space-y-6">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#2D6A4F] bg-[#EBF2EC] px-3 py-1 rounded-full">
                      <Server className="w-3.5 h-3.5" /> Production Full-Stack Server
                    </span>
                    <h3 className="font-extrabold text-xl sm:text-2xl text-[#1B4332] mt-2">
                      Download Your Node.js + Express + MongoDB Backend
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526B5E] mt-1">
                      Includes OTP verification, Helmet security headers, rate-limiting, brute-force account lockout,
                      Google OAuth route, and strict 2-slot booking enforcement.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { key: 'server', title: 'server.js', desc: 'Express API + MongoDB Schemas + OTP + JWT', content: NODE_BACKEND_SERVER_JS },
                      { key: 'pkg', title: 'package.json', desc: 'Dependencies (express, mongoose, helmet, bcryptjs)', content: NODE_PACKAGE_JSON },
                      { key: 'env', title: '.env.example', desc: 'Environment variables template (MongoDB + SMS key)', content: NODE_ENV_TEMPLATE }
                    ].map((file) => (
                      <div
                        key={file.key}
                        className="p-5 rounded-2xl bg-[#F5F7F2] border border-[#95B89C]/60 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 font-bold text-[#1B4332]">
                            <Database className="w-4 h-4" />
                            <span>{file.title}</span>
                          </div>
                          <p className="text-xs text-[#526B5E] mt-1">{file.desc}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => downloadTextFile(file.title, file.content)}
                            className="flex-1 bg-[#1B4332] hover:bg-[#122E22] text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> Download
                          </button>
                          <button
                            onClick={() => copyToClipboard(file.content, file.key)}
                            className="px-3 py-2.5 rounded-xl bg-white border border-[#95B89C] text-[#1B4332] text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === file.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ========================================================= */}
      {/* 3-STEP CONSULTATION & SMART SLOT BOOKING MODAL            */}
      {/* ========================================================= */}
      {consultationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
          <div className="relative w-full max-w-[920px] bg-white rounded-[24px] shadow-2xl overflow-hidden my-auto">
            <button
              onClick={closeConsultation}
              aria-label="Close Consultation Modal"
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {modalStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 relative min-h-[240px] md:min-h-[540px] bg-[#E8EDE5] overflow-hidden">
                  <img
                    src="https://drive.google.com/file/d/1d5k--DeXgWU-3GuxPtegaAjOM56OCz3k/view?usp=sharing"
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://placehold.co/600x800/1B4332/F5F7F2?text=Happy+Indian+Family+Rooftop+Solar';
                    }}
                    alt="Happy Indian Family Under Rooftop Solar Panels"
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="md:col-span-7 p-6 sm:p-9 bg-white flex flex-col justify-center">
                  <div className="pr-6 mb-5">
                    <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#64746B]">
                      STEP 1 OF 3
                    </span>
                    <h2 className="font-extrabold text-[22px] sm:text-[26px] text-[#163A28] mt-1.5 leading-[1.22]">
                      Get Zero Light Bill in {currentCity} — Book a Consultation Slot Now
                    </h2>
                    <p className="text-[13px] sm:text-[14px] text-[#55665D] mt-2 leading-relaxed">
                      Switch to solar at ₹0 Investment. Book a free consultation &amp; save up to ₹78,000 with PM Surya
                      Ghar subsidy
                    </p>
                  </div>

                  <form onSubmit={handleStep1Submit} className="space-y-4">
                    <div>
                      <label className="block text-[13px] font-semibold text-[#1E2E26] mb-1.5">Full Name*</label>
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#2D5A43] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 text-sm text-[#16261E]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[13px] font-semibold text-[#1E2E26] mb-1.5">
                          WhatsApp Number*
                        </label>
                        <div className="flex rounded-xl border border-[#D2DBD0] focus-within:border-[#1B4332] overflow-hidden">
                          <span className="inline-flex items-center px-3 bg-[#EBF0E8] text-[#5A6B62] text-sm font-medium border-r border-[#D2DBD0] select-none">
                            +91
                          </span>
                          <input
                            type="tel"
                            maxLength={10}
                            required
                            value={leadPhone}
                            onChange={(e) => setLeadPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            className="w-full px-3 py-2.5 focus:outline-none text-sm text-[#16261E]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[13px] font-semibold text-[#1E2E26] mb-1.5">PIN Code*</label>
                        <input
                          type="text"
                          maxLength={6}
                          required
                          value={leadPincode}
                          onChange={(e) => handlePincodeChange(e.target.value)}
                          placeholder="e.g., 422001"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D2DBD0] focus:outline-none focus:border-[#1B4332] text-sm text-[#16261E]"
                        />
                        {pinCityHint && (
                          <p className="text-[11px] font-bold text-emerald-700 mt-1">{pinCityHint}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[13px] font-semibold text-[#1E2E26] mb-2">
                        Monthly Electricity Bill*
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {BILL_RANGES.map((bill) => {
                          const active = selectedBill === bill;
                          return (
                            <button
                              key={bill}
                              type="button"
                              onClick={() => setSelectedBill(bill)}
                              className={`px-3.5 py-2 rounded-full border text-xs transition-all cursor-pointer ${
                                active
                                  ? 'border-[#1B4332] font-semibold text-white bg-[#1B4332]'
                                  : 'border-[#D5DDD2] font-medium text-[#2A3B32] bg-white hover:border-[#1B4332]'
                              }`}
                            >
                              {bill}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="w-4 h-4 rounded-full accent-[#1B4332] cursor-pointer"
                      />
                      <span className="text-xs text-[#4A5B52]">I agree to the Terms &amp; Privacy Policy</span>
                    </label>

                    {step1Error && <p className="text-xs font-semibold text-red-600">{step1Error}</p>}

                    <button
                      type="submit"
                      className="w-full bg-[#1B4332] hover:bg-[#122E22] text-white font-semibold text-sm py-3.5 rounded-xl shadow transition-all cursor-pointer"
                    >
                      Next: Choose Time Slot
                    </button>
                  </form>
                </div>
              </div>
            )}

            {modalStep === 2 && (
              <div className="p-6 sm:p-8 bg-white">
                <div className="pr-8 mb-4">
                  <button
                    type="button"
                    onClick={() => setModalStep(1)}
                    className="text-xs font-bold text-[#2D6A4F] hover:text-[#1B4332] flex items-center gap-1 mb-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Back to Lead Details
                  </button>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#64746B]">
                    STEP 2 OF 3
                  </span>
                  <h2 className="font-extrabold text-xl sm:text-2xl text-[#1B4332] mt-0.5">
                    Select Your Consultation Date &amp; Time Slot
                  </h2>
                  <p className="text-xs text-[#526B5E]">
                    1-hour dedicated consultation for{' '}
                    <strong className="text-[#1B4332]">
                      {leadName} ({detectedPinCity || currentCity} - {leadPincode})
                    </strong>
                  </p>
                </div>

                <div className="mb-5">
                  <label className="block text-xs font-bold text-[#1B4332] mb-2">
                    1. Choose Consultation Date (Next 15 Days)
                  </label>
                  <div className="flex gap-2.5 overflow-x-auto pb-2">
                    {availableDates.map((d) => {
                      const active = d.iso === selectedDate;
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => {
                            setSelectedDate(d.iso);
                            setSelectedSlot('');
                          }}
                          className={`shrink-0 min-w-[84px] px-3 py-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-md'
                              : 'bg-[#F5F7F2] text-[#1B4332] border-[#95B89C]/70 hover:bg-[#EBF2EC]'
                          }`}
                        >
                          <span className={`block text-[11px] font-semibold ${active ? 'text-[#D8E6DB]' : 'text-[#526B5E]'}`}>
                            {d.dayLabel}
                          </span>
                          <span className="block text-sm font-extrabold mt-0.5">{d.dateLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-xs font-bold text-[#1B4332]">
                      2. Choose 1-Hour Time Slot (8:00 AM – 10:00 PM)
                    </label>
                    <div className="flex items-center gap-3 text-[11px] font-semibold">
                      <span className="flex items-center gap-1 text-emerald-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available
                      </span>
                      <span className="flex items-center gap-1 text-gray-400">
                        <span className="w-2.5 h-2.5 rounded-full bg-gray-300" /> Booked / Unavailable
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const isBlocked = PERMANENTLY_BLOCKED_SLOTS.includes(slot);
                      const count = getSlotCount(selectedDate, slot);
                      const isUnavailable = isBlocked || count >= MAX_CAPACITY_PER_SLOT;
                      const isSelected = selectedSlot === slot && !isUnavailable;

                      if (isUnavailable) {
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled
                            className="p-3 rounded-2xl border border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed text-left opacity-75"
                          >
                            <span className="block text-xs sm:text-sm font-bold line-through">{slot}</span>
                            <span className="block text-[10px] font-semibold mt-0.5">Booked / Unavailable</span>
                          </button>
                        );
                      }

                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            setSelectedSlot(slot);
                            setStep2Error('');
                          }}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#1B4332] text-white border-[#1B4332] ring-2 ring-[#95B89C] shadow-md'
                              : 'bg-[#F5F7F2] hover:bg-[#EBF2EC] text-[#1B4332] border-[#95B89C]/70'
                          }`}
                        >
                          <span className="block text-xs sm:text-sm font-extrabold">{slot}</span>
                          <span
                            className={`block text-[10px] font-bold mt-0.5 ${
                              isSelected ? 'text-[#E9A825]' : 'text-emerald-700'
                            }`}
                          >
                            Available
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {step2Error && <p className="text-xs font-semibold text-red-600 mb-3">{step2Error}</p>}

                <button
                  type="button"
                  disabled={isSubmittingBooking}
                  onClick={handleFinalBooking}
                  className="w-full bg-[#1B4332] hover:bg-[#122E22] disabled:opacity-60 text-white font-bold text-base py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{isSubmittingBooking ? 'Locking Your Slot...' : 'Confirm Consultation Slot'}</span>
                  <CheckCircle2 className="w-5 h-5" />
                </button>
              </div>
            )}

            {modalStep === 3 && confirmedBooking && (
              <div className="p-6 sm:p-10 bg-white text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                    STEP 3 OF 3 • Slot Confirmed
                  </span>
                  <h2 className="font-extrabold text-2xl sm:text-3xl text-[#1B4332] mt-2">
                    Your Solar Consultation is Booked!
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A6155] mt-1">
                    Our senior solar engineer from <strong>SOLAR OPTICS ENERGY SOLUTIONS</strong> will connect with you
                    at your scheduled slot.
                  </p>
                </div>

                <div className="max-w-md mx-auto bg-[#F5F7F2] rounded-2xl p-5 border border-[#95B89C] text-left space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#526B5E]">Customer Name:</span>
                    <strong className="text-[#1B4332]">{confirmedBooking.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#526B5E]">WhatsApp Number:</span>
                    <strong className="text-[#1B4332]">+91 {confirmedBooking.phone}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#526B5E]">District &amp; PIN:</span>
                    <strong className="text-[#1B4332]">
                      {confirmedBooking.city} ({confirmedBooking.pincode})
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#526B5E]">Monthly Bill:</span>
                    <strong className="text-[#1B4332]">{confirmedBooking.billRange}</strong>
                  </div>
                  <div className="flex justify-between border-t border-[#95B89C] pt-2 mt-2">
                    <span className="text-[#526B5E]">Scheduled Date:</span>
                    <strong className="text-[#1B4332]">{confirmedBooking.date}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#526B5E]">Time Slot:</span>
                    <strong className="text-emerald-700">{confirmedBooking.timeSlot}</strong>
                  </div>
                </div>

                {generatedPass && (
                  <div className="max-w-md mx-auto bg-emerald-50 rounded-2xl p-4 border border-emerald-200 text-left space-y-1.5 text-xs">
                    <p className="font-bold text-emerald-900">Your Customer Portal Login Credentials:</p>
                    <div className="flex justify-between">
                      <span className="text-emerald-800">Mobile Login ID:</span>
                      <strong className="text-[#1B4332]">{confirmedBooking.phone}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-emerald-800">Password:</span>
                      <strong className="text-[#1B4332]">{generatedPass}</strong>
                    </div>
                    <p className="text-[11px] text-emerald-700 pt-1">
                      Or sign in anytime using 6-digit OTP verification.
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto pt-2">
                  <a
                    href={`https://wa.me/${COMPANY_CONTACT.phoneRaw}?text=${encodeURIComponent(
                      `Hello SOLAR OPTICS ENERGY SOLUTIONS! I booked my free solar consultation.\nName: ${confirmedBooking.name}\nCity: ${confirmedBooking.city} (${confirmedBooking.pincode})\nDate: ${confirmedBooking.date}\nTime Slot: ${confirmedBooking.timeSlot}\nMonthly Bill: ${confirmedBooking.billRange}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3.5 px-5 rounded-xl shadow flex items-center justify-center gap-2"
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                    <span>Confirm on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      closeConsultation();
                      setUserModalOpen(true);
                    }}
                    className="flex-1 bg-[#1B4332] hover:bg-[#122E22] text-white font-bold py-3.5 px-5 rounded-xl shadow cursor-pointer"
                  >
                    Track in My Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* USER ACCOUNT / LOGIN MODAL (OTP + PASSWORD + GOOGLE)      */}
      {/* ========================================================= */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-[#95B89C]/60 my-auto">
            <button
              onClick={() => {
                setUserModalOpen(false);
                setGooglePromptOpen(false);
                setOtpSent(false);
                setAuthError('');
              }}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F5F7F2] hover:bg-[#D8E6DB] text-[#1B4332] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {!loggedUser ? (
              <div>
                <div className="mb-5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2D6A4F] bg-[#EBF2EC] px-2.5 py-1 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Protected Customer Portal</span>
                  </div>
                  <h3 className="font-extrabold text-2xl text-[#1B4332] mt-2">Secure Login / Create Account</h3>
                  <p className="text-xs text-[#526B5E] mt-1">
                    Sign in fast with a 6-digit OTP, Google Account, or Password to track your booked solar slots.
                  </p>
                </div>

                {lockoutSeconds > 0 && (
                  <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block">Account Safety Lock Active</strong>
                      <span>Too many failed attempts. Try again in {lockoutSeconds} seconds.</span>
                    </div>
                  </div>
                )}

                {!googlePromptOpen ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setGooglePromptOpen(true);
                        setOtpSent(false);
                        setAuthError('');
                      }}
                      className="w-full bg-white hover:bg-[#F5F7F2] text-[#16261E] border border-[#D2DBD0] hover:border-[#1B4332]/50 font-semibold text-sm py-3 px-4 rounded-xl shadow-xs flex items-center justify-center gap-3 transition-all cursor-pointer"
                    >
                      <GoogleIcon className="w-5 h-5" />
                      <span>Continue with Google Account</span>
                    </button>

                    <div className="relative my-4">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#D8E6DB]" />
                      </div>
                      <div className="relative flex justify-center text-[11px] uppercase tracking-wider font-semibold">
                        <span className="bg-white px-3 text-[#64746B]">or sign in with</span>
                      </div>
                    </div>

                    <div className="flex bg-[#F5F7F2] p-1 rounded-xl border border-[#95B89C]/50 mb-4">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthStrategy('otp');
                          setOtpSent(false);
                          setAuthError('');
                        }}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          authStrategy === 'otp' ? 'bg-[#1B4332] text-white shadow-sm' : 'text-[#1B4332]'
                        }`}
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>OTP Login (Safe)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthStrategy('password');
                          setOtpSent(false);
                          setAuthError('');
                        }}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          authStrategy === 'password' ? 'bg-[#1B4332] text-white shadow-sm' : 'text-[#1B4332]'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Password Login</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 mb-4">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMethod('phone');
                          setAuthIdentifier('');
                          setOtpSent(false);
                          setAuthError('');
                        }}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          authMethod === 'phone'
                            ? 'bg-[#EBF2EC] border-[#1B4332] text-[#1B4332]'
                            : 'bg-white border-[#D2DBD0] text-[#526B5E] hover:border-[#95B89C]'
                        }`}
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Mobile Number</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMethod('email');
                          setAuthIdentifier('');
                          setOtpSent(false);
                          setAuthError('');
                        }}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          authMethod === 'email'
                            ? 'bg-[#EBF2EC] border-[#1B4332] text-[#1B4332]'
                            : 'bg-white border-[#D2DBD0] text-[#526B5E] hover:border-[#95B89C]'
                        }`}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email Address</span>
                      </button>
                    </div>

                    {authStrategy === 'otp' ? (
                      !otpSent ? (
                        <form onSubmit={handleSendOtp} className="space-y-4">
                          {authMethod === 'phone' ? (
                            <div>
                              <label className="block text-xs font-bold text-[#1B4332] mb-1">
                                10-Digit Mobile / WhatsApp Number
                              </label>
                              <div className="flex rounded-xl border border-[#95B89C] focus-within:border-[#1B4332] overflow-hidden">
                                <span className="inline-flex items-center px-3 bg-[#EBF0E8] text-[#5A6B62] text-sm font-medium border-r border-[#95B89C]/50 select-none">
                                  +91
                                </span>
                                <input
                                  type="tel"
                                  maxLength={10}
                                  required
                                  value={authIdentifier}
                                  onChange={(e) => setAuthIdentifier(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                  placeholder="e.g., 9876543210"
                                  className="w-full px-3 py-2.5 text-sm focus:outline-none"
                                />
                              </div>
                            </div>
                          ) : (
                            <div>
                              <label className="block text-xs font-bold text-[#1B4332] mb-1">Email Address</label>
                              <input
                                type="email"
                                required
                                value={authIdentifier}
                                onChange={(e) => setAuthIdentifier(e.target.value)}
                                placeholder="e.g., you@gmail.com"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm focus:outline-none focus:border-[#1B4332]"
                              />
                            </div>
                          )}

                          <div>
                            <label className="block text-xs font-bold text-[#1B4332] mb-1">
                              Your Name (For New Accounts)
                            </label>
                            <input
                              type="text"
                              value={authName}
                              onChange={(e) => setAuthName(e.target.value)}
                              placeholder="Optional — e.g., Rajesh Kulkarni"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm focus:outline-none focus:border-[#1B4332]"
                            />
                          </div>

                          {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}

                          <button
                            type="submit"
                            disabled={lockoutSeconds > 0}
                            className="w-full bg-[#1B4332] hover:bg-[#122E22] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Send 6-Digit OTP</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </form>
                      ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                          <div className="bg-[#F5F7F2] p-3.5 rounded-2xl border border-[#95B89C]/60 flex items-center justify-between text-xs">
                            <span className="text-[#384D42]">
                              OTP sent to{' '}
                              <strong className="text-[#1B4332]">
                                {authMethod === 'phone' ? `+91 ${authIdentifier}` : authIdentifier}
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setOtpSent(false);
                                setAuthError('');
                              }}
                              className="font-bold text-[#2D6A4F] hover:underline cursor-pointer"
                            >
                              Change
                            </button>
                          </div>

                          {demoOtpCode && (
                            <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between">
                              <span>
                                <strong>Preview Mode OTP:</strong> Use code{' '}
                                <span className="font-mono font-extrabold text-sm tracking-widest">{demoOtpCode}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setOtpDigits(demoOtpCode.split(''))}
                                className="font-bold underline text-[#1B4332] cursor-pointer"
                              >
                                Auto-Fill
                              </button>
                            </div>
                          )}

                          <div>
                            <label className="block text-xs font-bold text-[#1B4332] mb-2 text-center">
                              Enter 6-Digit Verification Code
                            </label>
                            <div className="flex justify-center gap-2">
                              {otpDigits.map((digit, idx) => (
                                <input
                                  key={idx}
                                  ref={(el) => (otpInputRefs.current[idx] = el)}
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={1}
                                  value={digit}
                                  onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                  className="w-11 h-12 text-center font-extrabold text-lg text-[#1B4332] rounded-xl border-2 border-[#95B89C] focus:border-[#1B4332] focus:outline-none bg-[#F5F7F2]"
                                />
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#526B5E]">Valid for 5 minutes</span>
                            <button
                              type="button"
                              disabled={otpResendTimer > 0}
                              onClick={handleSendOtp}
                              className="font-bold text-[#1B4332] disabled:text-gray-400 flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>{otpResendTimer > 0 ? `Resend in ${otpResendTimer}s` : 'Resend OTP'}</span>
                            </button>
                          </div>

                          {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}

                          <button
                            type="submit"
                            disabled={lockoutSeconds > 0}
                            className="w-full bg-[#1B4332] hover:bg-[#122E22] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>Verify OTP &amp; Sign In</span>
                          </button>
                        </form>
                      )
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-xs mb-3 px-1">
                          <span className="font-semibold text-[#526B5E]">
                            {userAuthMode === 'login' ? 'Existing password account?' : 'Create password account'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setUserAuthMode(userAuthMode === 'login' ? 'signup' : 'login');
                              setAuthError('');
                            }}
                            className="font-bold text-[#1B4332] underline cursor-pointer"
                          >
                            {userAuthMode === 'login' ? 'Create New Account' : 'Back to Login'}
                          </button>
                        </div>

                        <form onSubmit={handleUserAuthSubmit} className="space-y-4">
                          {userAuthMode === 'signup' && (
                            <div>
                              <label className="block text-xs font-bold text-[#1B4332] mb-1">Full Name</label>
                              <input
                                type="text"
                                required
                                value={authName}
                                onChange={(e) => setAuthName(e.target.value)}
                                placeholder="Your Full Name"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm focus:outline-none focus:border-[#1B4332]"
                              />
                            </div>
                          )}

                          {authMethod === 'phone' ? (
                            <div>
                              <label className="block text-xs font-bold text-[#1B4332] mb-1">10-Digit Mobile Number</label>
                              <div className="flex rounded-xl border border-[#95B89C] focus-within:border-[#1B4332] overflow-hidden">
                                <span className="inline-flex items-center px-3 bg-[#EBF0E8] text-[#5A6B62] text-sm font-medium border-r border-[#95B89C]/50 select-none">
                                  +91
                                </span>
                                <input
                                  type="tel"
                                  maxLength={10}
                                  required
                                  value={authIdentifier}
                                  onChange={(e) => setAuthIdentifier(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                  placeholder="e.g., 9876543210"
                                  className="w-full px-3 py-2.5 text-sm focus:outline-none"
                                />
                              </div>
                            </div>
                          ) : (
                            <div>
                              <label className="block text-xs font-bold text-[#1B4332] mb-1">Email Address</label>
                              <input
                                type="email"
                                required
                                value={authIdentifier}
                                onChange={(e) => setAuthIdentifier(e.target.value)}
                                placeholder="e.g., you@gmail.com"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm focus:outline-none focus:border-[#1B4332]"
                              />
                            </div>
                          )}

                          <div>
                            <label className="block text-xs font-bold text-[#1B4332] mb-1">Password</label>
                            <input
                              type="password"
                              required
                              value={authPassword}
                              onChange={(e) => setAuthPassword(e.target.value)}
                              placeholder="Min 6 chars, 1 Uppercase & 1 Number"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] text-sm focus:outline-none focus:border-[#1B4332]"
                            />
                            {userAuthMode === 'signup' && (
                              <p className="text-[11px] text-[#526B5E] mt-1">
                                Must contain at least 6 characters, 1 uppercase letter (A-Z), and 1 number (0-9).
                              </p>
                            )}
                          </div>
                          {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}
                          <button
                            type="submit"
                            disabled={lockoutSeconds > 0}
                            className="w-full bg-[#1B4332] hover:bg-[#122E22] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl shadow cursor-pointer"
                          >
                            {userAuthMode === 'signup' ? 'Create Account & View Slots' : 'Login & View My Slots'}
                          </button>
                        </form>
                      </>
                    )}

                    <div className="mt-5 pt-3 border-t border-[#EBF2EC] flex items-center justify-center gap-4 text-[11px] text-[#526B5E] font-medium">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Brute-Force Protected
                      </span>
                      <span className="flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5 text-emerald-700" /> Bcrypt + JWT Secured
                      </span>
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleGoogleSignIn} className="space-y-4 bg-[#F5F7F2] p-5 rounded-2xl border border-[#95B89C]/60">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <GoogleIcon className="w-5 h-5" />
                        <span className="font-bold text-sm text-[#1B4332]">Sign in with Google</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setGooglePromptOpen(false);
                          setAuthError('');
                        }}
                        className="text-xs font-bold text-[#2D6A4F] hover:underline cursor-pointer"
                      >
                        ← All Login Options
                      </button>
                    </div>
                    <p className="text-xs text-[#526B5E]">
                      Enter your Google account details to continue securely to the Solar Optics Customer Portal.
                    </p>
                    <div>
                      <label className="block text-xs font-bold text-[#1B4332] mb-1">Google Email Address*</label>
                      <input
                        type="email"
                        required
                        value={googleEmailInput}
                        onChange={(e) => setGoogleEmailInput(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] bg-white text-sm focus:outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#1B4332] mb-1">Full Name (Optional)</label>
                      <input
                        type="text"
                        value={googleNameInput}
                        onChange={(e) => setGoogleNameInput(e.target.value)}
                        placeholder="e.g., Aarav Sharma"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#95B89C] bg-white text-sm focus:outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}
                    <button
                      type="submit"
                      className="w-full bg-[#1B4332] hover:bg-[#122E22] text-white font-bold py-3 rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue with Google</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between pr-8 border-b border-[#95B89C]/40 pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" /> {loggedUser.verifiedVia || 'Verified Session'}
                    </span>
                    <h3 className="font-extrabold text-xl text-[#1B4332]">
                      {loggedUser.name} ({loggedUser.identifier})
                    </h3>
                  </div>
                  <button
                    onClick={() => setLoggedUser(null)}
                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Logout
                  </button>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-3">
                    Your Booked Consultation Slots
                  </h4>
                  {loggedUserBookings.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-[#F5F7F2] border border-[#95B89C]/50 text-center text-xs text-[#526B5E]">
                      No consultation slots booked yet for <strong>{loggedUser.identifier}</strong>.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {loggedUserBookings.map((slot) => (
                        <div
                          key={slot.id}
                          className="p-4 rounded-2xl bg-[#F5F7F2] border border-[#95B89C] flex items-center justify-between gap-3"
                        >
                          <div>
                            <span className="text-xs font-extrabold text-[#1B4332] block">
                              {slot.date} • {slot.timeSlot}
                            </span>
                            <span className="text-[11px] text-[#526B5E]">
                              {slot.city} ({slot.pincode}) • Bill: {slot.billRange}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                            Confirmed
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    setUserModalOpen(false);
                    openConsultation();
                  }}
                  className="w-full bg-[#1B4332] hover:bg-[#122E22] text-white font-bold py-3 rounded-xl text-sm cursor-pointer"
                >
                  + Book Another Consultation Slot
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* BLOG READER MODAL                                         */}
      {/* ========================================================= */}
      {activeBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#95B89C]/60 my-auto">
            <button
              onClick={closeBlog}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-[#D8E6DB] text-[#1B4332] flex items-center justify-center shadow cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={activeBlog.image} alt={activeBlog.title} className="w-full h-56 object-cover bg-[#1B4332]" />
            <div className="p-6 sm:p-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2D6A4F] bg-[#EBF2EC] px-3 py-1 rounded-full">
                {activeBlog.category}
              </span>
              <h2 className="font-extrabold text-2xl sm:text-3xl text-[#1B4332]">{activeBlog.title}</h2>
              <div className="text-sm sm:text-base text-[#384D42] leading-relaxed whitespace-pre-line">
                {activeBlog.content}
              </div>
              <div className="pt-4 border-t border-[#95B89C]/40 flex justify-between items-center">
                <span className="text-xs font-semibold text-[#526B5E]">By SOLAR OPTICS SOLUTION Editorial</span>
                <button
                  onClick={() => {
                    closeBlog();
                    openConsultation();
                  }}
                  className="bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Book Free Consultation →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* FOOTER                                                    */}
      {/* ========================================================= */}
      <footer className="bg-[#122E22] text-[#D8E6DB] pt-14 pb-8 border-t border-[#1B4332]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-2 space-y-3">
              <div className="inline-flex items-center gap-2 bg-white/10 text-[#E9A825] text-xs font-bold px-3 py-1 rounded-full">
                <span>★ Maharashtra's Trusted Solar Company</span>
              </div>
              <h3 className="font-extrabold text-xl text-white">SOLAR OPTICS ENERGY SOLUTIONS</h3>
              <p className="text-xs sm:text-sm text-[#D8E6DB]/90 max-w-md leading-relaxed">
                SOLAR OPTICS SOLUTION is Maharashtra's Trusted Solar Company helping homeowners across all 36 districts
                switch to zero-bill clean energy under PM Surya Ghar: Muft Bijli Yojana.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <a
                  href={COMPANY_CONTACT.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#E9A825] hover:text-[#122E22] text-white flex items-center justify-center transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href={COMPANY_CONTACT.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#E9A825] hover:text-[#122E22] text-white flex items-center justify-center transition-colors"
                >
                  <LinkedInIcon className="w-4 h-4" />
                </a>
                <a
                  href={COMPANY_CONTACT.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#E9A825] hover:text-[#122E22] text-white flex items-center justify-center transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-white text-sm mb-3">Quick Links</h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <a
                    href="/subsidy-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      navigatePublicRoute('calculator', '/subsidy-calculator', 'subsidy-calculator');
                    }}
                    className="hover:text-white"
                  >
                    PM Surya Ghar Calculator
                  </a>
                </li>
                <li>
                  <a
                    href="/reviews"
                    onClick={(e) => {
                      e.preventDefault();
                      navigatePublicRoute('reviews', '/reviews', 'feedback-section');
                    }}
                    className="hover:text-white"
                  >
                    Verified Customer Reviews
                  </a>
                </li>
                <li>
                  <a
                    href="/blogs"
                    onClick={(e) => {
                      e.preventDefault();
                      navigatePublicRoute('blogs', '/blogs', 'blogs-section');
                    }}
                    className="hover:text-white"
                  >
                    Solar Savings Blogs
                  </a>
                </li>
                <li>
                  <button onClick={openConsultation} className="hover:text-white cursor-pointer">
                    Book Free Site Survey
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white text-sm mb-3">Contact Us</h4>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li>
                  <a
                    href={`https://wa.me/${COMPANY_CONTACT.phoneRaw}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white font-semibold text-white"
                  >
                    WhatsApp / Call: {COMPANY_CONTACT.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${COMPANY_CONTACT.email}`} className="hover:text-white">
                    Email: {COMPANY_CONTACT.email}
                  </a>
                </li>
                <li>
                  <button onClick={() => setUserModalOpen(true)} className="hover:text-white cursor-pointer">
                    Customer Slot Portal
                  </button>
                </li>
                <li className="pt-2">
                  <button
                    onClick={() => {
                      window.location.hash = 'admin';
                      setActiveView('admin');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 text-[#95B89C] hover:text-white text-xs cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>EPC Admin &amp; Node.js Backend (/admin)</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#95B89C]/80 gap-2">
            <p>© 2026 SOLAR OPTICS ENERGY SOLUTIONS. Maharashtra's Trusted Solar Company.</p>
            <p>Built with React, Tailwind CSS, Node.js, Express &amp; MongoDB</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
