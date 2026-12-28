---
title: "Lightning Piggy MicroPythonOS App v0.8: Kiki & Rufus join the farm 🥳"
slug: "lightning-piggy-app-v0-8"
description: "Lightning Piggy MicroPythonOS App v0.8 brings Kiki, Rufus, Toby and Ubel Owl from Kiki & Rufus, 20 new heroes, your own photo as the hero, a new payment sound and a faster, more private wallet connection."
pubDate: 2026-12-08
updatedDate: 2026-12-28
heroImage: "./lightning-piggy-x-kiki-and-rufus.png"
tags: ["news"]
category: "software-update"
seoTitle: "Lightning Piggy MicroPythonOS App v0.8 Release Notes"
heroImageAlt: "Lightning Piggy with Ubel Owl, Kiki, Rufus and Toby, each wearing a 21,000 sats sign, above the Lightning Piggy × Kiki & Rufus logo"
---

**Lightning Piggy has new friends on the farm! ⚡🐽**

Lightning Piggy MicroPythonOS App v0.8 is out, and it welcomes four characters from [Kiki & Rufus: The Secret of Money](https://ubelowlstudios.com/series/kiki-and-rufus-the-secret-of-money), the picture book series by our education partner [Ubel Owl Studios](https://ubelowlstudios.com/). Kiki, Rufus, Toby and Ubel Owl can now be the hero on your piggy's screen, each wearing their own 21,000 sats sign.

Each Kiki & Rufus adventure travels to a different time and place to explain one idea about money. That makes them a perfect match for families learning to save in bitcoin together. Pick one in **Settings > Customise > Hero Image**, under **Friends**.

## 20 new heroes

The Hero Image picker now holds 25 heroes in four sections, with a preview of your choice beside the list:

- **Lightning Piggy:** Lightning Piggy, Lightning Piggy Love, the Lightning Piggy Logo and two newcomers, McPiggy and McPiggy Drive Through.
- **Family:** Lightning Chicken, Dino, Dog, Honey Badger, Lion, Llama, Penguin and Squirrel.
- **Friends:** Kiki, Rufus, Toby, Ubel Owl and Fart Face 2000 (FF2K).
- **Origin Story:** Hodlnaut, Schifty, Craig, White Rabbit, Satoshi, Hal and Torogoz, in the order they appear in the [origin story](/about/origin-story/).

The hero's name is now shown in full instead of being cut to 8 characters. Big screens, such as the 800x480 ESP32-P4 4.3 inch board, get a bigger hero.

## Your own hero

Want the family dog on the piggy, or your own face? A new **Your Own** section in the picker offers:

- **Choose image...**: a picture from the SD card or the device's storage, shrunk to fit.
- **Take a photo**: a photo from the board's camera, on boards that have one.

Each wallet keeps its own picture.

## A new payment sound: "Biiiit... cooooin!"

A shouted "Biiiit... cooooin!" joins Pig Oink, Pig Squeal and Hungry Pig in **Settings > Customise > Payment Sound**. All four sounds are now MP3 files, 50 KB instead of 382 KB. They play on the speaker chosen in Settings > Audio, piezo buzzer included.

## For the tinkerers

- **More private wallet connection.** Nostr Wallet Connect now uses NIP-44 encryption with wallets that offer it, and NIP-04 with the others.
- **No more frozen screen.** Refreshing 21 transactions on an ESP32-S3 takes about 0.1 s instead of 3.3 s.
- **Up to 42 transactions** on screen, set in Settings > Customise > Transactions Shown.
- **The right receive QR.** When your NWC link includes a lightning address, the receive QR shows that address. The "Optional LN Address" setting is now called "Lightning Address".
- **QR scan check.** Scanning a code into a wallet setting warns when it's the wrong kind, such as a one-time invoice or a withdraw voucher where a permanent receive code belongs.
- **Settings rows** show a new choice straight away.

## How to update

On your piggy, open the **AppStore** app, find **Lightning Piggy** and install the update. You can also download the .mpk file from the [GitHub release](https://github.com/LightningPiggy/LightningPiggyApp/releases/tag/0.8.1).

To get everything, first update MicroPythonOS with the **OSUpdate** app:

| Feature | Needs MicroPythonOS |
| --- | --- |
| Your own picture as the hero | 0.13.0 |
| Take a photo | 0.18.0, and a board with a camera |
| MP3 payment sounds | 0.22.0 |
| NIP-44 encryption, QR scan check | 0.23.0 |
| Everything else | No new requirement |

v0.8 was tested on Waveshare ESP32-S3 3.5 inch (480x320), ESP32-S3 2 inch (320x240) and ESP32-P4 4.3 inch (800x480) boards.

Enjoy the update! Stay humble, hog sats!

**Credits**

- Kiki, Rufus, Toby and Ubel Owl: [Ubel Owl Studios](https://ubelowlstudios.com/) ([Nostr](https://njump.me/npub1cq4qrs28yq7pavsp7l0gmeh8mvqfszd720tgxg0fwn6yeucq84gq74v7hn), [X](https://x.com/Ubelowl))
- "Biiiit... cooooin!": contributed anonymously

Team Lightning Piggy

Lightning Piggy is an electronic cash piggy bank for smart savers, that accepts Bitcoin sent over the Lightning Network. The Lightning Piggy App runs on MicroPythonOS and shows the balance, transactions and receive QR code of a wallet the family controls. The piggy holds no keys and cannot spend.

Build your own: [Lightning Piggy p1 build guide](/build/p1/)

Chat with our community: [https://t.me/LightningPiggy](https://t.me/LightningPiggy)

Join our shadowy super coders: [https://github.com/LightningPiggy](https://github.com/LightningPiggy)

Support the project: [https://geyser.fund/project/lightningpiggy](https://geyser.fund/project/lightningpiggy)

Follow us on Nostr: [https://njump.me/npub1y2qcaseaspuwvjtyk4suswdhgselydc42ttlt0t2kzhnykne7s5swvaffq](https://njump.me/npub1y2qcaseaspuwvjtyk4suswdhgselydc42ttlt0t2kzhnykne7s5swvaffq)

Follow us on X: [https://twitter.com/lightningpiggy](https://twitter.com/lightningpiggy)
