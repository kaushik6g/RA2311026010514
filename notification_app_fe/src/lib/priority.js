
const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

function parseUTC(ts) {
  return new Date(ts.replace(' ', 'T') + 'Z').getTime();
}

export function scoreNotifications(notifications) {
  if (!notifications.length) return [];
  const times = notifications.map(n => parseUTC(n.Timestamp));
  const minTs = Math.min(...times);
  const maxTs = Math.max(...times);
  const range = maxTs - minTs || 1;

  return notifications.map(n => {
    const weight = TYPE_WEIGHT[n.Type] ?? 0;
    const recency = (parseUTC(n.Timestamp) - minTs) / range;
    const score = parseFloat(((weight / 3) * 0.6 + recency * 0.4).toFixed(4));
    return { ...n, score };
  });
}

export function getTopN(scored, n) {
  return [...scored].sort((a, b) => b.score - a.score).slice(0, n);
}

