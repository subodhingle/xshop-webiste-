const { getRedis } = require('../db/redis');

// Rule-based + scoring fraud detection engine
// In production, replace scoring with a trained ML model (Python microservice via gRPC)

const RISK_THRESHOLDS = { low: 30, medium: 60, high: 80 };

async function computeFraudScore(payload) {
  const { userId, amount, currency, ip, userAgent, paymentMethod } = payload;
  const redis = getRedis();
  let score = 0;
  const signals = [];

  // Signal 1: Unusually high transaction amount
  const avgKey = `fraud:avg_amount:${userId}`;
  const avgData = await redis.get(avgKey);
  if (avgData) {
    const { avg, count } = JSON.parse(avgData);
    if (amount > avg * 5 && count > 3) {
      score += 25;
      signals.push({ type: 'high_amount', detail: `Amount ${amount} is 5x above average ${avg.toFixed(2)}` });
    }
  }

  // Signal 2: Rapid successive transactions
  const rapidKey = `fraud:rapid:${userId}`;
  const recentCount = await redis.incr(rapidKey);
  if (recentCount === 1) await redis.expire(rapidKey, 300); // 5 min window
  if (recentCount > 5) {
    score += 30;
    signals.push({ type: 'rapid_transactions', detail: `${recentCount} transactions in 5 minutes` });
  }

  // Signal 3: IP reputation check (simplified - in prod use MaxMind or similar)
  const blockedIpKey = `fraud:blocked_ip:${ip}`;
  const isBlockedIp = await redis.get(blockedIpKey);
  if (isBlockedIp) {
    score += 40;
    signals.push({ type: 'blocked_ip', detail: `IP ${ip} is flagged` });
  }

  // Signal 4: Multiple failed payment attempts
  const failKey = `fraud:fails:${userId}`;
  const failCount = await redis.get(failKey);
  if (Number(failCount) > 3) {
    score += 20;
    signals.push({ type: 'multiple_failures', detail: `${failCount} recent payment failures` });
  }

  // Signal 5: New account with high value purchase
  const accountAgeKey = `fraud:account_age:${userId}`;
  const accountAge = await redis.get(accountAgeKey);
  if (accountAge && Number(accountAge) < 1 && amount > 500) {
    score += 15;
    signals.push({ type: 'new_account_high_value', detail: 'New account with high value purchase' });
  }

  // Signal 6: Suspicious user agent
  if (!userAgent || userAgent.includes('bot') || userAgent.includes('curl')) {
    score += 20;
    signals.push({ type: 'suspicious_agent', detail: 'Suspicious or missing user agent' });
  }

  // Update rolling average
  if (avgData) {
    const { avg, count } = JSON.parse(avgData);
    const newAvg = (avg * count + amount) / (count + 1);
    await redis.setEx(avgKey, 86400 * 30, JSON.stringify({ avg: newAvg, count: count + 1 }));
  } else {
    await redis.setEx(avgKey, 86400 * 30, JSON.stringify({ avg: amount, count: 1 }));
  }

  return { score: Math.min(score, 100), signals };
}

function determineAction(score) {
  if (score >= RISK_THRESHOLDS.high) return 'block';
  if (score >= RISK_THRESHOLDS.medium) return 'review';
  return 'allow';
}

async function checkFraud(payload) {
  const { score, signals } = await computeFraudScore(payload);
  const action = determineAction(score);
  return { score, action, signals, timestamp: new Date().toISOString() };
}

module.exports = { checkFraud };
