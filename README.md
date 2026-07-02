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

## 6. Deployen

1. Push dit project naar een GitHub-repository.
2. Importeer de repository in [Vercel](https://vercel.com).
3. Vul bij **Environment Variables** de drie sleutels uit stap 3 in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy. Vercel bouwt en host de app automatisch bij elke push.

## Techniek

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (`@supabase/ssr`)
· TanStack Query · React Hook Form + Zod · Recharts · SheetJS · @hello-pangea/dnd
· Sonner · date-fns (nl).
