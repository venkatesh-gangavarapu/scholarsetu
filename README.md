# ScholarSetu — First-Gen Scholarship Application Co-Pilot (India NSP)

> **Category:** `#social-good` | Built for the **AWS Amplify your Ideas Competition** using **AWS Amplify Gen 3** (`aws amplifygen3`) and the **Agent Toolkit for AWS (`aws-amplify` skill)**.
>
> **Live Production App:** https://scholarsetu.amplify.app
> **Public GitHub Repo (MIT):** https://github.com/venkatesh-gangavarapu/scholarsetu

ScholarSetu is a mobile-first scholarship application co-pilot built specifically for **first-generation Indian students** (Class 11–12 and 1st-year undergraduates/diploma students) navigating India's **National Scholarship Portal (NSP)** and AICTE schemes.

Instead of an ad-heavy directory or an LLM that guesses eligibility, ScholarSetu uses a **deterministic, auditable tri-state rule engine** linked to official NSP/AICTE guidelines, paired with a **Zero-PII Rejection-Trap Pre-Flight Checker**, **PostgreSQL-cached grounded Bedrock explanations**, and an **"Explain to My Parents" multilingual voice & WhatsApp action pack**.

---

## Architecture (`ap-south-1`)

```mermaid
flowchart TD
    User["Mobile-First Student / Judge Browser"] --> Next["Next.js 16 SSR on AWS Amplify Gen 3"]
    Next --> ClientCheck["Zero-PII On-Device Pre-Flight (Name, Expiry, NSP Traps)"]
    Next --> RuleEngine["Deterministic Tri-State Rule Engine (10 Verified Schemes)"]
    Next --> Auth["Amplify Better Auth (Optional Plan Sync)"]
    Next --> DataAPI["Amplify PostgREST Data API + PostgreSQL 17 (RLS)"]
    Next --> Explain["/api/explain (Rate-Limited + SigV4 Postgres Cache)"]
    Explain --> DataAPI
    Explain --> Bedrock["Amazon Bedrock: apac.amazon.nova-micro-v1:0"]
    Next --> Voice["/api/voice (Curated-Slug Bounded + 24h CDN Cache)"]
    Voice --> Polly["Amazon Polly: Kajal Neural (hi-IN / en-IN)"]
```

---

## Key Features & Security Design

1. **Deterministic Tri-State Eligibility Engine (`MET` / `NEEDS_INFO` / `NOT_MET`)**
   - Covers **10 verified NSP & AICTE schemes** (`PM-USP CSSS`, `AICTE Pragati`, `AICTE Saksham`, `AICTE Swanath`, `Post-Matric SC`, `Post-Matric ST`, `PM-YASASVI Top Class School`, `PM-YASASVI Top Class College`, `Top Class Education for SC`, and `Ishan Uday NER`).
   - Every rule shows the student's answer vs. the official requirement, evidence document needed, and direct clickable official portal citation.
2. **PostgreSQL 17 + SigV4 Passwordless Explanation Cache (`migrations/`)**
   - Two tracked SQL migrations manage `public.schemes`, owner-only RLS `public.student_plans` (`(select auth.uid()) = owner_id` referencing `auth."user"(id)`), insert-only `public.impact_events` (aggregated via `SECURITY DEFINER` RPC `public.get_impact_summary()`), and read-only `public.explanation_cache`.
   - `/api/explain` authenticates to Amplify PostgreSQL 17 with **AWS SigV4 (`createClient(url, { awsCredentialsProvider: fromNodeProviderChain() })`)**—zero static database passwords or `service_role` keys—caching grounded Bedrock responses by deterministic SHA-256 rule hash.
3. **Zero-PII On-Device Rejection Pre-Flight Checker**
   - Catches **name/initial mismatches** across Aadhaar, Class 10 marksheet, and bank passbook; **expired or wrong-authority income certificates** (Sarpanch/Notary vs. Tehsildar/SDM); and the **5-step NSP survival sequence** (UIDAI biometric unlock preventing FaceRD *Error 904*, NPCI DBT bank seeding vs. basic KYC, and Institute Nodal Officer verification).
   - Runs **100% inside the browser** — zero Aadhaar numbers, names, or certificates ever touch the server or database.
4. **Hardened "Explain to My Parents" Multilingual Voice & WhatsApp Pack**
   - `/api/voice` never accepts arbitrary client text (preventing open TTS abuse): it accepts only curated `schemeSlug` + `language` (`hi` or `en`), synthesizes bounded parent guides via **Amazon Polly (`Kajal` Neural · `ap-south-1`)**, and sets 24-hour edge CDN caching + rate limiting.
   - Localized WhatsApp & printable Cybercafe/CSC Family Action Cards in **6 Indian languages**: English, Hindi, Marathi, Tamil, Telugu, and Bengali.
5. **Public `/schemes` Rule Ledger, `/impact` Telemetry & 7-Day Auto-Pause Guard**
   - `/schemes` reads live verified scheme rows from Amplify PostgreSQL 17; `/impact` surfaces live anonymous funnel conversion and Bedrock cache-hit metrics.
   - Includes [`.github/workflows/keep-warm.yml`](./.github/workflows/keep-warm.yml) to ping `/api/health` every 3 days so Amplify's $0 Basic plan never auto-pauses during judging.

---

## Prerequisites

- **Node.js** `22.12+` and **npm** `10+`
- **AWS CLI v2** `2.43.0+` (includes `aws agent-toolkit` and `aws amplifygen3`)
- **Docker** or **Finch** (for running the local Amplify Gen 3 PostgreSQL + Better Auth stack)
- Active AWS credentials (`aws sts get-caller-identity`) in `ap-south-1`

---

## Local Setup & Running

### 1. Install the AWS Amplify Skill via AWS Agent Toolkit
```bash
aws agent-toolkit add-skill --skill-name aws-amplify
aws agent-toolkit list-installed-skills
```
*(Verification logs captured in [`docs/agent-toolkit-proof.md`](./docs/agent-toolkit-proof.md).)*

### 2. Clone & Install Dependencies
```bash
git clone https://github.com/venkatesh-gangavarapu/scholarsetu.git
cd scholarsetu
npm install
```

### 3. Run Tests, Lint & Build
```bash
npm test
npm run lint
npm run build
```

### 4. Start Full-Stack Locally (PostgreSQL 17 + Better Auth + Next.js)
With Docker running:
```bash
aws amplifygen3 local run
```
*(Or run `npm run dev` to preview the frontend & deterministic engine standalone without Docker.)*

### 5. Deploy to AWS Amplify Gen 3 (`ap-south-1`)
```bash
aws amplifygen3 deploy -e preview --region ap-south-1
```

---

## Estimated Monthly Operating Cost (`ap-south-1`)

| Service | Plan / Pricing | Est. Monthly Cost (1,000 Student Sessions) |
| :--- | :--- | :--- |
| **AWS Amplify Gen 3** (Next.js SSR + PostgreSQL 17 + Better Auth + PostgREST) | Basic Plan (Free Tier, no time limit) | **$0.00** |
| **Amazon Bedrock** (`apac.amazon.nova-micro-v1:0` + Postgres cache) | ~$0.041 / 1M input, ~$0.164 / 1M output | **< $0.02** |
| **Amazon Polly** (`Kajal` Neural + 24h CDN cache, 20 bounded clips) | 1M neural chars/mo Free Tier | **$0.00** |
| **Total** | | **$0.00 – $0.05 / month** |

---

## Disclaimer & License

ScholarSetu is an independent open-source project and is **not affiliated with or endorsed by the Government of India, NSP, or AICTE**. Always confirm final eligibility and deadlines directly on [scholarships.gov.in](https://scholarships.gov.in/).

Licensed under the **MIT License** — see [LICENSE](./LICENSE).
