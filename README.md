# DataPulse

**Upload data. Get answers.**

[![Live App](https://img.shields.io/badge/Live%20App-datapulse--rwl.vercel.app-7c6dfa?style=for-the-badge)](https://datapulse-rwl.vercel.app)
[![Free to Start](https://img.shields.io/badge/Free%20Tier-1%2C000%20rows-7c6dfa?style=for-the-badge)]()
[![Pro](https://img.shields.io/badge/Pro-₹199%2Fmo-gold?style=for-the-badge)]()
[![Part of Rewrite Labs](https://img.shields.io/badge/Part%20of-Rewrite%20Labs-0a0a0a?style=for-the-badge)](https://rewritelabs.vercel.app)

---

## What Is DataPulse?

DataPulse is a free data analysis tool built for non-technical users. Upload any CSV or Excel file and instantly get charts, key metrics, and plain-English summaries — no formulas, no setup, no data ever leaving your device.

🌐 **[datapulse-rwl.vercel.app](https://datapulse-rwl.vercel.app)**

---

## How It Works

1. Sign in with Google or email
2. Drag and drop any `.csv`, `.xlsx`, or `.xls` file
3. DataPulse auto-detects column types and renders your dashboard instantly
4. On Pro — ask the AI follow-up questions in plain English

---

## What You See

- **Data at a glance** — row count, detected columns, and categories shown as chips before you scroll
- **Key numbers** — average, lowest, and highest for every numeric column with a visual range bar
- **Charts** — bar chart and donut chart (free) · time series, scatter plot, grouped comparison (Pro)
- **Plain-English labels** — every chart has a subtitle explaining what it shows and how to read it
- **Smart column naming** — headerless Excel files auto-named Column A, B, C instead of raw `__EMPTY` keys

---

## Free vs Pro

| Feature | Free | Pro |
|---|---|---|
| Row limit | 1,000 rows | Unlimited |
| Chart types | Bar + Donut | All 5 chart types |
| Key metrics | ✅ | ✅ |
| AI insights | Bring your own API key | One-click, no key needed |
| Follow-up Q&A | ❌ | ✅ |
| Price | ₹0 | ₹199/month · ₹1,499/year |

Pro billed via Razorpay. Cancel anytime. 7-day money-back guarantee.  
Support: **rewritelabshq@gmail.com**

---

## Chart Types

| Chart | What It Shows |
|---|---|
| Bar Chart | Top categories by value — longer bar = bigger total |
| Donut Chart | Share of total — what percentage each category contributes |
| Time Series | How values change across rows |
| Scatter Plot | Relationship between two columns |
| Grouped Bar | Side-by-side comparison of all numeric columns |

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | React 19 + Vite |
| Charts | Recharts 3 |
| File Parsing | PapaParse (CSV) · SheetJS (Excel) |
| Auth | Clerk |
| Payments | Razorpay |
| AI Insights | Groq API |
| Deployment | Vercel |

### API Routes

| Route | Purpose |
|---|---|
| `POST /api/ai-insights` | AI insights + follow-up Q&A |
| `POST /api/create-subscription` | Creates Razorpay subscription |
| `POST /api/verify-payment` | Verifies HMAC signature |
| `POST /api/verify-subscription` | Checks subscription status |

---

## Privacy

- Files parsed **entirely in your browser** — never uploaded to any server
- Only extracted summary data sent to AI on request
- Auth via Clerk — only name and email stored
- Payments via Razorpay

---

## Use Cases

- Social media analytics exports (Instagram, YouTube, LinkedIn)
- Sales and revenue reports
- Survey results and form responses
- Budget and financial tracking
- Any structured CSV or Excel dataset

---

## Part of Rewrite Labs

DataPulse is one of eight AI tools built under [Rewrite Labs](https://rewritelabs.vercel.app).

| Tool | What It Solves |
|---|---|
| [Sage](https://sage-rwl.vercel.app) | AI nutrition coach |
| [Nura](https://meetnura.vercel.app) | AI companion for mental wellness |
| [Unclause](https://unclause-rwl.vercel.app) | Understand contracts before you sign |
| [ToneFix](https://tonefix-rwl.vercel.app) | Fix your tone before you hit send |
| [FocusVision](https://focusvision-rwl.vercel.app) | Real-time distraction detection |
| [Lectura.AI](https://lectura-rwl.vercel.app) | AI lecture transcription + study tools |

---

## Built by

**[M. Adhitya](https://iamadhitya.vercel.app)** — builder at [Rewrite Labs](https://rewritelabs.vercel.app) personal studio, final-year B.Tech Computer Engineering student. Builds AI products and open source libraries.

🌐 [iamadhitya.vercel.app](https://iamadhitya.vercel.app) · [LinkedIn](https://www.linkedin.com/in/iamadhitya/) · [GitHub](https://github.com/iamadhitya1)

---

© 2026 [M. Adhitya](https://iamadhitya.vercel.app) · Rewrite Labs · All rights reserved.  
**rewritelabshq@gmail.com** · [@rewritelabshq](https://x.com/rewritelabshq)

---

## Set up on a new laptop

Install [Git](https://git-scm.com) and [Node.js 22](https://nodejs.org). Then:

```powershell
git clone https://github.com/iamadhitya1/datapulse.git datapulse
```

```powershell
cd datapulse
```

```powershell
npm ci
```

### Keys

Create `.env.local` in the project folder. Never commit it. Add the same values in the Vercel
project under Settings, Environment Variables.

| Name | Where to get it |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk dashboard, API keys |
| `VITE_RAZORPAY_KEY_ID` | Razorpay dashboard, API keys (public key id) |
| `GROQ_API_KEY` | console.groq.com, API keys |
| `RAZORPAY_KEY_ID` | Razorpay dashboard, API keys |
| `RAZORPAY_KEY_SECRET` | Razorpay dashboard, API keys (server only) |

### Run, test and deploy

```powershell
npm run dev
```

```powershell
npm test
```

`npm run dev` serves the frontend only. The functions in `api/` run on Vercel (or with `npx vercel dev`).

Deploy. The build script writes a separate deploy folder and clears it each time, without the
Vercel project link, so link inside that folder after every build:

```powershell
npm run build:vercel
```

```powershell
cd ../datapulse-deploy
```

```powershell
npx vercel link --project datapulse
```

```powershell
npx vercel --prod
```

## Licence

All rights reserved. See [LICENSE](LICENSE).
