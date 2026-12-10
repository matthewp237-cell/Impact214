# IMPACT 214 — Website

Student-led impact investing fund website. Plain HTML, CSS and JavaScript:
**no build step, no framework, no installs.** If you can edit a text file, you can maintain this site.

## Quick start

```bash
# preview locally (any static server works)
python3 -m http.server 8000      # then open http://localhost:8000
```

Deploy: the site is hosted on Vercel. From this folder run `vercel --prod`, or connect the GitHub repo in Vercel so every push deploys automatically.

## Where things live

| You want to change… | Edit this |
|---|---|
| Team, stats, fund size, reports, updates, FAQ, emails, announcement bar | `data/site-data.js` |
| Investments / portfolio | `data/deals.js` (use Hermes, below) |
| Colors and fonts | the `:root` block at the top of `css/styles.css` |
| Nav links, header, footer (all pages at once) | `NAV_LEFT` / `NAV_RIGHT` and `renderFooter` in `js/site.js` |
| Page copy | the matching `.html` file |
| Images, team photos, PDFs | `assets/img/`, `assets/img/team/`, `assets/docs/` |

| Page | File |
|---|---|
| Home | `index.html` |
| Investment strategy | `strategy.html` |
| Portfolio (tombstones, split, map, ledger) | `portfolio.html` |
| Investor relations (KPIs, reports, updates, FAQ, IR contact) | `investors.html` |
| Team | `team.html` |
| Get involved (invest, donate, mentor, join, apply for funding) | `get-involved.html` |
| Hermes deal bot (team tool, not in the nav) | `hermes.html` |

## Common tasks

**Add a team member.** In `data/site-data.js`, copy a line in `team` and change the name, role and photo. Drop a square photo in `assets/img/team/`.

**Publish a report.** In `reports`, change `status` to `"available"` and set `href` to the PDF in `assets/docs/`.

**Post a fund update.** Add an entry to the top of `updates`.

**Update the money raised.** Change `fund.raised`. The portfolio split, cash reserve and KPIs recalculate automatically.

## Hermes: the tombstone and portfolio-split bot

Hermes turns a deal written in plain English into a tombstone (the finance-style deal announcement card) and an updated portfolio split.

**In the browser (easiest):** open `/hermes.html` and type something like:

> We invested $5,000 in GreenRoute Grocery via a SAFE note for healthy food access in West Dallas on Oct 8, 2026

Hermes fills in the deal form, draws the tombstone, warns you if the fund would be over-committed, and lets you download the tombstone as a PNG for LinkedIn or Instagram. Click **Download deals.js**, replace `data/deals.js` with it, and push. Every page updates.

Chat commands: `split`, `remove <name>`, `export`, `help`.

**From the terminal (Node 18+):**

```bash
node hermes/hermes.js                 # validate deals, rebuild tombstone SVGs + data/portfolio-summary.json
node hermes/hermes.js add "Lent $4,000 to Dallas Works at 2.5% for 24 months for job access in South Dallas"
node hermes/hermes.js split           # print the portfolio split
node hermes/hermes.js remove <id>
```

**Automatic:** `.github/workflows/hermes.yml` runs Hermes on GitHub whenever `data/deals.js` changes. It validates the data and commits fresh tombstone SVGs to `assets/tombstones/`.

The parser, tombstone design and split maths all live in one shared file, `js/hermes-core.js`, which the website, the Hermes page and the CLI all use. To teach Hermes a new neighborhood, add it to `PLACES`. To add a new instrument, add it to `INSTRUMENTS`.

> The four deals currently in `data/deals.js` are **illustrative samples** (`"sample": true`) that total the real $18,000 raised. Delete them when the fund closes real deals.

## Forms

Every form (pledge, funding application, mentor/student interest, IR contact, IR subscribe) works out of the box. With no setup, a form opens the visitor's email app pre-filled to `Ops@impact214.com`.

To receive submissions straight to an inbox instead:

1. Create a free form at [formspree.io](https://formspree.io).
2. Paste its URL into `config.formEndpoint` in `data/site-data.js`.

No money moves through the site. Investment commitments are followed up by the IR team, and the GIVS Elevate link can be added in `config.investPlatformUrl`.

## Design

The layout is adapted from ycombinator.com: cream background, Source Serif 4 headlines with italic emphasis, Outfit body text, black pill buttons, a top announcement bar, a footnoted hero, and a "During / Now" style cause scroller. Brand colors come from the IMPACT 214 logo (SMU red and blue, skyline green).
