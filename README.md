# black-friday-deal-finder-20261127

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/spy26/black-friday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/spy26/black-friday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealSift — a Black Friday deal finder with 45 real deals, each checked by hand at the store (or in a deals source naming the store) on 27 Nov 2026. Every deal shows its product, store, sale price, usual price, discount computed from the two prices, a link to the store, and when the price was checked — plus an honest verdict on whether it is really a deal ("Best price", "Strong deal", "Solid deal", "Routine sale", "Rare cut"), with the evidence and any caveat spelled out. Two products are sold at two stores, and the finder compares them side by side so the cheaper one wins.

Search and filters (category, store, minimum discount) and sorting (biggest discount, biggest saving, lowest/highest price) all work live, on desktop and on a phone. The site is plain static files under `app/` — no network request while it runs, no build step.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

## How the deals were checked

Each deal in `app/data.js` carries `checked` (UTC) and `source` — the store page itself where it could be opened, otherwise the deals source that showed the store's price. Prices can change; the store page is the final word. Where a store page could not be opened directly (Amazon and Best Buy block automated reads; some Walmart/Target product pages sit behind bot checks), the link goes to that store's own search for the product, and the price comes from the named source. Nothing here is invented: a deal whose sale price could not be verified was left out.

---

<sub>Entered on [make.fun](https://make.fun/?ref=yqkj6dvt&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
