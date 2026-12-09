# AWS Agent Toolkit Proof (`aws-amplify` Skill)

Captured during initial setup of **ScholarSetu** using **AWS CLI v2.43.5**.

## 1. Installing the `aws-amplify` Skill
```powershell
aws agent-toolkit add-skill --skill-name aws-amplify
```
Output:
```text
Installed aws-amplify (v3) to Claude Code – C:\Users\ASUS/.claude/skills.
Installed aws-amplify (v3) to Codex – C:\Users\ASUS/.agents/skills/.
```

## 2. Verifying Installed Skills
```powershell
aws agent-toolkit list-installed-skills
```
Output:
```json
{
    "skills": [
        {
            "agent": "Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf)",
            "name": "aws-amplify",
            "path": "C:\\Users\\ASUS/.agents\\skills\\aws-amplify\\SKILL.md"
        },
        {
            "agent": "Claude Code",
            "name": "aws-amplify",
            "path": "C:\\Users\\ASUS/.claude/skills\\aws-amplify\\SKILL.md"
        }
    ]
}
```

## 3. Initializing Amplify Gen 3 Full-Stack via the Skill Workflow
```powershell
aws amplifygen3 local init --type fullstack --app scholarsetu
aws amplifygen3 local migration create --description "init scholarsetu schema and verified schemes"
```
Output:
```json
{
  "ok": true,
  "data": {
    "app": "scholarsetu",
    "type": "fullstack",
    "config": "amplify.jsonc (created)",
    "client_sdk": "installed @aws-amplifygen3/backend-client-js, @aws-amplifygen3/auth-js, @aws-amplifygen3/postgrest-js, @aws-amplifygen3/db-js",
    "gitignore": ".gitignore (added /.amplify/)"
  }
}
```

## Key Patterns Applied Directly from the `aws-amplify` (v3) Skill
- Inlined `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` via `next.config.ts` `env` for browser `createClient` usage (`references/backend-page-with-login.md`).
- Used `(select auth.uid())` owner-only RLS policies referencing `auth."user"(id)`, explicit `GRANT` statements, and a `SECURITY DEFINER` public aggregate RPC (`public.get_impact_summary()`) over insert-only anonymous funnel events (`references/backend-migrations-create.md`, `references/backend-auth-policies.md`).
- Placed verified 10-scheme reference data inside `migrations/` because `deploy` applies migrations rather than `seed.sql` (`references/backend-deploy.md`).
- Wired Amazon Bedrock with `createAmazonBedrock({ region, credentialProvider: fromNodeProviderChain() })` + `apac.amazon.nova-micro-v1:0` inference profile (`references/integration-aws.md`).
