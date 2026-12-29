import dns from 'dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

const { MONGO_URI, JWT_SECRET, PORT = 5000, GMAIL_USER, GMAIL_APP_PASSWORD, NODE_ENV } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');

const User = mongoose.model('User', new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  verified: { type: Boolean, default: false },
  otp: String, otpExpires: Date, otpTries: Number,
  tokenVersion: { type: Number, default: 0 },
  devices: [String], fails: { type: Number, default: 0 },
  history: [{ at: Date, agent: String, event: String }],
}, { timestamps: true }));

const mailer = GMAIL_USER && nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
const hashOtp = (o) => crypto.createHmac('sha256', JWT_SECRET).update(o).digest('hex');

async function sendOtp(user) {
  const otp = String(crypto.randomInt(100000, 1000000));
  Object.assign(user, { otp: hashOtp(otp), otpExpires: Date.now() + 5 * 60000, otpTries: 0 });
  await user.save();
  if (mailer) await mailer.sendMail({ from: GMAIL_USER, to: user.email, subject: 'Your OTP', text: `OTP: ${otp} (valid for 5 minutes)` });
  else console.log(`OTP for ${user.email}: ${otp}`);
}

// Counts the try atomically, so parallel guesses cannot pass the limit
async function checkOtp(email, otp) {
  const user = await User.findOneAndUpdate(
    { email, otpExpires: { $gt: new Date() }, otpTries: { $lt: 5 } },
    { $inc: { otpTries: 1 } }, { new: true });
  return user && user.otp === hashOtp(otp) ? user : null;
}

// Adaptive login: remember trusted devices and keep the last 10 login events
const log = (user, req, event) => {
  user.history.unshift({ at: new Date(), agent: (req.get('user-agent') || 'Unknown').slice(0, 120), event });
  user.history.splice(10);
};
const cookie = (maxAge) => ({ httpOnly: true, sameSite: 'strict', secure: NODE_ENV === 'production', maxAge });
function trust(user, req, res) {
  const id = crypto.randomUUID();
  user.devices.push(hashOtp(id));
  if (user.devices.length > 5) user.devices.shift();
  res.cookie('device', id, cookie(30 * 86400000));
}
async function signIn(user, req, res) {
  user.fails = 0;
  log(user, req, 'Login success');
  await user.save();
  const token = jwt.sign({ id: user.id, v: user.tokenVersion }, JWT_SECRET, { expiresIn: '1h' });
  res.cookie('token', token, cookie(3600000)).json({ message: 'Logged in' });
}

// Breached password check (k-anonymity): only 5 characters of the SHA-1 hash leave the server
async function breached(password) {
  const h = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
  try {
    const res = await fetch('https://api.pwnedpasswords.com/range/' + h.slice(0, 5), { signal: AbortSignal.timeout(4000) });
    return res.ok && (await res.text()).split('\n').some(l => l.startsWith(h.slice(5) + ':'));
  } catch { return false; } // service unreachable: do not block users
}
const leakMsg = 'This password was found in a data breach. Choose another one.';

const app = express();
app.use(helmet(), express.json({ limit: '10kb' }), cookieParser());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60000, limit: 30, message: { error: 'Too many attempts. Try again in 15 minutes.' } }));

// Only plain strings are accepted (blocks NoSQL injection); POSTs must be JSON (CSRF defence)
app.use((req, res, next) => {
  if (req.method !== 'POST') return next();
  if (!req.is('application/json')) return res.status(415).json({ error: 'JSON only' });
  const b = req.body;
  if (Object.values(b).some(v => typeof v !== 'string' || v.length > 100)) return res.status(400).json({ error: 'Invalid input' });
  if (b.email) b.email = b.email.trim().toLowerCase();
  next();
});

const fail = (res, error, code = 400) => res.status(code).json({ error });
const strong = (p = '') => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/.test(p);
const weakMsg = 'Password needs 8+ characters with uppercase, lowercase and a number';

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !/^\S+@\S+\.\S+$/.test(email || '')) return fail(res, 'Enter a name and valid email');
  if (!strong(password)) return fail(res, weakMsg);
  if (await breached(password)) return fail(res, leakMsg);
  let user = await User.findOne({ email });
  if (!user?.verified) {
    user ||= new User({ email });
    Object.assign(user, { name, password: await bcrypt.hash(password, 12) });
    await sendOtp(user);
  }
  res.json({ message: 'If this email is new, an OTP has been sent' });
});

app.post('/api/auth/verify', async (req, res) => {
  const { email, otp, password } = req.body;
  if (!email || !otp || !password) return fail(res, 'Missing details');
  const user = await checkOtp(email, otp);
  if (!user || !(await bcrypt.compare(password, user.password))) return fail(res, 'Invalid or expired OTP');
  Object.assign(user, { verified: true, otp: null, otpExpires: null });
  trust(user, req, res);
  await user.save();
  res.json({ message: 'Account verified. Log in now.' });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return fail(res, 'Enter email and password');
  const user = await User.findOne({ email });
  if (!user?.verified) return fail(res, 'Invalid login or unverified account', 401);
  if (!(await bcrypt.compare(password, user.password))) {
    user.fails++;
    log(user, req, 'Wrong password');
    await user.save();
    return fail(res, 'Invalid login or unverified account', 401);
  }
  const known = req.cookies.device && user.devices.includes(hashOtp(String(req.cookies.device)));
  if (known && user.fails < 3) return signIn(user, req, res);
  log(user, req, known ? 'OTP asked: many wrong tries' : 'OTP asked: new device');
  await sendOtp(user);
  res.json({ otpRequired: true, message: 'Unusual login. Enter the OTP sent to you.' });
});

app.post('/api/auth/device', async (req, res) => {
  const { email, otp, password } = req.body;
  if (!email || !otp || !password) return fail(res, 'Missing details');
  const user = await checkOtp(email, otp);
  if (!user?.verified || !(await bcrypt.compare(password, user.password))) return fail(res, 'Invalid or expired OTP');
  Object.assign(user, { otp: null, otpExpires: null });
  trust(user, req, res);
  await signIn(user, req, res);
});

app.post('/api/auth/forgot', async (req, res) => {
  const user = req.body.email && await User.findOne({ email: req.body.email, verified: true });
  if (user) await sendOtp(user);
  res.json({ message: 'If the account exists, an OTP has been sent' });
});

app.post('/api/auth/reset', async (req, res) => {
  const { email, otp, password } = req.body;
  if (!email || !otp) return fail(res, 'Missing details');
  if (!strong(password)) return fail(res, weakMsg);
  if (await breached(password)) return fail(res, leakMsg);
  const user = await checkOtp(email, otp);
  if (!user?.verified) return fail(res, 'Invalid or expired OTP');
  Object.assign(user, { password: await bcrypt.hash(password, 12), otp: null, otpExpires: null });
  user.devices = [];
  user.tokenVersion++; // logs out all old sessions
  await user.save();
  res.json({ message: 'Password changed. Log in now.' });
});

async function auth(req, res, next) {
  try {
    const { id, v } = jwt.verify(req.cookies.token, JWT_SECRET, { algorithms: ['HS256'] });
    req.user = await User.findById(id);
    if (req.user?.tokenVersion !== v) throw new Error();
    next();
  } catch { fail(res, 'Please log in', 401); }
}
const only = (role) => (req, res, next) => req.user.role === role ? next() : fail(res, 'Access denied', 403);

app.get('/api/me', auth, (req, res) => {
  const { name, email, role, history } = req.user;
  res.json({ name, email, role, history });
});
app.get('/api/admin/users', auth, only('admin'), async (req, res) => res.json(await User.find({}, 'name email role -_id')));
app.post('/api/logout', auth, async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  res.clearCookie('token').json({ message: 'Logged out' });
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
