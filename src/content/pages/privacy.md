---
title: "Privacy Policy"
slug: "privacy"
description: "What personal data Lightning Piggy collects, publishes and shares, why, and the choices and rights you have."
pubDate: 2026-06-26
updatedDate: 2026-12-30
---

**Last updated: 30 December 2026**

**What changed on 30 December 2026:** the maps on our treasure-hunt pages now come from OpenFreeMap instead of CARTO (see 2d).

**What changed on 29 December 2026:** we can now give out vouchers for a free case design download. Using one takes no payment, account or email address. We describe what we keep about vouchers (see 3d, 7 and 9).

**What changed on 28 December 2026:** our team now manages the Website's content in an online tool on the server in Paris that also runs our statistics. Before, we did this on a maintainer's computer. We describe what the tool holds, who can open it and how long deleted entries are kept (see 1, 2f, 3f, 4, 6, 7, 9 and 10).

**What changed on 24 December 2026:** you can now order some vendors' products from their pages on our [market](/market/). Your order goes from your browser to the vendor, encrypted, and you pay the vendor directly. We don't receive your details (see 3l and 7).

**What changed on 24 December 2026:** we added a page that finishes connecting the Piggy Remote to Spotify. Spotify opens it with a one-time code in the page address, and that address appears in Netlify's logs (see 2a).

**What changed on 18 December 2026:** the [ZapStand Badge Maker](/build/badge-maker/) is free and no longer takes payments, so it never asks for your email address. Badges are made and saved in your browser, and the stands' print files are on the [Cases page](/build/cases/) (see 3d, 3i and 6).

**What changed on 16 December 2026:** we added [Lightning Piggy Quests](/quests/), online activities about saving, sats and Bitcoin. They need no account, nothing you type or make there is sent to us, and the page counts no visits. Your nym, finished quests, chosen language, answers and drawings stay in your browser's local storage (see 3i and 6).

**What changed on 15 December 2026:** our <oink@lightningpiggy.com> mailbox moved from Namecheap Private Email to Purelymail, a company based in the United States. We close the old mailbox once its emails have been copied across (see 3j, 7, 8 and 9).

**What changed on 10 December 2026:** we now run our visitor statistics ourselves, with Umami on a server we manage in France, instead of using Umami Cloud in the United States. Invoice numbers, download keys, tokens and email addresses are taken out of page addresses before a visit is counted, and statistics are deleted after 13 months (see 2b, 6, 7, 8 and 9).

**What changed on 9 December 2026:** designers can now share their case designs with us, and some designs pass a share of each paid download on to their designer over Lightning. We describe what we keep about designers and their payouts, and that buyers' details are never passed on to them (see 3d, 3k, 7 and 9).

**What changed on 9 December 2026:** we added the [ZapStand Badge Maker](/build/badge-maker/). It keeps your badge design, including any logo you add, in your browser's local storage and never sends it to us. Buying a stand from it works like buying a case design download (see 3d, 3i and 6).

**What changed on 15 November 2026:** the admin pages of our LNbits server are now behind a sign-in page that only our team uses. Nothing changes for visitors or for anyone who pays us. We describe what the sign-in page records, how long that is kept, the cookies and browser storage it uses and the emails it sends our team (see 1, 2a, 2e, 6, 7, 9 and 11).

**What changed on 16 November 2026:** we now say how long Resend, our email provider, keeps the emails we send (30 days), and the exact limits that stop password guessing on our team's sign-in page (see 2e and 9).

This Privacy Policy explains what personal data we collect when you use the Lightning Piggy website at lightningpiggy.com (the "Website"), our BTCPay Server and LNbits at btcpay.lightningpiggy.com and lnbits.lightningpiggy.com, the Lightning Piggy hardware (the "Device"), the Lightning Piggy mobile app (the "App"), and related services (together, the "Services"). It also explains why we collect it, who we share it with, what we publish, and the choices and rights you have. It should be read together with our [Terms & Conditions](/terms/).

The Services are provided by Lightning Piggy ("we", "us" or "our"), a free and open-source project with volunteer contributors. The project is in early development and is not currently incorporated as a legal entity. The maintainers who run the Website and our payment servers on the project's behalf are responsible for the personal data described in this policy (the "controller"). You can contact them about your data at **<oink@lightningpiggy.com>**.

## 1. Our approach: privacy by design

Lightning Piggy is built to collect as little personal data as possible.

- The Services have **no user accounts** for visitors, supporters or customers. You do not register, and we do not build a profile of what you do. The only accounts are our own team's, used to manage our payment server and the Website (see 2e and 2f).
- The **Device and the App connect directly to a wallet you control and to public networks** (the Bitcoin and Lightning networks and Nostr relays). They do not route your balances, transactions or activity through our servers, and **we cannot see, access or recover your keys, funds or transaction history**.
- We take most payments with **our own BTCPay Server and LNbits**, open-source software that runs on a server we manage, rather than through a payment company (see 3b for the exception).
- We do **not** sell or rent your personal data, we do **not** use advertising or cross-site tracking, and the Website sets **no tracking cookies**.

Some features are public by design. For example, the supporters wall, Nostr handles and vendor listings publish what you give them. We say so below wherever that applies.

The Website's source code and data files are kept in a **public GitHub repository**, and the Website is built from it. A maintainer also keeps a public working copy of it there. Anything we publish on the Website is also visible in these repositories, together with its change history.

## 2. When you visit the Website

### a) Hosting and server logs

The Website and its server functions are hosted by **Netlify**. As on virtually all websites, every page request reveals technical data such as your **IP address**, browser type, the page requested and the time. Netlify processes this to deliver the Website and keeps logs for a limited period that Netlify sets.

If you connect the Piggy Remote to Spotify, Spotify sends your browser back to a page on the Website with a **one-time sign-in code** in the page address. Like every page address, it appears in Netlify's logs. The page takes the code out of your browser's address bar and passes it only to the setup page of your own Piggy, or lets you copy it there yourself. The page does not store the code, and it has no visitor statistics. We do not use the code, and we never receive your Spotify password.

Our own server functions also write some details to these logs to help us fix problems and stop abuse. These include the Nostr handles you buy from us (see 3e), Nostr public keys, payment references and error messages. When the anti-spam checks on our newsletter and vendor-application forms reject a submission, they log the **IP address** it came from and, in some cases, the email address entered. When a newsletter confirmation link is opened or confirmed, we log the browser details (user agent) of the visit, without the email or IP address, so we can tell people apart from email security filters that open links automatically. Those two forms also count recent submissions per IP address to limit abuse. The counts are held only in the memory of the running server function and are not saved.

Our BTCPay Server and LNbits run on a server we manage, hosted by **Hostinger** in Lithuania. That server also receives your IP address and browser details when you open our point-of-sale or shop pages (which embed our BTCPay checkout), go to one of our checkouts, or switch on notifications on the Oink page. When a wallet pays our Lightning address, its request passes through Netlify to this server, so both receive it, including the wallet's IP address.

The web server in front of our payment software keeps an access log, which also covers the sign-in page described in 2e. For each request, it records the **IP address**, browser details and the other technical details sent with the request, the web address requested, the time, and the status and size of the response. For a payment to our Lightning address, the IP address is that of the paying wallet, which is often your own phone or computer, and the web address includes the amount. Before saving each entry, the web server removes LNbits wallet access keys, the address of the admin page someone was trying to open before signing in, login codes and tokens, cookies, the address of the page you came from, and what a wallet can send about you with a payment: a comment, payer details such as a name or email address, and the Nostr public key in a zap. We use these access logs to fix problems and stop abuse. They are deleted automatically after 7 days and are not included in our own backups.

The payment software also keeps its own technical logs. LNbits logs each request it receives with the **IP address** and the full web address requested. For a payment to our Lightning address, that web address includes the amount and any comment, payer details or Nostr public key sent with it. Unlike the access logs, these logs keep all of that. The LNbits logs are deleted automatically, normally within three weeks. BTCPay Server's technical logs contain no IP addresses, email addresses or Nostr public keys, and are kept until we next update the software, which can take several months.

We back up the payment server every day. Our own backups stay on the same server and are deleted after 30 days. They include the payment records described in section 3, our team's sign-in accounts (see 2e) and the LNbits technical logs, so copies of those logs are kept for up to 30 days after the logs themselves are deleted. They do not include the access logs or the sign-in page's records and logs. Hostinger also makes weekly backups of the whole server, which contain everything on it, including the access logs, the sign-in page's records and logs, and our own backups. Hostinger decides how long to keep them, and at present that appears to be about two weeks (see section 9).

Our legal basis for all of this is our legitimate interest in operating, securing and protecting the Services.

### b) Analytics

We count visits with **Umami**, open-source, **cookieless** analytics software, to understand aggregate use of the Website. We run it ourselves, on a server we manage that is rented from **Hostinger** in Paris, France. It is a different server from our payment server. Our pages load the Umami script from the Website itself (`/stats/script.js`), and the script sends each page view to stats.lightningpiggy.com, an address on that server that accepts nothing but these counts.

For each page view, the script sends the page address (including any campaign tags, such as `utm_source`) and its title, the address of the page you came from, your screen size and your browser language. Before anything is sent, it takes invoice numbers, download keys, tokens and email addresses out of both addresses. As with any web request, our statistics server also receives your IP address and browser details. It uses them to estimate your country, region and city and your browser, operating system and device type, and to group your page views into visits with a code that changes every month. It stores those results, but not your IP address or browser details. Umami does not use cookies, and it is not used to track you across other sites or to identify you.

We keep these statistics for 13 months, and they are then deleted automatically. The server's logs, which can contain IP addresses, are deleted within 7 days. Encrypted backups are kept for up to 6 weeks by **Scaleway** in Amsterdam, the Netherlands, and Hostinger's weekly backups of the whole server for about two weeks.

Until 10 December 2026 we used **Umami Cloud**, the same software run for us by Umami in the United States. On 10 December we copied its statistics, from March 2026 onwards, to our own server, leaving out test and preview visits and any invoice numbers, download keys or tokens in page addresses. They follow the same 13-month rule. We close our Umami Cloud account 14 days after the switch, and the statistics held there are deleted then. We keep an offline copy of them for 13 months, without the page views whose address held an invoice number.

Our setup does not act on "Do Not Track" signals, but you can block the script and stats.lightningpiggy.com with any content blocker, or switch the statistics off in your browser (see 6). Our legal basis is our legitimate interest in understanding and improving the Website.

### c) Fonts and code libraries

Our web fonts are served from the Website itself, so loading them sends nothing to Google or any other font service. A few pages load code libraries from public content delivery networks (CDNs), which receive your IP address and browser details when you open those pages: **jsDelivr** (the treasure-hunt maps), **cdnjs** (the QR code tools and the Oink page) and **unpkg** (the firmware installer).

### d) Content from Nostr and other sites

Some pages show live content from the **Nostr** network, an open social network run on public servers called relays: the treasure hunt, leaderboard, market, In the Wild and #ZapMyPiggy pages. On those pages your browser connects directly to the relays and loads pictures from wherever they are hosted (for example Primal, unavatar.io or robohash.org). Those relays and image hosts receive your IP address and browser details. The homepage, the market and the supporters wall also load some profile pictures directly from Primal and unavatar.io.

The treasure-hunt pages load their maps from **OpenFreeMap** and, only if you switch on the Bitcoin merchants layer, data from **BTC Map**. Both receive your IP address and browser details. If you use a Nostr browser extension, the treasure-hunt and leaderboard pages ask it for your list of relays when they load, and also connect to up to five of them. The firmware installer downloads firmware from our pages on **GitHub Pages**.

These pages also show other people's public Nostr profiles and posts as they appear on Nostr. For example, the treasure-hunt pages show caches and find logs, the leaderboard shows the people who have published the most treasure-hunt caches or finds, and the #ZapMyPiggy page shows recent public posts with that hashtag. Apart from the market (see 3f), this content is loaded live from Nostr, and we do not store it. To stop appearing, you can ask Nostr relays to delete your posts (not all relays do) or stop using the hashtag.

Our legal basis for these connections (2c and 2d) is our legitimate interest in providing working tools and showing community activity. You can block them with a content blocker, but some pages may then not work.

### e) Our team's sign-in page

Our team manages our LNbits server through admin pages on lnbits.lightningpiggy.com. These pages are behind a sign-in page at auth.lnbits.lightningpiggy.com, which runs **Authelia**, open-source sign-in software, on the server we manage at Hostinger (see 2a). The addresses used for payments, for our Lightning address, by Devices and for the live feed on our Oink page are not behind it: if you pay us, use our Lightning address, connect a Device or open the Oink page, you never pass through the sign-in page.

Only members of our team sign in there, with a password and a **passkey**. A passkey is a digital key kept on their phone, computer or password manager, or on a small hardware security key, which they unlock with a fingerprint, face scan or PIN.

When anyone tries to sign in, the server records the time, the **IP address**, whether it worked and which step it was (password or passkey). If the username typed in belongs to our team, that is recorded too. Other usernames are not recorded in these records. We use them to stop people guessing passwords: 5 failed sign-ins within 10 minutes from one IP address block that address for 30 minutes, and 5 wrong passwords within 10 minutes for one of our usernames, from any address, block that username for 30 minutes. We delete these records and blocks automatically after 5 days, and attempts with usernames that are not ours after 1 hour. The one-time codes we email our team (see below) are deleted after 5 days too. They are stored scrambled so that they cannot be read back, together with the IP address that asked for each code and the one that used it.

The sign-in software also keeps an error log. It records, for example, a failed sign-in with its IP address and the username typed in, whether or not it is one of ours. Each day's log is deleted 5 days after it was started, so every entry is gone within 6 days. The web server's access log covers the sign-in page too, as described in 2a. None of these records and logs are in our own backups, but as with everything on that server, copies can stay in Hostinger's weekly backups, at present for about two weeks (see 9).

This paragraph concerns only our team members. For each of them, the server keeps an account (username, display name, email address, their password scrambled so that it cannot be read back, and which of our sites they may sign in to) for as long as they are on the team. Accounts are included in our own backups (see 9). For each passkey, it keeps the public key (the matching private key never reaches our server), the name given to the passkey, what kind it is (built into a device or separate, synced or kept on one device, and a code for its make and model) and the date it was added. The date it was last used is cleared after 5 days. Passkey records are encrypted on the server, kept until the passkey is removed, and not included in our own backups. While a team member is signed in, the server holds their sign-in session (username and sign-in times) only in its working memory, never on disk. While they add or remove a passkey, it also holds their IP address in the same way. All of this is lost when the session ends (at most 6 days after their last sign-in step or passkey change) or when the sign-in software restarts.

Only when a team member adds or removes a passkey, the sign-in page emails them a one-time code, or a notice that a passkey was added or removed, through **Resend**, our email provider, from `auth@mail.lightningpiggy.com`. The email contains their display name and email address, the site name, the code and a link to cancel it if it wasn't them. It contains no IP address or location, and we have switched off tracking of whether it is opened or its links are clicked.

The sign-in page loads nothing from other sites and uses no analytics. Its security certificate, which lets your browser connect to it securely, comes from **Let's Encrypt**. Every such certificate is listed in public logs that anyone can search, so the address auth.lnbits.lightningpiggy.com is public. These logs contain no personal data.

Our legal basis is our legitimate interest in keeping our payment server and the payments on it secure.

### f) The tool our team manages the Website with

Our team edits and publishes the Website's content in a tool at admin.lightningpiggy.com. It runs on the server in Paris that also runs our statistics (see 2b). Visitors to the Website never pass through it. What it holds about people we feature and vendors is described in 3f and 4, and how long we keep that in 9.

Only members of our team can open it. They sign in with a **passkey** (see 2e), which they add with a Nostr key we have approved, and stay signed in for up to 12 hours. For each member, the server keeps their name, their Nostr public key, which parts of the tool they may use, the public part of each passkey, and the dates it was added and last used, for as long as they are on the team. It records when a member signs in or changes a passkey, with their name but not their IP address, and deletes those records within 7 days. The web server keeps no access log for this address. Only when a request fails does it note that request, with its **IP address**, the web address requested and the browser details, and it deletes those notes within 7 days too. The tool also notes which member changed what, and keeps that for six months.

## 3. Information you choose to give us

### a) Newsletter (Freedom Farm News)

If you subscribe, we collect your **email address**. To prevent duplicate and abusive sign-ups, we store Gmail addresses in a standard form (without dots or "+" tags). We use a double opt-in: we first email you a confirmation link, which works for 48 hours and contains your address in encoded form. It opens a page on the Website (without analytics) where you press **Confirm**, and you are added to the list only then. We then send you a welcome email and send ourselves a short notification containing your address. If your address is already subscribed, we don't send another confirmation, welcome or notification email. To stop the form being used to flood other people's inboxes, we send an address at most one confirmation in 24 hours, and only a limited number in total each day. To check this, our server function looks up the confirmation emails we sent in the last 24 hours in Resend's records. Your address is stored and emails are sent through our email provider, **Resend**. We use your address only to run your subscription: to send you the newsletter and related project updates, and to let us know that you have joined. We rely on your **consent**, which you can withdraw at any time using the unsubscribe link in any newsletter or by emailing us. If you unsubscribe, we stop emailing you, but your address stays in our list, marked as unsubscribed, until you ask us to delete it.

### b) Donations

You can donate on the Donate page through our **BTCPay Server**. We record the amount and, if you give them, your Nostr public key (npub) and/or X handle, which we use for the supporters wall (see 3c). We email ourselves a note of each donation with the amount and any npub or handle you gave. Our BTCPay checkout page may ask for further details, such as an email address for a refund, and anything you enter there is stored on our BTCPay Server.

You can also donate to our Lightning address **[oink@lightningpiggy.com](lightning:oink@lightningpiggy.com)**, which is handled by our **LNbits** server. It records the amount and any comment you add. Some wallets also send payer details, such as a name or email address. Our LNbits technical logs record what your wallet sends with the payment, together with the IP address it comes from, which is often your own phone's or computer's (see 2a). If your wallet sends the payment as a Nostr "zap" (a Lightning payment linked to your Nostr profile), it includes your Nostr public key, and our LNbits server then publishes a public "zap receipt" to the Nostr relays your wallet names. The receipt contains your public key, the amount and any comment, and like other Nostr posts it cannot reliably be deleted.

**The amount and comment of each payment to this address are public.** They are shown live on our [Oink page](/oink/), and in the public feed that page reads, as each payment arrives. Please do not put anything private in a comment.

Donations through **Geyser.fund** are handled entirely by Geyser under its own privacy policy.

We do not require your identity to accept a donation. Payments made on the Bitcoin blockchain are public by nature and outside our control. Lightning payments are not recorded on the blockchain, but they are routed through third-party Lightning nodes.

Our legal basis is our legitimate interest in accepting donations, keeping records of them and thanking supporters publicly on the Oink page.

### c) Supporters wall

If you donate **$50 or more** and give your npub or X handle, we look up your public profile picture (through Nostr relays or unavatar.io) and add you to the "Community Supporters" wall on the home page. It shows your profile picture linked to your Nostr or X profile. If you give both, both are published: the wall shows your X profile picture (its web address contains your X handle), linked to your Nostr profile. Being listed shows that you gave at least $50, but not the exact amount. Your entry (your profile picture's web address, your profile link, the date and time, and a short code made from your payment reference, which stops you being listed twice) is also saved in our public GitHub repository. We list you only with your consent, which you give by entering your npub or X handle. You can withdraw it at any time by asking us to remove you. If you do not want to be listed, leave these fields empty.

### d) Buying a case design download

When you support a case design on the [Cases page](/build/cases/), we record the design, the amount and, if you give one, your **email address**. Giving an email address is optional: without one you still get your files straight after paying, but no receipt to download them again later. If you give one, it is stored with the payment on our BTCPay Server. We use it to send you a receipt with your download links (through Resend), to reply if you contact us about your purchase, and in the note we send ourselves about the purchase. It is not added to the newsletter. While you are paying, your browser keeps the address in its session storage, so that the page can confirm where your receipt is going.

**Your download links work like a key:** anyone who has one can download those files, so please keep them to yourself.

**Vouchers:** we sometimes give out vouchers for a free download. When you use one, we record its number, the design you chose and the date, with our hosting provider (**Netlify**) and in the tool our team manages the Website with (see 2f). We don't ask for your name or email address. When we issue a voucher, we may note in that tool what or whom it was for. That note is only for our team.

If the design's designer gets a share of its downloads (see 3k), part of what you pay is passed on to them in sats. We never give a designer your email address or anything else about you.

Our legal basis is performing our agreement with you (delivering your download and receipt) and our legitimate interest in keeping payment records.

### e) Nostr handles

A Nostr handle (also called a NIP-05 address) is a name like `name@lightningpiggy.com` that Nostr apps show as a verified name for your public key. If you buy one, we record the handle, your npub and the amount with the payment on our BTCPay Server, together with anything you enter on its checkout page. While you type, the handle is sent to our server to check whether it is available. Once you have paid, **your handle and Nostr public key are published** in our public directory at [lightningpiggy.com/.well-known/nostr.json](/.well-known/nostr.json), which is what makes the handle work. They are also saved in our public GitHub repository, with the handle named in the change description. We email ourselves a note with the handle, npub and amount. Our legal basis is performing our agreement with you, since publishing the handle is the service you buy.

### f) Vendor applications

If you apply to be listed on our market, we collect what you submit: your **store name, contact email, country, shop type, shipping regions, store description, reason for applying, website, and Nostr npub and/or X profile**. We also record the date and the **IP address** your application came from, to help us spot spam and abuse. We delete the IP address once we have reviewed your application. Applications are stored with our hosting provider (**Netlify**). We review them in the tool we manage the Website with (see 2f), and applications we take forward are copied there (without the IP address). We email ourselves a copy (also without the IP address) so we can review it and reply, and we send you an acknowledgement.

Applying includes agreeing that, if we approve your application, we publish your **store name, description, country, shipping regions, shop type, website, logo (usually your Nostr or X profile picture) and Nostr and X profile links** on the Website and in our public GitHub repository. Your contact email, your reason for applying and your IP address are never published. Market pages also show your public Nostr profile (name, picture, description and Nostr handle) and, for some vendors, your Nostr product listings. We read these from Nostr when we build the Website and again in each visitor's browser, so a change you make on Nostr reaches our saved copy only at our next update.

Our legal basis is taking steps at your request and then performing our agreement to list you, together with our legitimate interest in operating the market. You can ask us to remove your listing at any time.

### g) Shop and point-of-sale orders

Our shop and point-of-sale pages use checkout forms from our BTCPay Server. Anything the checkout asks for, such as a shipping address for a hardware order, is stored on our BTCPay Server and used to fulfil your order. To deliver a hardware order, we give your name and delivery address to the postal or courier service, and for deliveries abroad they may also be passed to customs authorities.

If you order from us through a Nostr marketplace, your order message (including your name, contact details and delivery address) is decrypted on our server and emailed to us through Resend so that we can fulfil it. Our server's logs also record your Nostr public key, the order reference, the name on the order and the items you ordered. If you send our shop's Nostr account any other direct message, the logs record only your Nostr public key. These logs are deleted automatically within about five weeks. Your order message stays on Nostr relays in encrypted form: its contents are private, but anyone can see that your Nostr public key sent us a message, and when.

Our legal basis is performing our contract with you.

### h) Treasure-hunt posts and zaps

On the treasure-hunt pages you can share a treasure or log a find on Nostr. Your Nostr browser extension signs the post, so **we never see your private key**. The post is published publicly to Nostr relays under your Nostr public key, and it cannot reliably be deleted afterwards.

If you zap a hider or a player, your browser contacts **their** Lightning address provider directly, and your payment goes from your own wallet. If you use a Nostr extension, the zap may include a signed request with your public key and comment, which the recipient's provider may publish to Nostr relays as a public zap receipt.

### i) Tools that run in your browser

Our QR code generators, Wi-Fi QR tool, serial monitor, firmware installer, ZapStand Badge Maker and Lightning Piggy Quests run entirely in your browser. What you type into them (including wallet connection strings and Wi-Fi passwords), the logos you add to a badge, what you draw and answer in the quests and what your Device sends back over USB are **not sent to us**. The firmware installer sends Wi-Fi details only to your Device, over its USB connection. The badge maker keeps your design in your browser between visits, and the quests keep your nym, finished quests, chosen language, answers and drawings there (see 6).

### j) Emails and messages you send us

If you email us or contact us through our community channels, we process the information you choose to share so we can respond. Email to <oink@lightningpiggy.com> is hosted by **Purelymail**. If you send us photos, case designs or troubleshooting tips to share, we may publish them on the Website with the name you give us. Tell us if you would rather not be named. Our legal basis is our legitimate interest in replying to you and, where you send us material to share, your consent.

### k) Case designers

If you share a case or enclosure design with us, we keep the **name you want to be credited with**, your **email address** and our emails with you. Your name, profile link and the design's licence are published with your design (see 4). If your design has a share of its paid downloads, we also keep your **Lightning address** and your share. These are **not published**: they are kept in the private settings of our hosting provider (**Netlify**), where our server functions read them. Each payout is recorded on our BTCPay Server with the sale it belongs to, the amount and your Lightning address, and we email ourselves a note about it (through Resend). To pay you, our BTCPay Server asks your Lightning address provider for an invoice, so that provider learns the amount and that the payment comes from our server. Our legal basis is performing our agreement with you (see our [Terms for Case Designers](/terms/designers/)) and our legitimate interest in keeping payment records.

### l) Orders with vendors on our market

Some products on our market can be ordered from their own page. The **vendor**, not Lightning Piggy, sells and sends them. When you place an order:

- **Your order goes to the vendor.** Your browser encrypts what you type (your **name, email address, delivery address and any note**), together with the product, the price and the invoice, so that only the vendor can read it. It sends this directly to the Nostr relays the vendor uses. It never passes through our servers, and we can't read it. The vendor decides how to use and keep it, and is responsible for it.
- **The message can't be linked to you by its sender.** It is sent from a key made for that one order, so it doesn't use or need a Nostr account of yours. The relays see your IP address and that somebody wrote to the vendor. They keep the encrypted message for as long as they choose.
- **The invoice comes from the vendor's Lightning address provider.** Your browser asks it directly, so it receives your IP address, the amount and your order number. If it offers a way to check whether the invoice has been paid, your browser asks it every few seconds while the payment is open.
- **We provide the exchange rate.** Your browser asks our server function what bitcoin costs. That request says nothing about your order, but Netlify logs it like any other (see 2a).

What you type stays in the open page and is gone when you close or reload it. We can't look up, change or delete an order: please ask the vendor. Our legal basis for running this feature is our legitimate interest in letting visitors buy from the vendors we list.

## 4. People and content we publish

To credit the people behind the project, the Website shows the **names, photos, short contribution notes and public profile links** of our team, contributors, Bitcoin Kids, case designers and community supporters. It also shows **testimonials** taken from posts on Nostr and in our Telegram group, **photos** of community builds that people sent us or posted on Nostr tagging Lightning Piggy, photos of workshops, the **vendors** we list on our market, and **news posts** that name people. Profile pictures come from the person's public Nostr or X profile, or from what they sent us. These are also kept in our public GitHub repository. We also keep a private list of the people and vendors we feature, in the tool we manage the Website with (see 2f) and on a maintainer's computer. It may include a role, the date added, contact details you gave us, our own notes and, for a child, whether a parent or legal guardian has agreed. It is not published.

Our legal basis is our legitimate interest in crediting contributors and showing community activity, or your consent where you sent us the material. If you appear in this content and want your details changed or removed, email us and we will update or remove them. Content loaded live from Nostr (see 2d) is not published by us in this way.

## 5. What we do not collect

We never collect, and the Device and App never transmit to us, your **private keys, seed phrases, PINs, wallet balances or transaction history**. We do not build advertising profiles, and we do not sell your data.

## 6. Cookies and browser storage

The Website's own pages (on lightningpiggy.com itself) do not set cookies. They use your browser's storage only where a feature needs it:

- **Session storage** holds your email address while you buy a case design download on the Cases page (see 3d). It is cleared once your payment is confirmed, or when you close the tab.
- **Local storage** in the ZapStand Badge Maker keeps your badge design (`zapstand-badge-v1`: its name, font, colours and stand, and any logo you added, up to about 400 KB) so that it is still there when you come back, and your choice of light or dark mode (`zapstand-badge-theme`, only if you change it). It never leaves your browser and stays until you clear this site's data in your browser settings.
- **Local storage** in Lightning Piggy Quests (/quests/) keeps your progress, so that it is still there when you come back: the nym you type (`lpq-nym`), which quests you have finished (`lpq-done`), the language you chose (`lpq-lang`), and each quest's own progress, answers and drawings (other keys starting `lpq-`). It never leaves your browser and stays until you press **Clear everything on this device** at the bottom of the quests page, or clear this site's data in your browser settings. The quests page doesn't load our Umami script.
- Our Umami script checks local storage for a setting, `umami.disabled`, that switches the statistics off in your browser. It does not store anything there itself.

Our BTCPay Server (btcpay.lightningpiggy.com), which also loads inside our point-of-sale and shop pages, may use cookies and local storage that it needs for checkout and for your shopping cart.

Our team's sign-in page (see 2e) uses two cookies:

- `authelia_session` keeps a team member signed in, and is needed for that. It holds only a random code, and is sent only to lnbits.lightningpiggy.com and auth.lnbits.lightningpiggy.com, never to lightningpiggy.com itself or our BTCPay Server. It lasts 12 hours from their last sign-in step, or 6 days if they tick "Remember me". Without "Remember me", they are also signed out after 1 hour without use. A browser that still has one from an earlier sign-in gets it renewed, even while signed out. Visitors who never sign in do not get this cookie.
- `language` is set for anyone who opens the sign-in page. It stores your browser's language (for example "en"), lasts 1 year and is sent only to auth.lnbits.lightningpiggy.com.

The sign-in page also uses your browser's local storage to remember the sign-in method (passkey) and, if a team member changes them, the colour theme and language. None of this leaves your browser.

The tool our team manages the Website with (see 2f) uses two cookies, which are sent only to admin.lightningpiggy.com, never to the Website: `__Host-lp-admin` keeps a team member signed in for up to 12 hours, and `__Host-lp-admin-join` is needed while they add a passkey, for 10 minutes at most.

## 7. Who we share data with

We share personal data with these service providers, which act on our behalf (what we publish is described in sections 3 and 4, and the profile-picture lookup in 3c):

- **Netlify**: hosts the Website and its server functions and logs, and stores vendor applications and vouchers.
- **Resend**: sends our emails and holds the newsletter list. It also sends our team the one-time codes and notices from the sign-in page (see 2e), which contain no IP address or location and are not tracked.
- **Umami**: ran our analytics until 10 December 2026, and keeps those statistics until we close our account (see 2b).
- **Hostinger**: provides the server, in Lithuania, that runs our BTCPay Server, LNbits and our team's sign-in page, and handles orders from Nostr marketplaces, and the server, in Paris, France, that runs our statistics (see 2b) and the tool we manage the Website with (see 2f). Hostinger also makes weekly backups of both whole servers.
- **Scaleway**: keeps encrypted backups of the server in Paris, with our statistics and the content and team accounts of the tool we manage the Website with, in Amsterdam, the Netherlands.
- **GitHub**: hosts our public code repository, including the data we publish on the Website.
- **Purelymail** (run by Add Rabbit, LLC): hosts our <oink@lightningpiggy.com> mailbox, on Amazon Web Services.
- **Namecheap Private Email**: hosted that mailbox until 15 December 2026, and keeps its emails until we close the account.

If you order hardware, we also give your delivery details to the postal or courier service that delivers it. If you order from a vendor on our market, your browser sends your order details directly to that vendor, not to us (see 3l). When you use certain features, your browser also connects directly to independent third parties, such as Nostr relays, image hosts, CDNs, map providers and other people's Lightning address providers (see sections 2 and 3). When we pay a designer's share, our BTCPay Server contacts the designer's own Lightning address provider (see 3k). They are not our processors, and their own privacy policies apply. We may also disclose information if required by law, to enforce our Terms, or to protect the rights, safety and security of our users or the Services. Public networks (Bitcoin, Lightning, Nostr) are public by design and are not our processors.

## 8. International transfers

Some of our providers process data outside your country, including outside the European Economic Area (EEA). Netlify, Resend and GitHub, for example, are based in the United States. Where that happens, we rely on appropriate safeguards (such as the providers' standard contractual clauses or equivalent mechanisms) to protect your data. Purelymail, which hosts our mailbox, is also based in the United States, so a US company holds the emails you send us. Our payment server and our statistics server, and the statistics server's backups, are in the European Union.

## 9. Data retention

We keep personal data only as long as needed for the purpose it was collected:

- **Newsletter:** your email address stays on our list until you unsubscribe. After that we keep it, marked as unsubscribed, so that we do not email you again. Email us if you want it deleted completely, including from our sign-up notifications.
- **Payments:** payment and payout records on our BTCPay Server and LNbits, including any email address, delivery address, npub, handle or comment given with them, are kept as our record of payments and so that download links keep working. We do not delete them automatically. Once your order is complete, you can ask us to remove your email or delivery address.
- **Vouchers:** we keep a voucher's number, design and dates so that it can bring its files back later. We delete our note about whom it was for on request.
- **Vendor applications:** if we decline an application, we delete it, including the copy emailed to us. We delete the IP address once we have reviewed an application. If we accept one, we keep it as a record of your listing, and delete it on request.
- **Published content:** we keep it on the Website until it is removed, at your request or ours.
- **Case designers:** your Lightning address and share are kept while your design has a share, and deleted from our settings when it ends. Payout records are kept as payment records (see above).
- **Our private list of featured people and vendors:** kept while we feature you, and updated or deleted on request. When we change or delete an entry, the old version stays in a bin and a history of changes for six months, in case of a mistake. If you ask us to delete your information, we take it out of the bin and the history too.
- **Sign-in records:** the sign-in page's own records of sign-in attempts and one-time codes, and its error log, including IP addresses, are deleted automatically within 6 days, and its records of attempts with usernames that are not ours within 1 hour. The web server's access log for the sign-in page is kept for 7 days, like the others (see the next point). Our team members' accounts are kept while they are on the team, and their passkey records until the passkey is removed (see 2e and 2f). The sign-in records of the tool we manage the Website with, and its notes of failed requests, are deleted within 7 days (see 2f). The sign-in records and logs are not in our own backups, but copies can stay in Hostinger's (see Backups below).
- **Logs and analytics:** Netlify keeps logs for limited periods that it sets. Our statistics are kept for 13 months and then deleted automatically, and our statistics server's logs within 7 days. Umami Cloud keeps our earlier statistics until we close that account (see 2b). On our payment server, the web server's access logs, including those for the sign-in page, are deleted automatically after 7 days. The LNbits technical logs, which include IP addresses, are normally deleted within three weeks, and BTCPay Server's, which do not, when we next update the software (see 2a). The logs of orders from Nostr marketplaces are deleted within about five weeks (see 3g). Copies may stay longer in backups (see the next point).
- **Backups:** we back up our payment server every day, to the same server, and delete each backup after 30 days. These backups include the payment records, the LNbits technical logs and our team members' sign-in accounts, but not the access logs, the sign-in page's records and logs, or passkey records. Hostinger's weekly backups of the whole server contain everything on it at that moment, including the access logs, the sign-in page's records and logs, our team members' passkey records and our own backups. Hostinger decides how long to keep them, and at present that appears to be about two weeks. So something we delete from that server may stay in our own backups for up to 30 days, and in Hostinger's for about two weeks more. The encrypted backups of our server in Paris are kept for up to 6 weeks, and Hostinger's weekly backups of it, which we do not encrypt, for about two weeks (see 2b). They hold our statistics and what is in the tool we manage the Website with, so something we delete there may stay in a backup for about 6 weeks.
- **Emails:** emails you send us, and the notifications our systems send us about sign-ups, donations, purchases, orders and vendor applications, are kept in our mailbox only as long as we need them, and we delete them on request. Purelymail, which hosts the mailbox, keeps backups of deleted emails for one month. Resend, our email provider, keeps a copy of each email we send, and its records of sending it, for 30 days, and then deletes them. This includes the sign-in codes and notices it sends our team (see 2e).

## 10. Your rights

Depending on where you live, you may have the right to access, correct or delete your personal data, to restrict or object to how we use it, to receive a copy in a portable format, and to withdraw your consent at any time. Withdrawing consent does not affect anything we did before you withdrew it. To exercise these rights, email **<oink@lightningpiggy.com>**. You can unsubscribe from the newsletter at any time using the link in our newsletters. If you are in the EEA or UK and believe we have mishandled your data, you also have the right to complain to your local data-protection authority.

Please note the limits of what we can remove. We can take your details off the Website, but earlier versions remain in the history of our public GitHub repositories (including a maintainer's working copy), in earlier deploys kept by Netlify until we delete them, and in any copies others have made. When we delete something from our payment server, such as an email or delivery address in a payment record, a copy may stay in our own backups for up to 30 days, and in Hostinger's backups for about two weeks more (see section 9). From the tool we manage the Website with, copies may stay in backups for about 6 weeks. We cannot delete posts published to Nostr, including zap receipts, or transactions recorded on the Bitcoin blockchain.

## 11. Children's privacy

The Services are intended to be set up and supervised by a parent or legal guardian (see our [Terms & Conditions](/terms/)). Because the Services have no accounts other than our own team's (see 2e and 2f), we do not knowingly collect personal data directly from children. If you believe a child has provided us with personal data (for example, by emailing us or submitting a form), contact us and we will delete what we can (see section 10). Some pages name or show young people, sometimes with their age: the Smart Savers page, the Bitcoin Kids credits, case-design credits, some news posts, community and workshop photos, and Character Design Challenge entries. We publish a young person's name, photo or age only with the agreement of their parent or legal guardian. If you are a parent or legal guardian, or the young person concerned, and would like any of these removed, contact us and we will remove them from the Website (see section 10 for copies we cannot remove).

## 12. Security

We take reasonable technical and organisational measures to protect the limited data we hold. However, no method of transmission or storage is completely secure, and we cannot guarantee absolute security. Remember that the security of your **wallet, keys and funds** is your responsibility and is governed by your chosen wallet provider, not by us.

## 13. Third-party services

The Services also link to and work with independent third parties, such as wallet providers, app stores, Nostr relays and Geyser.fund. Their own privacy policies apply to how they handle your data, and we encourage you to read them. We are not responsible for their privacy practices. This does not cover the service providers listed in section 7, which handle data on our behalf.

## 14. Changes to this policy

We may update this Privacy Policy from time to time. When we do, we will update the "Last updated" date above. Significant changes will be made clear on this page.

## 15. Contact

For any privacy question or request, contact us at **<oink@lightningpiggy.com>**.
