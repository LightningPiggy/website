// Netlify serverless function: the webhook of the BTCPay store that sends designer payouts
// (the payouts store, see lib/payouts.js). BTCPay calls it when a payout changes; when one is
// cancelled, oink@ is emailed so the share can be paid by hand (lib/payoutEvents.js).
//
// In BTCPay: on the payouts store only, a webhook to
//   https://lightningpiggy.com/.netlify/functions/btcpay-payout-webhook
// sending "A payout has been updated" (PayoutUpdated). Its secret goes into Netlify.
//
// Environment variables required in Netlify:
//   BTCPAY_PAYOUT_WEBHOOK_SECRET  the secret of that webhook (not the sales store's)
//   BTCPAY_PAYOUT_STORE_ID        the payouts store
//   BTCPAY_PAYOUT_API_KEY         the payout key, to read the cancelled payout's details
//   RESEND_API_KEY                to email oink@

const crypto = require('crypto');
const { handlePayoutEvent } = require('./lib/payoutEvents');
const { notifyTeam } = require('./lib/teamNotice');

function verifySignature(payload, secret, signatureHeader) {
  if (!signatureHeader) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(payload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch (e) {
    return false;
  }
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  const secret = process.env.BTCPAY_PAYOUT_WEBHOOK_SECRET;
  if (!secret) {
    console.error('BTCPAY_PAYOUT_WEBHOOK_SECRET not set');
    return { statusCode: 500, body: 'Server configuration error' };
  }
  if (!verifySignature(event.body || '', secret, event.headers && event.headers['btcpay-sig'])) {
    console.error('Invalid payout webhook signature');
    return { statusCode: 403, body: 'Invalid signature' };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: 'Invalid JSON' };
  }

  // Never fails the delivery once it is genuine: BTCPay would only send it again.
  const result = await handlePayoutEvent({ payload, notify: notifyTeam });
  return { statusCode: 200, body: 'OK (' + result.action + ')' };
};
