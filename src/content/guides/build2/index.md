---
title: Build a Lightning Piggy P Series (touchscreen edition)
slug: build2
pubDate: 2025-06-14
heroImage: ./build2-hero.jpeg
---

Making your very own Lightning Piggy is squealy easy. Pick your piggy above, and the steps below change to match:

<nav class="guide-toc" aria-label="On this page">
<p>On this page</p>
<ol>
<li><a href="#quick-start-guide">Quick start</a>, if you already have the board</li>
<li><a href="#1-source-the-parts">Source the parts</a></li>
<li><a href="#2-create-a-wallet">Create a wallet</a></li>
<li><a href="#3-flash-the-firmware">Flash the firmware</a></li>
<li><a href="#4-connect-to-wi-fi-and-configure-your-piggy">Connect to Wi-Fi and configure your piggy</a></li>
<li><a href="#5-make-a-case-and-assemble-the-parts">Make a case and assemble the parts</a></li>
</ol>
</nav>

> ⚠️ **IMPORTANT:** This is not a toy. It contains small parts which could be a choking and ingestion hazard. There are also sharp edges. It should not be handled by children under 4 years of age. Assembly and use of this product is at your own risk. We take no responsibility for any losses that may be incurred.

---

## Quick Start Guide

If you already have the board, follow these steps:

1. Choose a wallet that supports Nostr Wallet Connect (NWC).
   - **For beginners:** We recommend a classic [Coinos](https://coinos.io) account - it's simple and custodial (with the option to auto-withdraw to cold storage), so you can get started quickly.
   - **To hold your own keys:** We recommend [Alby Hub](https://getalby.com/alby-hub), or [LNbits](https://lnbits.com/) on your own node - both support multiple friends and family accounts and are easy to use.

   Once your wallet is set up, copy your **Lightning address** and **NWC link**. Your piggy only needs to see payments, so don't give the link permission to send.

2. Flash MicroPythonOS using the [MicroPythonOS web installer](https://install.micropythonos.com/). You'll need a computer with Chrome, Edge, Brave or Opera.

   <p data-for="p3"><strong>On a P3,</strong> check which chip your board has first, because there are two versions of the firmware: see <a href="#3-flash-the-firmware">Flash the firmware</a>.</p>

3. Connect to Wi-Fi, install the Lightning Piggy app from the MicroPythonOS App Store, then enter your wallet details in the app's settings. You can turn them into scannable QR codes with our [QR code tools](/build/#tools): see the [QR scanning tips](#qr-scanning-tips) below.

---

## Full Guide

### 1. Source the parts

<div data-slot="board-switch"></div>

<div data-for="p1">

**Board:** Waveshare [ESP32-S3-Touch-LCD-2](https://www.waveshare.com/esp32-s3-touch-lcd-2.htm), with a 2-inch colour touchscreen. Choose the version with the camera (its name ends in "-C"): your piggy can then scan your wallet details from a QR code, which makes setup a breeze. Available direct from Waveshare or from resellers.

</div>

<div data-for="p2">

**Board:** Waveshare [ESP32-S3-Touch-LCD-3.5](https://www.waveshare.com/esp32-s3-touch-lcd-3.5.htm), with a 3.5-inch colour touchscreen. Choose the version with the camera (its name ends in "-C"): your piggy can then scan your wallet details from a QR code, which makes setup a breeze. That version comes in Waveshare's own case, which you can keep or swap for one of ours. Available direct from Waveshare or from resellers.

**Speaker (optional):** Add a small speaker and your piggy plays a sound when sats arrive. The board's speaker socket takes a 2-pin MX1.25 plug.

</div>

<div data-for="p3">

**Board:** Waveshare [ESP32-P4-WIFI6-Touch-LCD-4.3](https://www.waveshare.com/esp32-p4-wifi6-touch-lcd-4.3.htm), with a 4.3-inch colour touchscreen. Choose the version with the camera (its name ends in "-C"): your piggy can then scan your wallet details from a QR code, which makes setup a breeze. Available direct from Waveshare or from resellers.

**Speaker (optional):** Add a small speaker and your piggy plays a sound when sats arrive. The board's speaker socket takes a 2-pin GH1.25 plug, and Waveshare recommends an 8Ω 2W speaker.

</div>

**Battery (optional):** The piggy runs happily from USB. To make it portable, add a 3.7V lithium (LiPo) battery with a 2-pin MX1.25 connector (1.25mm pitch). The board charges it whenever USB is plugged in. Check the battery fits inside your case before you buy.<span data-for="p3"> Your piggy can't show the battery level on a P3 yet.</span>

**Case:** One homemade case using materials of your choice. Check out our <a href="/build/cases/?for=p1" data-for="p1">P1 cases</a><a href="/build/cases/?for=p2" data-for="p2">P2 cases</a><a href="/build/cases/?for=p3" data-for="p3">P3 cases</a> if you wish to use one of ours. Please note depending on your selection there may be extra hardware to source.

**USB-C data cable:** Any USB-C cable that carries data, not just power. You probably have one lying around.

<div data-slot="board-pictures"></div>

💡 **IMPORTANT:** Improper assembly and/or the use of improper or faulty batteries can present a fire hazard. We recommend using only high quality LiPo rechargeable batteries. **Before** connecting a battery, check the connector is wired the right way round: the red wire must go to the positive "+" terminal on the board and the black wire to the negative "-" terminal. Battery connectors are not all wired the same way. Never use a battery that is swollen, bent or punctured.

<div data-for="p2">

⚠️ **On a P2, check which socket is which.** The battery and speaker sockets take the same type of plug, so check the label on the board before you connect a battery. Never plug a battery into the speaker socket.

</div>

<div data-slot="wallet"></div>

### 3. Flash the Firmware

The Lightning Piggy app runs on [MicroPythonOS](https://micropythonos.com/), a lightweight, fast and versatile operating system for microcontrollers and desktop computers.

> MicroPythonOS was created by [Thomas](https://github.com/ThomasFarstrike), our lead developer, during the development of Lightning Piggy. It grew out of a need for a fast, flexible, learner-friendly OS tailored to microcontrollers.

You'll need a laptop or desktop computer and a browser that supports Web Serial: Chrome, Edge, Brave or Opera.

**Is your piggy already set up?** The web installer erases everything on the board, including your apps, Wi-Fi details and wallet connection. To update without losing them, use the built-in OSUpdate app instead.

<div data-slot="board-switch"></div>

<div data-for="p1 p2">

1. Connect the board to your computer with your USB-C data cable.
2. Open the [MicroPythonOS web installer](https://install.micropythonos.com/) and choose the latest **unified build for ESP32-S3 devices**.
3. Click the install button, choose your board from the list of serial ports, and follow the prompts. If your board isn't listed, hold down its **Boot** button while you plug in the cable (or hold **Boot** and briefly press **Reset**), then try again.
4. When it's finished, press **Reset** if the board doesn't restart by itself.

</div>

<div data-for="p3">

The P3's chip comes in two versions, and each needs its own firmware. With the wrong one, the board just keeps restarting, so check yours first:

1. Connect the board to your computer with your USB-C data cable. The board has two USB-C ports: use the one for **USB TO UART**, not the one for USB OTG.
2. Open our [board checker](/help/serial-monitor/#check-your-board), click **Check my board** and choose your board from the list of serial ports. It shows your chip's revision and which firmware to choose. If the board doesn't answer, hold down its **Boot** button, press **Reset**, let go of **Boot** and try again.
3. Open the [MicroPythonOS web installer](https://install.micropythonos.com/) and choose the latest **unified build for ESP32-P4 devices** that the checker named: there's one for chip revisions **v0.x and v1.x**, and another for **v3.x**. The page always opens with the ESP32-S3 build chosen, so remember to change it.
4. Click **Connect and install**, choose your board from the list of serial ports, and follow the prompts. If it asks, tick **Erase device**.
5. When it's finished, press **Reset** if the board doesn't restart by itself.

**Does it say "Your ESP32-P4 board is not supported"?** The installer is still set to another chip's build, usually the ESP32-S3 one. Nothing has been installed. Close the message, choose the ESP32-P4 build and try again.

**Does the board keep restarting?** It probably has the firmware for the other chip version. Install the other ESP32-P4 build and it should start.

The P3 is our newest board, so it's a little more advanced to install. If the web installer doesn't work for you, follow [MicroPythonOS's instructions for this board](https://docs.micropythonos.com/getting-started/waveshare-esp32-p4-wifi6-touch-lcd-4-3/).

</div>

---

### 4. Connect to Wi-Fi and Configure Your Piggy

Connect your piggy to a 2.4 GHz Wi-Fi network using the Wi-Fi app, then open the App Store and install the Lightning Piggy app.

<div data-for="p3">

**Trouble joining Wi-Fi on a P3?** Give it up to 30 seconds. This board can struggle with Wi-Fi channels 6 to 9, so if it won't connect, set your router's 2.4 GHz network to channel 1 or 11.

</div>

Next, you'll need your wallet details, ideally as QR codes so you can scan them with the camera. Our [QR code tools](/build/#tools) can make them for you.

| Connection | What you'll need |
|------------|------------------|
| **NWC** | NWC link (e.g., `nostr+walletconnect://...`), Lightning address |
| **or LNbits** | Server name (e.g., `https://my.lnbits.com/`), Invoice/read key |

In the Lightning Piggy app, tap the settings cog and choose your wallet type (NWC or LNbits). Then scan your QR codes with the camera, or type the details in with the on-screen keyboard if you prefer (this takes some patience).

Once saved, your piggy connects to your wallet and shows your balance, recent payments and a QR code for receiving. This usually takes about a minute.

#### QR scanning tips

- **Make the QR as large as possible** - aim for 4-12cm (about 1.5-4.7in) on the source screen or print. Zooming in on a screen helps.
- **Scan distance** - hold the piggy around 10-25cm (about 4-10in) from the QR code.
- **Hold still** - small wobbles can confuse the scanner.
- **Black on white only** - the QR needs to be dark on a light background. Inverted QRs (for example, those shown on a device in dark mode) won't scan.

#### The Boot button

Your piggy's **Boot** button is handy while the Lightning Piggy app is open:

- **Press it briefly** to switch between your Lightning wallet and your on-chain one. (To set up the second, choose **Add an on-chain wallet** in the app's settings.)
- **Hold it for about a second, then let go** to open the settings.

<div data-for="p1">

**Which one is it?** The P1 has two buttons, one on each side of the USB-C port. With the screen facing you and the USB-C port on the right, **Boot** is the lower one. The upper one is **Reset** (marked RST on the board).

</div>

<div data-for="p2">

**Which one is it?** The P2 has three buttons in a row: Power, Reset and Boot. **Boot** is the one furthest from the USB-C port.

</div>

<div data-for="p3">

**Which one is it?** The P3 has three buttons in a row: Reset, Boot and Power. **Boot** is the one in the middle. On a P3 it needs version 0.8.3 of the Lightning Piggy app, or newer.

</div>

Pressed **Reset** by mistake? Your piggy just restarts, and keeps its settings.

Don't hold **Boot** down while you plug your piggy in or press **Reset**. That's for installing (step 3): the board then waits for new firmware instead of starting. If that happens, press **Reset** on its own.

---

### 5. Make a Case and Assemble the Parts

Time to get creative! Build your very own Lightning Piggy case out of any material you wish to use, and assemble the parts.

> ⚠️ **CHOKING HAZARD:** Cases are built with small parts, such as screws, buttons and little printed pieces. Keep them, and the USB cable, away from children under 4. Put loose and spare pieces away when you finish, and if a piece comes loose later, keep the piggy out of their reach until it's fixed.

💡 **IMPORTANT:** If you've added a battery, neither the battery nor the board should get hot while it charges (when USB is plugged in). If either does, unplug it and check the battery and its wiring.

Check out our <a href="/build/cases/?for=p1" data-for="p1">P1 cases</a><a href="/build/cases/?for=p2" data-for="p2">P2 cases</a><a href="/build/cases/?for=p3" data-for="p3">P3 cases</a>.

If you would like to share your design with others, please either email your creation to [oink@lightningpiggy.com](mailto:oink@lightningpiggy.com), or post a note on nostr with a photo of your piggy, including the hashtag **#zapmypiggy** for inclusion on this website.

---
Join our <a href="https://t.me/LightningPiggy" target="_blank" rel="noopener noreferrer">Telegram group</a> for help or inspiration, or to share your work with other Lightning Piggy builders.
