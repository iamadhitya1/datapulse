# DataPulse

**Upload data. Get answers.**

[![Live App](https://img.shields.io/badge/Live%20App-datapulse--rwl.vercel.app-7c6dfa?style=for-the-badge)](https://datapulse-rwl.vercel.app)
[![Free to Start](https://img.shields.io/badge/Free%20Tier-1%2C000%20rows-7c6dfa?style=for-the-badge)]()
[![Pro](https://img.shields.io/badge/Pro-₹199%2Fmo-gold?style=for-the-badge)]()
[![Part of Rewrite Labs](https://img.shields.io/badge/Part%20of-Rewrite%20Labs-0a0a0a?style=for-the-badge)](https://rewritelabs.vercel.app)

---

## What Is DataPulse?

DataPulse is an AI-powered data analysis tool. Upload a CSV or Excel file and get instant charts, key metrics, and plain-English insights — in seconds, with no setup and no data ever leaving your device.

You have the data. DataPulse makes it talk.

🌐 **[datapulse-rwl.vercel.app](https://datapulse-rwl.vercel.app)**

---

## How It Works

1. Sign in with Google or email (via Clerk)
2. Upload a `.csv`, `.xlsx`, or `.xls` file
3. The Pulse Engine detects column types, auto-selects the best chart types, and renders your dashboard
4. On Pro: ask the AI follow-up questions about your data in plain English

---

## Free vs Pro

| Feature | Free | Pro |
|---|---|---|
| Row limit | 1,000 rows | Unlimited |
| Chart types | Core charts | All chart types |
| Key metrics | ✅ | ✅ |
| AI plain-English insights | ❌ | ✅ |
| Follow-up Q&A on your data | ❌ | ✅ |
| Price | ₹0 | ₹199/month · ₹1,499/year |

Pro is billed via Razorpay. Cancel anytime. 7-day money-back guarantee.

---

## Chart Types

| Chart | Best For |
|---|---|
| Time Series | Date-based trends |
| Bar Chart | Categorical comparisons |
| Donut Chart | Proportions and breakdowns |
| Scatter Plot | Correlations between numeric columns |
| Grouped Bar | Multi-series comparisons |

The Pulse Engine selects the most relevant charts automatically based on your column types.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | React 19 + Vite |
| Charts | Recharts 3 |
| File Parsing | PapaParse (CSV) · SheetJS (Excel) |
| Auth | Clerk (Google + email sign-in) |
| Payments | Razorpay (monthly + yearly subscriptions) |
| AI Insights | Groq API |
| Deployment | Vercel (serverless functions) |

### API Routes (Vercel Serverless)

| Route | Purpose |
|---|---|
| `POST /api/analyze` | AI insights + Q&A on uploaded data |
| `POST /api/create-subscription` | Creates a Razorpay subscription |
| `POST /api/verify-payment` | Verifies HMAC signature post-payment |
| `POST /api/verify-subscription` | Checks active subscription status |

---

## Privacy

- Files are parsed **entirely in your browser** — they are never uploaded to any server
- Only the extracted text/data is sent to the AI when you request insights
- Auth is handled by Clerk — only your name and email are stored
- Payment data is handled by Razorpay

---

## Use Cases

DataPulse works on any structured CSV or Excel export:

- Social media analytics (Instagram, YouTube, LinkedIn exports)
- Sales and revenue reports
- Maintenance logs and equipment records
- Financial tracking and budget data
- Survey results and form responses
- Any structured tabular dataset

---

## Part of Rewrite Labs

DataPulse is one of six AI tools built under [Rewrite Labs](https://rewritelabs.vercel.app) — an AI tool studio for engineers and builders.

| Tool | What It Solves |
|---|---|
| [Unclause](https://unclause-rwl.vercel.app) | Understand contracts before you sign |
| [ToneFix](https://tonefix-rwl.vercel.app) | Fix your tone before you hit send |
| [FocusVision](https://focusvision-rwl.vercel.app) | Real-time distraction detection |
| [Lectura.AI](https://lectura-rwl.vercel.app) | AI lecture transcription + study tools |
| [Rewrite OS](https://rewriteos-rwl.vercel.app) | Personal OS for engineers |

---

## The Builder

**M. Adhitya** — CS Engineer · AI Researcher · Published Author · Solo Founder

[![LinkedIn](https://img.shields.io/badge/LinkedIn-M.%20Adhitya-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/loveadhitya/)
[![Rewrite Labs](https://img.shields.io/badge/Studio-rewritelabs.vercel.app-7c6dfa?style=flat-square)](https://rewritelabs.vercel.app)

---

© 2026 Rewrite Labs · All rights reserved.
