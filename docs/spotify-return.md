# Piggy Remote return page

The personal MicroPythonOS remote can use `https://lightningpiggy.com/spotify/callback/` as its exact Spotify redirect URI after this page ships. The trailing slash matters. This page supports an existing device pairing flow. It does not register a Spotify app, extend its access tier, or provide a general sign-in service.

The display creates a one-time state and PKCE verifier. Its local setup tab opens Spotify in a separate window. Spotify sends the browser back to the HTTPS page with a code and state. The callback removes the query from the address bar, uses no analytics or persistent browser storage, and never opens a URL from a query parameter. As with any HTTPS callback, the host receives the initial query. Netlify's request log keeps the full address, including the query, for a limited time (normally 7 days on our plan), and the privacy page says so in section 2a. Keep query strings out of any other logs and analytics.

## Browser messages

1. The callback notifies its opener with `{type: 'piggy:ready'}`. This message contains no private data.
2. The setup tab checks the source window and exact HTTPS origin. It responds to that origin with `{type: 'piggy:claim', state}`.
3. The callback checks the opener, private IPv4 origin on HTTP port 8765 and matching 32-character state. It sends `{type: 'piggy:return', address}` only to that origin. The setup tab validates the callback and sends the address to the display over the trusted LAN.
4. The display checks the state and exchanges the one-time code with Spotify using its verifier. Only after saving the account should the setup tab reply with `{type: 'piggy:complete', state, ok: true}`. A failed exchange sends `ok: false`. After 20 seconds without an answer the callback suggests what to check, and it accepts a late answer until the five minutes are up.

If the browser drops the opener, the user can tap **Copy return address** and paste it into their original setup tab. Never share this address. Neither the verifier nor Spotify access or refresh tokens belong on the website.

## Local checks

Run `npm run test:functions` (it includes `scripts/spotify-return.test.mjs`) and `npm run build`. In a preview use only synthetic data. Visit `/spotify/callback/`, then append `?error=access_denied` to check cancellation or `?code=demo&state=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa` to check the manual fallback. The page should remove the query and never indicate a successful connection on its own.
