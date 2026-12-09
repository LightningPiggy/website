// What the payouts store's webhook (btcpay-payout-webhook) does with a payout event.
//
// BTCPay sends PayoutCreated, PayoutApproved and PayoutUpdated as
//   { type, storeId, payoutId, pullPaymentId, payoutState, isRedelivery, ... }
// and payoutState is one of AwaitingApproval, AwaitingPayment, InProgress, Completed, Cancelled.
//
// Only a cancelled payout needs a person. BTCPay cancels a Lightning payout that keeps failing
// (after a fixed number of tries; 2.4.7 has no setting for it), and a person can cancel one by
// hand. Either way it will never be sent, so the share has to be paid by hand: oink@ is told,
// with the payout's details read back from BTCPay. A completed payout is only logged; oink@ was
// already told when it was created.
//
// Settings (Netlify environment variables):
//   BTCPAY_PAYOUT_STORE_ID  the payouts store; events from any other store are ignored
//   BTCPAY_PAYOUT_API_KEY   the payout key (btcpay.store.canviewpayouts), to read the payout
const { BTCPAY_URL } = require('./downloads');

async function readPayout({ storeId, payoutId, apiKey, fetchImpl }) {
  const res = await fetchImpl(`${BTCPAY_URL}/api/v1/stores/${storeId}/payouts/${encodeURIComponent(payoutId)}`, {
    headers: { Authorization: 'token ' + apiKey },
  });
  if (!res.ok) throw new Error(`BTCPay answered ${res.status} for payout ${payoutId}`);
  return res.json();
}

// -> { action: 'ignored' | 'logged' | 'notified', ... }. Never throws.
async function handlePayoutEvent({ payload, env = process.env, fetchImpl = fetch, notify = async () => {} }) {
  const store = env.BTCPAY_PAYOUT_STORE_ID;
  if (!payload || payload.type !== 'PayoutUpdated') return { action: 'ignored', reason: 'not a payout update' };
  if (!store || payload.storeId !== store) return { action: 'ignored', reason: 'not the payouts store' };
  const payoutId = String(payload.payoutId || '');
  if (!payoutId) return { action: 'ignored', reason: 'no payout id' };

  if (payload.payoutState === 'Completed') {
    console.log('payout completed:', payoutId);
    return { action: 'logged', payoutId, state: 'Completed' };
  }
  if (payload.payoutState !== 'Cancelled') return { action: 'ignored', reason: `state ${payload.payoutState}`, payoutId };

  // The details make the email useful; without them it still goes out, with the payout's id.
  let payout = null;
  try {
    if (!env.BTCPAY_PAYOUT_API_KEY) throw new Error('BTCPAY_PAYOUT_API_KEY is not set');
    payout = await readPayout({ storeId: store, payoutId, apiKey: env.BTCPAY_PAYOUT_API_KEY, fetchImpl });
  } catch (err) {
    console.error('payout events: could not read payout', payoutId, '-', err.message);
  }
  const meta = (payout && payout.metadata) || {};
  const designer = meta.source === 'designer-payout';
  const amount = meta.sats ? `${meta.sats} sats` : payout && payout.payoutAmount != null ? `${payout.payoutAmount} BTC` : '';

  const lines = [
    `Payout ${payoutId}${amount ? ` (${amount}${payout && payout.destination ? ` to ${payout.destination}` : ''})` : ''} was cancelled in BTCPay, so it will not be sent.`,
    'BTCPay cancels a Lightning payout after it fails to send several times, often because the Lightning address does not work. Someone may also have cancelled it by hand.',
  ];
  if (designer) lines.push(`It was the designer's ${meta.share}% share of invoice ${meta.invoiceId} (${meta.fileId}).`);
  if (!payout) lines.push('Its details could not be read from BTCPay: look it up on the Designer Payouts store\'s Payouts page.');
  lines.push(designer
    ? 'Check the Lightning address with the designer, then pay the share by hand. This payout can no longer be sent, so paying by hand cannot pay them twice.'
    : 'If it still needs paying, check the address and pay it by hand. This payout can no longer be sent.');
  if (payload.isRedelivery) lines.push('(BTCPay delivered this event again; you may already have had this email.)');

  try {
    await notify(`Payout cancelled: ${designer && meta.model ? meta.model : payoutId}`, lines);
  } catch (err) {
    console.error('payout events: could not send the notice:', err.message);
  }
  return { action: 'notified', payoutId, state: 'Cancelled' };
}

module.exports = { handlePayoutEvent };
