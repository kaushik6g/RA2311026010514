require('dotenv').config();
const axios = require('axios');
const { init, Log } = require('../logging_middleware');

const CONFIG = {
  email:        process.env.EMAIL,
  name:         process.env.NAME,
  rollNo:       process.env.ROLL_NO,
  accessCode:   process.env.ACCESS_CODE,
  clientID:     process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
};

init(CONFIG);

// ── Priority weights (Placement > Result > Event) ─────────────────────────────
const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

/**
 * Score each notification.
 * Final score = 0.6 * (typeWeight/3) + 0.4 * recencyScore
 * recencyScore is normalised [0,1] — most recent = 1.
 */
function scoreNotifications(notifications) {
  if (!notifications.length) return [];

  const times  = notifications.map(n => new Date(n.Timestamp).getTime());
  const minTs  = Math.min(...times);
  const maxTs  = Math.max(...times);
  const range  = maxTs - minTs || 1;

  return notifications.map(n => {
    const weight  = TYPE_WEIGHT[n.Type] ?? 0;
    const recency = (new Date(n.Timestamp).getTime() - minTs) / range;
    const score   = parseFloat(((weight / 3) * 0.6 + recency * 0.4).toFixed(4));
    return { ...n, score };
  });
}

/**
 * Return top-N highest scored notifications.
 * O(n log n) sort — fine for batch. For streaming, use a min-heap (see design doc).
 */
function getTopN(scored, n = 10) {
  return [...scored].sort((a, b) => b.score - a.score).slice(0, n);
}

async function getToken() {
  const res = await axios.post(
    'http://20.207.122.201/evaluation-service/auth',
    CONFIG,
    { headers: { 'Content-Type': 'application/json' } }
  );
  return res.data.access_token;
}

const PAGE_LIMIT = 10;

async function fetchAllNotifications(token) {
  let page = 1;
  let all  = [];
  while (true) {
    const res = await axios.get(
      'http://20.207.122.201/evaluation-service/notifications',
      { headers: { Authorization: `Bearer ${token}` }, params: { limit: PAGE_LIMIT, page } }
    );
    const batch = res.data.notifications ?? [];
    all = [...all, ...batch];
    if (batch.length < PAGE_LIMIT) break;
    page++;
  }
  return all;
}

async function main() {
  await Log('backend', 'info', 'service', 'Priority inbox computation started');

  try {
    const token = await getToken();
    await Log('backend', 'info', 'auth', 'Auth token obtained successfully');

    const notifications = await fetchAllNotifications(token);
    await Log('backend', 'info', 'service', `Fetched ${notifications.length} total notifications`);

    const scored = scoreNotifications(notifications);
    const top10  = getTopN(scored, 10);

    await Log('backend', 'info', 'service', 'Top 10 priority notifications computed');

    console.log('\n╔══════════════════════════════════════════════════════╗');
    console.log('║         TOP 10 PRIORITY NOTIFICATIONS                ║');
    console.log('╚══════════════════════════════════════════════════════╝\n');

    top10.forEach((n, i) => {
      console.log(`${i + 1}. [${n.Type.toUpperCase()}] ${n.Message}`);
      console.log(`   Timestamp : ${n.Timestamp}`);
      console.log(`   Score     : ${n.score}  (weight: ${TYPE_WEIGHT[n.Type]}/3)`);
      console.log('');
    });

    await Log('backend', 'info', 'service', 'Priority inbox computation completed successfully');

  } catch (err) {
    await Log('backend', 'error', 'service', `Priority inbox failed: ${err.message}`);
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
