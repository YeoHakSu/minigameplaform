# V96 follower-slot save migration

V96 merges the two follower-slot currencies 1:1 and retains every existing
copy, equipped assignment, lock, rank, and known layout. Legacy outer copies
are appended after existing inner copies of the same layout and their metadata
is reindexed once. The `slotPoolV96` marker prevents a second migration.
Dungeon rewards retain the total previously granted, now added to one balance.

New draws unlock epic, legendary, and mythic slots after separate 100, 250,
and 500-draw phases with manual promotion. Existing higher-grade slots remain
equippable. Reinforcement consumes only the selected eligible spare copies;
the target, both equipped copies, and locked copies cannot be consumed.

Do not load and re-save a V96 save with a V95 client. The old client does not
understand the shared balance and index namespace. Roll back presentation or
gameplay with a forward patch that retains the V96 save format; if a full
downgrade is required, restore a pre-migration profile backup rather than
converting in-place. No production database schema migration is needed.
