// Only the tab which started this session can receive the result. The public
// page never follows a return URL or requests a host supplied by the caller.
export function isPiggyOrigin(origin) {
  const match = /^http:\/\/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}):8765$/.exec(origin);
  if (!match) return false;
  const ip = match[1].split('.').map(Number);
  return ip.every(n => n <= 255) && ip.join('.') === match[1] &&
    (ip[0] === 10 || (ip[0] === 192 && ip[1] === 168) ||
      (ip[0] === 172 && ip[1] >= 16 && ip[1] <= 31));
}

export function readReturn(query) {
  const params = new URLSearchParams(query);
  const state = params.get('state');
  const code = params.get('code');
  if (params.has('error') || params.getAll('state').length !== 1 ||
      params.getAll('code').length !== 1 || !/^[A-Za-z0-9_-]{32}$/.test(state) ||
      !code || code.length > 2048 || /[\s\x00-\x1f]/.test(code)) return null;
  return { code, state };
}

export function startPairing() {
  const { search, pathname, origin } = location;
  history.replaceState(null, '', pathname);
  if (!search) return;
  const title = document.getElementById('title');
  const message = document.getElementById('message');
  const copy = document.getElementById('copy');
  const manual = document.getElementById('manual');
  const hint = document.getElementById('hint');
  const result = readReturn(search);
  function show(heading, text) {
    title.textContent = heading;
    message.textContent = text;
  }
  if (!result) {
    show('Pairing incomplete', 'Scan the current QR code on your Piggy to try again.');
    return;
  }

  let address = origin + pathname + '?' + new URLSearchParams(result);
  let recipient;
  let slow;
  function clear() {
    window.removeEventListener('message', receive);
    clearTimeout(expiry);
    clearTimeout(slow);
    address = manual.value = '';
    copy.hidden = manual.hidden = hint.hidden = true;
  }
  const expiry = setTimeout(() => {
    clear();
    show('Link expired', 'Scan the current QR code to start again.');
  }, 5 * 60 * 1000);
  window.addEventListener('pagehide', clear, { once: true });

  // Mobile browsers can discard the opener during sign-in. Keep a manual
  // option which only uses the clipboard after an explicit tap.
  show('Finish pairing', 'Copy the address and paste it into Return address in the original tab. Tap Finish pairing.');
  copy.hidden = hint.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(address);
      if (address) copy.textContent = 'Address copied';
    } catch {
      if (!address) return;
      manual.hidden = false;
      manual.value = address;
      manual.select();
      message.textContent = 'Copy the selected address, then paste it into Return address in the original tab.';
    }
  };

  function receive(event) {
    if (!window.opener || event.source !== window.opener || !isPiggyOrigin(event.origin) ||
        event.data?.state !== result.state) return;
    if (!recipient && event.data.type === 'piggy:claim') {
      recipient = event.origin;
      copy.hidden = hint.hidden = manual.hidden = true;
      show('Connecting…', 'Keep this tab open while your Piggy checks the sign-in.');
      window.opener.postMessage({ type: 'piggy:return', address }, recipient);
      // Say what to check if the Piggy stays silent. A late answer still counts.
      slow = setTimeout(() => {
        show('Still connecting…', 'Check that your Piggy is switched on and on the same Wi-Fi as this device. If nothing changes, scan its current QR code to start again.');
      }, 20 * 1000);
    } else if (recipient === event.origin && event.data.type === 'piggy:complete') {
      clear();
      if (event.data.ok === true) {
        show('Successfully connected', 'Open Spotify on your phone and play a track. Your Piggy is ready to control playback.');
      } else {
        show('Pairing incomplete', 'Check your Piggy and scan its current QR code to try again.');
      }
    }
  }
  if (window.opener) {
    window.addEventListener('message', receive);
    // This notification contains no address, code or state.
    window.opener.postMessage({ type: 'piggy:ready' }, '*');
  }
}
