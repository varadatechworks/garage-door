import 'dotenv/config';
import express from 'express';\nimport { isIP } from 'node:net';
import helmet from 'helmet';
import cors from 'cors';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { doubleCsrf } from 'csrf-csrf';
import { z } from 'zod';
import { pool, migrate } from './db.js';

const app = express();
const port = Number(process.env.PORT || 4000);
const isProd = process.env.NODE_ENV === 'production';\nif (isProd && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) throw new Error('SESSION_SECRET must be at least 32 characters in production.');\nif (isProd && origins.length === 0) throw new Error('CORS_ORIGINS must contain the approved production website origin.');
if (process.env.TRUST_PROXY && process.env.TRUST_PROXY !== '0') app.set('trust proxy', Number(process.env.TRUST_PROXY));
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const origins = (process.env.CORS_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);\nif (isProd && origins.length === 0) throw new Error('CORS_ORIGINS must contain the approved production website origin.');
app.use(cors({ origin(origin, cb) { if (!origin || origins.includes(origin)) return cb(null, true); cb(new Error('Origin not allowed')); }, credentials: true }));
app.use(express.json({ limit: '32kb', type: 'application/json' }));
const PgSession = connectPgSimple(session);
app.use(session({
  store: new PgSession({ pool, tableName: 'user_sessions', createTableIfMissing: true }),
  name: 'gd.sid', secret: process.env.SESSION_SECRET || 'development-only-secret-change-me',
  resave: false, saveUninitialized: false, rolling: true,
  cookie: { httpOnly: true, secure: isProd || process.env.COOKIE_SECURE === 'true', sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 }
}));
const { generateToken, doubleCsrfProtection } = doubleCsrf({
  getSecret: () => process.env.SESSION_SECRET || 'development-only-secret-change-me',
  getSessionIdentifier: req => req.sessionID,
  cookieName: isProd ? '__Host-gd.csrf' : 'gd.csrf',
  cookieOptions: { sameSite: 'lax', path: '/', secure: isProd, httpOnly: false },
  size: 64, ignoredMethods: ['GET', 'HEAD', 'OPTIONS']
});
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false });
const publicLimiter = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false });
const adminOnly = (req,res,next) => req.session.admin ? next() : res.status(401).json({ error: { code: 'AUTH_REQUIRED', message: 'Please sign in.' } });
const roleAtLeast = role => (req,res,next) => {
  const rank = { viewer: 1, manager: 2, admin: 3 };
  if ((rank[req.session.admin?.role] || 0) < rank[role]) return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Insufficient permission.' } });
  next();
};
const safe = value => typeof value === 'string' ? value.trim() : '';
const eventSchema = z.object({
  eventId: z.string().uuid(), sessionId: z.string().min(16).max(100),
  eventName: z.string().regex(/^[a-z0-9_.-]{2,60}$/),
  pagePath: z.string().max(300).optional(), referrerHost: z.string().max(180).optional(),
  utmSource: z.string().max(100).optional(), utmMedium: z.string().max(100).optional(), utmCampaign: z.string().max(150).optional(),
  browser: z.string().max(60).optional(), browserVersion: z.string().max(30).optional(),
  operatingSystem: z.string().max(60).optional(), deviceType: z.enum(['desktop','mobile','tablet','unknown']).optional(),
  language: z.string().max(35).optional(), timezone: z.string().max(80).optional(), screenClass: z.string().max(30).optional(),
  consent: z.literal(true), consentVersion: z.string().max(30)
});
const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254).optional().or(z.literal('')),
  phone: z.string().trim().min(7).max(30), suburb: z.string().trim().max(100).optional(),
  service: z.string().trim().min(2).max(100), message: z.string().trim().max(2000).optional(),
  sourcePage: z.string().max(300).optional()
});

app.get('/api/v1/health', async (_req,res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() }); }
  catch { res.status(503).json({ status: 'degraded', database: 'unavailable' }); }
});
app.get('/api/v1/csrf', (req,res) => res.json({ csrfToken: generateToken(req,res) }));

app.post('/api/v1/admin/login', loginLimiter, doubleCsrfProtection, async (req,res) => {
  const parsed = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Enter a valid email and password.' } });
  const result = await pool.query('SELECT id,email,password_hash,role,is_active FROM admins WHERE email=$1', [parsed.data.email.toLowerCase()]);
  const admin = result.rows[0];
  if (!admin || !admin.is_active || !(await bcrypt.compare(parsed.data.password, admin.password_hash))) {
    return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' } });
  }
  await new Promise((resolve,reject) => req.session.regenerate(err => err ? reject(err) : resolve()));
  req.session.admin = { id: admin.id, email: admin.email, role: admin.role };
  await pool.query('UPDATE admins SET last_login_at=NOW() WHERE id=$1', [admin.id]);
  await pool.query('INSERT INTO audit_events(admin_id,action,entity_type) VALUES($1,$2,$3)', [admin.id,'admin.login','session']);
  res.json({ admin: req.session.admin });
});
app.post('/api/v1/admin/logout', adminOnly, doubleCsrfProtection, (req,res) => req.session.destroy(() => { res.clearCookie('gd.sid'); res.status(204).end(); }));
app.get('/api/v1/admin/me', adminOnly, (req,res) => res.json({ admin: req.session.admin }));

app.post('/api/v1/analytics/events', publicLimiter, async (req,res) => {
  if (process.env.ANALYTICS_ENABLED === 'false') return res.status(204).end();
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid analytics event.' } });
  const e = parsed.data;
  const ip = req.ip || null;
  const ipVersion = ip ? (isIP(ip) || null) : null;
  try {
    await pool.query(`INSERT INTO analytics_events
      (event_id,session_id,event_name,page_path,referrer_host,utm_source,utm_medium,utm_campaign,browser,browser_version,operating_system,device_type,language,timezone,screen_class,ip_address,ip_version,user_agent,consent_version)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
      ON CONFLICT(event_id) DO NOTHING`,
      [e.eventId,e.sessionId,e.eventName,e.pagePath||null,e.referrerHost||null,e.utmSource||null,e.utmMedium||null,e.utmCampaign||null,e.browser||null,e.browserVersion||null,e.operatingSystem||null,e.deviceType||null,e.language||null,e.timezone||null,e.screenClass||null,ip,ipVersion,req.get('user-agent')?.slice(0,500)||null,e.consentVersion]);
    res.status(202).json({ accepted: true });
  } catch (error) { console.error(JSON.stringify({ event:'analytics_insert_failed',message:error.message })); res.status(503).json({ error: { code:'TEMPORARY_UNAVAILABLE',message:'Analytics is temporarily unavailable.' } }); }
});

app.post('/api/v1/enquiries', publicLimiter, async (req,res) => {
  const parsed = enquirySchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: { code:'VALIDATION_ERROR',message:'Please check the required enquiry details.' } });
  const e = parsed.data;
  try {
    const result = await pool.query(`INSERT INTO enquiries(name,email,phone,suburb,service,message,source_page)
      VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id, status, created_at`,
      [e.name,e.email||null,e.phone,e.suburb||null,e.service,e.message||null,e.sourcePage||null]);
    res.status(201).json({ enquiry: result.rows[0] });
  } catch { res.status(503).json({ error:{ code:'TEMPORARY_UNAVAILABLE',message:'Unable to submit your enquiry right now.' } }); }
});

app.get('/api/v1/admin/analytics/summary', adminOnly, async (_req,res) => {
  const [visits,enquiries,events,origins] = await Promise.all([
    pool.query(`SELECT COUNT(DISTINCT session_id)::int AS sessions, COUNT(*)::int AS events FROM analytics_events WHERE created_at >= NOW()-INTERVAL '30 days'`),
    pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER(WHERE status='new')::int AS new FROM enquiries WHERE created_at >= NOW()-INTERVAL '30 days'`),
    pool.query(`SELECT event_name,COUNT(*)::int AS count FROM analytics_events WHERE created_at >= NOW()-INTERVAL '30 days' GROUP BY event_name ORDER BY count DESC LIMIT 12`),
    pool.query(`SELECT country_code,region,city,COUNT(DISTINCT session_id)::int AS sessions FROM analytics_events WHERE created_at >= NOW()-INTERVAL '30 days' GROUP BY country_code,region,city ORDER BY sessions DESC LIMIT 10`)
  ]);
  res.json({ periodDays:30, visitors:visits.rows[0], enquiries:enquiries.rows[0], events:events.rows, origins:origins.rows });
});
app.get('/api/v1/admin/analytics/visitors', adminOnly, roleAtLeast('manager'), async (req,res) => {
  const limit = Math.min(Math.max(Number(req.query.limit)||50,1),200);
  const result = await pool.query(`SELECT session_id,event_name,page_path,referrer_host,browser,browser_version,operating_system,device_type,language,timezone,
    CASE WHEN ip_address IS NULL THEN NULL ELSE split_part(host(ip_address),'.',1)||'.'||split_part(host(ip_address),'.',2)||'.***.***' END AS masked_ip,
    country_code,region,city,created_at FROM analytics_events ORDER BY created_at DESC LIMIT $1`,[limit]);
  res.json({ visitors:result.rows });
});
app.get('/api/v1/admin/enquiries', adminOnly, async (req,res) => {
  const status = safe(req.query.status);
  const values = status ? [status] : [];
  const result = await pool.query(`SELECT id,name,email,phone,suburb,service,message,status,created_at FROM enquiries ${status ? 'WHERE status=$1' : ''} ORDER BY created_at DESC LIMIT 200`,values);
  res.json({ enquiries:result.rows });
});
app.patch('/api/v1/admin/enquiries/:id/status', adminOnly, doubleCsrfProtection, async (req,res) => {
  const parsed = z.object({ status:z.enum(['new','contacted','follow_up','converted','lost']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error:{code:'VALIDATION_ERROR',message:'Invalid enquiry status.'} });
  const result = await pool.query('UPDATE enquiries SET status=$1,updated_at=NOW() WHERE id=$2 RETURNING id,status',[parsed.data.status,req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error:{code:'NOT_FOUND',message:'Enquiry not found.'} });
  await pool.query('INSERT INTO audit_events(admin_id,action,entity_type,entity_id) VALUES($1,$2,$3,$4)',[req.session.admin.id,'enquiry.status.update','enquiry',req.params.id]);
  res.json({ enquiry:result.rows[0] });
});
app.get('/api/v1/admin/booking-provider', adminOnly, async (_req,res) => {
  const result = await pool.query('SELECT provider,enabled,timezone,settings,updated_at FROM booking_provider_config WHERE id=1');
  res.json({ config:result.rows[0] });
});
app.put('/api/v1/admin/booking-provider', adminOnly, roleAtLeast('admin'), doubleCsrfProtection, async (req,res) => {
  const parsed = z.object({ provider:z.enum(['none','calendly','google']),enabled:z.boolean(),timezone:z.string().max(80),settings:z.record(z.unknown()).default({}) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error:{code:'VALIDATION_ERROR',message:'Invalid booking configuration.'} });
  // Provider integrations remain fail-closed until OAuth/API credentials and availability adapters are implemented.
  if (parsed.data.enabled && parsed.data.provider !== 'none') return res.status(409).json({ error:{code:'PROVIDER_NOT_CONNECTED',message:'Live calendar connection is not configured. Online booking remains disabled.'} });
  const result = await pool.query(`UPDATE booking_provider_config SET provider=$1,enabled=$2,timezone=$3,settings=$4,updated_by=$5,updated_at=NOW() WHERE id=1 RETURNING provider,enabled,timezone,settings,updated_at`,
    [parsed.data.provider,parsed.data.enabled,parsed.data.timezone,JSON.stringify(parsed.data.settings),req.session.admin.id]);
  await pool.query('INSERT INTO audit_events(admin_id,action,entity_type) VALUES($1,$2,$3)',[req.session.admin.id,'booking_provider.update','booking_provider_config']);
  res.json({ config:result.rows[0] });
});

app.use((err,_req,res,_next) => {
  console.error(JSON.stringify({ event:'request_error',message:err.message }));
  if (res.headersSent) return;
  res.status(500).json({ error:{code:'INTERNAL_ERROR',message:'An unexpected error occurred.'} });
});
await migrate();
app.listen(port, () => console.log(JSON.stringify({ event:'api_started',port,environment:process.env.NODE_ENV||'development' })));
