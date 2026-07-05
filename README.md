# CRM

Een intern verkoop-CRM voor Nederlandstalige teams. Volg leads, beheer klanten,
plan opvolgacties en houd de voortgang en conversie van je team bij.

## 1. Wat is dit?

Deze applicatie helpt een klein verkoopteam om:

- **Leads** te volgen door de pijplijn (Nieuw → Benaderd → Gekwalificeerd →
  Offerte verstuurd → Gewonnen / Verloren), met kanban- en tabelweergave,
  bulkacties en Excel-export.
- **Klanten** te beheren.
- Een **agenda** met opvolgacties bij te houden (bellen, e-mail, bezoek,
  vergadering) met verlopen-signalering.
- **Rapportage** te bekijken: conversieratio, gewonnen waarde, leads per
  branche, redenen van verlies en prestaties per teamlid.
- Data te **importeren** vanuit .xlsx of .csv met automatische kolomherkenning.

De app is volledig in het Nederlands en werkt van 320px (kleine telefoon) tot
groot bureaubladscherm. De applicatie start volledig leeg — er is geen
demodata.

De app is multi-tenant opgezet (organisaties met rijniveau-beveiliging), zodat
hij kan doorgroeien naar een SaaS-product.

## 2. Vereisten

- **Node.js 18+**
- Een gratis **Supabase**-project (PostgreSQL + Auth)
- Een **Vercel**-account voor deployment
- Een **GitHub**-account

## 3. Supabase instellen

1. Maak een nieuw project aan op [supabase.com](https://supabase.com).
2. Open **SQL Editor** en voer het bestand `supabase/migrations/001_init.sql`
   uit. Dit maakt alle tabellen, de RLS-policies en de hulpfuncties aan.
3. Ga naar **Project Settings → API** en kopieer:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` sleutel → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` sleutel → `SUPABASE_SERVICE_ROLE_KEY` (geheim, alleen server)

## 4. Lokaal starten

```bash
npm install
cp .env.local.example .env.local   # vul vervolgens je Supabase-sleutels in
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Maak via **Account
aanmaken** je eerste organisatie aan. Je bent dan eigenaar.

## 5. Collega uitnodigen

Ga naar **Instellingen → Team → Collega uitnodigen**. Voer het e-mailadres in.
Er wordt een uitnodigingslink aangemaakt (en gekopieerd naar je klembord). Je
collega opent de link, kiest een naam en wachtwoord en doet mee als teamlid.

> Wil je uitnodigingen automatisch per e-mail versturen? Configureer dan SMTP in
> je Supabase-project (Authentication → Email). De app valt terug op de
> deelbare link als er geen e-mail is ingesteld.

## 6. Deployen (Cloudflare Pages)

De app draait op Cloudflare Pages via de `@cloudflare/next-on-pages`-adapter.

1. Push dit project naar een GitHub-repository.
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**,
   kies de repository.
3. Build-instellingen:
   - **Framework preset:** Next.js
   - **Build command:** `npx @cloudflare/next-on-pages`
   - **Build output directory:** `.vercel/output/static`
4. **Settings → Functions → Compatibility flags:** voeg `nodejs_compat` toe
   (voor zowel Production als Preview). Compatibility date: `2024-11-01` of later.
5. **Settings → Environment variables** — vul de drie sleutels uit stap 3 in
   (voor Production én Preview):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
6. Deploy. Cloudflare bouwt en host de app automatisch bij elke push.

Lokaal testen van de Cloudflare-build:

```bash
npm run pages:build      # bouwt de Cloudflare-versie in .vercel/output/static
npm run pages:preview    # draait de gebouwde app lokaal via wrangler
```

> Deployen op Vercel kan ook (native Next.js, zonder adapter): importeer de repo
> op vercel.com en vul dezelfde drie environment variables in.

## Externe API — leads aanmaken

Externe systemen kunnen leads aanmaken via `POST /api/external/leads`. Het
endpoint is beveiligd met een vaste sleutel in de header `X-API-Key`, die je
instelt als omgevingsvariabele **`EXTERNAL_API_KEY`** (lokaal in `.env.local`,
en in productie als secret in Cloudflare Pages). Genereer een sleutel met
`openssl rand -hex 32`.

**Velden in de body** (JSON): `company` (verplicht), `name`, `location`,
`phone`, `email`, `has_website` (boolean), `industry`, `stage`
(`new`/`contacted`/`qualified`/`proposal`/`won`/`lost`), `contact_status`,
`classification` (`A`/`B`/`C`), `value` (getal), `source`, `notes`,
`assigned_to_email` (het profiel-UUID wordt opgezocht via dit e-mailadres; de
lead wordt aan de organisatie van dat teamlid gekoppeld).

**Voorbeeldverzoek:**

```bash
curl -X POST https://crmtoolbox.pages.dev/api/external/leads \
  -H "Content-Type: application/json" \
  -H "X-API-Key: JOUW_EXTERNAL_API_KEY" \
  -d '{
    "company": "Voorbeeld Vloeren BV",
    "name": "Jan Jansen",
    "location": "Utrecht",
    "phone": "0612345678",
    "email": "jan@voorbeeldvloeren.nl",
    "has_website": true,
    "industry": "Vloerenlegger",
    "stage": "new",
    "contact_status": "Nieuw",
    "classification": "A",
    "value": 2500,
    "source": "website-formulier",
    "notes": "Aangevraagd via het contactformulier.",
    "assigned_to_email": "thomasl1@hotmail.nl"
  }'
```

**Antwoorden:** `201` met `{ "ok": true, "lead": { … } }` bij succes;
`401` bij een ongeldige `X-API-Key`; `400` bij validatiefouten (met een
`details`-lijst) of een onbekend `assigned_to_email`.

## Techniek

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (`@supabase/ssr`)
· TanStack Query · React Hook Form + Zod · Recharts · SheetJS · @hello-pangea/dnd
· Sonner · date-fns (nl).
