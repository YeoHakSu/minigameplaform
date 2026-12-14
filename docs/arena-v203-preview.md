# Arena V203 release candidate

This branch retains V202 and adds five Hangar loadout presets, separate saved PvP/PvE choices, an unlock and practice walkthrough, automatic PvP, and a manual ring boss using the shared battle engine. Player inventory and research are shared; presets save only layouts. Tutorial practice submits no ranked requests.

Test unlocks: arena at 1-6 and fleet at 1-7. Before public app launch turn off the temporary gates to restore 2-5 and 2-10. PvE balance is temporary: 30 seconds, first boss HP 100, and 1.28× per boss. Equipment and Trials are not part of this arena release.

Online release gate: follow [Supabase V203 setup](../supabase/arena-v203.md), verify both mode boards and the existing stage board, then exercise Google OAuth, ranked PvP, and a verified ranked PvE run using test accounts. The client never submits an authoritative score. Do not promote a preview as a complete online release before those checks. GitHub Actions uses its own debug key; only use an APK signed with the existing Galaxy installation key for an in-place upgrade.

V204 walkthrough update: the arena header only offers PvP and PvE. The stage ranking remains a separate lobby route. The optional PvP skip jumps to the already calculated result without submitting another match or changing its result. The tutorial never targets the skip button and advances to PvE only after the result is closed. Stage gates and ranked prerequisites are unchanged.

## V205 preview
- Tutorial: Arena introduction → PvP introduction → preset activation → PvP preset and practice → result exit → PvE introduction → PvE preset and practice → seasons. In-battle PvE cards stop the practice clock until dismissed.
- PvE uses the campaign renderer and battle HUD, with the standard manual skill panel and full-height touch aiming. Campaign-only economy and upgrades do not apply.
- A ranked PvE admission consumes one ticket. Explicit exit abandons the run without submitting a score; closing the app does not refund admission. The independent pool is provisionally five admissions per Seoul day; practice never calls the ranked endpoints.
- The revised `supabase/arena-v203.sql` must be installed before testing ranked PvE abandon and ticket RPCs online.

## V206 temporary tutorial repeat
- Normal campaign clears: 1-1 Hangar, 1-2 Research, 1-3 Skill, 1-5 Daily Dungeon, 1-6 Arena and 1-7 Fleet. Result directs to the lobby; losing or playing a dungeon does not trigger a replay.
- A repeated tutorial uses a disposable in-memory profile. Real first-clear receipts, ranked play, inventory, research schedules and profile saves are not written by the replay. Standard first-clear onboarding is unchanged when available.
- Before public release set `TUTORIAL_PREVIEW_BUILD=false` (restores first-clear-only tutorials, Arena 2-5 and Fleet 2-10).
- Production release checklist: turn off test wallets/grants/reset shortcuts and verify server rejection of test profiles. Check latest balance sheets, freeze ranked PvE rules and season boundaries, apply Supabase schema and server-only credentials, validate login/cloud save/rankings, existing-signature Android update, purchases/restore, and all eight mobile locales. Keep equipment and Trial out of launch.

## V207 combat feedback
- PvE mounts the standard stage battle screen (menu, controls, skill dock and live upgrade shop). It has 60 battle seconds; 2× runs in 30 wall seconds, and pause stops the timer. Stage research and the shared upgrade prices and combat gold rules apply. The active preset and ranked runs never persist combat purchases back to campaign data.
- The arena always has one ring boss. Stage boss toggles are visible; they do not spawn an extra ring or alter ranking. PvE partial runs still forfeit without ranking.
- Ranked PvE replays timer/speed, acquisition and casts from the canonical save; V207 needs the updated Supabase SQL before authenticated ranked testing.
- PvP draws the chosen ship formation and seats landing points on the core or the slot bands. Each pellet contributes once to a volley, including the second slot area. Practice and rankings share the same rule.
- Arena tutorial pages keep a continuous dim layer and suppress the native full-screen touch highlight.

## V208 update
- PvE boss number, current/maximum health and percentage share a larger readout at the top of the combat field. It does not capture aiming input.
- PvP bullet diameter and trails are halved; both ships fire twice as often as V207. HP, timing limits, orbit and per-pellet damage remain unchanged. PvP starts with no in-battle upgrades and does not offer purchases during the replay.
- Lobby coach: closed menu highlights Menu; open wheel highlights only the required segment (Hangar, Lab, skill research, Daily Dungeon, Arena and Fleet), using the actual wedge path.

## V209 tutorial and audio consistency
- Main menu, Hangar reveal, Research, Daily Dungeon, Arena, Fleet, first combat, skill prompts, and opening enemy notices use the same tutorial card. The tap-anywhere close/continue hint sits below the card at 60% size; targeted buttons and auto-dismiss notices do not get this hint.
- PvP explicitly says in-battle upgrade levels are fixed to 0. PvE removes only the lower-right instant summon button; the top controls and stage combat are unchanged.
- Arena battles suspend menu music. PvP uses the selected battle track during the replay, and returning to the arena menu waits until combat music has ended.

## V210 Hangar preset strip
- Preset numbers switch arrangements; the name and pencil rename the selected preset in place. Save explicitly commits; cancel leaves the name unchanged. No separate panel or permanent description.
- Add retains the five-preset cap; the overflow control exposes copy from another preset. Copies retain the target name and shared progression. Existing save format, arena selections and public-release gates are unchanged.
