# Franchise partners landing on `localhost:7000` — what the server says

Written for: the client, and for forwarding to partners (the last section).

Three partners, three phones, same screen: `localhost:7000/dashboard` →
`ERR_CONNECTION_REFUSED`. This is everything the production server was asked,
read-only, on 30 Nov 2026.

## The short version

`localhost` means **the phone you are holding**. A browser asked for `localhost:7000`
is not asking Gora's servers for anything — it is asking the phone itself, finds
nothing listening on port 7000, and gives up. That is why the error is
*refused to connect* rather than *not found*: nothing was ever sent.

The panel's real address is **https://alpha.goracabs.com/login**, and it was
working normally the whole time these screenshots were taken.

## What was checked on the production server

Read-only: nginx config, nginx access and error logs, pm2 process list and
application logs. Nothing was changed.

| Checked | Result |
|---|---|
| nginx vhost for `alpha.goracabs.com` | `proxy_pass 127.0.0.1:7000` **with** `proxy_set_header Host $host` — correct, so the app always sees the real domain and only ever issues relative redirects |
| `localhost:7000` anywhere in the nginx logs | **never**, not once |
| Panel requests from a phone, 29–30 Nov | **zero** |
| Panel requests from a phone, all history | 101 (18–29 Nov) — so phones *can* reach it |
| At the minute of the complaint (10:50 IST) | a **complete successful login**: `providers → csrf → callback/credentials 200 → dashboard 200` |
| Panel 4xx / 5xx today | **none** |
| Status codes ever seen on panel paths | 13,565 × 200, 85 × 304, 65 × 307, 2 × 404, 2 × 301 |
| The two 301s | both from this investigation's own `curl`, 27 Nov — the ordinary http→https redirect |
| PWA manifest / service worker | **none exists** — nothing can pin a wrong start URL to a home-screen icon |
| Port 7000 exposure | `LISTEN 127.0.0.1:7000` — bound to loopback, **unreachable from the internet**; ufw active |

**The decisive one:** when those phones showed that error, the server logged
nothing from them — while other people were using the panel successfully in the
same minutes. A request to `localhost` never leaves the handset, so there is
nothing to log. If they had opened the real address, there would be a line.

## What was checked in the code

| Checked | Result |
|---|---|
| A real franchise login, driven through the actual UI | logs in, lands on `/dashboard`, admin-only pages bounce correctly |
| Every redirect in that journey | 16 redirects, **all relative** (`-> /dashboard`), **zero** absolute `localhost` |
| All 13 JavaScript chunks the live panel loads | one contains `localhost:3000` — that is NextAuth's own library default, not our code |
| Backend — does it ever send a panel link? | there is no franchise invite message anywhere in the backend |
| Database, every collection | no `:7000` string |
| Mobile app and website | neither links to the panel |

## Where the string actually comes from

The only place `http://localhost:7000` is written anywhere in this system is
the line Next.js prints when it starts:

```
1|admin    |    - Local:        http://localhost:7000
```

It appears on a developer's terminal and in the server's own log. Anyone who
copied the panel address from a terminal, a dev browser's address bar, or who
set the panel up on a partner's phone from a laptop, handed over that address.
Once it is in a WhatsApp message or in Chrome's address-bar history, every tap
repeats it — on as many phones as the message reached.

## Send partners this

**Link:** https://alpha.goracabs.com/login

**QR code:** `docs/franchise/panel-login-qr.png` — scanning it opens the right
page, so nobody has to type or paste anything.

Ask each partner to do this once:

1. Scan the QR, or open **https://alpha.goracabs.com/login**
2. Chrome menu (⋮) → **Add to Home screen**
3. From then on, open the panel from that icon — never from the address bar

And to clear the bad one:

- Start typing `localhost` in Chrome's address bar, **long-press** the
  `localhost:7000` suggestion, and choose **Delete**

## Still worth fixing

`admin.goracabs.com` — the friendlier address — still points at the **old,
dead server** (`72.61.228.231`). The live one is `187.126.123.228`. Any partner
holding that older link also gets nothing.

To make it work: point the A record at `187.126.123.228` at BigRock, then issue
a certificate for it. Without the certificate it answers on http and fails on
https — tested.
