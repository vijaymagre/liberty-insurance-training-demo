import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import pg from 'pg';

const { Pool } = pg;
const app = express();
const port = Number(process.env.PORT || 4000);
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME || 'insurance_demo',
      user: process.env.DB_USER || 'insurance_app',
      password: process.env.DB_PASSWORD,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined
    });
const jwtSecret = process.env.JWT_SECRET || 'local-only-change-me';
const isDemo = process.env.NODE_ENV !== 'production';

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));

const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const clean = (value, max=2000) => String(value ?? '').trim().slice(0,max);
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const makeToken = user => jwt.sign({ sub:user.id, role:user.role, name:user.name }, jwtSecret, { expiresIn:'2h', issuer:'insurance-training-demo' });
const auth = (req,res,next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
  try { req.user = jwt.verify(token,jwtSecret,{issuer:'insurance-training-demo'}); next(); }
  catch { res.status(401).json({error:'Please sign in with a demo account.'}); }
};
const adminOnly = (req,res,next) => req.user?.role === 'admin' ? next() : res.status(403).json({error:'Admin demo account required.'});

async function issueDemoOtp(email,purpose) {
  const otp = String(crypto.randomInt(100000,999999));
  const otpHash = await bcrypt.hash(otp,10);
  await pool.query(
    `INSERT INTO demo_otps(email,purpose,otp_hash,expires_at) VALUES($1,$2,$3,NOW()+INTERVAL '10 minutes')`,
    [email,purpose,otpHash]
  );
  // The OTP is returned only in non-production training mode. Never expose OTPs in production.
  return otp;
}
async function verifyOtp(email,purpose,otp) {
  const result = await pool.query(
    `SELECT id,otp_hash FROM demo_otps
     WHERE email=$1 AND purpose=$2 AND used_at IS NULL AND expires_at>NOW()
     ORDER BY created_at DESC LIMIT 1`,[email,purpose]
  );
  if(!result.rowCount || !(await bcrypt.compare(String(otp||''),result.rows[0].otp_hash))) return false;
  await pool.query('UPDATE demo_otps SET used_at=NOW() WHERE id=$1',[result.rows[0].id]);
  return true;
}
async function seedDemoData() {
  const demoUsers = [
    {name:'Demo Administrator',email:'admin@demo.local',username:'demo-admin',password:'DemoAdmin@123',role:'admin'},
    {name:'Demo Customer',email:'customer@demo.local',username:'demo-customer',password:'DemoCustomer@123',role:'customer'}
  ];
  for(const u of demoUsers) {
    const hash=await bcrypt.hash(u.password,10);
    await pool.query(
      `INSERT INTO users(name,email,username,password_hash,role) VALUES($1,$2,$3,$4,$5)
       ON CONFLICT(email) DO NOTHING`,
      [u.name,u.email,u.username,hash,u.role]
    );
  }
  const customer=await pool.query("SELECT id FROM users WHERE email='customer@demo.local'");
  if(customer.rowCount) {
    await pool.query(
      `INSERT INTO policies(user_id,policy_type,policy_number,status)
       SELECT $1,'Motor','DEMO-MTR-1001','Active'
       WHERE NOT EXISTS(SELECT 1 FROM policies WHERE policy_number='DEMO-MTR-1001')`,
      [customer.rows[0].id]
    );
    await pool.query(
      `INSERT INTO policies(user_id,policy_type,policy_number,status)
       SELECT $1,'Health','DEMO-HLT-2001','Active'
       WHERE NOT EXISTS(SELECT 1 FROM policies WHERE policy_number='DEMO-HLT-2001')`,
      [customer.rows[0].id]
    );
  }
}

app.get('/api/health',asyncRoute(async(_req,res)=>{
  await pool.query('SELECT 1');
  res.json({status:'ok',service:'liberty-insurance-training-api',database:'connected'});
}));

// Login accepts either registered username or email.
app.post('/api/auth/login',asyncRoute(async(req,res)=>{
  const identifier=clean(req.body?.email || req.body?.username,180).toLowerCase();
  const password=String(req.body?.password||'');
  if(!identifier || !password) return res.status(400).json({error:'Username/email and password are required.'});
  const result=await pool.query(
    'SELECT id,name,email,username,password_hash,role FROM users WHERE lower(email)=lower($1) OR lower(username)=lower($1) LIMIT 1',
    [identifier]
  );
  const user=result.rows[0];
  if(!user || !(await bcrypt.compare(password,user.password_hash))) return res.status(401).json({error:'Invalid demo login details.'});
  res.json({token:makeToken(user),user:{id:user.id,name:user.name,email:user.email,username:user.username,role:user.role}});
}));

// Step 1: request a demo OTP for registration.
app.post('/api/auth/register/request-otp',asyncRoute(async(req,res)=>{
  const email=clean(req.body?.email,180).toLowerCase();
  const username=clean(req.body?.username,60).toLowerCase();
  const first=clean(req.body?.firstName,60), last=clean(req.body?.lastName,60);
  const password=String(req.body?.password||'');
  if(!first || !last || !validEmail(email) || !/^[a-z0-9._-]{4,60}$/.test(username) || password.length<8)
    return res.status(400).json({error:'Enter valid name, email, username (4+ chars) and password (8+ chars).'});
  const exists=await pool.query('SELECT 1 FROM users WHERE lower(email)=lower($1) OR lower(username)=lower($2)',[email,username]);
  if(exists.rowCount) return res.status(409).json({error:'Email or username is already registered.'});
  const demoOtp=await issueDemoOtp(email,'register');
  res.json({message:'Demo OTP generated. No SMS or email is sent.',...(isDemo?{demoOtp}: {})});
}));

// Step 2: verify OTP and create a customer account.
app.post('/api/auth/register',asyncRoute(async(req,res)=>{
  const first=clean(req.body?.firstName,60), last=clean(req.body?.lastName,60);
  const email=clean(req.body?.email,180).toLowerCase();
  const username=clean(req.body?.username,60).toLowerCase();
  const password=String(req.body?.password||'');
  if(!first || !last || !validEmail(email) || !/^[a-z0-9._-]{4,60}$/.test(username) || password.length<8)
    return res.status(400).json({error:'Please complete all required fields with valid values.'});
  if(password!==String(req.body?.confirmPassword||'')) return res.status(400).json({error:'Passwords do not match.'});
  if(req.body?.terms!==true) return res.status(400).json({error:'Terms acceptance is required.'});
  const ok=await verifyOtp(email,'register',req.body?.otp);
  if(!ok) return res.status(400).json({error:'OTP is invalid or expired. Request a new demo OTP.'});
  const hash=await bcrypt.hash(password,12);
  try {
    const result=await pool.query(
      'INSERT INTO users(name,email,username,password_hash,role) VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,username,role',
      [`${first} ${last}`,email,username,hash,'customer']
    );
    res.status(201).json({message:'Demo account created.',user:result.rows[0]});
  } catch(err) {
    if(err.code==='23505') return res.status(409).json({error:'Email or username is already registered.'});
    throw err;
  }
}));

app.post('/api/auth/forgot-username',asyncRoute(async(req,res)=>{
  const email=clean(req.body?.email,180).toLowerCase();
  if(!validEmail(email)) return res.status(400).json({error:'Enter a valid email address.'});
  const result=await pool.query('SELECT username FROM users WHERE lower(email)=lower($1)',[email]);
  // Training demo returns the username only for an exact registered email.
  res.json({username:result.rows[0]?.username || null,message:result.rowCount?'Demo username found.':'No demo account found for that email.'});
}));

app.post('/api/auth/password/request-reset',asyncRoute(async(req,res)=>{
  const email=clean(req.body?.email,180).toLowerCase();
  if(!validEmail(email)) return res.status(400).json({error:'Enter a valid email address.'});
  const exists=await pool.query('SELECT 1 FROM users WHERE lower(email)=lower($1)',[email]);
  if(!exists.rowCount) return res.status(404).json({error:'No demo account found for that email.'});
  const demoOtp=await issueDemoOtp(email,'password');
  res.json({message:'Demo reset OTP generated. No email or SMS is sent.',...(isDemo?{demoOtp}:{})});
}));

app.post('/api/auth/password/reset',asyncRoute(async(req,res)=>{
  const email=clean(req.body?.email,180).toLowerCase();
  const password=String(req.body?.newPassword||'');
  if(!validEmail(email) || password.length<8) return res.status(400).json({error:'Valid email and password of at least 8 characters are required.'});
  const ok=await verifyOtp(email,'password',req.body?.otp);
  if(!ok) return res.status(400).json({error:'OTP is invalid or expired.'});
  const hash=await bcrypt.hash(password,12);
  await pool.query('UPDATE users SET password_hash=$1 WHERE lower(email)=lower($2)',[hash,email]);
  res.json({message:'Demo password updated.'});
}));

app.get('/api/me',auth,asyncRoute(async(req,res)=>{
  const result=await pool.query('SELECT id,name,email,username,role,created_at FROM users WHERE id=$1',[req.user.sub]);
  if(!result.rowCount) return res.status(404).json({error:'Account not found.'});
  res.json({user:result.rows[0]});
}));

app.get('/api/dashboard',auth,asyncRoute(async(req,res)=>{
  const [policies,claims]=await Promise.all([
    pool.query('SELECT id,policy_type,policy_number,status,start_date,end_date FROM policies WHERE user_id=$1 ORDER BY id DESC',[req.user.sub]),
    pool.query('SELECT id,claim_type,description,status,created_at FROM claims WHERE user_id=$1 ORDER BY id DESC LIMIT 20',[req.user.sub])
  ]);
  res.json({policies:policies.rows,claims:claims.rows});
}));

app.post('/api/claims',auth,asyncRoute(async(req,res)=>{
  const type=clean(req.body?.claimType,40), description=clean(req.body?.description,2000);
  if(!['Motor','Health','Commercial'].includes(type) || description.length<5)
    return res.status(400).json({error:'Choose a valid claim type and enter at least 5 characters.'});
  const result=await pool.query(
    'INSERT INTO claims(user_id,claim_type,description) VALUES($1,$2,$3) RETURNING id,claim_type,description,status,created_at',
    [req.user.sub,type,description]
  );
  res.status(201).json({claim:result.rows[0]});
}));

app.post('/api/contact',asyncRoute(async(req,res)=>{
  const name=clean(req.body?.name,120), email=clean(req.body?.email,180).toLowerCase();
  const subject=clean(req.body?.subject,180), message=clean(req.body?.message,2000);
  if(!name || !validEmail(email) || !subject || message.length<5)
    return res.status(400).json({error:'Enter a name, valid email, subject and message (5+ characters).'});
  const result=await pool.query(
    'INSERT INTO contact_requests(name,email,subject,message) VALUES($1,$2,$3,$4) RETURNING id,status',
    [name,email,subject,message]
  );
  res.status(201).json({message:`Demo contact request #${result.rows[0].id} saved.`,request:result.rows[0]});
}));

app.get('/api/admin/summary',auth,adminOnly,asyncRoute(async(_req,res)=>{
  const [users,policies,claims,contacts]=await Promise.all([
    pool.query('SELECT COUNT(*)::int count FROM users'),
    pool.query('SELECT COUNT(*)::int count FROM policies'),
    pool.query('SELECT COUNT(*)::int count FROM claims'),
    pool.query('SELECT COUNT(*)::int count FROM contact_requests')
  ]);
  res.json({users:users.rows[0].count,policies:policies.rows[0].count,claims:claims.rows[0].count,contactRequests:contacts.rows[0].count});
}));


app.get('/api/admin/contact-requests',auth,adminOnly,asyncRoute(async(_req,res)=>{
  const result = await pool.query(
    `SELECT id,name,email,subject,message,status,created_at
     FROM contact_requests
     ORDER BY created_at DESC
     LIMIT 100`
  );

  res.json({requests:result.rows});
}));


// Public branch directory for the training portal. Addresses are illustrative, not official branch listings.
const demoBranches = [
  { id: 1, city: 'Mumbai', name: 'Mumbai Training Branch', address: 'Business District, Mumbai, Maharashtra', pincode: '400013', phone: '1800-000-0000' },
  { id: 2, city: 'Pune', name: 'Pune Training Branch', address: 'Baner Road, Pune, Maharashtra', pincode: '411045', phone: '1800-000-0000' },
  { id: 3, city: 'Aurangabad', name: 'Aurangabad Training Branch', address: 'CIDCO Area, Chhatrapati Sambhajinagar, Maharashtra', pincode: '431003', phone: '1800-000-0000' },
  { id: 4, city: 'Ahmedabad', name: 'Ahmedabad Training Branch', address: 'Central Business Area, Ahmedabad, Gujarat', pincode: '380001', phone: '1800-000-0000' },
  { id: 5, city: 'Bengaluru', name: 'Bengaluru Training Branch', address: 'Outer Ring Road, Bengaluru, Karnataka', pincode: '560001', phone: '1800-000-0000' },
  { id: 6, city: 'Chennai', name: 'Chennai Training Branch', address: 'Guindy, Chennai, Tamil Nadu', pincode: '600032', phone: '1800-000-0000' },
  { id: 7, city: 'Hyderabad', name: 'Hyderabad Training Branch', address: 'Hitech City, Hyderabad, Telangana', pincode: '500081', phone: '1800-000-0000' },
  { id: 8, city: 'New Delhi', name: 'New Delhi Training Branch', address: 'Connaught Place, New Delhi', pincode: '110001', phone: '1800-000-0000' }
];

app.get('/api/branches', (req, res) => {
  const q = clean(req.query.q, 100).toLowerCase();
  const city = clean(req.query.city, 80).toLowerCase();
  const rows = demoBranches.filter(b =>
    (!city || b.city.toLowerCase() === city) &&
    (!q || `${b.city} ${b.name} ${b.address} ${b.pincode}`.toLowerCase().includes(q))
  );
  res.json({ branches: rows, demo: true });
});

app.get('/api/faqs', (_req, res) => {
  res.json({ faqs: [
    { category: 'Motor', question: 'How do I report a motor claim?', answer: 'For this training portal, sign in, open Claim Assistance, choose Motor, and submit a sample claim description. No real claim is created.' },
    { category: 'Health', question: 'What documents are normally needed for a health claim?', answer: 'Actual requirements depend on the policy and insurer. This demo uses fictional data only and does not process medical documents.' },
    { category: 'Account', question: 'How do I reset my password?', answer: 'Use Forgot Password on the login screen. The OTP is simulated and shown in the demo interface.' },
    { category: 'Policy', question: 'Where can I see my policy details?', answer: 'Sign in with the demo customer account and open My Account to see seeded sample policies.' },
    { category: 'Support', question: 'How can I contact the demo support team?', answer: 'Use Write to Us or Request a Call Back. Requests are saved in the local training database and are not sent to the insurer.' }
  ]});
});

app.post('/api/callback', asyncRoute(async (req, res) => {
  const name = clean(req.body?.name, 120);
  const email = clean(req.body?.email, 180).toLowerCase();
  const mobile = clean(req.body?.mobile, 20);
  const product = clean(req.body?.product, 80);
  const preferredTime = clean(req.body?.preferredTime, 40);
  const existing = req.body?.existingCustomer === true;
  const consent = req.body?.consent === true;
  if (!name || !validEmail(email) || !/^[6-9]\d{9}$/.test(mobile) || !product || !consent) {
    return res.status(400).json({ error: 'Enter valid details and accept the demo contact consent.' });
  }
  const result = await pool.query(
    `INSERT INTO callback_requests(is_existing_customer,name,email,mobile,product,preferred_time,consent)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,status`,
    [existing, name, email, mobile, product, preferredTime || null, consent]
  );
  res.status(201).json({ message: `Demo callback request #${result.rows[0].id} saved. No call will be placed.`, request: result.rows[0] });
}));

app.post('/api/feedback', asyncRoute(async (req, res) => {
  const name = clean(req.body?.name, 120);
  const email = clean(req.body?.email, 180).toLowerCase();
  const category = clean(req.body?.category, 60);
  const rating = Number(req.body?.rating);
  const comments = clean(req.body?.comments, 2000);
  if (!name || !validEmail(email) || !category || !Number.isInteger(rating) || rating < 1 || rating > 5 || comments.length < 5) {
    return res.status(400).json({ error: 'Complete all feedback fields with a valid rating and email.' });
  }
  const result = await pool.query(
    'INSERT INTO customer_feedback(name,email,category,rating,comments) VALUES($1,$2,$3,$4,$5) RETURNING id',
    [name, email, category, rating, comments]
  );
  res.status(201).json({ message: `Demo feedback #${result.rows[0].id} saved.` });
}));

app.get('/api/claims/track/:claimId', auth, asyncRoute(async (req, res) => {
  const claimId = Number(req.params.claimId);
  if (!Number.isInteger(claimId) || claimId < 1) return res.status(400).json({ error: 'Enter a valid demo claim number.' });
  const result = await pool.query(
    'SELECT id,claim_type,description,status,created_at FROM claims WHERE id=$1 AND user_id=$2',
    [claimId, req.user.sub]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'No claim found for this account and claim number.' });
  res.json({ claim: result.rows[0] });
}));

app.get('/metrics',(_req,res)=>{
  res.type('text/plain').send('# HELP insurance_demo_up API process health\\n# TYPE insurance_demo_up gauge\\ninsurance_demo_up 1\\n');
});

app.use((err,_req,res,_next)=>{
  console.error(err);
  res.status(500).json({error:'Unexpected server error.'});
});

async function start() {
  for(let attempt=1;attempt<=25;attempt++) {
    try { await pool.query('SELECT 1'); await seedDemoData(); break; }
    catch(err) { if(attempt===25) throw err; console.log(`Waiting for PostgreSQL (${attempt}/25): ${err.message}`); await new Promise(r=>setTimeout(r,1500)); }
  }
  app.listen(port,()=>console.log(`Liberty Insurance training API listening on ${port}`));
}
start().catch(err=>{console.error('API startup failed:',err);process.exit(1);});
