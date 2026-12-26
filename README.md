<div align="center">

![ScholarSetu — First-Gen Scholarship Application Co-Pilot](./docs/banner.svg)

<br/>

[![Live Production App](https://img.shields.io/badge/Live_Production_App-scholarsetu.amplify.app-0F5C4D?style=for-the-badge&logo=amazonaws&logoColor=white)](https://scholarsetu.amplify.app)
[![Watch Demo Video](https://img.shields.io/badge/Demo_Video_(2:48)-Vimeo-1AB7EA?style=for-the-badge&logo=vimeo&logoColor=white)](https://vimeo.com/1258037055)
[![AWS Builder Center](https://img.shields.io/badge/Builder_Center-Article-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white)](https://builder.aws.com/project/3O0mgVDldzeNnoVFoMQHjk1YGuN/scholarsetu-rejection-proof-scholarship-co-pilot-for-first-gen-indian-students)
[![Verified Rule Ledger](https://img.shields.io/badge/Rule_Ledger-10_NSP_Schemes-D97706?style=for-the-badge&logo=readthedocs&logoColor=white)](https://scholarsetu.amplify.app/schemes)
[![Live Impact Dashboard](https://img.shields.io/badge/Live_Impact-Postgres_17_RPC-047857?style=for-the-badge&logo=postgresql&logoColor=white)](https://scholarsetu.amplify.app/impact)
[![License: MIT](https://img.shields.io/badge/License-MIT-1E293B?style=for-the-badge)](./LICENSE)

![AWS Amplify Gen 3](https://img.shields.io/badge/AWS_Amplify-Gen_3_Basic_($0/mo)-FF9900?style=flat-square&logo=awsamplify&logoColor=white)
![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17_+_PostgREST_RLS-316192?style=flat-square&logo=postgresql&logoColor=white)
![Amazon Bedrock](https://img.shields.io/badge/Amazon_Bedrock-Nova_Micro_(ap--south--1)-7B42BC?style=flat-square&logo=amazonaws&logoColor=white)
![Amazon Polly](https://img.shields.io/badge/Amazon_Polly-Kajal_Neural_(hi--IN/en--IN)-0F5C4D?style=flat-square&logo=amazonaws&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16_+_TypeScript_+_Tailwind_v4-111827?style=flat-square&logo=nextdotjs&logoColor=white)
![Tests](https://img.shields.io/badge/Vitest-10/10_Passing-10B981?style=flat-square&logo=vitest&logoColor=white)

<p align="center">
  <strong>Category:</strong> <code>#social-good</code> &nbsp;·&nbsp;
  Built for the <strong>AWS Amplify your Ideas Competition</strong> using <strong>AWS Amplify Gen 3</strong> and the <strong>Agent Toolkit for AWS (<code>aws-amplify</code> skill)</strong>.
</p>

</div>

---

## Why ScholarSetu Exists

Every year across India, thousands of **first-generation Class 11–12 and 1st-year college students** qualify for central scholarships on the **National Scholarship Portal (NSP)** worth **₹12,000 to ₹1,25,000/year**—yet never receive funding.

Discovery is only half the problem. First-generation families lose scholarships to **hidden bureaucratic traps** that nobody in their household has navigated before:

| Real-World First-Gen Failure Trap | How ScholarSetu Solves It |
| :--- | :--- |
| **Hallucinated eligibility from generic AI chatbots** | **Deterministic Tri-State Rule Engine** (`MET` / `NEEDS_INFO` / `NOT_MET`) over 10 verified NSP & AICTE schemes—every rule links directly to official portal guidelines. |
| **Aadhaar FaceRD Error 904** (locked biometrics breaking OTR) | Built-in **5-Step NSP Survival Sequence** explicitly flagging mAadhaar biometric unlock and the ₹30 CSC fallback before applying. |
| **NPCI DBT Seeding vs. Aadhaar KYC confusion** | Explains the exact bank counter instruction (*"NPCI DBT Mapper seeding, not just Aadhaar KYC"*) in **6 Indian languages** + spoken **Hindi/English Amazon Polly MP3** for parents. |
| **Name drift across Aadhaar, 10th Marksheet & Bank Passbook** | **Zero-PII On-Device Pre-Flight Checker** catches missing middle names, initials, and expired/non-Tehsildar income certificates **100% inside the browser** (zero PII ever leaves the device). |
| **Skipped Institute Nodal Officer (INO) verification** | Personalized **step-by-step document & INO checklist** with cybercafe-ready print layout and optional **Better Auth** cloud sync via PostgreSQL Row Level Security. |

---

## System Architecture (`ap-south-1` · Mumbai)

![ScholarSetu AWS Amplify Gen 3 Production Architecture](./docs/architecture.svg)

### Production-First Cloud & Security Highlights

- **Passwordless IAM SigV4 Caching (41× Speedup):** `/api/explain` authenticates to Amplify PostgreSQL 17 using AWS SigV4 (`createClient(url, { awsCredentialsProvider: fromNodeProviderChain() })`)—zero static database passwords or `service_role` keys. Grounded Bedrock responses are cached in `public.explanation_cache` by deterministic SHA-256 rule hash (**~7.8s MISS → 191ms HIT**), while browser clients remain strictly read-only.
- **Closed TTS Attack Surface:** `/api/voice` **never accepts arbitrary client text** (preventing open Text-to-Speech proxy abuse). It validates strictly against the 10 curated scheme slugs × 2 supported Polly Indian voices (`hi-IN`, `en-IN` = 20 bounded clips max), backed by 24-hour CDN caching (`s-maxage=86400`) and sliding-window rate limiting.
- **Verified Cross-Tenant PostgreSQL 17 RLS:** All tables enforce RLS with explicit least-privilege grants across two tracked migrations ([`migrations/`](./migrations)). Tested live with 2 authenticated users (`ownCount: 1`, `otherCount: 0`, cross-owner spoof blocked with `WRITE_CONFLICT`, `anon` writes blocked with `42501`).
- **Least-Privilege Custom IAM Roles:** Both `preview` and `production` run on dedicated custom IAM roles scoped strictly to CloudWatch logs, cache invalidation, `amplifygen3:Connect`, `bedrock:InvokeModel` (`apac.amazon.nova-micro-v1:0`), and `polly:SynthesizeSpeech`—never exposing `PowerUserAccess`.
- **Scale-to-Zero Reliability Guard:** `/api/health` handles Amplify Basic's scale-to-zero cold wake with a 15-second timeout and automatic retry, paired with [`.github/workflows/keep-warm.yml`](./.github/workflows/keep-warm.yml) pinging every 3 days so the database never hits the 7-day idle auto-pause.

---

## Verified Scholarship Coverage & Sample Student Personas

### 10 Audited NSP & AICTE Schemes ([Live Ledger](https://scholarsetu.amplify.app/schemes))

| # | Scheme | Ministry / Body | Stage | Income Ceiling | Est. Annual Support |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **PM-USP CSSS (Central Sector)** | Ministry of Education | 1st-yr UG (regular) | ₹4.5 Lakh | ₹12,000–₹20,000/yr |
| 2 | **AICTE Pragati (Girls in Tech)** | AICTE | 1st-yr Tech Degree/Diploma | ₹8.0 Lakh | ₹50,000/yr |
| 3 | **AICTE Saksham (PwD ≥ 40%)** | AICTE | 1st-yr Tech Degree/Diploma | ₹8.0 Lakh | ₹50,000/yr |
| 4 | **AICTE Swanath (Orphan / Martyr Ward)** | AICTE | 1st-yr Tech Degree/Diploma | ₹8.0 Lakh | ₹50,000/yr |
| 5 | **Post-Matric Scholarship (SC)** | Min. of Social Justice | Class 11–12 & UG/Diploma | ₹2.5 Lakh | Tuition + Allowance |
| 6 | **Post-Matric Scholarship (ST)** | Min. of Tribal Affairs | Class 11–12 & UG/Diploma | ₹2.5 Lakh | Tuition + Allowance |
| 7 | **PM-YASASVI Top Class School** | Min. of Social Justice | Class 11–12 (notified) | ₹2.5 Lakh | Up to ₹1,25,000/yr |
| 8 | **PM-YASASVI Top Class College** | Min. of Social Justice | 1st-yr UG (notified) | ₹2.5 Lakh | Full Tuition + Laptop |
| 9 | **Top Class Education (SC)** | Min. of Social Justice | 1st-yr UG (notified) | ₹8.0 Lakh | Full Tuition + ₹3k/mo |
| 10 | **Ishan Uday (North East Region)** | UGC / Min. of Education | 1st-yr UG (8 NER states) | ₹4.5 Lakh | ₹8,000/month |

### 4 One-Click Demo Personas (Zero Login Wall)
- **Asha · 1st-yr B.Tech (Maharashtra):** Girl · OBC · ₹1.8L/yr — demonstrates `Likely Eligible` (*AICTE Pragati* + *CSSS*) + `Needs 1–2 Answers` (*PM-YASASVI Top Class College*).
- **Rohan · 1st-yr B.Sc. (Assam):** North East · General · ₹2.2L/yr — qualifies for *UGC Ishan Uday* even while studying outside NER.
- **Kavita · Class 11 (Uttar Pradesh):** SC · ₹1.6L/yr — matches *Post-Matric SC* with Hindi Polly parent voice guide.
- **Ram Prasad · 1st-yr B.Sc. (Andhra Pradesh):** General · ₹2.8L/yr — highlights *PM-USP CSSS* eligibility for low-income General-category students with Telugu parent card.

*(Switching back to **1. Your Profile** automatically clears the sample persona with a 1-click Undo so real students start with a clean form.)*

---

## Measured Performance & Monthly Cost (`ap-south-1`)

| AWS Service | Tier / Architecture | Est. Monthly Cost (1,000 Sessions) |
| :--- | :--- | :---: |
| **AWS Amplify Gen 3** (Next.js 16 SSR + PostgreSQL 17 + Better Auth + PostgREST) | Basic Plan ($0/mo, no time limit; scale-to-zero) | **$0.00** |
| **Amazon Bedrock** (`apac.amazon.nova-micro-v1:0` + SigV4 Postgres cache) | ~$0.041 / 1M input, ~$0.164 / 1M output | **< $0.02** |
| **Amazon Polly** (`Kajal` Neural `hi-IN`/`en-IN` · 20 bounded clips + 24h CDN) | 1M neural chars/mo Free Tier (first 12 mos) | **$0.00** |
| **CloudWatch Logs & IAM** | 5 GB/mo always-free log tier | **$0.00** |
| **Total Operating Cost** | *(Production deploys in 28s–57s)* | **$0.00 – $0.05 / month** |

---

## Project Structure

```text
scholarsetu/
├── .github/workflows/keep-warm.yml        # 3-day health ping preventing Basic plan 7-day auto-pause
├── amplify.jsonc                          # Amplify Gen 3 full-stack config (Next.js adapter + Better Auth)
├── docs/
│   ├── agent-toolkit-proof.md             # Verified AWS Agent Toolkit (aws-amplify v3) command logs
│   ├── architecture.svg                   # Production AWS architecture diagram
│   └── banner.svg                         # Repository hero graphic
├── migrations/
│   ├── 20261209112220_init_scholarsetu_schema_and_verified_schemes.sql
│   └── 20261209122442_add_explanation_cache_table_and_rpc.sql
└── src/
    ├── app/
    │   ├── page.tsx                       # Interactive 4-step Co-Pilot (/)
    │   ├── schemes/page.tsx               # Live PostgreSQL 17 Rule Verification Ledger (/schemes)
    │   ├── impact/page.tsx                # Anonymous Funnel & Cache Telemetry (/impact)
    │   ├── error.tsx | not-found.tsx | loading.tsx | robots.ts
    │   └── api/
    │       ├── explain/route.ts           # Rate-limited Bedrock + SigV4 Postgres explanation cache
    │       ├── voice/route.ts             # Bounded curated-slug Amazon Polly MP3 synthesis + 24h CDN
    │       ├── impact/route.ts            # Zero-PII funnel event ingest + SECURITY DEFINER RPC
    │       └── health/route.ts            # Cold-start resilient backend health check
    ├── components/                        # CopilotWorkspace, PreflightChecker, ParentGuidePanel, AuthModal
    └── lib/
        ├── schemes/                       # Verified 10-scheme catalog, deterministic engine, personas, tests
        ├── preflight/                     # On-device name/authority/expiry validator + tests
        ├── aws/                           # Bedrock Nova Micro & Polly Kajal Neural server clients
        ├── amplify/                       # Browser publishable client + server-only SigV4 admin client
        ├── i18n/                          # 6-language UI & WhatsApp Family Action Card builders
        └── security/                      # Sliding-window API rate limiter + tests
```

---

## Local Setup & Deployment

### Prerequisites
- **Node.js** `22.12+` & **npm** `10+`
- **AWS CLI v2** `2.43.0+` (includes `aws agent-toolkit` and `aws amplifygen3`)
- **Docker** or **Finch** (for the local PostgreSQL 17 + Better Auth stack)
- Active AWS credentials (`aws sts get-caller-identity`) in `ap-south-1`

### 1. Install the AWS Amplify Skill via AWS Agent Toolkit
```bash
aws agent-toolkit add-skill --skill-name aws-amplify
aws agent-toolkit list-installed-skills
```
*(Full verification output recorded in [`docs/agent-toolkit-proof.md`](./docs/agent-toolkit-proof.md).)*

### 2. Clone, Test & Build
```bash
git clone https://github.com/venkatesh-gangavarapu/scholarsetu.git
cd scholarsetu
npm install
npm test
npm run lint
npm run build
```

### 3. Run Full-Stack Locally (PostgreSQL 17 + Better Auth + Next.js)
```bash
# With Docker running (provisions local Postgres 17, applies migrations, starts Next.js):
aws amplifygen3 local run

# Or run frontend + deterministic rule engine standalone without Docker:
npm run dev
```

### 4. Deploy to AWS Amplify Gen 3 (`ap-south-1`)
```bash
aws amplifygen3 deploy -e preview --region ap-south-1
aws amplifygen3 deploy -e production --region ap-south-1
```

---

## Built By

<div align="center">

### **Venkatesh Gangavarapu**
**DevOps Engineer · Cloud Infrastructure & Automation · AWS · Kubernetes · Terraform · CI/CD**

> *"Production-first mindset — designing for reliability, failure modes, security, and real customer impact from day one."*

[![LinkedIn](https://img.shields.io/badge/Connect_on_LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/venkatesh-gangavarapu)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/venkatesh-gangavarapu)
[![Credly Certifications](https://img.shields.io/badge/Credly_Certifications-FF6B00?style=for-the-badge&logo=credly&logoColor=white)](https://www.credly.com/users/venkatesh-gangavarapu/badges)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:gangavarapuvenkatesh3@gmail.com)

📍 Bengaluru, Karnataka, India

</div>

---

## Disclaimer & License

ScholarSetu is an independent open-source project and is **not affiliated with or endorsed by the Government of India, NSP, or AICTE**. Always verify final eligibility, cutoffs, and deadlines directly on [scholarships.gov.in](https://scholarships.gov.in/).

Licensed under the **MIT License** — see [LICENSE](./LICENSE).
