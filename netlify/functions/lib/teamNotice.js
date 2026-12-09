// A short email to the team (oink@) about a designer payout: sent, held, failed or cancelled.
// Used by btcpay-webhook (the sales store) and btcpay-payout-webhook (the payouts store).
// It never throws: a notice that can't be sent is logged, without the key or any address.
const NOTIFICATION_EMAIL = 'oink@lightningpiggy.com';
const FROM_EMAIL = 'Lightning Piggy <donations@mail.lightningpiggy.com>';

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Error text that is safe for the function logs: without the API key and without any email or
// Lightning address, cut to 200 characters.
function forLog(text, apiKey) {
  let s = String(text || '');
  if (apiKey) s = s.split(apiKey).join('[key]');
  return s.replace(/\S+@\S+/g, '[address]').slice(0, 200);
}

async function notifyTeam(subject, lines, { env = process.env, fetchImpl = fetch } = {}) {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) { console.error('RESEND_API_KEY not set; payout notice not sent:', subject); return; }
  const html = '<div style="font-family:sans-serif;max-width:560px;">'
    + '<h2 style="color:#e91e8c;">' + escapeHtml(subject) + '</h2>'
    + lines.map((l) => '<p>' + escapeHtml(l) + '</p>').join('')
    + '<p style="color:#999;font-size:12px;">Lightning Piggy designer payouts</p></div>';
  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({ from: FROM_EMAIL, to: [NOTIFICATION_EMAIL], subject: subject, html: html }),
    });
    if (!res.ok) console.error('Resend API error (payout notice):', res.status, forLog(await res.text(), apiKey));
  } catch (err) {
    console.error('Failed to send the payout notice:', forLog(err && err.message, apiKey));
  }
}

module.exports = { notifyTeam };
