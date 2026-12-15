# Temporary test-build speed
- Tester build: `npm run build:test-speed` makes up to 5× selectable after a campaign reset. It does not auto-select it, grant research, or store a test entitlement.
- Release build: `npm run build` explicitly disables the test override. Verify that a reset save cannot choose 5× without research.
- Applies to stages, daily dungeons, and their lobby starting-speed picker. Ranked PvE rules are unchanged.

- Temporary operating web rollout: Vercel production builds from `main` select `build:test-speed`. At formal launch, remove that production condition from `vercel.json`, redeploy, and verify research gating on a fresh browser profile. Android and non-Vercel builds retain the normal build command.
