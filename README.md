# ScholarSetu — First-Gen Scholarship Application Co-Pilot (India NSP)

> **Category:** `#social-good` | Built for the **AWS Amplify your Ideas Competition** using **AWS Amplify Gen 3** (`aws amplifygen3`) and the **Agent Toolkit for AWS (`aws-amplify` skill)**.

ScholarSetu is a mobile-first scholarship application co-pilot built specifically for **first-generation Indian students** (Class 11–12 and 1st-year undergraduates/diploma students) navigating India's **National Scholarship Portal (NSP)** and AICTE schemes.

Instead of an ad-heavy directory or an LLM that guesses eligibility, ScholarSetu uses a **deterministic, auditable tri-state rule engine** linked to official NSP/AICTE guidelines, paired with a **Zero-PII Rejection-Trap Pre-Flight Checker** and an **"Explain to My Parents" multilingual voice & WhatsApp action pack**.

---

## Key Features

1. **Deterministic Tri-State Eligibility Engine (`MET` / `NEEDS_INFO` / `NOT_MET`)**
   - Covers **10 curated, verified NSP & AICTE schemes** (`PM-USP CSSS`, `AICTE Pragati`, `AICTE Saksham`, `AICTE Swanath`, `Post-Matric SC`, `Post-Matric ST`, `PM-YASASVI Top Class School`, `PM-YASASVI Top Class College`, `Top Class Education for SC`, and `Ishan Uday NER`).
   - Every rule shows your answer vs. the required threshold, evidence needed, and a direct link to the official portal guideline.
   - Highlights exact unanswered questions that can unlock additional schemes.
2. **Zero-PII On-Device Rejection Pre-Flight Checker**
   - Catches the real reasons first-gen applications fail: **name/initial mismatches** across Aadhaar, Class 10 marksheet, and bank passbook; **expired or wrong-authority income certificates** (Sarpanch/Notary vs. Tehsildar/SDM); and the **5-step NSP survival sequence** (UIDAI biometric unlock to prevent FaceRD *Error 904*, NPCI DBT bank seeding vs. basic Aadhaar KYC, and Institute Nodal Officer verification).
   - Runs **100% client-side in memory** — no Aadhaar numbers, names, or certificates ever leave the browser.
3. **"Explain to My Parents" Multilingual Action Pack**
   - **Amazon Polly (`Kajal` Neural · `ap-south-1`)** synthesizes a 40-second spoken voice note in **Hindi (`hi-IN`)** or **Indian English (`en-IN`)**, playable in-app and downloadable as an MP3 to forward on WhatsApp.
   - **WhatsApp-ready & Printable Family Action Cards** in **6 Indian languages**: English, Hindi, Marathi, Tamil, Telugu, and Bengali.
4. **Grounded Plain-Language Explanations (`Amazon Bedrock`)**
   - Uses **Amazon Bedrock (`apac.amazon.nova-micro-v1:0`)** strictly to explain *already-evaluated* deterministic rules and cite official clauses—with deterministic fallback if offline.
5. **Anonymous-First UX + Optional Amplify Better Auth Sync + Public `/impact` Ledger**
   - Zero login wall (plus 3 one-click demo student personas).
   - Optional sign-in via **Amplify Gen 3 Better Auth** syncs non-PII checklists to **PostgreSQL 17** protected by **Row Level Security (RLS)**.
   - Public `/schemes` (Rule Verification Ledger) and `/impact` (aggregate funnel metrics via a `SECURITY DEFINER` RPC over an insert-only anonymous event table).

---

## Architecture (`ap-south-1`)

- **Web & SSR Hosting:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4) deployed via `aws amplifygen3` (`@aws-amplifygen3/adapter-nextjs`) on the **Amplify Basic Plan ($0/month)**.
- **Database, Auth & Data API:** Amplify Gen 3 managed serverless **PostgreSQL 17** + **Better Auth** + **PostgREST Data API** (`@aws-amplifygen3/backend-client-js`) with strict RLS policies in `migrations/`.
- **AI & Voice:** Amazon Bedrock (`apac.amazon.nova-micro-v1:0` via Vercel AI SDK + `@ai-sdk/amazon-bedrock`) and Amazon Polly (`Kajal` Neural / `Aditi` Standard via `@aws-sdk/client-polly`).

---

## Prerequisites

- **Node.js** `22.12+` and **npm** `10+`
- **AWS CLI v2** `2.43.0+` (includes `aws agent-toolkit` and `aws amplifygen3`)
- **Docker** or **Finch** (for running the local Amplify Gen 3 PostgreSQL + Better Auth stack)
- Active AWS credentials (`aws sts get-caller-identity`) with access to `ap-south-1`

---

## Local Setup & Running

### 1. Install the AWS Amplify Skill via AWS Agent Toolkit
```bash
aws agent-toolkit add-skill --skill-name aws-amplify
aws agent-toolkit list-installed-skills
```

### 2. Clone & Install Dependencies
```bash
git clone <your-repo-url>
cd scholarsetu
npm install
```

### 3. Run Automated Unit Tests
```bash
npm test
```

### 4. Start Full-Stack Locally (PostgreSQL 17 + Better Auth + Next.js)
With Docker running:
```bash
aws amplifygen3 local run
```
This boots the local PostgreSQL 17 + PostgREST + Better Auth container, applies SQL migrations in `migrations/`, injects `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY`, and launches Next.js at `http://localhost:3000`.

*(To preview the frontend & deterministic engine standalone without Docker, run `npm run dev`.)*

### 5. Deploy to AWS Amplify Gen 3
```bash
# Verify local build first
npm run build

# Deploy to preview environment (creates backend, runs SQL migrations, builds via adapter-nextjs)
aws amplifygen3 deploy

# Connect Amazon Bedrock integration (ap-south-1 APAC Nova Micro inference profile)
aws amplifygen3 integration connect bedrock \
  --name scholarsetu_ai \
  --app scholarsetu \
  --arn arn:aws:bedrock:ap-south-1:<YOUR_ACCOUNT_ID>:inference-profile/apac.amazon.nova-micro-v1:0 \
  --env preview
```

---

## Estimated Monthly Operating Cost (`ap-south-1`)

| Service | Plan / Rate | Est. Monthly Cost (1,000 Student Sessions) |
| :--- | :--- | :--- |
| **AWS Amplify Gen 3** (Hosting + PostgreSQL 17 + Better Auth + PostgREST) | Basic Plan (Free Tier) | **$0.00** |
| **Amazon Bedrock** (`apac.amazon.nova-micro-v1:0`) | ~$0.041 / 1M input, ~$0.164 / 1M output | **< $0.05** |
| **Amazon Polly** (`Kajal` Neural `hi-IN`/`en-IN`) | 1M neural chars/mo Free Tier (then ~$0.016/1K chars) | **$0.00 – $0.35** |
| **Total** | | **$0.00 – $0.40 / month** |

---

## Disclaimer & License

ScholarSetu is an independent open-source tool and is **not affiliated with or endorsed by the Government of India, NSP, or AICTE**. Always verify final eligibility and deadlines directly on [scholarships.gov.in](https://scholarships.gov.in/).

Licensed under the **MIT License** — see [LICENSE](./LICENSE).
