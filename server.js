const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

// Security: Enable CORS with restrictions
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: false,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parsing limits
app.use(express.json({ limit: '1kb' }));
app.use(express.urlencoded({ extended: true, limit: '1kb' }));

// Static files
app.use(express.static(path.join(__dirname, '.')));

// Rate limiting for API endpoints
const subscribeRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // Limit each IP to 5 requests per windowMs
  message: { ok: false, error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks and static files
    return req.path === '/health' || req.path.includes('.');
  }
});

const SUBS_FILE = path.join(__dirname, 'subscriptions.jsonl');

function isValidEmail(email) {
  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && 
         email.length <= 254 && 
         emailRegex.test(email.trim());
}

async function sendNotification(email) {
  // Optional: configure SMTP via env vars to enable notification emails
  const host = process.env.SMTP_HOST;
  if (!host) return false;

  try {
    const transporter = nodemailer.createTransport({
      host: host,
      port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { 
        user: process.env.SMTP_USER, 
        pass: process.env.SMTP_PASS 
      } : undefined
    });

    const owner = process.env.OWNER_EMAIL || process.env.SMTP_USER;
    if (!owner) return false;

    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL || owner,
      to: owner,
      subject: `New newsletter signup: ${email}`,
      text: `New signup: ${email}`,
      replyTo: email
    });

    return info;
  } catch (err) {
    console.error('SMTP error:', err.message);
    return false;
  }
}

// Subscribe endpoint with rate limiting
app.post('/subscribe', subscribeRateLimiter, async (req, res) => {
  const email = (req.body.email || req.query.email || '').toString().trim();
  
  if (!isValidEmail(email)) {
    return res.status(400).json({ 
      ok: false, 
      error: 'Invalid email address' 
    });
  }

  const entry = { 
    email, 
    ts: new Date().toISOString(), 
    ip: req.ip || req.connection.remoteAddress 
  };
  const line = JSON.stringify(entry) + '\n';

  // Append subscription to file
  fs.appendFile(SUBS_FILE, line, { encoding: 'utf8', flag: 'a' }, (err) => {
    if (err) {
      console.error('Failed to write subscription:', err);
    }
  });

  // Attempt to send notification (best-effort, non-blocking)
  try {
    if (process.env.SMTP_HOST) {
      await sendNotification(email);
    }
  } catch (e) {
    console.error('Notify failed:', e.message);
  }

  return res.status(200).json({ 
    ok: true, 
    message: 'Successfully subscribed!',
    email 
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    ok: true, 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    ok: false, 
    error: 'Not found' 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    ok: false, 
    error: 'Internal server error' 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📧 Newsletter subscriptions saved to: ${SUBS_FILE}`);
  if (process.env.NODE_ENV === 'production') {
    console.log('✅ Running in PRODUCTION mode');
  }
});


  const entry = { email, ts: new Date().toISOString(), ip: req.ip };
  const line = JSON.stringify(entry) + '\n';

  fs.appendFile(SUBS_FILE, line, { encoding: 'utf8', flag: 'a' }, (err) => {
    if(err){
      console.error('Failed to write subscription:', err);
    }
  });

  // Attempt to send notification (best-effort)
  try{
    if(process.env.SMTP_HOST){ await sendNotification(email); }
  }catch(e){ console.error('Notify failed', e); }

  return res.json({ ok:true, email });
});

app.get('/health', (req, res) => res.json({ ok:true, now: new Date().toISOString() }));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
