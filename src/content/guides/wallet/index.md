---
title: Create a wallet (step 2 of both build guides)
slug: wallet
---

<!-- Both build guides show this at their "wallet" slot (see GuideContent.astro), so change it here once. -->

### 2. Create a Wallet

Your piggy watches a Lightning wallet and shows its balance and the payments it receives. It doesn't hold any bitcoin itself: your wallet does. There are two ways to connect it:

- [**Nostr Wallet Connect (NWC)**](https://nwc.dev/): the easiest option. Many wallets support it, and you don't need a server of your own. You copy one connection link from your wallet into your piggy.
- [**LNbits**](https://lnbits.com/): a Lightning account system that you host yourself or use on a hosted server. It takes more setting up, but it's great for running several wallets, for example one per smart saver in the family. LNbits can also give you an NWC link.

#### Nostr Wallet Connect

Choose an NWC-enabled wallet and follow the provider's setup instructions.

##### Who holds the keys?

Whoever holds the keys controls the bitcoin. If you hold them, no company can freeze or lose your funds, but keeping a safe backup is up to you. If a provider holds them, setting up is easier, but you're trusting that provider to look after your funds and pay out when you ask. That can be fine for small, pocket-money amounts.

Here are some popular options:

| Wallet | Who holds the keys | Good to know |
|--------|--------------------|--------------|
| [Alby Hub](https://getalby.com/alby-hub) | **You** | Open source. Runs on your own computer, home server or rented cloud server, which needs to stay on. |
| [LNbits](https://lnbits.com/) (own node) | **You** | Great for families: one server, with a wallet for each smart saver. You hold the keys for all of them. |
| [Zeus](https://zeusln.com/) | **You** | Open-source phone app. Your piggy only updates while Zeus is running on your phone. |
| [Blitz](https://blitzwalletapp.com/) | **You, with help from Spark** | Open-source phone app. You hold the 12 recovery words, but also rely on the companies that run Spark, the network it uses. Your piggy only updates while your phone is online. |
| [Coinos v3](https://v3.coinos.io/) (beta) | **You, with help from Coinos** | You hold the 12 recovery words, but the spending balance your piggy shows runs on Coinos's own server. Unless you change "Allow coins to expire" in its settings, Coinos ends up holding coins that aren't renewed in time. |
| [Primal](https://primal.net/) | **You, with help from Spark** | Nostr app with a built-in wallet. You hold your own key, but also rely on the companies that run Spark, the network it uses. Your piggy only updates while your phone is online. |
| [Cashu.me](https://wallet.cashu.me) | **The mint you choose** | Open source. Your wallet holds ecash, a claim on bitcoin that the mint keeps for you. Your piggy only updates while the wallet is open. |
| [Coinos](https://coinos.io/) (classic) | **Coinos** | The simplest start: a free web wallet that can move your savings to cold storage automatically. |
| [LNbits](https://lnbits.com/) (hosted) | **Whoever runs the server** | Quick to try, with nothing to install. Only use a server you trust. |
| [Minibits](https://www.minibits.cash/) | **The mint you choose** | Open-source phone app that holds ecash, like Cashu.me. Your piggy only updates while your phone is online with notifications turned on. |

> **Wallets change often.** We last checked this table in December 2026. Before you choose, check the wallet's own website for the latest details, including who holds the keys.
>
> **Using Coinos v3?** It has no view-only connection, so set both the payment limit and the budget to 1 sat. Turn on "Answer while closed" too, or your piggy only updates while Coinos is open.

In your wallet, open its Nostr Wallet Connect or connected apps settings (usually under Settings) and create a new connection for your piggy. **Your piggy never sends payments**, so it only needs permission to see your balance and payments and to receive. If your wallet asks, don't give it permission to send or pay.

Then copy the connection link. It looks like this:

```
nostr+walletconnect://…?relay=wss://relay.example.com&secret=…&lud16=you@example.com
```

**Keep this link private.** It contains a secret, so treat it like a password: only enter it on your piggy or in our QR code tools (which run entirely in your browser), and never post it online. If it does leak, delete the connection in your wallet and create a new one.

Also make a note of your wallet's Lightning address (it looks like an email address). People send sats to it, and your piggy shows it on screen as a QR code that's easy to scan.

#### LNbits

If you wish to run an LNbits wallet, please refer to our detailed [guide](/build/lnbits/) for step-by-step instructions.
