require('./testConfigPlaceholders');
const { CourseAffiliateWebhookEvent: Webhook } = require('../courseAffiliate/models');
const service = require('../courseAffiliate/service');

async function runAffiliateDeliveryTests(assert) {
  const methods = ['create', 'findOneAndUpdate', 'findOne', 'updateOne', 'deleteOne'];
  const originals = Object.fromEntries(methods.map(key => [key, Webhook[key]]));
  const rows = new Map();
  try {
    Webhook.create = async row => {
      if (rows.has(row.eventId)) throw Object.assign(Error('duplicate'), { code: 11000 });
      rows.set(row.eventId, { ...row });
    };
    Webhook.findOneAndUpdate = async (query, update) => {
      const row = rows.get(query.eventId);
      if (!row || row.status !== query.status || row.leaseExpiresAt > query.leaseExpiresAt.$lte) return null;
      Object.assign(row, update.$set); return row;
    };
    Webhook.findOne = query => ({ lean: async () => rows.get(query.eventId) });
    const owns = query => {
      const row = rows.get(query.eventId);
      return row && row.status === query.status && row.leaseToken === query.leaseToken;
    };
    Webhook.updateOne = async (query, update) => {
      const matched = owns(query); if (matched) Object.assign(rows.get(query.eventId), update.$set);
      return { matchedCount: matched ? 1 : 0 };
    };
    Webhook.deleteOne = async query => { if (owns(query)) rows.delete(query.eventId); };

    const first = await service.claimWebhook('event', 'payment.captured');
    assert(Boolean(first.leaseToken), 'A new webhook has a processing lease, not an immediate completed marker');
    assert((await service.claimWebhook('event', 'payment.captured')).busy === true,
      'An unfinished webhook is retryable rather than acknowledged as completed');
    rows.get('event').leaseExpiresAt = new Date(0);
    const next = await service.claimWebhook('event', 'payment.captured');
    assert(Boolean(next.leaseToken) && next.leaseToken !== first.leaseToken, 'An abandoned webhook lease can be reclaimed');
    await service.releaseWebhook('event', first.leaseToken);
    let refused = false;
    try { await service.completeWebhook('event', first.leaseToken); } catch { refused = true; }
    assert(rows.has('event') && refused, 'The old worker cannot delete or complete its replacement lease');
    await service.completeWebhook('event', next.leaseToken);
    assert((await service.claimWebhook('event', 'payment.captured')).duplicate === true,
      'Only a completed webhook is safely acknowledged as a duplicate');
    rows.set('legacy', { eventId: 'legacy' });
    assert((await service.claimWebhook('legacy', 'payment.captured')).duplicate === true,
      'Historical webhook rows keep their duplicate behaviour without guessing old processing state');
  } finally { Object.assign(Webhook, originals); }
}
module.exports = { runAffiliateDeliveryTests };
