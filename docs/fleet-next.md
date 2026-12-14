# Fleet update candidate (not deployed)

Base: production V210, `fc828c1cb43eb468a493f62c47d1dbd7e5db4401`.

- Preserve formation, recruitment, member roster, invite code and shared boss support.
- Add authenticated, same-fleet-only chat. The server derives membership and sender from the account, restricts history to 50 recent messages, and enforces maximum length and rate limits. Chat renders plain text. The UI only refreshes while open and visible.
- Fleet versus remains unchanged until the competition format is selected. No new currency, equipment, Fleet Shop or Fleet Lab.
- Hookup order on the existing project: `fleet-v115.sql`, `fleet-recruitment-v117.sql`, `fleet-chat-v211.sql`. Do not enable chat in public builds before staging and checking both client paths. No server secret or existing saved data changes.
- Test setup: `SR_PGLITE_IMPORT=/path/to/@electric-sql/pglite/dist/index.js node scripts/verify-fleet-chat-v211.mjs`. Later verify two logged-in members exchange messages and a nonmember cannot read or submit messages. No matchmaking or rank writes were run against production.
