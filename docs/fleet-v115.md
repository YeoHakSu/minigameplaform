# Super Rush V115 fleet deployment

The fleet screen uses the existing authenticated Supabase client. It does not require service-role credentials in Vercel or the application. No fake guilds, members, boss HP, or ranking data is rendered when the RPC is unavailable.

1. Open the existing Super Rush Supabase SQL editor as the project owner. Run `supabase/fleet-v115.sql` once, after reviewing it. Do not set a service-role credential or expose an admin connection in the Android/Web app.
2. Use two logged-in test accounts. Create a fleet as A, join as B using A's invite code, and refresh/reopen A's screen. Both must see the same two members; only callsign, role and current-user status are returned.
3. Each account can check in and support the boss once per KST calendar day. Against a fresh boss, two strikes leave 4,000/6,000 HP. Repeat requests must be rejected. At zero HP, the server rejects further strikes. Progress resets Monday at 00:00 KST.
4. Confirm guest/anonymous responses expose no roster or invite code, then have B leave before the owner leaves. This feature does not modify saves, rank, billing or inventory.

Early release does not provide an actual competitive match, ladder, or power rewards. The competitive tab explains that matchmaking is not open. Boss support uses a fixed server-calculated amount rather than trusting the client to submit a damage score.
