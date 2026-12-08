# Android research completion notifications (V102)

This web repository doesn't contain the native Capacitor shell. With the existing, signed Super Rush Android wrapper and its app ID `com.yeohaksu.superrush`, apply from that wrapper's project root:

```sh
git apply --check /path/to/research-notifications-v102.patch
git apply /path/to/research-notifications-v102.patch
npx cap copy android
(cd android && ./gradlew :app:assembleDebug)
```

Do not replace the wrapper, change its signing key, or commit local environment files. Update `versionCode`/`versionName` separately for each release. The bridge is `ResearchNotifications` with `getStatus()`, `requestPermission()`, and `sync({enabled,id,at,title,body,next?})`; `next`, if set, is one successor `{id,at,title,body}`. The opt-in requests Android notification permission, not exact-alarm access. Delivery timing is controlled by Android and can be delayed; app force-stop can prevent reminders until the next launch.

In a clean emulator profile, enable notifications, start a short research job, press Home, and check the one research notification after its deadline. Reopen or resync the same job to verify no duplicate. Disable notifications or manually complete a second job and check that the pending system reminder is canceled. Do not run this against the player's live profile.
