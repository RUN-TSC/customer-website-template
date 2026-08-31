# Customer Website Template

This is a reusable TanStack Start website template for small service businesses (mortgage brokers, finance brokers, and similar professional services). It includes a public marketing site, client portal, AI chatbot, voice/Twilio integration, and Flowstate CRM lead sync.

## How to use this template

1. **Clone the template repository**

   ```bash
   git clone https://github.com/YOUR_ORG/customer-website-template.git new-customer-website
   cd new-customer-website
   ```

2. **Run the initialiser**

   ```bash
   node scripts/init-template.js
   ```

   Answer the prompts with the customer's details. For automation or CI, run `node scripts/init-template.js --defaults` to accept all defaults.

   The script will replace placeholders in:
   - `package.json`
   - `.env.example` (and copy to `.env` if one does not exist)
   - `README.md`, `AGENTS.md`, `TEMPLATE.md`
   - `public/manifest.json`
   - `supabase/migrations/*.sql`
   - `docs/*.md`
   - `scripts/configure-twilio-webhook.ps1`

3. **Provide assets**

   Replace the placeholder files in `public/`:
   - `logo.webp` (and optionally `logo.png` for fallback)
   - `broker-photo.jpg`
   - `favicon.ico`
   - `logo192.png`, `logo512.png` (PWA icons)

4. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Fill in all real values: Supabase URL/key, OpenRouter key, Resend key, Twilio credentials, ElevenLabs agent IDs.

5. **Verify the build**

   ```bash
   npm install
   npm run build
   npm run typecheck
   npm run test
   ```

6. **Apply database migrations**

   Apply `supabase/migrations/*.sql` to the customer's Supabase project (via the Supabase CLI, MCP, or SQL editor).

7. **Create the remote repository and push**

   ```bash
   git init
   git add .
   git commit -m "Initial customer website from template"
   git remote add origin https://github.com/YOUR_ORG/new-customer-website.git
   git branch -M main
   git push -u origin main
   ```

## What is templatised

- **Brand** — business name, tagline, phone, email, address, principal name, bio, licensing, aggregator
- **Assets** — logo, hero background, broker photo
- **Rates** — displayed low-doc, PAYG, and investor rates
- **AI chatbot** — name and system prompt business facts
- **Supabase schema** — configurable schema name (default `customer`)
- **Storage bucket** — configurable bucket name (default `<schema>-documents`)
- **Migration file names** are cosmetic and still contain the original `janai` prefix; only the SQL content is updated by the initialiser
- **Voice/Twilio** — forwarding number, business number, agent IDs

## What needs manual customisation

- Page copy in `src/routes/` (services, about, FAQs, etc.)
- Questionnaire modals in `src/components/*QuestionnaireModal.tsx`
- Voice agent prompts in the ElevenLabs dashboard
- Flowstate CRM organisation and manager IDs inserted into `<schema>.settings`
- Vercel project and environment variables

## Template maintenance

If you improve the template, make changes in the original `customer-website-template` repository and re-clone for new customers. Do not merge customer-specific changes back into the template unless they are genuinely generic improvements.
