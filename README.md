# DropZone – Find Your Squad

Eine Fortnite-Community-Seite für eure Crew mit Spielerprofilen, öffentlichen Community-Nachrichten und einem Kontaktformular.

## Lokal starten

```bash
npm install
npm run dev
```

## Supabase verbinden

1. Erstelle ein Supabase-Projekt.
2. Öffne **SQL Editor** und führe `supabase/schema.sql` vollständig aus.
3. Trage in Vercel (oder lokal in einer `.env`-Datei) diese öffentlichen Projektwerte ein:

```env
VITE_SUPABASE_URL=https://DEIN-PROJEKT.supabase.co
VITE_SUPABASE_ANON_KEY=DEIN_PUBLISHABLE_ODER_ANON_KEY
```

4. Deploye die Edge Function `supabase/functions/send-contact/index.ts` als `send-contact`.
5. Richte bei Resend eine verifizierte Absenderadresse ein und setze die Function-Secrets:

```bash
supabase secrets set RESEND_API_KEY=dein_resend_api_key
supabase secrets set CONTACT_EMAILS="tayrondrankiewicz0905@gmail.com,hannesbrieden@gmail.com"
supabase secrets set CONTACT_FROM_EMAIL="DropZone <kontakt@deine-verifizierte-domain.de>"
```

6. Beide Adressen unter `CONTACT_EMAILS` erhalten jede Kontaktformular-Nachricht. Trenne mehrere Empfänger mit Kommas. `CONTACT_FROM_EMAIL` muss bei Resend als Absender verifiziert sein.

## Sicherheit

- Nur Supabase URL und Publishable/Anon Key gehören in die Vite-Umgebungsvariablen.
- Niemals den Supabase Service-Role-Key in den Browser oder ins GitHub-Repository schreiben.
- Öffentliche Kommentare sind absichtlich öffentlich lesbar und können öffentlich erstellt werden. Für Moderation/Admin-Rechte sollte später eine geschützte Admin-Funktion ergänzt werden.

## Aktueller Squad

- Tayron — `Rai-Kid`
- Hannes — `tay._.rowdy090_`
