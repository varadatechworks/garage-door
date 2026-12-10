import 'dotenv/config';
import { pool } from './db.js';

const days = Number(process.env.RAW_IP_RETENTION_DAYS || 30);
if (!Number.isInteger(days) || days < 1 || days > 365) {
  console.error('RAW_IP_RETENTION_DAYS must be an integer between 1 and 365.');
  process.exitCode = 1;
} else {
  try {
    const result = await pool.query(
      `UPDATE analytics_events SET ip_address=NULL, ip_version=NULL, user_agent=NULL
       WHERE created_at < NOW() - ($1::text || ' days')::interval
         AND (ip_address IS NOT NULL OR ip_version IS NOT NULL OR user_agent IS NOT NULL)`,
      [days]
    );
    console.log(`Privacy retention: cleared raw IP/user-agent fields from ${result.rowCount} older events.`);
  } catch (error) {
    console.error('Analytics retention failed:', error.message);
    process.exitCode = 1;
  } finally { await pool.end(); }
}
