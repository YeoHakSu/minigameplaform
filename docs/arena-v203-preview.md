# Arena V203 release candidate

This branch retains V202 and adds five Hangar loadout presets, separate saved PvP/PvE choices, an unlock and practice walkthrough, automatic PvP, and a manual ring boss using the shared battle engine. Player inventory and research are shared; presets save only layouts. Tutorial practice submits no ranked requests.

Test unlocks: arena at 1-6 and fleet at 1-7. Before public app launch turn off the temporary gates to restore 2-5 and 2-10. PvE balance is temporary: 30 seconds, first boss HP 100, and 1.28× per boss. Equipment and Trials are not part of this arena release.

Online release gate: follow [Supabase V203 setup](../supabase/arena-v203.md), verify both mode boards and the existing stage board, then exercise Google OAuth, ranked PvP, and a verified ranked PvE run using test accounts. The client never submits an authoritative score. Do not promote a preview as a complete online release before those checks. GitHub Actions uses its own debug key; only use an APK signed with the existing Galaxy installation key for an in-place upgrade.

V204 walkthrough update: the arena header only offers PvP and PvE. The stage ranking remains a separate lobby route. The optional PvP skip jumps to the already calculated result without submitting another match or changing its result. The tutorial never targets the skip button and advances to PvE only after the result is closed. Stage gates and ranked prerequisites are unchanged.
