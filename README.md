# Closer to Him

A responsive starter app for building a shared daily rhythm of Scripture, reflection, Bible study, and prayer.

## Included
- Email sign-up and sign-in using Supabase Auth
- Morning and evening Scripture readings with short prayers
- Morning/evening reflections and completion tracking
- Practical Bible study topics and discussion prompts
- Personal journal with selectable highlight colours
- Prayer list
- Together page with a basic invite-code display
- Local autosave per signed-in account and date

## Important current limitations
This is a working starter, not a finished production couples app. In this version, daily notes, journal entries, prayer items, and progress are stored in the browser's local storage. They persist on the same browser/device for that account, but do not sync between devices or between partners. The Together page is a visual starting point; invite codes do not yet connect accounts. The Bible passages are short sample excerpts; open the references in your preferred Bible translation for full context.

## Run locally
1. Install Node.js (LTS).
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Create a project at https://supabase.com and copy its Project URL and anon/public key into `.env.local`.
5. In Supabase Authentication settings, enable Email sign-in. For testing, configure email confirmation to suit your needs.
6. Run `npm run dev` and open the local URL shown in the terminal.

Example `.env.local`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

## GitHub setup
Upload the contents of this folder into the root of your GitHub repository. Do not upload `node_modules`, `dist`, or `.env.local`.

## Cloud data setup (optional next step)
The SQL in `supabase/schema.sql` creates private per-user tables with row-level security. Apply it in the Supabase SQL Editor when you're ready to implement cloud sync. The current UI does not yet write to those tables.
